import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { findAuthUserByEmail } from "@/lib/supabase/userLookup";
import { matchShopierPackageFromWebhook } from "@/lib/shopier/packages";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function timingSafeTextEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a, "utf8").digest();
  const hashB = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifyHmacSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const cleanSig = signature.trim().replace(/^sha256=/i, "");
  if (!cleanSig) return false;

  const expectedHex = crypto
    .createHmac("sha256", secret)
    .update(payload, "utf8")
    .digest("hex");
  const expectedBase64 = crypto
    .createHmac("sha256", secret)
    .update(payload, "utf8")
    .digest("base64");

  return (
    timingSafeTextEqual(cleanSig.toLowerCase(), expectedHex.toLowerCase()) ||
    timingSafeTextEqual(cleanSig, expectedBase64)
  );
}

function asRecord(val: unknown): Record<string, unknown> {
  return val && typeof val === "object" && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function pickString(
  obj: Record<string, unknown>,
  keys: string[]
): string | null {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === "string" && val.trim().length > 0) {
      return val.trim();
    }
    if (typeof val === "number" && Number.isFinite(val)) {
      return String(val);
    }
  }
  return null;
}

function pickNumber(
  obj: Record<string, unknown>,
  keys: string[]
): number | null {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === "number" && Number.isFinite(val)) {
      return val;
    }
    if (typeof val === "string") {
      const normalized = val.replace(",", ".").replace(/[^0-9.-]/g, "");
      const parsed = Number(normalized);
      if (normalized && Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }
  return null;
}

/**
 * POST /api/shopier/webhook
 * Shopier OSB / Webhook ödeme onayı kapısı:
 * 1. SHOPIER_WEBHOOK_SECRET boşsa tüm istekleri güvenle 503 ile reddeder.
 * 2. İmza veya paylaşılan gizli anahtar doğrulaması yapar.
 * 3. `shopier_order_id` tekilliği ile aynı siparişe asla çift kredi yazmaz (idempotent).
 * 4. Kullanıcıyı e-posta ile bulur, `shopier_orders` kaydını yazar ve atomik `grant_credits` çalıştırır.
 */
