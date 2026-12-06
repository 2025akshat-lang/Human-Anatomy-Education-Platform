import argparse
import json
import re
import sys
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
WORKBOOK = ROOT / "public/data/MBBS_MD_Anatomy_Audit_Checklist.xlsx"
OUTPUT = ROOT / "scripts/data/feature-catalogue.json"
NAMESPACE = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
REQUIRED_COLUMNS = {
    "Feature ID": "A",
    "System / syllabus domain": "B",
    "Structure / anatomical unit": "C",
    "Priority": "I",
}


def cell_text(cell):
    inline = cell.find(f"{NAMESPACE}is")
    if inline is not None:
        return "".join(node.text or "" for node in inline.iter(f"{NAMESPACE}t"))
    value = cell.find(f"{NAMESPACE}v")
    return value.text if value is not None and value.text else ""


def read_features():
    with zipfile.ZipFile(WORKBOOK) as workbook:
        sheet = ET.fromstring(workbook.read("xl/worksheets/sheet1.xml"))

    rows = sheet.findall(f".//{NAMESPACE}sheetData/{NAMESPACE}row")
    if not rows:
        raise ValueError("The workbook feature sheet is empty")

    headers = {
        cell_text(cell): re.match(r"[A-Z]+", cell.attrib["r"]).group()
        for cell in rows[0].findall(f"{NAMESPACE}c")
    }
    if any(headers.get(name) != column for name, column in REQUIRED_COLUMNS.items()):
        raise ValueError("The workbook feature-sheet headers do not match the expected columns")

    features = []
    seen_ids = set()
    for row in rows[1:]:
        values = {
            re.match(r"[A-Z]+", cell.attrib["r"]).group(): cell_text(cell).strip()
            for cell in row.findall(f"{NAMESPACE}c")
        }
        feature = {
            "featureId": values.get("A", ""),
            "domain": values.get("B", ""),
            "structure": values.get("C", ""),
            "priority": values.get("I", ""),
        }
        if not all(feature.values()):
            raise ValueError(f"Workbook row {row.attrib.get('r', '?')} has a missing required value")
        if feature["featureId"] in seen_ids:
            raise ValueError(f"Duplicate feature ID: {feature['featureId']}")
        seen_ids.add(feature["featureId"])
        features.append(feature)

    if not features:
        raise ValueError("The workbook contains no feature rows")
    return json.dumps({"features": features}, ensure_ascii=False, indent=2) + "\n"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    try:
        expected = read_features()
        if args.check:
            if not OUTPUT.exists() or OUTPUT.read_text(encoding="utf-8") != expected:
                raise ValueError("feature-catalogue.json is missing or stale; regenerate it from the workbook")
            print(f"Feature catalogue is current ({expected.count('featureId'):,} source rows)")
        else:
            OUTPUT.parent.mkdir(parents=True, exist_ok=True)
            OUTPUT.write_text(expected, encoding="utf-8")
            print(f"Wrote {OUTPUT.relative_to(ROOT)}")
    except (OSError, ValueError, zipfile.BadZipFile, ET.ParseError) as error:
        print(f"Feature catalogue generation failed: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
