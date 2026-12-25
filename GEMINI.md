# GEMINI.md — Lingozera Akademi (LingoLab) Proje Anayasası

> **Mimari Çerçeve:** B.L.A.S.T. (Blueprint → Links → Architecture → Stylize → Trigger)  
> **Güvenilirlik Mimarisi:** 3 Katmanlı Deterministik Sistem (1. Markdown SOP → 2. Yönlendirme → 3. Deterministik Araçlar)  
> **Maliyet Kuralı:** ZERO-BURN (UI vitrini onaylanana kadar **0 TL** dış API maliyeti)

---

## 1. KUZEY YILDIZI (NORTH STAR)
**Lingozera Akademi (LingoLab)**; Türkiye pazarına özel geliştirilen (Türkçe arayüz, TL bazlı Shopier kredi modeli), mobil-öncelikli bir **Progressive Web App (PWA)** platformudur.

Kullanıcılar:
- Bildikleri ve bilmedikleri İngilizce kelimelere (Oxford 3000–5000, Phrasal Verbs, Ek/Kök),
- Bildikleri veya **hikâyede görmek istemedikleri (hariç tuttukları)** gramer yapılarına (`LG-01` – `LG-50`),
- Kendi ilgi alanlarına ve görsel tarz tercihlerine göre

sıfırdan **görselli, sesli ve öbek vurgulu (chunk-highlighted) Comprehensible Input (Anlaşılır Girdi)** İngilizce hikâye kitapları üretir, okur ve dinler.

---

## 2. ÇALIŞMA VE İLETİŞİM ANAYASASI
1. **Sade Türkçe Raporlama:** Proje sahibine teknik jargon veya karmaşık kod terimleri kullanılmadan, sade ve net Türkçe durum raporları verilir.
2. **Sıfır Zarar (Zero-Burn) Kuralı:**
   - Prototip ve arayüz doğrulama aşamasında **hiçbir ücretli AI, TTS (seslendirme) veya görsel üretim API çağrısı yapılmaz**.
   - 13 ekranın tamamı gerçekçi örnek verilerle çalışan bir **UI-First Görsel Vitrin** olarak `localhost` üzerinde sunulur ve tek tek onay alınmadan harici motorlar bağlanmaz.
3. **Katı Maliyet Duvarı (Free vs. Kredi Modeli):**
   - **Ücretsiz (Free) Plan — 0 TL Sunucu Maliyeti:** Hazır vitrin kitapları, Oxford 3000–5000 / Phrasal Verb / Ek-Kök takip listeleri, 50 konuluk özgün Lingozera Gramer Müfredatı + ders notları + YouTube gömülü ders videoları, kullanıcının kendi metnini/EPUB/PDF/makalesini yükleyip **tarayıcı yerleşik sesiyle** okuması, Pomodoro sayacı ve 300 saatlik seviye dinleme hedef barı ücretsizdir. Sıfırdan AI kitap üretimi Free kullanıcıya **kesin olarak kapalıdır**.
   - **Ücretli Plan — Shopier Kredi Paketi:** Sınırsız abonelik **yoktur**. Her üretim işlem büyüklüğüne göre kredi düşer:
     - Sadece Metin + Stüdyo Seslendirme: **1 Kredi**
     - Az Görselli Hikâye Kitabı + Ses: **2 Kredi**
     - Bol Görselli Stüdyo Kitap + Ses: **4 Kredi**
     - Kişiye özel kitap stüdyosu, öbek vurgulu stüdyo seslendirme, ses dalgalı sesli kitap modu, Lexa AI bağlam açıklamaları ve kayıtlı kelimelerden yeni hikâye üretimi krediyle çalışır.

---

## 3. V2'YE ERTELENENLER (KESİN YASAKLI LİSTESİ)
Aşağıdaki özellikler V1 kapsamında **kesinlikle kodlanmayacak ve arayüze eklenmeyecektir**:
- Chrome tarayıcı eklentisi
- Netflix entegrasyonu
- YouTube otomatik altyazı kazıyıcı (scraper)
- Yerel `.mp4` video oynatıcı
- Notion senkronizasyonu
- Topluluk tartışma forumu
- Excel / CSV / JSON dışa aktarma (export)

---

## 4. ÜÇ KATMANLI GÜVENİLİR SİSTEM MİMARİSİ

| Katman | Klasör / Konum | Görev ve Sorumluluk |
| :--- | :--- | :--- |
| **1. SOP Kuralları (Ne Yapılacak?)** | `architecture/*.md` | İş mantığı, veritabanı şeması, kredi düşüm kuralları, okuyucu davranışları ve veri sözleşmeleri. Kod değişmeden önce SOP güncellenir. |
| **2. Yönlendirme (Karar Katmanı)** | Uygulama Servis / Route Katmanı | Kullanıcı yetkisini, kredi bakiyesini, Free/Paid duvarını kontrol eder; doğru deterministik aracı veya ekran durumunu çağırır. |
| **3. Deterministik Araçlar (İcra)** | `tools/` & Yardımcı Modüller | `@raw-data` ayrıştırıcıları, kelime/ek-kök eşleştiriciler, kredi hesaplayıcılar, öbek (chunk) bölücüler. Tahmin yürütmez, aynı girdiye her zaman aynı çıktıyı verir. |

