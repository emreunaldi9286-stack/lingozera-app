# Lingozera Akademi (LingoLab) — B.L.A.S.T. Görev ve İlerleme Planı

Bu belge projenin 5 aşamalı **B.L.A.S.T.** (Blueprint → Links → Architecture → Stylize → Trigger) yol haritasını sade ve takip edilebilir biçimde tutar.

---

## Faz 1: B — Blueprint (Proje Planı ve Kurallar) ✅
- [x] Kuzey Yıldızı (mobil-öncelikli Türkçe PWA, Comprehensible Input hikâye üretimi ve okuyucu) tanımlandı.
- [x] İş modeli sınırları (Free Plan 0 TL maliyet duvarı vs. Shopier kredi paketleri) kilitlendi.
- [x] V2 kapsam dışı listesi (Chrome eklentisi, Netflix, YouTube kazıyıcı, `.mp4`, Notion, forum, dışa aktarma) yasaklandı.
- [x] `GEMINI.md` proje anayasası oluşturuldu.

## Faz 2: L — Links (Veri Envanteri ve Bağlantı Doğrulaması) ✅
- [x] Resmi **Supabase MCP** bağlantısı test edildi (`Lingozera` organizasyonu, `soujohyvpvxaqsloyzyc` projesi, `ACTIVE_HEALTHY`, Postgres 17).
- [x] `@raw-data` klasöründeki **22 veri dosyasının tamamı** tarandı ve `tools/build_showcase_data.py` ile gerçek örnek veriler `src/data/extracted-raw-data.json` dosyasına ayrıştırıldı.
- [x] `@design-inspo` klasöründeki tüm görseller, `.mp4` animasyonları, gerçek **Lingozera Akademi Kalkan Arması** ve **"Breeze"** kelime kartı incelenip birebir bileşenleştirildi.

## Faz 3: A — Architecture (3 Katmanlı Mimari ve Veritabanı Planı) ✅
- [x] `architecture/00-system-overview.md` — 3 katmanlı güvenilir mimari ve Zero-Burn güvenlik duvarı kuralları yazıldı.
- [x] `architecture/01-supabase-schema-plan.md` — Supabase Postgres 17 tablo yapıları ve RLS güvenlik politikaları tasarlandı.
- [x] `architecture/02-raw-data-inventory.md` — Ham verilerin veritabanı tablolarına aktarım haritası çıkarıldı.
- [x] `architecture/03-book-studio-and-reader-sop.md` — Kitap Stüdyosu, Etkileşimli Okuyucu, Sesli Kitap ve Tıkla-Gör Sözlük işleyiş kuralları tanımlandı.

## Faz 4: S — Stylize (13 Ekranlık Tıklanabilir PWA Görsel Vitrini — Zero-Burn) ✅
- [x] Next.js + Tailwind CSS + Framer Motion + PWA altyapısı ve Sıcak Krem / Derin Gece Zümrüdü tema motoru kuruldu.
- [x] Sağ alt köşeye gizlenebilir **"Vitrin Gezgini (13 Ekran)"** hızlı geçiş aracı eklendi.
- [x] **Ekran 1:** Karşılama & Giriş (Gerçek Lingozera kalkan arması + defne çelengi, Google/E-posta girişi, A1–C2 + ara seviyeler)
- [x] **Ekran 2:** Ana Sayfa / Panel (*The Cold Descent* kaldığın kitaba devam, günlük bar, 300 saat dinleme barı, Oxford yüzdesi, mini Pomodoro)
- [x] **Ekran 3:** Kitap Stüdyosu — Adım 1 (Seviye & Süre kaydırıcısı, tahmini ses dakikası)
- [x] **Ekran 4:** Kitap Stüdyosu — Adım 2 (Gerçek Oxford/Phrasal seçimi + `LG-01`–`LG-50` Biliyorum / Hariç Tut anahtarları)
- [x] **Ekran 5:** Kitap Stüdyosu — Adım 3 (Yazılı konu, canlı ses dalgalı Sesli Asistan mikrofonu, hazır ilgi alanları, görsel tarz & sıklık)
- [x] **Ekran 6:** Kitap Stüdyosu — Adım 4 (Tahmin & Kredi Onayı + Free kullanıcı kredi uyarı önizlemesi)
- [x] **Ekran 7:** Etkileşimli Kitap Okuyucu (*The Cold Descent* 4 sayfa, sayfa çevirme + klavye okları, öbek vurgusu, hız kontrolü, çift altyazı + blur TR, cümle tekrarı, Auto-Pause, Pomodoro)
- [x] **Ekran 8:** Sadece Sesli Kitap Modu (Metin/görsel gizli, canlı ses dalgası / waveform dinleme ekranı)
- [x] **Ekran 9:** Tıkla-Gör Sözlük & Lexa AI Kartı ("Breeze" çerçeve ve IPA rozeti estetiği, Önek+Kök+İç-ek+Sonek ayrıştırması, Lexa AI bağlam kutusu, Oxford/Cambridge/Tureng linkleri)
- [x] **Ekran 10:** Kelime, Phrasal Verb & Kayıt Merkezi (Rank sıralı Oxford, 224 Phrasal Verb, 163+ Ek/Kök, renk kodları, seçili kelimelerden yeni hikâye üret)
- [x] **Ekran 11:** Gramer Akademisi (50 özgün `LG-01`–`LG-50` müfredatı, Biliyorum/Hariç Tut, ders notları, YouTube oynatıcı)
- [x] **Ekran 12:** Kütüphane & Kendi Metnini Yükleme (Kitaplarım, Ücretsiz Vitrin, Topluluk Kütüphanesi + özel EPUB/PDF/Metin/Makale yükleme)
- [x] **Ekran 13:** Profil, Kredi (Shopier), Tema & Yönetici Paneli (Shopier TL paketleri, tema/font seçici, hatırlatıcı, basit Admin paneli)

## Faz 5: T — Trigger (Gerçek Veritabanı, Motor Bağlantıları ve Canlıya Geçiş) 🔒 *(Vitrin Onayı Sonrası)*
- [ ] 13 ekranın kullanıcı tarafından tek tek incelenip onaylanması
- [ ] Supabase tablolarının ve RLS güvenlik kurallarının canlı veritabanına uygulanması
- [ ] `@raw-data` içindeki tüm envanterin Supabase'e aktarılması
- [ ] Shopier kredi akışının ve onaylanan AI / TTS / Görsel motorlarının bağlanması
