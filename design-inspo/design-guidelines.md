# Lingozera Akademi (LingoLab) — Resmi Tasarım Anayasası (Ferrari Seviyesi: Sıvı Cam & Zümrüt/Altın Glow)

Bu belge, **Lingozera Akademi** uygulamasının 13 ekranının tamamında tavizsiz uygulanacak **Çift Temalı Sıvı Cam (Liquid Glass)** mimarisini, ışık/parlama (glow) fiziğini, tipografi hiyerarşisini, 60fps hareket kurallarını ve `@design-inspo` içindeki **41 görsel/video referansının** birebir uyarlama standartlarını tanımlar.

---

## 1. TASARIM FELSEFESİ: FİZİKSEL SIVI CAM VE AKADEMİK PRESTİJ
- **Düz Kutu Yasağı:** Hiçbir kart, buton, anahtar (switch) veya ilerleme çubuğu düz beyaz (`#FFFFFF`) ya da düz koyu yeşil boyalı kutu olarak çizilemez. Her yüzeyin **arka plan ışığını kıran buzlu cam derinliği (`backdrop-blur`), üst kristal ışık yansıması (specular highlight), ince kırılım çerçevesi ve alt renkli derinlik gölgesi (caustic shadow)** bulunur.
- **Çift Temada Eşit "Ferrari" Kalitesi:**
  1. **Aydınlık Mod — İnci & Şampanya Sıvı Cam (`#FAF7F0` Sıcak Krem):** Arka planda yumuşak şampanya altını ve su zümrüdü atmosferik ışık havuzları yer alır (`Cancellations - GymForce.mp4`). Üzerindeki kartlar yarı saydam inci buzlu camdır (`crafted by Needle.jpg`); üst kenarlarında parlak beyaz-altın kristal kırılım çizgisi, altlarında ise havada süzülme hissi veren yumuşak zümrüt/kehribar gölge bulunur.
  2. **Karanlık Mod — Biyolüminesan Gece Zümrüdü (`#072A1B`):** Arka planda derin zümrüt ve altın nebula ışık halkaları bulunur. Kartlar ışığı yumuşatarak geçiren koyu zümrüt kristal camdır; köşelerinden sızan ince altın/zümrüt kenar ışığı (`FitMind AI.png`) ve önemli bileşenlerde canlı hareket eden ışık hüzmesi (`Traveling Light.mp4`) taşır.
- **Yüksek Okunabilirlik & 60fps Akıcılık Garantisi:** Cam ve ışık efektleri metin okunabilirliğini asla düşürmez (tüm gövde ve başlık metinlerinde yüksek kontrast korunur). Animasyonlar yalnızca ekran kartı dostu (`transform`, `opacity`) katmanlarla telefonlarda takılmadan 60fps çalışır.

---

## 2. RENK VE IŞIK SİSTEMİ (COLOR & LIGHT TOKENS)

### A. Aydınlık Mod — İnci & Şampanya Sıvı Cam (Varsayılan)
| Rol | Değer / Katman | Kullanım Yeri |
| :--- | :--- | :--- |
| **Ana Zemin** | `#FAF7F0` | Göz yormayan Sıcak Krem ana sahne zemini |
| **Arka Plan Işık Havuzları** | `rgba(218, 176, 78, 0.17)` & `rgba(16, 185, 129, 0.11)` | Cam kartların arkasında kırılım yaratan şampanya altını ve su zümrüdü bulutlar |
| **İnci Cam Kart** | `rgba(255, 255, 255, 0.78)` + `blur(22px)` | 3B kalınlıklı, üst iç kenarı parlak (`inset 0 1.5px 0 #FFF`) yarı saydam kartlar |
| **Kristal Kenarlık** | `rgba(200, 155, 43, 0.34)` / `rgba(11, 79, 50, 0.14)` | İnce kırılımlı şampanya-taş cam konturu |
| **Ana Marka Rengi** | `#0B4F32` (Akademik Zümrüt) | Birincil aksiyonlar, aktif kapsüller, yüksek kontrastlı vurgular |
| **Prestij Altını (Metin / İkon)** | `#9A6B10` (Metin) / `#C89B2B` (Çerçeve & Rozet) | Aydınlık zeminde net okunan koyu altın etiketler ve parlak altın mühürler |
| **Ana Metin** | `#13221B` | Koyu Zümrüt-Siyah — en yüksek okuma netliği |
| **İkincil Metin** | `#4A5550` | Yardımcı açıklamalar, alt etiketler ve pasif kontroller |

