"""Place and size map titles the way the Central Erisdar lettering does.

The painted regional titles sit in the visual middle of their territory and
grow with it: KENNBERG and SUSLAN are large, a city-state is small. This
script gives the world-area titles and the twelve moved regional titles
(src/relabel.py) the same treatment:

* position: the point inside the visible territory where the title fits at
  the largest size (a deep interior point, not a label anchor or an edge);
* size: a fixed share of that largest fitting size, so a title fills its
  territory in proportion, in map units, scaling with zoom like paint;
* lines: one line, or two when the name breaks better (KENNBERG (ERENBERG)).

Writes app/compiled/world-titles.json and updates app/compiled/relabels.json.
Reads compiled data only; Aladin metrics come from app/fonts.
"""
import base64, csv, json, math, re
from pathlib import Path
import numpy as np
from PIL import Image, ImageFont
Image.MAX_IMAGE_PIXELS = None

root = Path('app/compiled')
font = ImageFont.truetype('app/fonts/Aladin-Regular.ttf', 100)
SPACING = .08                      # letterSpacing in em, as drawn by titleText()
LINE = 1.02                        # line step in em
CAP = .78                          # box height of one capital line in em
FILL = .74                         # share of the largest fitting size
PAD = .16                          # clear margin around the text, in em

def decode(sheet):
    d = np.frombuffer(base64.b64decode(sheet['runs']), '<u2').reshape(-1, 2).astype(np.int64)
    x, v = d[:, 0], d[:, 1]
    prev = np.roll(x, 1); prev[0] = 0
    prev[np.nonzero(x == sheet['w'])[0][:-1] + 1] = 0
    return np.repeat(v, x - prev).astype(np.uint16).reshape(sheet['h'], sheet['w'])

def width(line):
    return font.getlength(line) / 100 + SPACING * max(len(line) - 1, 0)

def layouts(name):
    words = name.split()
    out = [[name]]
    bad = lambda part: part.split()[-1].lower() in ('&', 'and') or part.split()[0] == '&'
    for i in range(1, len(words)):
        a, b = ' '.join(words[:i]), ' '.join(words[i:])
        if not (bad(a) or bad(b)):
            out.append([a, b])
        for j in range(i + 1, len(words)):
            c = [' '.join(words[:i]), ' '.join(words[i:j]), ' '.join(words[j:])]
            if len(name) > 18 and not any(bad(x) for x in c):
                out.append(c)
    return out

def box(lines):
    return max(width(l) for l in lines) + 2 * PAD, (len(lines) - 1) * LINE + CAP + 2 * PAD

def depth(mask):
    d = np.zeros(mask.shape, np.int32); cur = mask.copy(); lvl = 0
    while cur.any():
        lvl += 1; d[cur] = lvl
        c = cur.copy()
        c[1:] &= cur[:-1]; c[:-1] &= cur[1:]; c[:, 1:] &= cur[:, :-1]; c[:, :-1] &= cur[:, 1:]
        cur = c
    return d

GX = np.linspace(-.5, .5, 17); GY = np.linspace(-.5, .5, 7)
def fits(mask, cx, cy, w, h):
    xs = np.round(cx + GX * w).astype(int); ys = np.round(cy + GY * h).astype(int)
    if xs.min() < 0 or ys.min() < 0 or xs.max() >= mask.shape[1] or ys.max() >= mask.shape[0]:
        return False
    return bool(mask[np.ix_(ys, xs)].all())

