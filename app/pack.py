from pathlib import Path
from tempfile import NamedTemporaryFile
from time import sleep
import base64,json,sys
here=Path(__file__).resolve().parent
def read(name):return (here/name).read_text(encoding='utf-8')
data={k:json.loads(read('compiled/'+v+'.json')) for k,v in [('parts','places'),('earth','earth')]}
data['book']=json.loads(read('compiled/book.json'))
data['world']=json.loads(read('compiled/world.json'))
data['worldOwners']=json.loads(read('compiled/world-owners.json'))
data['relabels']=json.loads(read('compiled/relabels.json'))
data['worldTitles']=json.loads(read('compiled/world-titles.json'))
font='@font-face{font-family:Aladin;src:url(data:font/ttf;base64,'+base64.b64encode((here/'fonts'/'Aladin-Regular.ttf').read_bytes()).decode('ascii')+') format("truetype");font-display:block}'
images={}
root=here/'compiled'
for p in [root/'planet.webp',root/'atlas.webp',root/'political.webp',*sorted((root/'tiles').glob('*.webp'))]:
 images[p.stem]='data:image/webp;base64,'+base64.b64encode(p.read_bytes()).decode('ascii')
assert len(images)==83
def js(obj):return json.dumps(obj,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
modules=['desk','world','backup','reader','editor','survey','network','journeys','routes','chronicle','people','shelf','council','revise','checks','settlements','properties','promenade','exchange','eras','pastmap','lifeatlas','historydesk','itineraries','traveler','journeyeditor','cosmos','sky','globe','horizon','vendor/poly','studio','geometry11','cartography12','paint11','native12','workspace11']
seed=json.loads(read('compiled/studio.json')) if (root/'studio.json').exists() else None
license_text=read('vendor/LICENSE.md')
code=(read('atlas.js')+'\n/* polygon-clipping 0.15.7\n'+license_text+'*/\n'
      +';globalThis.studioPolySource='+js(read('vendor/poly.js'))+';globalThis.studioSeed='+js(seed)+';\n'
      +''.join(read(n+'.js')+'\n' for n in modules)+'boot();')
html=(read('index.template.html').replace('{{worldAreaCount}}',str(len(data['world']['areas'])))
      .replace('/*STYLE*/',font+read('atlas.css')+read('desk.css'))
      .replace('/*DATA*/null',js(data)).replace('/*PLATES*/null',js(images)).replace('/*CODE*/',code))
html=html.replace('Review 16 places', 'Review '+str(sum(bool(p and (p.get('review') or not p.get('vault'))) for p in data['parts']))+' places')
target=Path(sys.argv[1]) if len(sys.argv)>1 else here.parent/'Geor-Atlas-12.4.html'
# A browser or a concurrent test runner must never read a partial release.
stage=None
try:
 with NamedTemporaryFile(dir=target.parent,prefix='.'+target.name+'.',delete=False) as tmp:
  stage=Path(tmp.name)
  tmp.write(html.encode('utf-8'))
 if sys.platform!='win32' and target.exists():stage.chmod(target.stat().st_mode & 0o777)
 for attempt in range(6):
  try:
   stage.replace(target)
   break
  except PermissionError:
   # Windows can briefly lock the previous release while a reader has it open.
   if sys.platform!='win32' or attempt==5:raise
   sleep(.1)
finally:
 if stage:stage.unlink(missing_ok=True)
print(target, target.stat().st_size)
