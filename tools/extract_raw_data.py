import json
import os
import zipfile
import xml.etree.ElementTree as ET

RAW_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "raw-data")
NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}


def read_docx_tables_and_paragraphs(filename: str):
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


def summarize():
    files = [
        "AFFİXLER (PREFİX-SUFFİX) DEVASA TABLO.docx",
        "75 Affix (Part 2) tablo.docx",
        "Tüm 224 phrasal verb.docx",
        "226 phrasel verb Hikayesi.docx",
        "OXFORD WORD LIST - B1.docx",
        "OXFORD WORD LIST – B2.docx",
        "OXFORD WORD LIST - C1.docx",
        "270+ Kapsamlı Duygu Listesi (Complete Feelings List).docx",
    ]
    summary = {}
    for f in files:
        p, t = read_docx_tables_and_paragraphs(f)
        total_rows = sum(len(tbl) for tbl in t)
        sample_row = t[0][1] if t and len(t[0]) > 1 else (t[0][0] if t else None)
        summary[f] = {
            "paragraphs": len(p),
            "tables": len(t),
            "total_table_rows": total_rows,
            "sample_row": sample_row,
            "sample_para": p[:5],
        }
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    summarize()
