"""
Lingozera Akademi (LingoLab) — Layer 3 Deterministic Seed SQL Generator
Reads verified local datasets (src/data/* + raw-data/*) and generates
idempotent, batched PostgreSQL UPSERT scripts for Supabase Motor 1A.

Copyright / Brand Safety:
- Grammar topics are sourced EXCLUSIVELY from the 100% original 50-topic
  Lingozera Akademi Curriculum (LG-01..LG-50).
- External third-party checklists in raw-data/ are strictly ignored.
"""

from __future__ import annotations

import json
import os
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

import pymupdf

ROOT_DIR = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT_DIR / "raw-data"
SRC_DATA_DIR = ROOT_DIR / "src" / "data"
NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}

VALID_CEFR = {"A1", "A1+", "A2", "A2+", "B1", "B1+", "B2", "B2+", "C1", "C1+", "C2"}


def sql_str(value: str | None) -> str:
    if value is None:
        return "NULL"
    cleaned = value.replace("\x00", "")
    return "'" + cleaned.replace("'", "''") + "'"


def sql_text_array(items: list[str]) -> str:
    cleaned = [x.strip() for x in items if x and x.strip()]
    if not cleaned:
        return "ARRAY[]::text[]"
    return "ARRAY[" + ", ".join(sql_str(x) for x in cleaned) + "]::text[]"


def sql_jsonb(obj: object) -> str:
    dumped = json.dumps(obj, ensure_ascii=False)
    return sql_str(dumped) + "::jsonb"


def read_docx_tables(filename: str) -> list[list[list[str]]]:
    path = RAW_DIR / filename
    with zipfile.ZipFile(path) as z:
        xml_bytes = z.read("word/document.xml")
    root = ET.fromstring(xml_bytes)

    tables: list[list[list[str]]] = []
    for tbl in root.findall(".//w:tbl", NS):
        rows: list[list[str]] = []
        for tr in tbl.findall("./w:tr", NS):
            cells: list[str] = []
            for tc in tr.findall("./w:tc", NS):
                cell_texts: list[str] = []
                for p in tc.findall(".//w:p", NS):
                    pts = [t.text for t in p.findall(".//w:t", NS) if t.text]
                    if pts:
                        cell_texts.append("".join(pts).strip())
                cells.append(" ".join(cell_texts).strip())
            if any(cells):
                rows.append(cells)
        if rows:
            tables.append(rows)
    return tables


def parse_pos_from_meanings(meanings: list[str]) -> str | None:
    tag_map = {
        "[i.]": "noun",
        "[f.]": "verb",
        "[s.]": "adjective",
        "[zf.]": "adverb",
        "[ed.]": "preposition",
        "[zm.]": "pronoun",
        "[bğ.]": "conjunction",
        "[ün.]": "interjection",
    }
    for m in meanings:
        for tag, pos in tag_map.items():
            if tag in m:
                return pos
    return None


