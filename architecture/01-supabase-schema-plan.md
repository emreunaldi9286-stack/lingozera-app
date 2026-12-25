# SOP 01 — Supabase Veritabanı Şema ve RLS Güvenlik Planı

> **Hedef Proje:** `soujohyvpvxaqsloyzyc` (`Lingozera` Organizasyonu, `eu-west-1`, Postgres 17)  
> **Durum:** Tasarım aşaması (UI-First Görsel Vitrin onaylanana kadar canlı veritabanına yazılmaz).

---

## 1. Temel Güvenlik İlkeleri (Supabase Best Practices)
1. `public` şemasındaki **her tabloda RLS (Row-Level Security) zorunlu olarak açık** olacaktır.
2. Yetkilendirme kararlarında kullanıcı tarafından değiştirilebilen `user_metadata` **asla kullanılmayacak**; yönetici (`admin`) yetkisi yalnızca sunucu/veritabanı kontrollü `app_metadata` veya korumalı rol tablosu üzerinden doğrulanacaktır.
3. Politikalar kullanımdan kaldırılan `auth.role()` yerine doğrudan `TO authenticated` / `TO anon` hedefleriyle ve `(select auth.uid()) = user_id` performans kalıbıyla yazılacaktır.
4. Tüm `UPDATE` politikalarında hem `USING` hem de `WITH CHECK` şartı yer alacaktır.
5. Kredi bakiyesi kullanıcı tarafından istemciden doğrudan güncellenemez; yalnızca atomik veritabanı fonksiyonu ve doğrulanmış Shopier sipariş kaydı ile değişir.

---

## 2. Tablo Mimarisi (13 Tablo)

### A. Kullanıcı ve Kredi Yönetimi
1. **`profiles`**
   - `id` (`uuid`, PK, `auth.users.id` referansı)
   - `display_name` (`text`), `current_cefr_level` (`text` — `A1`, `A1+`, `A2`, `A2+`, `B1`, `B1+`, `B2`, `B2+`, `C1`, `C1+`, `C2`)
   - `credit_balance` (`integer`, varsayılan `0`, `CHECK (credit_balance >= 0)`)
   - `daily_goal_minutes` (`integer`, varsayılan `30`), `level_listening_seconds` (`bigint`, varsayılan `0` — 300 saat hedefi için)
   - `preferred_theme` (`text` — `light`, `dark`, özel tema kodu), `preferred_reader_font` (`text` — varsayılan `Literata`)
   - `reminder_time` (`time`), `created_at`, `updated_at`
2. **`credit_ledger`** *(Salt-okunur kredi hareket defteri)*
   - `id` (`uuid`, PK), `user_id` (`uuid`, FK -> `profiles.id`, indekslenmiş)
   - `delta` (`integer` — ör. `+20` yükleme, `-1` / `-2` / `-4` kitap üretimi)
   - `reason` (`text` — `shopier_purchase`, `book_generation`, `lexa_ai_pack`, `refund`)
   - `reference_id` (`uuid`), `created_at`
3. **`shopier_orders`**
   - `id` (`uuid`, PK), `user_id` (`uuid`, FK), `package_code` (`text`), `credits_amount` (`integer`), `price_try` (`numeric(10,2)`), `shopier_order_id` (`text`, unique), `status` (`text`), `created_at`

### B. Ana Dil Veri Havuzu (`@raw-data` Kaynaklı — Herkese Okuma Açık, Yazma Sadece Admin)
4. **`words_master`** *(Oxford 3000–5000 + Duygu Kelimeleri + Rank 1–8000)*
   - `id` (`bigint`, PK), `headword` (`text`), `pos` (`text`), `cefr_level` (`text`), `frequency_rank` (`integer`, indekslenmiş)
   - `ipa` (`text`), `meanings_tr` (`text[]`), `definition_en` (`text`), `definition_tr` (`text`), `emoji` (`text`)
   - `root_word` (`text`), `prefix_code` (`text`), `suffix_code` (`text`), `infix_note` (`text`), `source_list` (`text` — `oxford_3000`, `oxford_5000`, `feelings_270`)
