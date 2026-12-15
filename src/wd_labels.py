"""Extract the lettering of a Wonderdraft map: text, centre, rotation, font, size.

Usage: python3 src/wd_labels.py "<map>.wonderdraft_map" app/data/central-labels.json
Reads the map only. Positions are map pixels at the text centre (verified on
VENNER and MERCUR against the exported painting); rotation is in degrees,
clockwise on screen.
"""
import json, re, struct, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import wonderdraft_reader as wd

LABEL = re.compile(rb'position\x05\x00\x00\x00(.{8})\x04\x00\x00\x00\x08\x00\x00\x00rotation\x03\x00\x00\x00(.{4})'
                   rb'\x04\x00\x00\x00\x04\x00\x00\x00text\x04\x00\x00\x00(.{4})', re.S)

def labels(path):
    data = wd.read_gcpf(path)[1]
    out = []
    for m in LABEL.finditer(data):
        x, y = struct.unpack('<ff', m.group(1))
        rot = struct.unpack('<f', m.group(2))[0]
        n = struct.unpack('<I', m.group(3))[0]
        text = data[m.end():m.end() + n].decode('utf-8', 'replace')
        rest = data[m.end() + n + (-n % 4):][:240]
        font = re.search(rb'font\x04\x00\x00\x00(.{4})', rest, re.S)
        size = re.search(rb'size\x02\x00\x01\x00(.{4})', rest, re.S)
        out.append({'text': text, 'x': round(x, 2), 'y': round(y, 2), 'rot': round(rot, 3),
                    'font': rest[font.end():font.end() + struct.unpack('<I', font.group(1))[0]].decode() if font else '',
                    'size': struct.unpack('<i', size.group(1))[0] if size else 0})
    return out

if __name__ == '__main__':
    found = labels(sys.argv[1])
    Path(sys.argv[2]).write_text(json.dumps(found, ensure_ascii=False, indent=0), encoding='utf-8')
    print(len(found), 'labels')