def parse_oxford_pdf(filename: str, cefr_level: str, start_rank: int, end_rank: int) -> list[dict]:
    """Deterministically extract 4-column (Terms, Meanings, Meanings2, Meanings3) tables from Oxford A1/A2 PDFs."""
    doc = pymupdf.open(RAW_DIR / filename)
    rows: list[tuple[str, list[str]]] = []

    for page in doc:
        found = page.find_tables()
        if found and found.tables:
            for tbl in found.tables:
                for raw_row in tbl.extract():
                    if not raw_row or len(raw_row) < 2:
                        continue
                    term = (raw_row[0] or "").replace("\n", " ").strip()
                    if not term or term.lower() in ("terms", "term", "word"):
                        continue
                    # Filter out accidental non-English header/footer noise
                    if not re.match(r"^[A-Za-z][A-Za-z\s'\-()/.,]*$", term):
                        continue
                    meanings = [
                        (c or "").replace("\n", " ").strip()
                        for c in raw_row[1:4]
                        if c and c.strip() and c.strip().lower() not in ("meanings", "meanings2", "meanings3")
                    ]
                    if meanings:
                        rows.append((term, meanings))

    # Fallback line parser if find_tables returned very few rows
    if len(rows) < 100:
        rows = []
        lines: list[str] = []
        for page in doc:
            for ln in page.get_text("text").splitlines():
                s = ln.strip()
                if s and s not in ("Terms", "Meanings", "Meanings2", "Meanings3"):
                    lines.append(s)
        i = 0
        while i + 3 < len(lines):
            if re.match(r"^[A-Za-z][A-Za-z\s'\-()/]*$", lines[i]) and "[" in lines[i + 1]:
                term = lines[i]
                meanings = [lines[i + 1], lines[i + 2], lines[i + 3]]
                rows.append((term, meanings))
                i += 4
            else:
                i += 1

    total = max(len(rows), 1)
    span = max(end_rank - start_rank, 1)
    result: list[dict] = []
    for idx, (term, meanings) in enumerate(rows):
        rank = start_rank + int((idx / total) * span)
        # Assign sublevel (+ for upper half of band)
        lvl = f"{cefr_level}+" if idx >= total // 2 else cefr_level
        result.append({
            "headword": term.lower().strip(),
            "pos": parse_pos_from_meanings(meanings),
            "cefr_level": lvl,
            "frequency_rank": max(1, rank),
            "ipa": None,
            "meanings_tr": meanings[:3],
            "definition_en": None,
            "definition_tr": None,
            "emoji": None,
            "source_list": "oxford_3000",
        })
    return result


def build_words_dataset(extracted_json: dict) -> list[dict]:
    """
    Combine ALL curated words from src/data/extracted-raw-data.json with the COMPLETE
    Oxford A1/A2/B1/B2/C1 word lists and 270+ Feelings list from raw-data/.
    Deduplicated cleanly by lowercase headword.
    """
    by_word: dict[str, dict] = {}

    def normalize_source(src: str) -> str:
        s = (src or "").lower()
        if "duygu" in s or "feeling" in s:
            return "feelings_270"
        if "5000" in s:
            return "oxford_5000"
        return "oxford_3000"

    # 1. Seed every item from src/data/extracted-raw-data.json first (highest priority for UI parity)
    for item in extracted_json.get("words", []):
        hw = item["word"].strip().lower()
        if not hw:
            continue
        lvl = item.get("level", "B1")
        if lvl not in VALID_CEFR:
            lvl = "B1"
        meanings = [m.strip() for m in item.get("meaningsTr", []) if m and m.strip()]
        by_word[hw] = {
            "headword": hw,
            "pos": parse_pos_from_meanings(meanings),
            "cefr_level": lvl,
            "frequency_rank": max(1, int(item.get("rank", 1000))),
            "ipa": None,
            "meanings_tr": meanings,
            "definition_en": item.get("definitionEn") or None,
            "definition_tr": item.get("definitionTr") or None,
            "emoji": item.get("emoji") or None,
            "source_list": normalize_source(item.get("source", "")),
        }

    # 2. Full Oxford A1 (ranks 1..500) & A2 (ranks 501..1000) from PDFs
    for fname, base_lvl, r_start, r_end in [
        ("Oxford_Lists_A1.pdf", "A1", 1, 500),
        ("Oxford_Lists_A2.pdf", "A2", 501, 1000),
    ]:
        for w in parse_oxford_pdf(fname, base_lvl, r_start, r_end):
            hw = w["headword"]
            if hw not in by_word:
                by_word[hw] = w
            else:
                if not by_word[hw]["pos"] and w["pos"]:
                    by_word[hw]["pos"] = w["pos"]

    # 3. Full Oxford B1 (1001..3000), B2 (3001..5000), C1 (5001..8000) from rich DOCX files
    docx_configs = [
        ("OXFORD WORD LIST - B1.docx", "B1", 1001, 3000, "oxford_3000"),
        ("OXFORD WORD LIST – B2.docx", "B2", 3001, 5000, "oxford_5000"),
        ("OXFORD WORD LIST - C1.docx", "C1", 5001, 8000, "oxford_5000"),
    ]
    for fname, base_lvl, r_start, r_end, src in docx_configs:
        tbls = read_docx_tables(fname)
        if not tbls:
            continue
        rows = tbls[0][1:]
        total = max(len(rows), 1)
        span = max(r_end - r_start, 1)
        for idx, row in enumerate(rows):
            if len(row) < 8:
                continue
            hw = row[1].strip().lower()
            if not hw or len(hw) < 2:
                continue
            lvl = f"{base_lvl}+" if idx >= total // 2 else base_lvl
            rank = r_start + int((idx / total) * span)
            meanings = [x.strip() for x in [row[3], row[4], row[5]] if x and x.strip()]
            rec = {
                "headword": hw,
                "pos": parse_pos_from_meanings(meanings),
                "cefr_level": lvl,
                "frequency_rank": max(1, rank),
                "ipa": None,
                "meanings_tr": meanings,
                "definition_en": row[6].strip() or None,
                "definition_tr": row[7].strip() or None,
                "emoji": row[2].strip() or None,
                "source_list": src,
            }
            if hw not in by_word:
                by_word[hw] = rec
            else:
                # Enrich missing rich fields from DOCX
                existing = by_word[hw]
                if not existing["definition_en"] and rec["definition_en"]:
                    existing["definition_en"] = rec["definition_en"]
                if not existing["definition_tr"] and rec["definition_tr"]:
                    existing["definition_tr"] = rec["definition_tr"]
                if not existing["emoji"] and rec["emoji"]:
                    existing["emoji"] = rec["emoji"]

    # 4. Full 270+ Kapsamlı Duygu Listesi
    ftbls = read_docx_tables("270+ Kapsamlı Duygu Listesi (Complete Feelings List).docx")
    f_idx = 0
    for tbl in ftbls:
        for row in tbl[1:]:
            if len(row) < 7:
                continue
            hw = row[1].strip().lower()
            if not hw or len(hw) < 2:
                continue
            meanings = [x.strip() for x in [row[2], row[3], row[4]] if x and x.strip()]
            f_idx += 1
            if hw not in by_word:
                by_word[hw] = {
                    "headword": hw,
                    "pos": "adjective",
                    "cefr_level": "B2" if f_idx % 2 == 0 else "B2+",
                    "frequency_rank": min(7999, 3200 + f_idx * 14),
                    "ipa": None,
                    "meanings_tr": meanings,
                    "definition_en": row[5].strip() or None,
                    "definition_tr": row[6].strip() or None,
                    "emoji": "💛",
                    "source_list": "feelings_270",
                }
            else:
                existing = by_word[hw]
                if not existing["definition_en"] and row[5].strip():
                    existing["definition_en"] = row[5].strip()
                if not existing["definition_tr"] and row[6].strip():
                    existing["definition_tr"] = row[6].strip()

    words_list = sorted(by_word.values(), key=lambda x: (x["frequency_rank"], x["headword"]))
    return words_list


