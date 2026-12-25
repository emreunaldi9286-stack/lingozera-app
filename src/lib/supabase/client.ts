import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null = null;

function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Supabase ortam değişkenleri eksik (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY)."
    );
  }
  return { url, key };
}

export function createClient(): SupabaseClient {
  if (typeof window !== "undefined" && browserClient) {
    return browserClient;
  }
  const { url, key } = getSupabaseEnv();
  const client = createBrowserClient(url, key);
  if (typeof window !== "undefined") {
    browserClient = client;
  }
  return client;
}