export async function POST(request: NextRequest) {
  const webhookSecret = process.env.SHOPIER_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json(
      {
        ok: false,
        code: "WEBHOOK_NOT_CONFIGURED",
        error: "Shopier bildirim servisi henüz yapılandırılmadı.",
      },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const contentType = (request.headers.get("content-type") || "").toLowerCase();

  let payload: Record<string, unknown> = {};
  let osbResField: string | null = null;
  let osbHashField: string | null = null;

  if (contentType.includes("application/x-www-form-urlencoded")) {
    const params = new URLSearchParams(rawBody);
    osbResField = params.get("res");
    osbHashField = params.get("hash");

    if (osbResField) {
      try {
        const decoded = Buffer.from(osbResField, "base64").toString("utf8");
        payload = asRecord(JSON.parse(decoded));
      } catch {
        return NextResponse.json(
          { ok: false, error: "Shopier OSB verisi çözümlenemedi." },
          { status: 400 }
        );
      }
    } else {
      const formObj: Record<string, unknown> = {};
      params.forEach((value, key) => {
        formObj[key] = value;
      });
      payload = formObj;
    }
  } else {
    try {
      payload = asRecord(JSON.parse(rawBody || "{}"));
    } catch {
      return NextResponse.json(
        { ok: false, error: "Geçersiz JSON istek gövdesi." },
        { status: 400 }
      );
    }
  }

  // Yetki / İmza Doğrulaması
  const headerSecret =
    request.headers.get("x-shopier-webhook-secret") ||
    request.headers.get("x-webhook-secret") ||
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    "";
  const headerSignature =
    request.headers.get("x-shopier-signature") ||
    request.headers.get("shopier-signature") ||
    request.headers.get("x-webhook-signature") ||
    "";

  let isVerified = false;

  if (headerSecret && timingSafeTextEqual(headerSecret.trim(), webhookSecret)) {
    isVerified = true;
  } else if (
    headerSignature &&
    verifyHmacSignature(rawBody, headerSignature, webhookSecret)
  ) {
    isVerified = true;
  } else if (osbResField && osbHashField) {
    // Shopier OSB imza doğrulaması (HMAC-SHA256)
    const osbUser = process.env.SHOPIER_OSB_USERNAME?.trim() || "";
    if (
      verifyHmacSignature(`${osbResField}${osbUser}`, osbHashField, webhookSecret) ||
      verifyHmacSignature(osbResField, osbHashField, webhookSecret)
    ) {
      isVerified = true;
    }
  }

  if (!isVerified) {
    return NextResponse.json(
      { ok: false, code: "INVALID_SIGNATURE", error: "Webhook imzası doğrulanamadı." },
      { status: 401 }
    );
  }

  // Sipariş durum kontrolü (iptal / iade / başarısız ise kredi yükleme)
  const rawStatus = (
    pickString(payload, ["status", "payment_status", "order_status"]) || "paid"
  ).toLowerCase();
  if (
    ["failed", "cancelled", "canceled", "refunded", "unpaid", "pending"].includes(
      rawStatus
    )
  ) {
    return NextResponse.json({
      ok: true,
      ignored: true,
      status: rawStatus,
      message: "Ödeme tamamlanmadığı için kredi yüklenmedi.",
    });
  }

  const shippingInfo = asRecord(payload.shippingInfo);
  const billingInfo = asRecord(payload.billingInfo);
  const buyerObj = asRecord(payload.buyer);
  const lineItems = Array.isArray(payload.lineItems)
    ? asRecord(payload.lineItems[0])
    : Array.isArray(payload.items)
    ? asRecord(payload.items[0])
    : {};

  const shopierOrderId = pickString(payload, [
    "shopier_order_id",
    "order_id",
    "orderId",
    "platform_order_id",
    "orderid",
    "id",
  ]);

  const buyerEmail =
    pickString(payload, [
      "email",
      "buyer_email",
      "buyerEmail",
      "customer_email",
    ]) ||
    pickString(buyerObj, ["email"]) ||
    pickString(billingInfo, ["email"]) ||
    pickString(shippingInfo, ["email"]);

  if (!shopierOrderId || !buyerEmail) {
    return NextResponse.json(
      {
        ok: false,
        code: "MISSING_FIELDS",
        error: "Sipariş numarası (order_id) ve alıcı e-posta adresi zorunludur.",
      },
      { status: 400 }
    );
  }

  const matchedPackage = matchShopierPackageFromWebhook({
    packageCode:
      pickString(payload, ["package_code", "packageCode", "sku"]) ||
      pickString(lineItems, ["sku", "package_code"]),
    productTitle:
      pickString(payload, ["product_title", "productName", "product_name", "title"]) ||
      pickString(lineItems, ["title", "name", "productTitle"]),
    creditsAmount: pickNumber(payload, ["credits_amount", "credits"]),
    priceTry: pickNumber(payload, [
      "price_try",
      "price",
      "total_order_value",
      "amount",
      "total",
    ]),
  });

  if (!matchedPackage) {
    return NextResponse.json(
      {
        ok: false,
        code: "UNKNOWN_PACKAGE",
        error:
          "Sipariş tutarı veya ürün bilgisi tanımlı Lingozera kredi paketleriyle (10/30/60) eşleşmedi.",
      },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  // İdempotency kontrolü: Aynı Shopier sipariş numarası daha önce işlendiyse çift kredi yazma
  const { data: existingOrder } = await admin
    .from("shopier_orders")
    .select("id, status, credits_amount")
    .eq("shopier_order_id", shopierOrderId)
    .maybeSingle();

  if (existingOrder && existingOrder.status === "paid") {
    return NextResponse.json({
      ok: true,
      duplicate: true,
      orderId: existingOrder.id,
      shopierOrderId,
      message: "Bu Shopier siparişi daha önce işlenmiş.",
    });
  }

  // Alıcı e-postasından Lingozera kullanıcısını bul
  const targetUser = await findAuthUserByEmail(buyerEmail);
  if (!targetUser) {
    return NextResponse.json(
      {
        ok: false,
        code: "USER_NOT_FOUND",
        error:
          "Alıcı e-posta adresiyle eşleşen bir Lingozera hesabı bulunamadı.",
      },
      { status: 404 }
    );
  }

  const paidPrice =
    pickNumber(payload, ["price_try", "price", "total_order_value", "amount"]) ??
    matchedPackage.priceTry;

  // shopier_orders tablosuna kaydet (unique kısıtı eşzamanlı tekrarları da engeller)
  const { data: insertedOrder, error: orderInsertErr } = await admin
    .from("shopier_orders")
    .insert({
      user_id: targetUser.id,
      package_code: matchedPackage.code,
      credits_amount: matchedPackage.credits,
      price_try: Math.max(0, Number(paidPrice)),
      shopier_order_id: shopierOrderId,
      status: "paid",
    })
    .select("id")
    .single();

  if (orderInsertErr) {
    if (orderInsertErr.code === "23505") {
      return NextResponse.json({
        ok: true,
        duplicate: true,
        shopierOrderId,
        message: "Bu Shopier siparişi zaten işlenmiş.",
      });
    }
    console.error("[shopier/webhook] Sipariş kaydı hatası:", orderInsertErr.message);
    return NextResponse.json(
      {
        ok: false,
        code: "ORDER_SAVE_FAILED",
        error: "Sipariş kaydı oluşturulurken bir sorun oluştu.",
      },
      { status: 500 }
    );
  }

  // Atomik kredi yükleme (profiles + credit_ledger)
  const { data: newBalanceData, error: grantErr } = await admin.rpc(
    "grant_credits",
    {
      p_user_id: targetUser.id,
      p_amount: matchedPackage.credits,
      p_reason: "shopier_purchase",
      p_reference_id: insertedOrder.id,
    }
  );

  if (grantErr) {
    console.error("[shopier/webhook] Kredi tanımlama hatası:", grantErr.message);
    await admin
      .from("shopier_orders")
      .update({ status: "failed" })
      .eq("id", insertedOrder.id);

    return NextResponse.json(
      {
        ok: false,
        code: "GRANT_CREDITS_FAILED",
        error: "Kredi yükleme sırasında bir sorun oluştu.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    orderId: insertedOrder.id,
    shopierOrderId,
    packageCode: matchedPackage.code,
    creditsAdded: matchedPackage.credits,
    newBalance: Number(newBalanceData ?? targetUser.creditBalance + matchedPackage.credits),
  });
}
