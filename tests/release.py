"""Offline release integrity verification, no browser required."""
from pathlib import Path
from html.parser import HTMLParser
import json, sys, base64, re, time
root=Path(__file__).resolve().parents[1]/'app'
# Windows may deny a read briefly while another runner replaces the HTML.
for attempt in range(6):
 try:
  text=Path(sys.argv[1]).read_text(encoding='utf8')
  break
 except PermissionError:
  if sys.platform!='win32' or attempt==5:raise
  time.sleep(.1)
class Check(HTMLParser):
 def __init__(self):
  super().__init__();self.ids=set();self.scales=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if 'id' in a:
   assert a['id'] not in self.ids,a['id']
   self.ids.add(a['id'])
  if 'data-level' in a:self.scales.append(int(a['data-level']))
  assert 'src' not in a,tag
parser=Check();parser.feed(text)
assert parser.scales==list(range(8))
assert (root/'atlas.js').read_text(encoding='utf-8') in text
for sheet in ('atlas.css','desk.css'):
 assert (root/sheet).read_text(encoding='utf-8') in text, sheet
font=re.search(r'data:font/ttf;base64,([A-Za-z0-9+/=]+)',text)
assert font and base64.b64decode(font[1],validate=True)==(root/'fonts/Aladin-Regular.ttf').read_bytes()
assert not any(marker in text for marker in ('/*STYLE*/','/*CODE*/','/*DATA*/','/*PLATES*/'))
data,images=text.split('<script>const atlas=',1)[1].split(';</script>',1)[0].split(';const plates=')
a=json.loads(data);im=json.loads(images)
sources={'world':'world','parts':'places','earth':'earth','book':'book',
         'worldOwners':'world-owners','worldTitles':'world-titles','relabels':'relabels'}
assert a.keys()==sources.keys()
for k,name in sources.items():
 assert a[k]==json.loads((root/'compiled'/(name+'.json')).read_text(encoding='utf-8'))
area_ids={area['id'] for area in a['world']['areas'].values()}
assert set(a['worldOwners'])<=area_ids
assert all(t['id'] in area_ids and t['size']>0 and t['lines'] for t in a['worldTitles'])
place_ids={p['id'] for p in a['parts'] if p}
assert all(t['key'] in place_ids and t['size']>0 and t['lines'] for t in a['relabels'])
for name in ('desk','world','backup','reader','editor','survey','network','journeys','routes','chronicle','people','shelf','council','revise','checks','settlements','properties','promenade','exchange','eras','pastmap','lifeatlas','historydesk','itineraries','traveler','journeyeditor','cosmos','sky','globe','horizon','vendor/poly','studio','geometry11','cartography12','paint11','native12','workspace11'):
 assert (root/(name+'.js')).read_text(encoding='utf-8') in text
assert set(im)=={'planet','atlas','political'}|{f'{col}-{row}' for col in range(10) for row in range(8)}
for k,uri in im.items():
 assert uri.startswith('data:image/webp;base64,')
 path=root/'compiled'/('tiles' if '-' in k else '')/(k+'.webp')
 assert base64.b64decode(uri.split(',')[1])==path.read_bytes()
print('Verified eight controls, unique static IDs, embedded scripts, styles, Aladin font, titles, owners, hit grid, records and all 83 WebP payloads.')
