"""Move regional titles that the provisional extensions left at a territory's edge.

Twenty Erisdar territories continue past the edge of the regional drawing to
the world coastline. Their painted titles stayed where the drawing ended, so
LOREN, PILFERHORN, MATTERBLEAK and others sit on a border. For every title
whose centre is shallow inside a mostly provisional territory, this script

1. removes the painted lettering from the published art (tiles and
   atlas.webp) by copying nearby ground of the same territory over the ink,
2. writes app/compiled/relabels.json with the title, size and a new centre at
   the territory's deepest point. The browser draws it in Aladin, the font of
   the original Wonderdraft lettering.

Run after src/publish.cjs. Reads app/data/central-labels.json (src/wd_labels.py),
owners.png and register.csv. Source maps, the book and geometry are unchanged.
Running it twice is safe: erased titles have no ink left to find.
"""
import csv, json, re
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
Image.MAX_IMAGE_PIXELS = None

root = Path('app/compiled')
FONT = Path('app/fonts/Aladin-Regular.ttf')
own = np.asarray(Image.open(root / 'owners.png'))
H, W = own.shape
L, T = 3200, 2240                       # central drawing origin on the atlas grid
labels = json.loads(Path('app/data/central-labels.json').read_text(encoding='utf-8'))
reg = list(csv.DictReader(open(root / 'register.csv', encoding='utf-8-sig')))
norm = lambda s: re.sub(r'\s+', ' ', s.upper()).strip()
by_label = {}
for r in reg:
    if r['Central label'] and r['Place index'].strip():
        for t in r['Central label'].split('/'):
            by_label[norm(t)] = r

F = 8
small = own[::F, ::F]
def depth(mask):
    d = np.zeros(mask.shape, np.int16); cur = mask.copy(); lvl = 0
    while cur.any():
        lvl += 1; d[cur] = lvl
        c = cur.copy()
        c[1:] &= cur[:-1]; c[:-1] &= cur[1:]; c[:, 1:] &= cur[:, :-1]; c[:, :-1] &= cur[:, 1:]
        cur = c
    return d

def text_size(text, size):
    f = ImageFont.truetype(str(FONT), size)
    im = Image.new('L', (1, 1)); d = ImageDraw.Draw(im)
    l, t, r, b = d.multiline_textbbox((0, 0), text, font=f, anchor='mm', align='center', spacing=size * .05)
    return r - l, b - t

def fits(k, cx, cy, w, h):
    xs = np.linspace(cx - w / 2, cx + w / 2, 9).astype(int); ys = np.linspace(cy - h / 2, cy + h / 2, 5).astype(int)
    if xs.min() < 0 or ys.min() < 0 or xs.max() >= W or ys.max() >= H:
        return False
    return bool((own[np.ix_(ys, xs)] == k).all())