---

## 5. VERİ KAYNAĞI VE BAĞLANTI DURUMU (SOURCE OF TRUTH)
- **Veritabanı:** Supabase Resmi MCP Bağlantısı Doğrulandı
  - **Organizasyon:** `Lingozera` (`oifusqrjryqmkajthkeg`)
  - **Proje ID:** `soujohyvpvxaqsloyzyc` (`eu-west-1`, Postgres 17, `ACTIVE_HEALTHY`)
  - **Durum:** Bağlantı (handshake) başarılı; `public` şeması temiz. UI vitrini onaylandıktan sonra `architecture/01-supabase-schema-plan.md` içindeki RLS korumalı tablolar oluşturulup `@raw-data` envanteri aktarılacaktır.
- **Tasarım Kılavuzu:** `design-inspo/design-guidelines.md` (Varsayılan Sıcak Krem & Akademik Zümrüt + Tek Tık Derin Gece Zümrüdü Koyu Mod).

---

## 6. TESLİM EDİLECEK 13 EKRANLIK VİTRİN LİSTESİ
1. **Karşılama & Giriş** (Arma, Google/E-posta girişi, A1–C2 ve A1+, A2+, B1+, B2+, C1+ seviye seçimi)
2. **Ana Sayfa / Panel** (Kaldığın kitaba tek tık devam, günlük hedef, 300 saat seviye dinleme barı, Oxford ilerleme yüzdesi, mini Pomodoro)
3. **Kitap Stüdyosu — Adım 1** (Seviye & Ara Seviye, hedef sayfa/süre kaydırıcısı, tahmini ses dakikası)
4. **Kitap Stüdyosu — Adım 2** (Oxford/Rank/Phrasal Verb/Kayıtlı kelime seçimi + Gramer "Biliyorum / Hariç Tut" anahtarları)
5. **Kitap Stüdyosu — Adım 3** (Yazılı konu, canlı ses dalgalı Sesli Asistan mikrofonu, hazır ilgi alanları, Görselli/Yazı, görsel tarz kartları, kalite & sıklık)
6. **Kitap Stüdyosu — Adım 4** (Tahmini sayfa/ses özeti, kredi rozeti, üretim onayı + Free kullanıcı kredi duvarı önizlemesi)
7. **Etkileşimli Kitap Okuyucu** (Sayfa çevirme animasyonu + klavye okları, Manuel/Otomatik geçiş, öbek öbek fosforlu vurgu, 0.75x–2x hız, EN + bulanık/blur TR çift altyazı şeridi, önceki/tekrarla/sonraki cümle, Auto-Pause, Pomodoro)
8. **Sadece Sesli Kitap Modu** (Metin/görsel gizli, canlı ses dalgası / waveform dinleme ekranı)
9. **Tıkla-Gör Sözlük & Lexa AI Kartı** (Okumayı durduran "Breeze" estetikli alt kart: IPA + sesli telaffuz, EN/TR anlam, renkli Kök + Önek/Sonek/İç-ek ayrıştırması, frekans rankı, Lexa AI bağlam kutusu, örnekler, Oxford/Cambridge/Tureng tek satır linkler, Kaydet / Bilinen-Yeşil)
10. **Kelime, Phrasal Verb & Kayıt Merkezi** (Rank sıralı Oxford 3000–5000, Phrasal Verbs, Ek/Kök; Language Reactor renk durumları; "Seçili Kayıtlı Kelimelerden Yeni Hikâye Üret")
11. **Gramer Akademisi** (Özgün Lingozera `LG-01`–`LG-50` müfredatı, Biliyorum/Hariç Tut anahtarları, ders notları, gömülü Lingozera YouTube oynatıcı)
12. **Kütüphane & Kendi Metnini Yükleme** (Kitaplarım, Ücretsiz Vitrin, İsteğe Bağlı Topluluk Kütüphanesi + özel EPUB/PDF/Metin/Web makalesi yükleme)
13. **Profil, Kredi (Shopier), Tema & Yönetici Paneli** (Kredi bakiyesi & Shopier paketleri, Açık/Koyu mod & özel tema, okuma fontu seçici, hatırlatıcı önizlemesi, basit Admin vitrin kitabı & YouTube link ekleme)
- **Ek Gezinme Aracı:** Sağ alt köşede gizlenebilir **"Vitrin Gezgini (13 Ekran)"** hızlı geçiş paneli.
