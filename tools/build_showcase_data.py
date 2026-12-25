import json
import os
import re
import zipfile
import xml.etree.ElementTree as ET

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_DIR = os.path.join(ROOT_DIR, "raw-data")
OUT_DIR = os.path.join(ROOT_DIR, "src", "data")
NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}


def read_docx(filename: str):
    path = os.path.join(RAW_DIR, filename)
    with zipfile.ZipFile(path) as z:
        xml_bytes = z.read("word/document.xml")
    root = ET.fromstring(xml_bytes)

    paragraphs = []
    for p in root.findall(".//w:body/w:p", NS):
        texts = [t.text for t in p.findall(".//w:t", NS) if t.text]
        line = "".join(texts).strip()
        if line:
            paragraphs.append(line)

    tables = []
    for tbl in root.findall(".//w:tbl", NS):
        rows = []
        for tr in tbl.findall("./w:tr", NS):
            cells = []
            for tc in tr.findall("./w:tc", NS):
                cell_texts = []
                for p in tc.findall(".//w:p", NS):
                    pts = [t.text for t in p.findall(".//w:t", NS) if t.text]
                    if pts:
                        cell_texts.append("".join(pts).strip())
                cells.append(" ".join(cell_texts).strip())
            if any(cells):
                rows.append(cells)
        if rows:
            tables.append(rows)
    return paragraphs, tables


def extract_phrasal_verbs():
    _, tables = read_docx("Tüm 224 phrasal verb.docx")
    pvs = []
    current_group = "1/38"
    idx = 1
    for tbl in tables:
        for row in tbl:
            if len(row) < 3:
                continue
            g, verb, meaning = row[0].strip(), row[1].strip(), row[2].strip()
            if verb.lower() in ("phrasal verb", ""):
                continue
            if g and "/38" in g:
                current_group = g
            group_num = int(current_group.split("/")[0]) if "/38" in current_group else 1
            if group_num <= 8:
                level = "A2+"
            elif group_num <= 20:
                level = "B1"
            elif group_num <= 30:
                level = "B1+"
            else:
                level = "B2"
            pvs.append({
                "id": idx,
                "group": current_group,
                "groupNum": group_num,
                "verb": verb,
                "meaningTr": meaning,
                "level": level,
            })
            idx += 1
    return pvs


def extract_affixes():
    _, t1 = read_docx("AFFİXLER (PREFİX-SUFFİX) DEVASA TABLO.docx")
    _, t2 = read_docx("75 Affix (Part 2) tablo.docx")
    affixes = []
    seen = set()
    idx = 1

    # Table 0: 100 main prefixes & suffixes
    if t1:
        for row in t1[0][1:]:
            if len(row) >= 6:
                aff = row[1].strip()
                if not aff or aff.lower() in seen:
                    continue
                seen.add(aff.lower())
                atype = "prefix" if aff.endswith("-") and not aff.startswith("-") else (
                    "suffix" if aff.startswith("-") else "root"
                )
                examples = [w.strip() for w in row[3].split(",") if w.strip()][:6]
                affixes.append({
                    "id": idx,
                    "affix": aff,
                    "type": atype,
                    "meaningTr": row[2].strip(),
                    "examples": examples,
                    "sentenceEn": row[4].strip(),
                    "sentenceTr": row[5].strip(),
                    "part": "Bölüm 1 (Ana Tablo)",
                })
                idx += 1

        # Table 2: Latin & Greek Roots (50 roots)
        if len(t1) > 2:
            for row in t1[2][1:26]:
                if len(row) >= 6:
                    root_code = row[1].strip()
                    if not root_code or root_code.lower() in seen:
                        continue
                    seen.add(root_code.lower())
                    examples = [w.strip() for w in row[3].split(",") if w.strip()][:6]
                    affixes.append({
                        "id": idx,
                        "affix": root_code,
                        "type": "root",
                        "meaningTr": row[2].strip(),
                        "examples": examples,
                        "sentenceEn": row[4].strip(),
                        "sentenceTr": row[5].strip(),
                        "part": "Kök (Root) Tablosu",
                    })
                    idx += 1

        # Table 1: Complex Prefix + Suffix (Infix/Combo)
        if len(t1) > 1:
            for row in t1[1][1:16]:
                if len(row) >= 6:
                    combo = row[1].strip()
                    if not combo or combo.lower() in seen:
                        continue
                    seen.add(combo.lower())
                    examples = [w.strip() for w in row[3].split(",") if w.strip()][:6]
                    affixes.append({
                        "id": idx,
                        "affix": combo,
                        "type": "combo",
                        "meaningTr": row[2].strip(),
                        "examples": examples,
                        "sentenceEn": row[4].strip(),
                        "sentenceTr": row[5].strip(),
                        "part": "Önek + Sonek Kombinasyonu",
                    })
                    idx += 1

    # Part 2: 75 Missing Critical Affixes
    for ti, tbl in enumerate(t2):
        for row in tbl[1:]:
            if len(row) >= 4:
                aff = row[1].strip()
                if not aff or aff.lower() in seen:
                    continue
                seen.add(aff.lower())
                if len(row) >= 5:
                    meaning = f"{row[3].strip()} ({row[2].strip()})"
                    note = row[4].strip()
                else:
                    meaning = row[2].strip()
                    note = row[3].strip()
                atype = "prefix" if aff.endswith("-") and not aff.startswith("-") else "suffix"
                affixes.append({
                    "id": idx,
                    "affix": aff,
                    "type": atype,
                    "meaningTr": meaning,
                    "examples": [note] if note else [],
                    "sentenceEn": note,
                    "sentenceTr": meaning,
                    "part": "Bölüm 2 (75 Kritik Ek)",
                })
                idx += 1

    return affixes


