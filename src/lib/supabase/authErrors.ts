// Supabase Auth hata mesajlarını sade ve anlaşılır Türkçeye çevirir.
export function translateAuthErrorTr(rawMessage?: string | null): string {
  if (!rawMessage) {
    return "İşlem sırasında beklenmeyen bir sorun oluştu. Lütfen tekrar deneyin.";
  }

  const msg = rawMessage.toLowerCase();

  if (
    msg.includes("invalid login credentials") ||
    msg.includes("invalid_credentials")
  ) {
    return "E-posta adresi veya şifre hatalı. Lütfen kontrol edip tekrar deneyin.";
  }
  if (
    msg.includes("user already registered") ||
    msg.includes("already been registered") ||
    msg.includes("user_already_exists")
  ) {
    return "Bu e-posta adresiyle zaten bir hesap kayıtlı. Giriş Yap sekmesini kullanabilirsin.";
  }
  if (msg.includes("email not confirmed")) {
    return "E-posta adresin henüz doğrulanmamış. Gelen kutundaki onay bağlantısına tıklayıp tekrar giriş yapabilirsin.";
  }
  if (
    msg.includes("password should be at least") ||
    msg.includes("weak_password") ||
    msg.includes("weak password")
  ) {
    return "Şifren en az 6 karakter uzunluğunda ve daha güçlü olmalıdır.";
  }
  if (
    msg.includes("unable to validate email address") ||
    msg.includes("invalid format") ||
    msg.includes("invalid email")
  ) {
    return "Lütfen geçerli bir e-posta adresi gir (ör. adin@ornek.com).";
  }
  if (
    msg.includes("rate limit") ||
    msg.includes("too many requests") ||
    msg.includes("over_email_send_rate_limit")
  ) {
    return "Çok sık deneme yapıldı. Güvenlik için lütfen birkaç dakika bekleyip tekrar dene.";
  }
  if (msg.includes("signup is disabled")) {
    return "Yeni kayıtlar şu anda geçici olarak kapalıdır.";
  }
  if (msg.includes("network") || msg.includes("failed to fetch")) {
    return "Sunucuya bağlanılamadı. İnternet bağlantını kontrol edip tekrar dene.";
  }

  return `Giriş/Kayıt işlemi tamamlanamadı: ${rawMessage}`;
}
