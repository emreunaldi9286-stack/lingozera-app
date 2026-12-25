# SOP 00 — Üç Katmanlı Sistem Mimarisi ve Zero-Burn Güvenlik Duvarı

## 1. Amaç
Lingozera Akademi (LingoLab), yapay zekâ çıktılarının tahmin edilemezliğini ortadan kaldırmak ve **sıfır gereksiz maliyet (Zero-Burn)** ilkesini korumak için iş kurallarını, yönlendirme kararlarını ve deterministik veri işleme araçlarını birbirinden kesin çizgilerle ayırır.

---

## 2. Üç Katmanlı Güvenilirlik Modeli

```
┌─────────────────────────────────────────────────────────────────┐
│ KATMAN 1: MARKDOWN SOP KURALLARI (architecture/*.md)            │
│ "Ne yapılacak, hangi sınırlar asla aşılmayacak?"                │
└───────────────────────────────┬─────────────────────────────────┘
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│ KATMAN 2: YÖNLENDİRME VE KARAR KATMANI (App Router / Services)  │
│ Yetki kontrolü, Free/Paid duvarı, kredi doğrulaması, durum akışı│
└───────────────────────────────┬─────────────────────────────────┘
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│ KATMAN 3: DETERMİNİSTİK ARAÇLAR (tools/* & Veri İşleyiciler)    │
│ Ham veri ayrıştırma, kredi hesaplama, öbek (chunk) bölme, filtre│
└─────────────────────────────────────────────────────────────────┘
```

### Katman 1: Markdown SOP Kuralları (`architecture/`)
- Her ekranın, veritabanı tablosunun ve üretim akışının yazılı kural kitabıdır.
- İş kuralı değiştiğinde önce ilgili SOP dosyası güncellenir, ardından kod buna göre uyarlanır.

### Katman 2: Yönlendirme Katmanı (Routing & Guardrails)
- Kullanıcının plan durumunu ve kredi bakiyesini kontrol eder.
- **Katı Free Duvarı:** Kullanıcının kredisi `0` ise veya Free plandaysa, Kitap Stüdyosu 4. Adım onay butonunda harici hiçbir üretim motorunu tetiklemez; doğrudan Shopier kredi paket önizlemesini açar.
- **Zero-Burn Kilidi:** `NEXT_PUBLIC_PROTOTYPE_MODE=true` olduğu sürece sistem %100 yerel örnek verilerle ve tarayıcı içi simülasyonla çalışır (**0 TL maliyet**).

### Katman 3: Deterministik Araçlar (`tools/`)
- `@raw-data` içindeki `.pdf` ve `.docx` dosyalarını temizleyip standart JSON / SQL kayıtlarına dönüştüren betikler.
- Kitap metnini doğal okuma öbeklerine (anlamlı 3–6 kelimelik chunk'lara) bölen deterministik metin bölücü.
- Seçilen sayfa sayısı ve görsel sıklığına göre harcanacak krediyi (`1`, `2` veya `4` kredi) hatasız hesaplayan fiyatlandırma fonksiyonu.

---

## 3. Hata Yönetimi ve Kendi Kendini İyileştirme (Self-Annealing)
1. Kredi düşümü gerektiren hiçbir işlem, üretim başarılı olmadan kalıcı olarak bakiyeyi yakmaz (atomik işlem / başarısız üretimde otomatik kredi iadesi).
2. Tarayıcı seslendirmesi (Free kullanıcı kendi metnini okurken) cihazda İngilizce ses paketi bulamazsa sessizce metin/öbek zamanlayıcı moduna düşer ve kullanıcıya anlaşılır Türkçe bilgi verir.