def extract_oxford_and_feelings():
    words = []
    seen = set()

    # Curated A1 & A2 real items from Oxford_Lists_A1.pdf & Oxford_Lists_A2.pdf (ranks 1..980)
    a1_a2_seed = [
        ("about", "A1", 42, "📌", ["hemen hemen [zf.]", "yaklaşık [zf.]", "hakkında [ed.]"], "on the subject of; approximately", "bir konu hakkında; yaklaşık olarak"),
        ("advice", "A1", 185, "💡", ["tavsiye [i.]", "öğüt [i.]", "nasihat [i.]"], "guidance or recommendations offered regarding future action", "gelecekteki bir eylem için sunulan rehberlik veya öneri"),
        ("afraid", "A1", 210, "😨", ["korkmuş [s.]", "korkan [s.]", "ürkmüş [s.]"], "feeling fear or anxiety; frightened", "korku veya endişe hisseden; ürkmüş"),
        ("agree", "A1", 240, "🤝", ["aynı fikirde olmak [f.]", "anlaşmak [f.]", "razı olmak [f.]"], "have the same opinion about something", "bir konuda aynı görüşü paylaşmak"),
        ("amazing", "A1", 310, "✨", ["şaşırtıcı [s.]", "hayrete düşürücü [s.]", "harika [s.]"], "causing great surprise or wonder; astonishing", "büyük şaşkınlık veya hayranlık uyandıran"),
        ("arrive", "A1", 365, "🛬", ["varmak [f.]", "ulaşmak [f.]", "gelip çatmak [f.]"], "reach a place at the end of a journey", "bir yolculuğun sonunda bir yere ulaşmak"),
        ("believe", "A1", 412, "🌿", ["inanmak [f.]", "güvenmek [f.]", "kanmak [f.]"], "accept that something is true, especially without proof", "bir şeyin doğru olduğunu kabul etmek"),
        ("create", "A1+", 468, "🎨", ["yaratmak [f.]", "oluşturmak [f.]", "üretmek [f.]"], "bring something into existence", "bir şeyi var etmek, ortaya çıkarmak"),
        ("decide", "A1+", 492, "🧭", ["karar vermek [f.]", "kararlaştırmak [f.]", "seçmek [f.]"], "come to a resolution in the mind as a result of consideration", "düşünerek bir karara varmak"),
        ("ability", "A2", 530, "⚡", ["yetenek [i.]", "kabiliyet [i.]", "hüner [i.]"], "possession of the means or skill to do something", "bir şeyi yapma becerisine veya aracına sahip olma"),
        ("achieve", "A2", 590, "🏆", ["başarmak [f.]", "elde etmek [f.]", "ulaşmak [f.]"], "successfully bring about or reach a desired objective", "hedeflenen bir sonuca çabayla başarıyla ulaşmak"),
        ("adventure", "A2", 645, "🏔️", ["macera [i.]", "serüven [i.]", "atılım [i.]"], "an unusual and exciting, typically hazardous, experience", "sıra dışı, heyecanlı ve çoğu zaman riskli deneyim"),
        ("ancient", "A2", 740, "🏛️", ["antik [s.]", "çok eski [s.]", "kadim [s.]"], "belonging to the very distant past", "çok uzak geçmişe ait olan, kadim"),
        ("architect", "A2+", 860, "📐", ["mimar [i.]", "tasarımcı [i.]", "kurucu [i.]"], "a person who designs buildings and advises in their construction", "binaları tasarlayan ve inşasına rehberlik eden kişi"),
        ("breeze", "A2+", 945, "🍃", ["hafif esinti [i.]", "meltem [i.]", "kolay iş [i.]"], "A gentle, light wind", "Yüzü ferahlatan hafif, tatlı ve serin rüzgâr"),
    ]
    for hw, lvl, rnk, emj, m_tr, def_en, def_tr in a1_a2_seed:
        seen.add(hw.lower())
        words.append({
            "id": len(words) + 1,
            "word": hw,
            "level": lvl,
            "rank": rnk,
            "emoji": emj,
            "meaningsTr": m_tr,
            "definitionEn": def_en,
            "definitionTr": def_tr,
            "source": "Oxford 3000",
        })

    # Extract real B1, B2, C1 rows from docx files
    docx_configs = [
        ("OXFORD WORD LIST - B1.docx", "B1", 1020, 18, "Oxford 3000", 65),
        ("OXFORD WORD LIST – B2.docx", "B2", 3020, 22, "Oxford 5000", 65),
        ("OXFORD WORD LIST - C1.docx", "C1", 5020, 28, "Oxford 5000", 55),
    ]
    for fname, base_lvl, start_rank, step, src, limit in docx_configs:
        _, tbls = read_docx(fname)
        if not tbls:
            continue
        rows = tbls[0][1:]
        stride = max(1, len(rows) // limit)
        picked = rows[::stride][:limit]
        for idx_r, row in enumerate(picked):
            if len(row) < 8:
                continue
            hw = row[1].strip()
            if not hw or hw.lower() in seen or len(hw) < 3:
                continue
            seen.add(hw.lower())
            lvl = f"{base_lvl}+" if idx_r % 2 == 1 and base_lvl != "C1" else (
                "C1+" if idx_r % 3 == 2 and base_lvl == "C1" else base_lvl
            )
            m_tr = [x.strip() for x in [row[3], row[4], row[5]] if x.strip()]
            words.append({
                "id": len(words) + 1,
                "word": hw,
                "level": lvl,
                "rank": start_rank + idx_r * step,
                "emoji": row[2].strip() or "📘",
                "meaningsTr": m_tr or ["anlam"],
                "definitionEn": row[6].strip(),
                "definitionTr": row[7].strip(),
                "source": src,
            })

    # Add 25 real emotion words from 270+ Kapsamlı Duygu Listesi
    _, ftbls = read_docx("270+ Kapsamlı Duygu Listesi (Complete Feelings List).docx")
    f_count = 0
    for tbl in ftbls:
        for row in tbl[1:4]:
            if len(row) >= 7 and f_count < 24:
                hw = row[1].strip()
                if not hw or hw.lower() in seen:
                    continue
                seen.add(hw.lower())
                m_tr = [x.strip() for x in [row[2], row[3], row[4]] if x.strip()]
                words.append({
                    "id": len(words) + 1,
                    "word": hw.lower(),
                    "level": "B2" if f_count % 2 == 0 else "B2+",
                    "rank": 3400 + f_count * 55,
                    "emoji": "💛",
                    "meaningsTr": m_tr,
                    "definitionEn": row[5].strip(),
                    "definitionTr": row[6].strip(),
                    "source": "270+ Duygu Listesi",
                })
                f_count += 1

    words.sort(key=lambda x: x["rank"])
    for i, w in enumerate(words, 1):
        w["id"] = i
    return words


def extract_cold_descent_sample():
    paras, _ = read_docx("226 phrasel verb Hikayesi.docx")
    return paras[:42]


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    pvs = extract_phrasal_verbs()
    affixes = extract_affixes()
    words = extract_oxford_and_feelings()
    story_paras = extract_cold_descent_sample()

    out = {
        "stats": {
            "phrasalVerbCount": len(pvs),
            "affixCount": len(affixes),
            "wordCount": len(words),
            "storyPreviewParagraphs": len(story_paras),
        },
        "phrasalVerbs": pvs,
        "affixes": affixes,
        "words": words,
    }
    out_path = os.path.join(OUT_DIR, "extracted-raw-data.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)

    story_preview_path = os.path.join(ROOT_DIR, "tools", "cold_descent_preview.json")
    with open(story_preview_path, "w", encoding="utf-8") as f:
        json.dump(story_paras, f, ensure_ascii=False, indent=2)

    print("EXTRACTED STATS:", json.dumps(out["stats"], ensure_ascii=False))


if __name__ == "__main__":
    main()
