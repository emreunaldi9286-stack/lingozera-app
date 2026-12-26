import { createAdminClient } from "@/lib/supabase/admin";

export interface ResolvedAdminUser {
  id: string;
  email: string;
  displayName: string;
  creditBalance: number;
}

/**
 * Yalnızca sunucu tarafında e-posta adresinden Supabase Auth kullanıcısını
 * ve karşılık gelen `profiles` kaydını bulur.
 */
export async function findAuthUserByEmail(
  rawEmail: string
): Promise<ResolvedAdminUser | null> {
  const targetEmail = rawEmail.trim().toLowerCase();
  if (!targetEmail) return null;

  const admin = createAdminClient();
  const perPage = 200;

  for (let page = 1; page <= 25; page++) {
    const { data, error } = await admin.auth.admin.listUsers({
      page,
      perPage,
    });

    if (error || !data?.users) {
      break;
    }

    const match = data.users.find(
      (u) => (u.email || "").trim().toLowerCase() === targetEmail
    );

    if (match) {
      const { data: profile } = await admin
        .from("profiles")
        .select("display_name, credit_balance")
        .eq("id", match.id)
        .maybeSingle();

      return {
        id: match.id,
        email: match.email || targetEmail,
        displayName:
          profile?.display_name ||
          (match.user_metadata?.display_name as string | undefined) ||
          targetEmail.split("@")[0] ||
          "Lingozera Öğrencisi",
        creditBalance: Number(profile?.credit_balance ?? 0),
      };
    }

    if (data.users.length < perPage) {
      break;
    }
  }

  return null;
}

/**
 * Sunucu tarafında kullanıcı ID listesinden e-posta eşleştirme haritası döndürür.
 */
export async function resolveEmailsByUserIds(
  userIds: string[]
): Promise<Map<string, string>> {
  const uniqueIds = Array.from(new Set(userIds.filter(Boolean)));
  const emailMap = new Map<string, string>();
  if (uniqueIds.length === 0) return emailMap;

  const admin = createAdminClient();
  await Promise.all(
    uniqueIds.map(async (uid) => {
      const { data, error } = await admin.auth.admin.getUserById(uid);
      if (!error && data?.user?.email) {
        emailMap.set(uid, data.user.email);
      }
    })
  );

  return emailMap;
}