def place(mask, name, cap):
    """Best (cx, cy, size, lines) in mask cells; size in cells."""
    d = depth(mask)
    if d.max() == 0:
        return None
    flat = np.argsort(d, axis=None)[::-1]
    cand, seen = [], set()
    for f in flat[:20000]:
        j, i = divmod(int(f), mask.shape[1])
        key = (j // 4, i // 4)
        if key in seen:
            continue
        seen.add(key); cand.append((i, j))
        if len(cand) >= 120:
            break
    best = None
    for lines in layouts(name.upper()):
        bw, bh = box(lines)
        for i, j in cand:
            lo, hi = 0., min(2 * d[j, i] / bh + 2, cap / FILL)
            if best and hi * (1, .9, .8)[len(lines) - 1] <= best[0]:
                continue
            for _ in range(14):
                mid = (lo + hi) / 2
                if fits(mask, i, j, bw * mid, bh * mid):
                    lo = mid
                else:
                    hi = mid
            score = lo * (1, .9, .8)[len(lines) - 1]
            if lo > 0 and (best is None or score > best[0]):
                best = (score, i, j, lo, lines)
    if best is None:                       # sliver shapes: deepest point, depth-sized
        j, i = np.unravel_index(d.argmax(), d.shape)
        return i, j, d.max() * .9, [name.upper()]
    _, i, j, size, lines = best
    return i, j, min(size * FILL, cap), lines

# ---------------------------------------------------------------- world areas
world = json.loads((root / 'world.json').read_text(encoding='utf-8'))
earth = json.loads((root / 'earth.json').read_text(encoding='utf-8'))
owners = json.loads((root / 'world-owners.json').read_text(encoding='utf-8'))
outer, margin = decode(world['sheets'][0]), decode(world['sheets'][1])
own = np.asarray(Image.open(root / 'owners.png'))
ox, oy, ux, uy = earth['x'], earth['y'], earth['sx'], earth['sy']
bx, by = ox + earth['w'] * ux, oy + earth['h'] * uy

def owner_at(U, V):
    U = np.mod(U, 8000)
    inside = (U >= ox) & (U < bx) & (V >= oy) & (V < by)
    i = np.clip(((U - ox) / ux).astype(int), 0, earth['w'] - 1); j = np.clip(((V - oy) / uy).astype(int), 0, earth['h'] - 1)
    regional = np.where(own[j, i] == 0, margin[j, i], 0)
    out = outer[np.clip(V.astype(int), 0, 3999), np.clip(U.astype(int), 0, 7999)]
    return np.where(inside, regional, out)

reg = list(csv.DictReader(open(root / 'register.csv', encoding='utf-8-sig')))
regional_names = {re.sub(r'\W+', ' ', n).strip().lower() for r in reg for n in (r['Display name'], r['Central label']) if n}
labels = world['labels']
def display(k, a):
    o = owners.get(a['id'])
    if o:
        return o['name']
    texts = [labels[j][0] for j in a['labels'] if len(labels[j][0]) > 1]
    return texts[0] if len(texts) == 1 else None

found = []
for key, a in world['areas'].items():
    name = display(key, a)
    if not name:
        continue
    l, t, r, b = a['box']
    span = max(r - l, b - t)
    step = max(span / 360, .05)
    U, V = np.meshgrid(np.arange(l - step, r + step, step) + step / 2, np.arange(t - step, b + step, step) + step / 2)
    mask = owner_at(U, V) == int(key)
    if mask.sum() < 4:
        continue
    cx_, cy_ = U[0].mean(), V[:, 0].mean()
    if ox <= cx_ < bx and oy <= cy_ < by and re.sub(r'\W+', ' ', name).strip().lower() in regional_names:
        continue                           # already titled by the regional map
    res = place(mask, name, cap=80 / step)
    if not res:
        continue
    i, j, size, lines = res
    found.append({'id': a['id'], 'name': name, 'x': round(float(U[0, i]), 2), 'y': round(float(V[j, 0]), 2),
                  'size': round(float(size * step), 3), 'lines': lines, 'rank': float(size * step)})

# One title per name per region: drop smaller duplicates within 600 world units.
found.sort(key=lambda e: -e['rank'])
titles = []
for e in found:
    if any(o['name'].lower() == e['name'].lower() and math.dist((o['x'], o['y']), (e['x'], e['y'])) < 600 for o in titles):
        continue
    titles.append({k: v for k, v in e.items() if k != 'rank'})
(root / 'world-titles.json').write_text(json.dumps(titles, ensure_ascii=False, indent=0), encoding='utf-8')

# ----------------------------------------------------------- moved regional titles
moved = json.loads((root / 'relabels.json').read_text(encoding='utf-8'))
index = {r['Stable key']: int(r['Place index']) for r in reg if r['Place index'].strip()}
F = 4
for m in moved:
    k = index[m['key']]
    ys, xs = np.nonzero(own[::F, ::F] == k)
    j0, j1, i0, i1 = ys.min() - 2, ys.max() + 3, xs.min() - 2, xs.max() + 3
    sub = own[max(0, j0 * F):j1 * F:F, max(0, i0 * F):i1 * F:F] == k
    i, j, size, lines = place(sub, m['text'].replace('\n', ' '), cap=520 / F)
    m.update(x=int((max(0, i0) + i) * F), y=int((max(0, j0) + j) * F), size=int(size * F), lines=lines)
(root / 'relabels.json').write_text(json.dumps(moved, ensure_ascii=False, indent=0), encoding='utf-8')
print(len(titles), 'world titles;', ', '.join(f"{m['key']} {m['size']}" for m in moved))
