"""Offline release integrity verification, no browser required."""
from pathlib import Path
from html.parser import HTMLParser
import json, sys, base64
root=Path(__file__).resolve().parents[1]/'app'
text=Path(sys.argv[1]).read_text(encoding='utf8')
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
assert (root/'atlas.js').read_text() in text
assert (root/'atlas.css').read_text() in text
data,images=text.split('<script>const atlas=',1)[1].split(';</script>',1)[0].split(';const plates=')
a=json.loads(data);im=json.loads(images)
for k,name in [('world','world'),('parts','places'),('earth','earth')]:
 assert a[k]==json.loads((root/'compiled'/(name+'.json')).read_text())
assert a['book']==json.loads((root/'compiled/book.json').read_text())
for name in ('desk','world','backup','reader','editor','survey','network','journeys','routes','chronicle','people','shelf','council','revise','checks','settlements','properties','promenade','exchange','eras','pastmap','lifeatlas','historydesk','itineraries','traveler','journeyeditor','cosmos','sky','globe'):
 assert (root/(name+'.js')).read_text() in text
assert len(im)==83
for k,uri in im.items():
 assert uri.startswith('data:image/webp;base64,')
 path=root/'compiled'/('tiles' if '-' in k else '')/(k+'.webp')
 assert base64.b64decode(uri.split(',')[1])==path.read_bytes()
print('Verified eight controls, unique static IDs, embedded scripts, hit grid, records and all 83 WebP payloads.')