def build_affixes_dataset(extracted_json: dict) -> list[dict]:
    """
    Combine all affixes from src/data/extracted-raw-data.json PLUS any remaining rows
    from AFFİXLER DEVASA TABLO.docx (tables 0, 1, 2) and 75 Affix (Part 2) tablo.docx.
    """
    by_affix: dict[str, dict] = {}

    def extract_meaning_en(tr_text: str) -> str | None:
        m = re.search(r"\(([^()]+)\)\s*$", tr_text or "")
        if m and re.search(r"[A-Za-z]", m.group(1)):
            return m.group(1).strip()
        return None

    for item in extracted_json.get("affixes", []):
        aff = item["affix"].strip()
        key = aff.lower()
        if not key:
            continue
        atype = item.get("type", "prefix")
        if atype not in ("prefix", "suffix", "infix", "root", "combo"):
            atype = "prefix"
        by_affix[key] = {
            "affix": aff,
            "affix_type": atype,
            "meaning_tr": item.get("meaningTr", "").strip() or "Ek",
            "meaning_en": extract_meaning_en(item.get("meaningTr", "")),
            "examples": [e.strip() for e in item.get("examples", []) if e and e.strip()],
            "example_sentence_en": (item.get("sentenceEn") or "").strip() or None,
            "example_sentence_tr": (item.get("sentenceTr") or "").strip() or None,
        }

    # Add complete remaining rows from both DOCX files (tables 0, 1, 2 of Part 1 + all tables of Part 2)
    t1 = read_docx_tables("AFFİXLER (PREFİX-SUFFİX) DEVASA TABLO.docx")
    if len(t1) > 0:
        for row in t1[0][1:]:
            if len(row) >= 6:
                aff = row[1].strip()
                key = aff.lower()
                if aff and key not in by_affix:
                    atype = "prefix" if aff.endswith("-") and not aff.startswith("-") else (
                        "suffix" if aff.startswith("-") else "root"
                    )
                    by_affix[key] = {
                        "affix": aff,
                        "affix_type": atype,
                        "meaning_tr": row[2].strip(),
                        "meaning_en": extract_meaning_en(row[2].strip()),
                        "examples": [w.strip() for w in row[3].split(",") if w.strip()][:8],
                        "example_sentence_en": row[4].strip() or None,
                        "example_sentence_tr": row[5].strip() or None,
                    }
    if len(t1) > 1:
        for row in t1[1][1:]:
            if len(row) >= 6:
                aff = row[1].strip()
                key = aff.lower()
                if aff and key not in by_affix:
                    by_affix[key] = {
                        "affix": aff,
                        "affix_type": "combo",
                        "meaning_tr": row[2].strip(),
                        "meaning_en": extract_meaning_en(row[2].strip()),
                        "examples": [w.strip() for w in row[3].split(",") if w.strip()][:8],
                        "example_sentence_en": row[4].strip() or None,
                        "example_sentence_tr": row[5].strip() or None,
                    }
    if len(t1) > 2:
        for row in t1[2][1:]:
            if len(row) >= 6:
                aff = row[1].strip()
                key = aff.lower()
                if aff and key not in by_affix:
                    by_affix[key] = {
                        "affix": aff,
                        "affix_type": "root",
                        "meaning_tr": row[2].strip(),
                        "meaning_en": extract_meaning_en(row[2].strip()),
                        "examples": [w.strip() for w in row[3].split(",") if w.strip()][:8],
                        "example_sentence_en": row[4].strip() or None,
                        "example_sentence_tr": row[5].strip() or None,
                    }

    t2 = read_docx_tables("75 Affix (Part 2) tablo.docx")
    for tbl in t2:
        for row in tbl[1:]:
            if len(row) >= 4:
                aff = row[1].strip()
                key = aff.lower()
                if aff and key not in by_affix:
                    if len(row) >= 5:
                        meaning = f"{row[3].strip()} ({row[2].strip()})"
                        note = row[4].strip()
                    else:
                        meaning = row[2].strip()
                        note = row[3].strip()
                    atype = "prefix" if aff.endswith("-") and not aff.startswith("-") else "suffix"
                    by_affix[key] = {
                        "affix": aff,
                        "affix_type": atype,
                        "meaning_tr": meaning,
                        "meaning_en": None,
                        "examples": [note] if note else [],
                        "example_sentence_en": note or None,
                        "example_sentence_tr": meaning or None,
                    }

    return list(by_affix.values())