5. **`affixes_master`** *(100 + 75 Önek / Sonek / İç-ek Havuzu)*
   - `id` (`bigint`, PK), `affix` (`text`), `affix_type` (`text` — `prefix`, `suffix`, `infix`), `meaning_tr` (`text`), `meaning_en` (`text`), `examples` (`text[]`), `example_sentence_en` (`text`), `example_sentence_tr` (`text`)
6. **`phrasal_verbs_master`** *(38 Grup / 224+ Phrasal Verb)*
   - `id` (`bigint`, PK), `group_no` (`integer`), `verb` (`text`), `meaning_tr` (`text`), `separable` (`boolean`), `cefr_level` (`text`), `example_en` (`text`), `example_tr` (`text`)
7. **`grammar_topics`** *(Özgün Lingozera Müfredatı `LG-01` – `LG-50`)*
   - `id` (`bigint`, PK), `code` (`text`, unique — `LG-01`..`LG-50`), `cefr_level` (`text` — `A1`..`C2`), `stage_number` (`integer` 1..5)
   - `title_tr` (`text`), `scope_summary_tr` (`text`), `lesson_notes_md` (`text`), `youtube_url` (`text`), `sort_order` (`integer`)

### C. Kullanıcı Dil Hafızası (Kişiselleştirme Motorunun Kalbi)
8. **`user_word_progress`**
   - `id` (`uuid`, PK), `user_id` (`uuid`, FK), `item_type` (`text` — `word`, `phrasal_verb`, `affix`), `item_id` (`bigint`)
   - `status` (`text` — `unknown`, `learning`, `known`, `ignored`), `saved_for_story` (`boolean`), `updated_at`
   - `UNIQUE (user_id, item_type, item_id)`
9. **`user_grammar_progress`**
   - `id` (`uuid`, PK), `user_id` (`uuid`, FK), `grammar_code` (`text`, FK -> `grammar_topics.code`)
   - `is_known` (`boolean`, varsayılan `false`), `exclude_from_stories` (`boolean`, varsayılan `false`), `updated_at`
   - `UNIQUE (user_id, grammar_code)`

### D. Kitaplar, Okuyucu, Kütüphane ve Çalışma Takibi
10. **`books`**
    - `id` (`uuid`, PK), `owner_id` (`uuid`, FK, vitrin kitaplarında `null`), `visibility` (`text` — `private`, `showcase_free`, `community_opt_in`)
    - `title` (`text`), `cefr_level` (`text`), `topic_prompt` (`text`), `visual_mode` (`text` — `text_only`, `low_visual`, `rich_visual`), `art_style` (`text`)
    - `total_pages` (`integer`), `estimated_audio_seconds` (`integer`), `credits_spent` (`integer`)
    - `included_word_ids` (`bigint[]`), `excluded_grammar_codes` (`text[]`), `cover_image_url` (`text`), `created_at`
11. **`book_pages`**
    - `id` (`uuid`, PK), `book_id` (`uuid`, FK, indekslenmiş), `page_number` (`integer`)
    - `illustration_url` (`text`), `audio_url` (`text`)
    - `sentences_json` (`jsonb` — her cümle için `en`, `tr`, `start_ms`, `end_ms` ve öbek/chunk zamanlamaları `chunks: [{text, start_ms, end_ms}]`)
12. **`user_uploads`** *(Sadece kullanıcının kendisine özel metin/EPUB/PDF/makale yüklemeleri)*
    - `id` (`uuid`, PK), `user_id` (`uuid`, FK — katı özel RLS, topluluğa kapalı), `title` (`text`), `source_type` (`text` — `text`, `epub`, `pdf`, `article`), `parsed_pages_json` (`jsonb`), `created_at`
13. **`reading_sessions`** *(Günlük hedef, Pomodoro ve 300 saat seviye dinleme kaydı)*
    - `id` (`uuid`, PK), `user_id` (`uuid`, FK), `book_id` (`uuid`, nullable), `upload_id` (`uuid`, nullable)
    - `last_page` (`integer`), `reading_seconds` (`integer`), `listening_seconds` (`integer`), `pomodoro_count` (`integer`), `cefr_level_at_session` (`text`), `session_date` (`date`)