moves = []
for lab in labels:
    r = by_label.get(norm(lab['text']))
    if not r or not lab['size']:
        continue
    k = int(r['Place index']); mx, my = int(lab['x']) + L, int(lab['y']) + T
    provisional = int(r['Provisional cells'] or 0) / max(1, int(r['Merged cells'] or 1))
    if provisional < .3:
        continue
    d = depth(small == k); deep = int(d.max())
    here = int(d[min(my // F, d.shape[0] - 1), min(mx // F, d.shape[1] - 1)])
    if deep * F < 160 or here >= .5 * deep:
        continue
    # Deepest point; for wide titles prefer the deepest point where the text fits.
    size = lab['size']; text = lab['text']
    order = np.argsort(d, axis=None)[::-1][:4000]
    best = None
    for scale in (1, .9, .8, .7, .6):
        w, h = text_size(text, int(size * scale))
        for flat in order[:4000:7]:
            j, i = np.unravel_index(flat, d.shape)
            cx, cy = i * F + F // 2, j * F + F // 2
            if fits(k, cx, cy, w * 1.08, h * 1.25):
                best = (cx, cy, int(size * scale)); break
        if best:
            break
    if not best:
        j, i = np.unravel_index(d.argmax(), d.shape); best = (i * F + F // 2, j * F + F // 2, int(size * .6))
    moves.append({'key': r['Stable key'], 'k': k, 'text': text, 'from': [mx, my], 'rot': lab['rot'], 'size': size,
                  'x': int(best[0]), 'y': int(best[1]), 'drawSize': int(best[2])})

# ---- Art access: tiles are the 1:1 grid in 10 x 8 pieces with a 4 px overlap.
tiles = root / 'tiles'
def tile_box(tx, ty):
    left, top = max(0, tx * 1344 - 4), max(0, ty * 1200 - 4)
    return left, top, min(W, (tx + 1) * 1344 + 4), min(H, (ty + 1) * 1200 + 4)
def read(x0, y0, x1, y1):
    out = np.zeros((y1 - y0, x1 - x0, 3), np.uint8)
    for tx in range(10):
        for ty in range(8):
            l, t, r, b = tile_box(tx, ty)
            if r <= x0 or l >= x1 or b <= y0 or t >= y1:
                continue
            im = np.asarray(Image.open(tiles / f'{tx}-{ty}.webp').convert('RGB'))
            a0, b0, a1, b1 = max(x0, l), max(y0, t), min(x1, r), min(y1, b)
            out[b0 - y0:b1 - y0, a0 - x0:a1 - x0] = im[b0 - t:b1 - t, a0 - l:a1 - l]
    return out
def write(x0, y0, arr):
    y1, x1 = y0 + arr.shape[0], x0 + arr.shape[1]
    for tx in range(10):
        for ty in range(8):
            l, t, r, b = tile_box(tx, ty)
            if r <= x0 or l >= x1 or b <= y0 or t >= y1:
                continue
            im = np.array(Image.open(tiles / f'{tx}-{ty}.webp').convert('RGB'))
            a0, b0, a1, b1 = max(x0, l), max(y0, t), min(x1, r), min(y1, b)
            im[b0 - t:b1 - t, a0 - l:a1 - l] = arr[b0 - y0:b1 - y0, a0 - x0:a1 - x0]
            Image.fromarray(im).save(tiles / f'{tx}-{ty}.webp', quality=93, method=4)

def shrink(mask, n):
    m = mask.copy()
    for _ in range(n):
        c = m.copy(); c[1:] &= m[:-1]; c[:-1] &= m[1:]; c[:, 1:] &= m[:, :-1]; c[:, :-1] &= m[:, 1:]; m = c
    return m
def grow(mask, n):
    m = mask.copy()
    for _ in range(n):
        c = m.copy(); c[1:] |= m[:-1]; c[:-1] |= m[1:]; c[:, 1:] |= m[:, :-1]; c[:, :-1] |= m[:, 1:]; m = c
    return m


def blur(a, r):
    """Three box passes approximate a Gaussian (cumulative sums, edges clamped)."""
    for _ in range(3):
        for axis in (0, 1):
            pad = [(0, 0)] * a.ndim; pad[axis] = (r + 1, r)
            c = np.cumsum(np.pad(a, pad, mode='edge'), axis=axis)
            hi = np.take(c, range(2 * r + 1, c.shape[axis]), axis=axis)
            lo = np.take(c, range(0, c.shape[axis] - 2 * r - 1), axis=axis)
            a = (hi - lo) / (2 * r + 1)
    return a
def smooth(img, known, r):
    out = img.copy(); todo = np.ones(known.shape, bool)
    for rr in (r, 3 * r, 9 * r):
        rr = min(rr, min(known.shape) // 2 - 2)
        w = blur(known.astype(float), rr)
        v = blur(img * known[..., None], rr)
        ok = todo & (w > .02)
        out[ok] = v[ok] / w[ok][:, None]
        todo &= ~ok
    return out

atlas = np.array(Image.open(root / 'atlas.webp').convert('RGB'))
erased = 0
for mv in moves:
    k, s = mv['k'], mv['size']; mx, my = mv['from']
    tw, th = text_size(mv['text'], int(s * 1.45))
    a = np.radians(abs(mv['rot']))
    bw = tw * np.cos(a) + th * np.sin(a); bh = tw * np.sin(a) + th * np.cos(a)
    hx, hy = int(bw / 2 + 1.2 * s), int(bh / 2 + 1.2 * s); reach = int(4 * s)
    x0, y0 = max(0, mx - hx - reach), max(0, my - hy - reach)
    x1, y1 = min(W, mx + hx + reach), min(H, my + hy + reach)
    art = read(x0, y0, x1, y1).astype(np.int16)
    mine = own[y0:y1, x0:x1] == k
    inner = shrink(mine, 6)
    R, G, B = art[..., 0], art[..., 1], art[..., 2]
    lum = R * .29 + G * .58 + B * .13
    ink = (lum < 62) & (art.max(2) - art.min(2) < 30)
    blue = (B > R + 13) & (B > G + 7)
    box = np.zeros_like(mine); box[max(0, my - hy - y0):my + hy - y0, max(0, mx - hx - x0):mx + hx - x0] = True
    # Whole word as one blob, wide enough to take the soft glow the painting
    # keeps around its lettering; an ink-only mask leaves a ghost.
    mask = shrink(grow(ink & inner & box, 26), 10) & mine & shrink(mine, 3)
    if mask.sum() < 50:
        continue
    ys, xs = np.nonzero(mask)
    known = mine & ~mask & ~ink & ~blue
    # Low frequencies: normalised blur of the surrounding ground (fills tone,
    # gradients and relief wash); high frequencies: paper grain from a clean
    # source nearby of the same territory.
    low = smooth(art.astype(float), known, 28)
    found, best = None, None
    for radius in np.arange(.8, 5, .2) * s:
        for ang in np.linspace(0, 2 * np.pi, 24, endpoint=False):
            dx, dy = int(radius * np.cos(ang)), int(radius * np.sin(ang))
            sx, sy = xs + dx, ys + dy
            if sx.min() < 0 or sy.min() < 0 or sx.max() >= art.shape[1] or sy.max() >= art.shape[0] or mask[sy, sx].any():
                continue
            if inner[sy, sx].mean() < .97 or blue[sy, sx].mean() > .01:
                continue
            src = art[sy, sx].astype(float)
            score = ink[sy, sx].mean() * 50 + (lum[sy, sx] < lum[known].mean() - 22).mean() * 20 + src.std(0).mean() / 10
            if best is None or score < best:
                best, found = score, (dx, dy)
        if best is not None and best < .5:
            break
    patch = low.copy()
    if found:
        dx, dy = found
        grain = art.astype(float) - smooth(art.astype(float), mine & ~ink, 6)
        patch[ys, xs] += grain[ys + dy, xs + dx]
    else:
        print('tone fill only for', mv['key'])
    alpha = np.asarray(Image.fromarray((shrink(mask, 4) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))) / 255.
    alpha = np.where(mask, np.maximum(alpha, grow(ink, 3)), 0)[..., None]
    new = (art * (1 - alpha) + patch * alpha).round().clip(0, 255).astype(np.uint8)
    write(x0, y0, new)
    # atlas.webp is the same art at a quarter: average 4 x 4 blocks.
    ax0, ay0 = (x0 + 3) // 4 * 4, (y0 + 3) // 4 * 4; ax1, ay1 = x1 // 4 * 4, y1 // 4 * 4
    blk = new[ay0 - y0:ay1 - y0, ax0 - x0:ax1 - x0].reshape((ay1 - ay0) // 4, 4, (ax1 - ax0) // 4, 4, 3).mean((1, 3))
    hit = mask[ay0 - y0:ay1 - y0, ax0 - x0:ax1 - x0].reshape((ay1 - ay0) // 4, 4, (ax1 - ax0) // 4, 4).any((1, 3))
    region = atlas[ay0 // 4:ay1 // 4, ax0 // 4:ax1 // 4]
    region[hit] = blk[hit].round().astype(np.uint8)
    erased += 1
Image.fromarray(atlas).save(root / 'atlas.webp', quality=89, method=4)

out = [{'key': m['key'], 'text': m['text'], 'x': m['x'], 'y': m['y'], 'size': m['drawSize']} for m in moves]
(root / 'relabels.json').write_text(json.dumps(out, ensure_ascii=False, indent=0), encoding='utf-8')
print(len(moves), 'titles moved,', erased, 'erased from the art:', ', '.join(m['text'].replace('\n', ' ') for m in moves))