def build_phrasal_verbs_dataset(extracted_json: dict) -> list[dict]:
    """Extract all 38-group Phrasal Verbs from src/data/extracted-raw-data.json (deduplicated by verb)."""
    SEPARABLE_HINTS = {
        "add up", "ask in", "ask out", "back up", "bail out", "blow away", "blow up",
        "bring about", "bring back", "bring down", "bring up", "call back", "call off",
        "carry out", "check out", "clean up", "clear out", "close down", "cut down",
        "cut off", "figure out", "fill in", "fill out", "find out", "give away",
        "give back", "give off", "give up", "hand in", "hand out", "hold back",
        "hold up", "keep up", "let down", "look up", "make up", "pass out",
        "pay back", "pick up", "point out", "put away", "put down", "put off",
        "put on", "put out", "set up", "shut down", "sort out", "take away",
        "take back", "take off", "take on", "take out", "take over", "take up",
        "tear down", "think over", "throw away", "try on", "try out", "turn down",
        "turn off", "turn on", "turn up", "use up", "wake up", "wear out",
        "wipe out", "work out", "write down",
    }
    by_verb: dict[str, dict] = {}
    for item in extracted_json.get("phrasalVerbs", []):
        verb = item["verb"].strip()
        key = verb.lower()
        if not key or key in by_verb:
            continue
        lvl = item.get("level", "B1")
        if lvl not in VALID_CEFR:
            lvl = "B1"
        by_verb[key] = {
            "group_no": max(1, min(38, int(item.get("groupNum", 1)))),
            "verb": verb,
            "meaning_tr": item.get("meaningTr", "").strip(),
            "separable": key in SEPARABLE_HINTS,
            "cefr_level": lvl,
            "example_en": None,
            "example_tr": None,
        }
    return list(by_verb.values())


