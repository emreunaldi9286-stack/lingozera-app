# SOP 02 — `@raw-data` Klasörü Tam Veri Envanteri ve Aktarım Haritası

`@raw-data` klasöründeki **22 dosyanın tamamı** taranmış, içerik yapıları doğrulanmış ve veritabanı tablolarıyla eşleştirilmiştir. (Bu aşamada yalnızca envanter çıkarılmıştır; UI vitrin onayından sonra deterministik betiklerle Supabase'e aktarılacaktır.)

---

## 1. Özgün Lingozera Gramer Müfredatı (Birincil Müfredat Kaynağı)
| Dosya Adı | Boyut / Sayfa | İçerik Özeti | Hedef Tablo |
| :--- | :--- | :--- | :--- |
| `Lingozera Akademi İngilizce Gramer Müfredatı.pdf` | 181.6 KB (4 syf) | **50 Özgün Konu (`LG-01` – `LG-50`)**; 5 aşamaya ve ara seviyelere bölünmüş (`A1, A1+, A2, A2+, B1, B1+, B2, B2+, C1, C1+, C2`). Her konunun kodu, seviyesi, Türkçe başlığı ve kapsamı hazır. | `grammar_topics` |

> **Telif ve Marka Notu:** Klasörde ayrıca referans/kontrol amaçlı `ÖZER KİRAZ VİDEOLARI LİSTESİ.docx` (20.3 KB) ve `İngilizce özer kiraz tekra Kontorl Listesi.docx` (26.9 KB) bulunmaktadır. Uygulama arayüzünde ve veritabanında **yalnızca %100 özgün Lingozera Akademi Müfredatı (`LG-01` – `LG-50`)** ve Lingozera Akademi ders notları/videoları kullanılacaktır.

---

## 2. Oxford 3000 & 5000 ve Seviye-Rank Eşleştirme Verileri
| Dosya Adı | Boyut / Sayfa | İçerik Özeti | Hedef Tablo |
| :--- | :--- | :--- | :--- |
| `📊 Kelime Rankı ve Dil Seviyesi Eşleşmesi.docx` | 27.0 KB (4 syf) | 100'erlik bloklarla **Sıra 1 – 8000** seviye haritası: `1–500: A1`, `501–1000: A2`, `1001–3000: B1`, `3001–5000: B2`, `5001–8000: C1`. | `words_master` (Rank eşleştirme kuralı) |
| `The_Oxford_3000_by_CEFR_level.pdf` | 113.7 KB (12 syf) | CEFR seviyelerine (A1–B2) göre resmi Oxford 3000 kelime ve sözcük türü (`n., v., adj.`) listesi. | `words_master` |
| `American_Oxford_5000.pdf` | 88.2 KB (8 syf) | B2 ve C1 seviyeleri için ek 2000 ileri düzey Oxford 5000 kelimesi. | `words_master` |
| `Oxford_Lists_A1.pdf` *(ve kopyası `Oxford_Lists_A1 (1).pdf`)* | 335.2 KB (19 syf) | A1 kelimeleri + 3'lü Türkçe anlam sütunu (`Terms, Meanings, Meanings2, Meanings3`) ve sözcük türü kısaltmaları (`[i.], [f.], [s.], [zf.]`). | `words_master` *(kopya dosya tekilleştirilecek)* |
| `Oxford_Lists_A2.pdf` | 313.9 KB (18 syf) | A2 kelimeleri + 3'lü Türkçe anlam tablosu. | `words_master` |
| `Oxford_Lists_B1.pdf` & `OXFORD WORD LIST - B1.docx` | 298.8 KB / 232.3 KB | B1 kelimeleri; `.docx` sürümünde ek olarak **Emoji, 3 Türkçe anlam, En Yaygın İngilizce Tanım ve Tanımın Türkçe Çevirisi** mevcut. | `words_master` (`.docx` zengin alanları öncelikli) |
| `Oxford_Lists_B2.pdf` & `OXFORD WORD LIST – B2.docx` | 455.8 KB / 437.4 KB | B2 kelimeleri + Emoji, 3 Türkçe anlam, İngilizce tanım ve Türkçe tanım çevirisi. | `words_master` |
| `Oxford_Lists_C1.pdf` & `OXFORD WORD LIST - C1.docx` | 439.5 KB / 527.1 KB | C1 kelimeleri + Emoji, 3 Türkçe anlam, İngilizce tanım ve Türkçe tanım çevirisi. | `words_master` |
| `270+ Kapsamlı Duygu Listesi (Complete Feelings List).docx` | 76.6 KB (24 syf) | Hikâye atmosferi ve duygu dağarcığı için 270+ duygu kelimesi (3 Türkçe anlam + EN/TR açıklama). | `words_master` (`feelings_270` etiketiyle) |

---

## 3. Ek-Kök (Prefix / Suffix / Infix) ve Phrasal Verb Verileri
| Dosya Adı | Boyut / Sayfa | İçerik Özeti | Hedef Tablo |
| :--- | :--- | :--- | :--- |
| `AFFİXLER (PREFİX-SUFFİX) DEVASA TABLO.docx` | 137.2 KB (37 syf) | **Bölüm 1 (100 Temel Ek):** Önek ve sonekler (`PRE-`, `UN-`, `RE-`, `-ABLE`, `-AGE` vb.), Türkçe/İngilizce anlamları, 10'a kadar örnek kelime ve EN/TR örnek cümleler. | `affixes_master` |
| `75 Affix (Part 2) tablo.docx` *(ve `.pdf`)* | 57.7 KB / 371.5 KB | **Bölüm 2 (75 Tamamlayıcı Ek):** 24 kritik Prefix + 51 Suffix (isim, sıfat, fiil, zarf yapıcı ekler) ve örnek kelimeler. Sözlük pop-up kartındaki renkli ek/kök ayrıştırıcısını besler. | `affixes_master` |
| `Tüm 224 phrasal verb.docx` | 36.0 KB (14 syf) | **38 Gruba ayrılmış 224 Phrasal Verb** (`1/38 Account for` -> `38/38`) ve en yaygın Türkçe anlamları. | `phrasal_verbs_master` |
| `226 phrasel verb Hikayesi.docx` *(ve `.pdf`)* | 1689.2 KB / 666.8 KB (49 syf) | Phrasal verb'lerin bağlam içinde koyu vurgulu kullanıldığı B1 seviyesi destansı örnek hikâye (*The Cold Descent*). Ücretsiz vitrin kitabı ve örnek hikâye şablonu olarak değerlendirilebilir. | `books` (`showcase_free` vitrin örneği) |
