import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const BOOK_MEDIA_BUCKET = "book-media";

let cachedAdminClient: SupabaseClient | null = null;

function assertServerOnly() {
  if (typeof window !== "undefined") {
    throw new Error(
      "Güvenlik ihlali: Supabase admin istemcisi yalnızca sunucu tarafında kullanılabilir."
    );
  }
}

/**
 * Yalnızca sunucu tarafında (Route Handlers / Server Lib) kullanılan
 * Service Role Supabase istemcisini döndürür.
 * RLS'yi atlar; bu nedenle her çağrı öncesi oturum ve yetki doğrulaması zorunludur.
 */
export function createAdminClient(): SupabaseClient {
  assertServerOnly();

  if (cachedAdminClient) {
    return cachedAdminClient;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Sunucu veritabanı anahtarları (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY) eksik."
    );
  }

  cachedAdminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  return cachedAdminClient;
}

export interface UploadBookMediaInput {
  storagePath: string;
  buffer: Buffer;
  contentType: string;
  cacheControl?: string;
}

/**
 * Yeni üretilen kitapların MP3 seslerini ve görsellerini
 * yerel disk yerine doğrudan Vercel uyumlu `book-media` Supabase Storage kovasına yükler.
 */
export async function uploadBookMedia(
  input: UploadBookMediaInput
): Promise<string> {
  assertServerOnly();
  const admin = createAdminClient();

  const { error } = await admin.storage
    .from(BOOK_MEDIA_BUCKET)
    .upload(input.storagePath, input.buffer, {
      contentType: input.contentType,
      cacheControl: input.cacheControl ?? "31536000",
      upsert: true,
    });

  if (error) {
    throw new Error(`Medya yükleme hatası (${input.storagePath}): ${error.message}`);
  }

  const { data } = admin.storage
    .from(BOOK_MEDIA_BUCKET)
    .getPublicUrl(input.storagePath);

  if (!data?.publicUrl) {
    throw new Error("Yüklenen medya için genel erişim adresi alınamadı.");
  }

  return data.publicUrl;
}

export { BOOK_MEDIA_BUCKET };