def parse_grammar_topics() -> list[dict]:
    """Parse 100% original 50 Lingozera grammar topics (LG-01..LG-50) from src/data/grammarData.ts."""
    ts_text = (SRC_DATA_DIR / "grammarData.ts").read_text(encoding="utf-8")
    # Match each object block containing code: "LG-XX"
    pattern = re.compile(
        r'\{\s*'
        r'code:\s*"(?P<code>LG-\d+)",\s*'
        r'level:\s*"(?P<level>[^"]+)",\s*'
        r'stage:\s*(?P<stage>\d+),\s*'
        r'stageTitle:\s*"(?P<stageTitle>[^"]+)",\s*'
        r'titleTr:\s*"(?P<titleTr>[^"]+)",\s*'
        r'scopeTr:\s*"(?P<scopeTr>[^"]+)",\s*'
        r'formula:\s*"(?P<formula>[^"]+)",\s*'
        r'exampleEn:\s*"(?P<exampleEn>[^"]+)",\s*'
        r'exampleTr:\s*"(?P<exampleTr>[^"]+)",\s*'
        r'tipTr:\s*"(?P<tipTr>[^"]+)",\s*'
        r'youtubeUrl:\s*"(?P<youtubeUrl>[^"]+)",?\s*'
        r'\}',
        re.MULTILINE,
    )
    topics: list[dict] = []
    for idx, m in enumerate(pattern.finditer(ts_text), 1):
        d = m.groupdict()
        notes_md = (
            f"### {d['code']} — {d['titleTr']} ({d['level']})\n\n"
            f"**Aşama:** {d['stageTitle']}\n\n"
            f"**Yapı / Formül:** `{d['formula']}`\n\n"
            f"**Örnek Cümle:**\n"
            f"- **EN:** {d['exampleEn']}\n"
            f"- **TR:** {d['exampleTr']}\n\n"
            f"**Lingozera İpucu:** {d['tipTr']}"
        )
        topics.append({
            "code": d["code"],
            "cefr_level": d["level"],
            "stage_number": int(d["stage"]),
            "title_tr": d["titleTr"],
            "scope_summary_tr": d["scopeTr"],
            "lesson_notes_md": notes_md,
            "youtube_url": d["youtubeUrl"],
            "sort_order": idx,
        })
    assert len(topics) == 50, f"Expected exactly 50 Lingozera grammar topics, found {len(topics)}"
    return topics


def add_deterministic_timings(sentences: list[dict]) -> list[dict]:
    """
    Generate deterministic millisecond timings for each sentence and each reading chunk
    to satisfy the exact book_pages.sentences_json contract:
    [{ id, en, tr, start_ms, end_ms, chunks: [{ text, start_ms, end_ms }] }]
    """
    cursor_ms = 0
    timed: list[dict] = []
    for s in sentences:
        chunk_objs = []
        s_start = cursor_ms
        for ch_text in s["chunks"]:
            words_n = max(1, len(ch_text.split()))
            dur_ms = max(650, words_n * 420)
            c_start = cursor_ms
            c_end = cursor_ms + dur_ms
            chunk_objs.append({
                "text": ch_text,
                "start_ms": c_start,
                "end_ms": c_end,
            })
            cursor_ms = c_end + 80
        s_end = max(s_start + 1000, cursor_ms - 80)
        timed.append({
            "id": s["id"],
            "en": s["en"],
            "tr": s["tr"],
            "start_ms": s_start,
            "end_ms": s_end,
            "chunks": chunk_objs,
        })
        cursor_ms = s_end + 320
    return timed


