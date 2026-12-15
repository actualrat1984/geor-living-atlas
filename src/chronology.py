"""Derive both calendar events and the non-numeric archive from the same note."""
from pathlib import Path
import json, re

def parse_timeline(text):
    events, broad = [], []
    section = None
    for line in text.splitlines():
        if line.startswith("## "):
            section = line[3:].strip()
            continue
        if not section or not section.startswith(("BEFORE THE CALENDAR", "BGD ERA", "YEAR 0", "AGD ERA")):
            continue
        # Split only at the first separator. Aliased wikilinks contain pipes.
        row = re.match(r'^\|+\s*([^|]+?)\s*\|\s*(.+?)\s*\|?\s*$', line)
        if not row:
            continue
        label, body = row.groups()
        label = label.replace("**", "").strip()
        if label in ("When", "Date") or not label.strip("-: "):
            continue
        m = re.fullmatch(r'(~?)(?:(\d[\d,]*)(?:–([\d,]+))? (BGD|AGD)|Year 0)', label)
        if not m:
            broad.append([label, body])
            continue
        sign = -1 if m[4] == "BGD" else 1
        a, b = (sign * int((v or "0").replace(",", "")) for v in (m[2], m[3] or m[2]))
        if a > b:
            raise ValueError(label)
        events.append([a, b, m[1], body])
    return sorted(events), broad

if __name__ == "__main__":
    path = Path(__file__).resolve().parents[1]/"app/compiled/book.json"
    data = json.loads(path.read_text())
    note, = (d for d in data["docs"] if d["name"] == "Complete Timeline")
    data["events"], data["broad"] = parse_timeline(note["text"])
    print(len(data["events"]), "dated,", len(data["broad"]), "other dates")
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")))