### B. Karanlık Mod — Derin Gece Zümrüdü & Kristal Glow (Tek Tık Geçiş)
| Rol | Değer / Katman | Kullanım Yeri |
| :--- | :--- | :--- |
| **Ana Zemin** | `#072A1B` | Derin Gece Zümrüdü uygulama sahnesi |
| **Nebula Işık Havuzları** | `rgba(16, 185, 129, 0.20)` & `rgba(226, 193, 90, 0.14)` | Camın altında nefes alan biyolüminesan zümrüt ve altın ışık halkaları |
| **Zümrüt Kristal Cam Kart** | `rgba(13, 52, 35, 0.68)` + `blur(24px)` | Üst kenarı kristal yansımalı (`rgba(255,255,255,0.20)`), köşe ışıklı koyu cam |
| **Altın / Zümrüt Rim-Light** | `rgba(226, 193, 90, 0.28)` & `rgba(16, 185, 129, 0.32)` | Kart çerçeveleri, Breeze sözlük levhası ve aktif odak halkaları |
| **Canlı Zümrüt Vurgu** | `#10B981` → `#34D399` | Aktif kontroller, ses dalgaları, sıvı dolum barları ve lazer kenar ışığı |
| **Parlak Altın Vurgu** | `#E2C15A` → `#FACC15` | Kalkan arması, kredi mühürleri, yıldız uçlu (`✦`) kadranlar ve IPA kapsülü |
| **Ana Metin** | `#FAF7F0` | Sıcak Krem yüksek kontrastlı ana metin |
| **İkincil Metin** | `#B4D0C2` | Göz yormayan yumuşak adaçayı-zümrüt yardımcı metin |

### C. 5 Renkli Değiştirilebilir Sıvı Cam Öbek Fosforu (Ekran 7)
Okuyucuda ses ilerledikçe kelime öbeklerinin (chunk) üzerinde kayan yarı saydam ışıklı cam vurgu (`Free tools that built You a $100K business.jpg` mücevher cam estetiği):
1. **Sıcak Bal Altını** (Varsayılan akademik fosfor — `#FEF3C7` / `rgba(250, 204, 21, 0.24)`)
2. **Zümrüt Kristali** (`rgba(16, 185, 129, 0.22)`)
3. **Buz Safiri** (`rgba(56, 189, 248, 0.22)`)
4. **Gül Kuvars** (`rgba(244, 114, 182, 0.22)`)
5. **Minimal Alt Lazer Çizgisi** (Arka planı boyamadan yalnızca aktif öbeğin altında `Traveling Light` gibi kayan altın-zümrüt ışık çizgisi)

### D. Kelime Takip Durumları (Language Reactor Standardı)
- **Bilinmeyen (Yeni):** Buzlu Taş / Krem kapsül
- **Öğreniliyor (Kaydedilen):** İçten aydınlatmalı Kehribar / Altın cam kapsül
- **Bilinen (Yeşil):** İçten aydınlatmalı Zümrüt Kristali cam kapsül
- **Yoksay (Ignore):** Yarı saydam soluk cam etiket

---

## 3. TİPOGRAFİ SİSTEMİ
1. **Akademik Prestij Başlıklar (`Playfair Display` / `Lora`):** Marka başlıkları, ekran ana başlıkları, kitap kapakları ve Breeze kelime başlığı.
2. **Modern Arayüz & Kontroller (`Plus Jakarta Sans`):** Tüm sıvı cam butonlar, menüler, kadranlar, istatistik sayaçları ve gramer rozetleri.
3. **Edebi Kitap Okuma Metni (`Literata` varsayılan):** Okuyucuda geniş kenar boşlukları, `1.8–2.0` ferah satır aralığı ve anlık `A- / A+` boyut kontrolü ile sunulur (`Literata`, `Lora`, `Playfair Display`, `Plus Jakarta Sans` seçilebilir).

---

## 4. KABUK, MENÜ VE İMZA BİLEŞEN STANDARTLARI (`@design-inspo` 41 Referans Sentezi)

1. **Navigasyon Kabuğu:**
   - **Masaüstü Daraltılabilir Cam Yan Menü (`Imagens de movimento.mp4` + `Black and light purple app icons.jpg`):** Tek tıkla tam genişlik (`276px`) ile ince ikon şeridi (`84px`) arasında yay (spring) fiziğiyle kayar. Aktif sekme cam yüzeyden hafifçe yükselir ve sol kenarında zümrüt/altın ışık çizgisi taşır.
   - **Mobil Yüzer Kapsül Alt Menü + Hızlı `+` Küresi (`Music Player App Design` + `Aurora Music`):** Ekranın alt kenarından kopuk yüzer buzlu cam kapsül; aktif sekme genişleyip ışıklı kapsüle dönüşür, sağ yanında ayrı yuvarlak `+` hızlı hikâye üretim küresi bulunur.
