import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  findAuthUserByEmail,
  resolveEmailsByUserIds,
} from "@/lib/supabase/userLookup";
import { getShopierPackageByCode } from "@/lib/shopier/packages";

const GIFT_PLACEHOLDER_WORDS = new Set([
  "hediye",
  "gift",
  "admin",
  "admin hediyesi",
  "admin_grant",
  "test",
  "bonus",
  "ücretsiz",
  "ucretsiz",
  "bedava",
  "-",
  "yok",
]);

function isGiftKeywordOrEmpty(rawOrderNo: string): boolean {
  const cleaned = rawOrderNo.trim().toLocaleLowerCase("tr-TR");
  if (!cleaned) return true;
  return GIFT_PLACEHOLDER_WORDS.has(cleaned);
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

async function requireAdminSession() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { ok: false, code: "UNAUTHORIZED", error: "Oturum açmanız gerekiyor." },
        { status: 401 }
      ),
    };
  }

  // KRİTİK: Yetkilendirme yalnızca sunucu kontrollü app_metadata üzerinden yapılır.
  const role = String(user.app_metadata?.role || "").toLowerCase();
  if (role !== "admin") {
    return {
      ok: false as const,
      response: NextResponse.json(
        {
          ok: false,
          code: "FORBIDDEN",
          error: "Bu işlem yalnızca yönetici (Admin) yetkili hesaplar için açıktır.",
        },
        { status: 403 }
      ),
    };
  }

  return { ok: true as const, user };
}

/**
 * GET /api/admin/credits
 * Son 10 kredi / sipariş hareketini ve adminin güncel kredi bakiyesini döndürür.
 */
export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const admin = createAdminClient();

  const [ledgerRes, adminProfileRes] = await Promise.all([
    admin
      .from("credit_ledger")
      .select("id, user_id, delta, reason, reference_id, created_at")
      .order("created_at", { ascending: false })
      .limit(10),
    admin
      .from("profiles")
      .select("credit_balance")
      .eq("id", auth.user.id)
      .maybeSingle(),
  ]);

  if (ledgerRes.error) {
    return NextResponse.json(
      {
        ok: false,
        error: `Kredi hareketleri okunamadı: ${ledgerRes.error.message}`,
      },
      { status: 500 }
    );
  }

  const rows = ledgerRes.data || [];
  const userIds = Array.from(new Set(rows.map((r) => r.user_id).filter(Boolean)));
  const refIds = Array.from(
    new Set(rows.map((r) => r.reference_id).filter((id): id is string => Boolean(id)))
  );

  const [profilesRes, ordersRes, emailMap] = await Promise.all([
    userIds.length > 0
      ? admin
          .from("profiles")
          .select("id, display_name, credit_balance")
          .in("id", userIds)
      : Promise.resolve({ data: [], error: null }),
    refIds.length > 0
      ? admin
          .from("shopier_orders")
          .select("id, package_code, price_try, shopier_order_id, status")
          .in("id", refIds)
      : Promise.resolve({ data: [], error: null }),
    resolveEmailsByUserIds(userIds),
  ]);

  const profileById = new Map<
    string,
    { display_name: string | null; credit_balance: number }
  >();
  (profilesRes.data || []).forEach((p) => {
    profileById.set(p.id, {
      display_name: p.display_name,
      credit_balance: Number(p.credit_balance ?? 0),
    });
  });

  const orderById = new Map<
    string,
    {
      package_code: string;
      price_try: number;
      shopier_order_id: string;
      status: string;
    }
  >();
  (ordersRes.data || []).forEach((o) => {
    orderById.set(o.id, {
      package_code: o.package_code,
      price_try: Number(o.price_try ?? 0),
      shopier_order_id: o.shopier_order_id,
      status: o.status,
    });
  });

  const movements = rows.map((row) => {
    const prof = profileById.get(row.user_id);
    const ord = row.reference_id ? orderById.get(row.reference_id) : undefined;
    return {
      id: row.id,
      userId: row.user_id,
      email: emailMap.get(row.user_id) || "Bilinmeyen E-posta",
      displayName: prof?.display_name || "Lingozera Kullanıcısı",
      delta: Number(row.delta),
      reason: row.reason as string,
      createdAt: row.created_at as string,
      shopierOrderId: ord?.shopier_order_id || null,
      packageCode: ord?.package_code || null,
      priceTry: ord ? ord.price_try : null,
    };
  });

  return NextResponse.json({
    ok: true,
    adminBalance: Number(adminProfileRes.data?.credit_balance ?? 0),
    movements,
  });
}

