"""Check the private snapshot against the same compiler used on vault refresh."""
from pathlib import Path
import sys, json
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'src'))
from chronology import parse_timeline
book = json.loads(Path('app/compiled/book.json').read_text())
note, = (d for d in book['docs'] if d['name']=='Complete Timeline')
events, broad = parse_timeline(note['text'])
assert events == book['events'] and broad == book['broad']
assert len(events)==75 and len(broad)==14
assert all(-15000 <= a <= b <=610 for a,b,*_ in events)
assert any(e[:3]==[442,442,'~'] and 'Rustred' in e[3] for e in events)
assert any(e[:2]==[-200,0] for e in events)
assert [i[0] for i in broad][-2:]==['Pre-Year 0','500s AGD']
assert parse_timeline('## BGD ERA\n|| ~1,000–2 BGD | [[Target|Label]]\n| **Year 0** | Exact |')==([[-1000,-2,'~','[[Target|Label]]'],[0,0,'','Exact']],[])
print('Snapshot timeline verified. 75 dated rows, 14 other dates, alias preservation, Year 0 and missing final separator passed.')