2. **Karşılama, Kalkan Arması ve Doğrulama Sahnesi (Ekran 1):**
   - *Referanslar:* `lv_0_20261215134429.jpg`, `lv_0_20261215133919.jpg`, `Form Design.png`, `Подтверждение почты.mp4`.
   - Merkezden yayılan altın-zümrüt ışık halesi, astronomik küre/yıldız çizgileri ve çift çizgili altın köşebentler içinde defne çelenkli **Lingozera Akademi Kalkan Arması**; tepe spot ışıklı buzlu cam giriş kartı, içe gömülü cam metin kutuları, sağ uçta parlayan geçiş oku ve sırayla ışıklanan 4 haneli doğrulama kutuları.
3. **Canlı Panel, Traveling Light, Sıvı Barlar ve Tam Kontrollü Pomodoro (Ekran 2):**
   - *Referanslar:* `Traveling Light.mp4`, `Sometimes you look at a website...mp4`, `Music & Podcast App Design`, `Зарядка устройства.mp4`, `Progress bar concepts.png`, `Flowline Calendar.mp4`, `FitMind AI.png`.
   - Kenarında kesintisiz zümrüt-altın lazer ışığı dolaşan *"Kaldığın Kitaba Devam Et"* vitrin kartı + 3B kitap kapağı derinliği.
   - Ön ucundan ileriye ışık hüzmesi vuran **sıvı ışık dolgulu 300 Saat Seviye Dinleme Barı** ve **Günlük Hedef Barı** + sıfırdan hedefe sayarak yükselen (`count-up`) rakamlar.
   - Ucu 4 köşeli parlayan yıldızla (`✦`) biten **Oxford 3000–5000 Kelime Hakimiyet Kadranı**.
   - **24 Işıklı Kapsül Dilimli Tam Kontrollü Akıllı Pomodoro:** Çalışma (5–90 dk), kısa mola (3–20 dk), uzun mola (10–45 dk), uzun mola döngüsü, tek tık hazır kapsüller (`25/5`, `50/10`, `15/3`) ve açık olan kitabın kalan süresini otomatik hesaplayıp kuran **"Kitapla Eşitle"** sıvı cam anahtarı.
   - 7 günlük onaylı çalışma serisi halkaları + üzerine gelince buzlu cam detay balonu açan ışıklı noktalı mini takvim ve sol kenarı dikey ışıklı **Lexa AI Günlük Çalışma Önerisi** kartı.
4. **Kitap Stüdyosu, Sesli Asistan Küresi ve Üretim Şovu (Ekran 3–6):**
   - Işıklı `01 → 02 → 03 → 04` enerji hattı (`Gamify your retention.jpg`), içi ışıkla dolan kalın cam kaydırıcı, kayar cam yastıklı sekmeler (`Интерактивный график.mp4`), nefes alan 3B enerji küresi (`Energy.mp4`) + ipek tül ses dalgası (`AI Voice Assistant.png`), altın ışık akışlı üretim birleşimi (`Dış tasarım.mp4`) ve yıldızlı yeşil ışık dalgalı kredi onayı (`Разработка приложений.mp4`).
5. **Zen Kitap Okuyucu, Sesli Waveform ve Birebir "Breeze" Sözlük Kartı (Ekran 7–9):**
   - Tek ince yüzer cam kontrol şeridi, içi sıvı ışıklı Play küresi (`Neon overlays for edits.jpg`), ferah sayfa düzeni, 5 renkli cam fosfor, kapak renklerini cama yayan altın-zümrüt ses dalgalı Ekran 8 (`Aesthetic music app cover.jpg`, `Iphone6 music app design.jpg`) ve yamuk üst tablalı, çeyrek daire köşe yaylı, yıldız (`✦`) mühürlü birebir **Breeze** cam sözlük kartı (`1797404616503.png` / `.jpg`).
6. **Kelime Eğrisi, Sinema Çekmeceli Gramer, 3B Cover-Flow Kütüphane ve Shopier/Admin (Ekran 10–13):**
   - Zümrüt sisli Rank 1–8000 gelişim eğrisi (`Pin on Visual design - UI.jpg`), Gramer Akademisinde ders notlarını ferahlatan tek tuşla açılır/kapanır **"🎬 Ders Videosunu Göster / Gizle"** sıvı cam sinema çekmecesi, Kütüphanede 3B yelpaze (`Cover-Flow`, `Desain grafis.jpg`) vitrin rafı, Profilde altıgen dil kasları radarı (`Solo leveling.png`) ve yıldızlı zümrüt ışık dalgasıyla onaylanan Shopier kredi paketleri.

---

## 5. ERGONOMİ VE ERİŞİLEBİLİRLİK KURALLARI
- **Dokunma Alanları:** Tüm mobil butonlar, sekme ikonları ve tıklanabilir kelimeler en az `44px` dokunma alanına sahiptir.
- **Vitrin Gezgini (13 Ekran):** Sağ alt köşede mobil yüzer kapsül menünün üstünde (`bottom-[88px] md:bottom-5`), istenildiğinde tek tıkla küçültülüp gizlenebilen Sıvı Cam **"Vitrin Gezgini (1/13)"** hızlı geçiş aracı yer alır.