interface AdminGrantCreditBody {
  email?: string;
  creditsAmount?: number;
  packageCode?: string;
  shopierOrderId?: string;
  priceTry?: number;
}

/**
 * POST /api/admin/credits
 * Yönetici tarafından belirli bir öğrenci hesabına (veya kendi hesabına)
 * tek tıkla kredi yükler: `shopier_orders` + `credit_ledger` + `profiles` atomik güncellenir.
 */
export async function POST(request: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  let body: AdminGrantCreditBody;
  try {
    body = (await request.json()) as AdminGrantCreditBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Geçersiz istek verisi." },
      { status: 400 }
    );
  }

  const targetEmail = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!targetEmail || !targetEmail.includes("@")) {
    return NextResponse.json(
      { ok: false, error: "Geçerli bir öğrenci e-posta adresi girin." },
      { status: 400 }
    );
  }

  const matchedPkg = getShopierPackageByCode(body.packageCode);
  const rawCredits =
    typeof body.creditsAmount === "number" && Number.isFinite(body.creditsAmount)
      ? Math.round(body.creditsAmount)
      : matchedPkg?.credits || 0;

  if (rawCredits <= 0 || rawCredits > 10000) {
    return NextResponse.json(
      {
        ok: false,
        error: "Kredi miktarı 1 ile 10.000 arasında bir tam sayı olmalıdır.",
      },
      { status: 400 }
    );
  }

  const manualShopierOrderId =
    typeof body.shopierOrderId === "string" ? body.shopierOrderId.trim() : "";
  const isShopierOrder = !isGiftKeywordOrEmpty(manualShopierOrderId);

  const effectiveReason = isShopierOrder ? "shopier_purchase" : "admin_grant";
  const effectivePackageCode = matchedPkg?.code || "custom_shopier";
  const effectivePriceTry =
    typeof body.priceTry === "number" && Number.isFinite(body.priceTry) && body.priceTry >= 0
      ? body.priceTry
      : matchedPkg?.priceTry ?? 0;

  const targetUser = await findAuthUserByEmail(targetEmail);
  if (!targetUser) {
    return NextResponse.json(
      {
        ok: false,
        code: "USER_NOT_FOUND",
        error: `"${targetEmail}" adresine kayıtlı bir Lingozera hesabı bulunamadı.`,
      },
      { status: 404 }
    );
  }

  const admin = createAdminClient();
  let orderId: string | null = null;

  // 1. Yalnızca gerçek Shopier sipariş numarası girildiyse `shopier_orders` kaydı aç (duplicate korumalı)
  if (isShopierOrder) {
    const { data: orderRow, error: orderErr } = await admin
      .from("shopier_orders")
      .insert({
        user_id: targetUser.id,
        package_code: effectivePackageCode,
        credits_amount: rawCredits,
        price_try: effectivePriceTry,
        shopier_order_id: manualShopierOrderId,
        status: "paid",
      })
      .select("id")
      .single();

    if (orderErr) {
      if (orderErr.code === "23505") {
        return NextResponse.json(
          {
            ok: false,
            code: "DUPLICATE_ORDER",
            error: `"${manualShopierOrderId}" sipariş numarası daha önce işlenmiş. Aynı siparişe iki kez kredi yüklenemez.`,
          },
          { status: 409 }
        );
      }
      return NextResponse.json(
        {
          ok: false,
          error: `Sipariş kaydı oluşturulamadı: ${orderErr.message}`,
        },
        { status: 500 }
      );
    }

    orderId = orderRow.id;
  }

  // 2. Atomik `grant_credits` fonksiyonuyla `profiles` ve `credit_ledger` güncelle
  const { data: newBalanceData, error: grantErr } = await admin.rpc(
    "grant_credits",
    {
      p_user_id: targetUser.id,
      p_amount: rawCredits,
      p_reason: effectiveReason,
      p_reference_id: orderId,
    }
  );

  if (grantErr) {
    if (orderId) {
      await admin.from("shopier_orders").delete().eq("id", orderId);
    }
    return NextResponse.json(
      {
        ok: false,
        error: `Kredi bakiyesi güncellenemedi: ${grantErr.message}`,
      },
      { status: 500 }
    );
  }

  const newBalance = Number(newBalanceData ?? targetUser.creditBalance + rawCredits);

  return NextResponse.json({
    ok: true,
    orderId,
    shopierOrderId: isShopierOrder ? manualShopierOrderId : null,
    reason: effectiveReason,
    creditsAdded: rawCredits,
    newBalance,
    isSelf: targetUser.id === auth.user.id,
    targetUser: {
      id: targetUser.id,
      email: targetUser.email,
      displayName: targetUser.displayName,
    },
  });
}