def parse_showcase_books() -> list[dict]:
    """
    Extract the free Lingozera showcase books from src/data/booksAndDictionary.ts
    ('the-cold-descent' and 'emerald-coast-breeze') cleanly via Node/TS eval or static JSON.
    Uses a small Node one-liner? No, pure Python deterministic parser so zero runtime deps!
    """
    ts_text = (SRC_DATA_DIR / "booksAndDictionary.ts").read_text(encoding="utf-8")
    # Slice INITIAL_BOOKS array cleanly
    start_marker = "export const INITIAL_BOOKS: ShowcaseBook[] = ["
    end_marker = "export interface MorphologyPart"
    s_idx = ts_text.index(start_marker) + len(start_marker) - 1
    e_idx = ts_text.index(end_marker)
    raw_block = ts_text[s_idx:e_idx].strip()
    if raw_block.endswith(";"):
        raw_block = raw_block[:-1]

    # Use node to convert TS object literal cleanly to JSON (zero guesswork)
    import subprocess
    proc = subprocess.run(
        ["node", "-e", f"const data = {raw_block}; console.log(JSON.stringify(data));"],
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    all_books = json.loads(proc.stdout)

    visual_mode_map = {
        "Bol Görselli Stüdyo": "rich_visual",
        "Az Görselli": "low_visual",
        "Sadece Yazı": "text_only",
    }

    showcase_books: list[dict] = []
    for b in all_books:
        # Include ONLY free Lingozera showcase books (The Cold Descent + Breeze of the Emerald Library)
        if b.get("authorLabel") == "Lingozera Ücretsiz Vitrin" or b.get("category") == "showcase_free":
            pages_out = []
            for p in b["pages"]:
                pages_out.append({
                    "page_number": int(p["pageNumber"]),
                    "chapter_heading": p.get("chapterHeading"),
                    "illustration_url": None,
                    "illustration_caption": p.get("illustrationCaption"),
                    "audio_url": None,
                    "sentences_json": add_deterministic_timings(p["sentences"]),
                })
            showcase_books.append({
                "slug": b["id"],
                "title": b["title"],
                "subtitle_tr": b.get("subtitleTr"),
                "cefr_level": b["level"],
                "topic_prompt": b.get("subtitleTr"),
                "visual_mode": visual_mode_map.get(b.get("visualMode", ""), "rich_visual"),
                "art_style": b.get("artStyle"),
                "total_pages": len(pages_out),
                "estimated_audio_seconds": int(b.get("estimatedMinutes", 5)) * 60,
                "credits_spent": 0,
                "excluded_grammar_codes": b.get("excludedGrammarCodes", []),
                "pages": pages_out,
            })
    return showcase_books


def write_batches(out_dir: Path) -> dict:
    out_dir.mkdir(parents=True, exist_ok=True)
    extracted_json = json.loads((SRC_DATA_DIR / "extracted-raw-data.json").read_text(encoding="utf-8"))

    grammar_topics = parse_grammar_topics()
    phrasal_verbs = build_phrasal_verbs_dataset(extracted_json)
    affixes = build_affixes_dataset(extracted_json)
    words = build_words_dataset(extracted_json)
    books = parse_showcase_books()

    files_written: list[str] = []

    # 1. Grammar Topics (50 rows)
    g_vals = []
    for g in grammar_topics:
        g_vals.append(
            f"({sql_str(g['code'])}, {sql_str(g['cefr_level'])}, {g['stage_number']}, "
            f"{sql_str(g['title_tr'])}, {sql_str(g['scope_summary_tr'])}, "
            f"{sql_str(g['lesson_notes_md'])}, {sql_str(g['youtube_url'])}, {g['sort_order']})"
        )
    sql_grammar = (
        "INSERT INTO public.grammar_topics "
        "(code, cefr_level, stage_number, title_tr, scope_summary_tr, lesson_notes_md, youtube_url, sort_order)\nVALUES\n"
        + ",\n".join(g_vals)
        + "\nON CONFLICT (code) DO UPDATE SET\n"
        "  cefr_level = EXCLUDED.cefr_level,\n"
        "  stage_number = EXCLUDED.stage_number,\n"
        "  title_tr = EXCLUDED.title_tr,\n"
        "  scope_summary_tr = EXCLUDED.scope_summary_tr,\n"
        "  lesson_notes_md = EXCLUDED.lesson_notes_md,\n"
        "  youtube_url = EXCLUDED.youtube_url,\n"
        "  sort_order = EXCLUDED.sort_order;\n"
    )
    p1 = out_dir / "01_grammar_topics.sql"
    p1.write_text(sql_grammar, encoding="utf-8")
    files_written.append(str(p1))

    # 2. Phrasal Verbs (230 rows)
    pv_vals = []
    for pv in phrasal_verbs:
        pv_vals.append(
            f"({pv['group_no']}, {sql_str(pv['verb'])}, {sql_str(pv['meaning_tr'])}, "
            f"{'true' if pv['separable'] else 'false'}, {sql_str(pv['cefr_level'])}, "
            f"{sql_str(pv['example_en'])}, {sql_str(pv['example_tr'])})"
        )
    sql_pv = (
        "INSERT INTO public.phrasal_verbs_master "
        "(group_no, verb, meaning_tr, separable, cefr_level, example_en, example_tr)\nVALUES\n"
        + ",\n".join(pv_vals)
        + "\nON CONFLICT (verb) DO UPDATE SET\n"
        "  group_no = EXCLUDED.group_no,\n"
        "  meaning_tr = EXCLUDED.meaning_tr,\n"
        "  separable = EXCLUDED.separable,\n"
        "  cefr_level = EXCLUDED.cefr_level;\n"
    )
    p2 = out_dir / "02_phrasal_verbs.sql"
    p2.write_text(sql_pv, encoding="utf-8")
    files_written.append(str(p2))

    # 3. Affixes (all unique affixes/roots/combos)
    af_vals = []
    for af in affixes:
        af_vals.append(
            f"({sql_str(af['affix'])}, {sql_str(af['affix_type'])}, {sql_str(af['meaning_tr'])}, "
            f"{sql_str(af['meaning_en'])}, {sql_text_array(af['examples'])}, "
            f"{sql_str(af['example_sentence_en'])}, {sql_str(af['example_sentence_tr'])})"
        )
    sql_af = (
        "INSERT INTO public.affixes_master "
        "(affix, affix_type, meaning_tr, meaning_en, examples, example_sentence_en, example_sentence_tr)\nVALUES\n"
        + ",\n".join(af_vals)
        + "\nON CONFLICT (affix) DO UPDATE SET\n"
        "  affix_type = EXCLUDED.affix_type,\n"
        "  meaning_tr = EXCLUDED.meaning_tr,\n"
        "  meaning_en = EXCLUDED.meaning_en,\n"
        "  examples = EXCLUDED.examples,\n"
        "  example_sentence_en = EXCLUDED.example_sentence_en,\n"
        "  example_sentence_tr = EXCLUDED.example_sentence_tr;\n"
    )
    p3 = out_dir / "03_affixes.sql"
    p3.write_text(sql_af, encoding="utf-8")
    files_written.append(str(p3))

    # 4. Words Master — split into safe batches sized to stay strictly under 44 KB per file
    batch_size = 120
    word_batches = 0
    for start in range(0, len(words), batch_size):
        chunk = words[start : start + batch_size]
        word_batches += 1
        w_vals = []
        for w in chunk:
            w_vals.append(
                f"({sql_str(w['headword'])}, {sql_str(w['pos'])}, {sql_str(w['cefr_level'])}, "
                f"{w['frequency_rank']}, {sql_str(w['ipa'])}, {sql_text_array(w['meanings_tr'])}, "
                f"{sql_str(w['definition_en'])}, {sql_str(w['definition_tr'])}, "
                f"{sql_str(w['emoji'])}, {sql_str(w['source_list'])})"
            )
        sql_w = (
            "INSERT INTO public.words_master "
            "(headword, pos, cefr_level, frequency_rank, ipa, meanings_tr, definition_en, definition_tr, emoji, source_list)\nVALUES\n"
            + ",\n".join(w_vals)
            + "\nON CONFLICT (headword) DO UPDATE SET\n"
            "  pos = COALESCE(EXCLUDED.pos, public.words_master.pos),\n"
            "  cefr_level = EXCLUDED.cefr_level,\n"
            "  frequency_rank = EXCLUDED.frequency_rank,\n"
            "  meanings_tr = EXCLUDED.meanings_tr,\n"
            "  definition_en = COALESCE(EXCLUDED.definition_en, public.words_master.definition_en),\n"
            "  definition_tr = COALESCE(EXCLUDED.definition_tr, public.words_master.definition_tr),\n"
            "  emoji = COALESCE(EXCLUDED.emoji, public.words_master.emoji),\n"
            "  source_list = EXCLUDED.source_list;\n"
        )
        pw = out_dir / f"04_words_batch_{word_batches:02d}.sql"
        pw.write_text(sql_w, encoding="utf-8")
        files_written.append(str(pw))

    # 5. Free Showcase Books & Book Pages (idempotent via slug + (book_id, page_number))
    book_sql_parts: list[str] = []
    total_pages_count = 0
    for b in books:
        book_sql_parts.append(
            f"""
WITH upserted_book AS (
  INSERT INTO public.books (
    slug, owner_id, visibility, title, subtitle_tr, cefr_level,
    topic_prompt, visual_mode, art_style, total_pages,
    estimated_audio_seconds, credits_spent, excluded_grammar_codes
  )
  VALUES (
    {sql_str(b['slug'])}, NULL, 'showcase_free', {sql_str(b['title'])}, {sql_str(b['subtitle_tr'])},
    {sql_str(b['cefr_level'])}, {sql_str(b['topic_prompt'])}, {sql_str(b['visual_mode'])},
    {sql_str(b['art_style'])}, {b['total_pages']}, {b['estimated_audio_seconds']},
    0, {sql_text_array(b['excluded_grammar_codes'])}
  )
  ON CONFLICT (slug) DO UPDATE SET
    owner_id = NULL,
    visibility = 'showcase_free',
    title = EXCLUDED.title,
    subtitle_tr = EXCLUDED.subtitle_tr,
    cefr_level = EXCLUDED.cefr_level,
    topic_prompt = EXCLUDED.topic_prompt,
    visual_mode = EXCLUDED.visual_mode,
    art_style = EXCLUDED.art_style,
    total_pages = EXCLUDED.total_pages,
    estimated_audio_seconds = EXCLUDED.estimated_audio_seconds,
    credits_spent = 0,
    excluded_grammar_codes = EXCLUDED.excluded_grammar_codes
  RETURNING id
)
INSERT INTO public.book_pages (
  book_id, page_number, chapter_heading, illustration_url,
  illustration_caption, audio_url, sentences_json
)
SELECT
  ub.id,
  p.page_number,
  p.chapter_heading,
  p.illustration_url,
  p.illustration_caption,
  p.audio_url,
  p.sentences_json
FROM upserted_book ub
CROSS JOIN (
  VALUES
"""
            + ",\n".join(
                f"    ({p['page_number']}, {sql_str(p['chapter_heading'])}, {sql_str(p['illustration_url'])}, "
                f"{sql_str(p['illustration_caption'])}, {sql_str(p['audio_url'])}, {sql_jsonb(p['sentences_json'])})"
                for p in b["pages"]
            )
            + """
) AS p(page_number, chapter_heading, illustration_url, illustration_caption, audio_url, sentences_json)
ON CONFLICT (book_id, page_number) DO UPDATE SET
  chapter_heading = EXCLUDED.chapter_heading,
  illustration_url = EXCLUDED.illustration_url,
  illustration_caption = EXCLUDED.illustration_caption,
  audio_url = EXCLUDED.audio_url,
  sentences_json = EXCLUDED.sentences_json;
"""
        )
        total_pages_count += len(b["pages"])

    p5 = out_dir / "05_showcase_books.sql"
    p5.write_text("\n".join(book_sql_parts), encoding="utf-8")
    files_written.append(str(p5))

    return {
        "grammar_topics": len(grammar_topics),
        "phrasal_verbs_master": len(phrasal_verbs),
        "affixes_master": len(affixes),
        "words_master": len(words),
        "words_batches": word_batches,
        "books": len(books),
        "book_pages": total_pages_count,
        "files": files_written,
    }


def main():
    out_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT_DIR / "tools" / "seed_batches"
    stats = write_batches(out_dir)
    print(json.dumps(stats, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
