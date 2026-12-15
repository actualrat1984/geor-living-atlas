"""Run only on w.pkl generated locally from the creator's own world map."""
from pathlib import Path
import json,pickle
from godot_var import *
d=pickle.load(open('w.pkl','rb'))
assert (d['map_width'],d['map_height'])==(8000,4000)
labels=[[' '.join(v['text'].split()),*[round(n,3) for n in v['position']]] for v in d['labels']]
Path('app/compiled/labels.json').write_text(json.dumps(labels,ensure_ascii=False))
