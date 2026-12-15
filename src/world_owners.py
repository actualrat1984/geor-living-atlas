"""Assign owners and names to unlabelled world-map areas.

Owner ruling (Mikhail, 2026-12-15): on the Wonderdraft world map a nation and
its colonies share one region colour. WD-169 (Venner colour) is a Vennerian
colony and WD-012 (Anos colour) belongs to Anos. Areas in a verified colour
group therefore take that group's owner. A colony is named after the holding
listed in the owner's "Colonies & Holdings" article when that holding's
lettering is printed next to it; otherwise it carries the owner's name.

Areas outside a verified group may receive a name from the nearest printed
nation lettering. Those names stay marked as unconfirmed and get no owner.

Reads only compiled files. Writes app/compiled/world-owners.json.
"""
import csv, json, math, re
from collections import defaultdict
from pathlib import Path

out = Path('app/compiled')
world = json.loads((out / 'world.json').read_text(encoding='utf-8'))
book = json.loads((out / 'book.json').read_text(encoding='utf-8'))
reg = {r['Key']: r for r in csv.DictReader(open(out / 'world-register.csv', encoding='utf-8-sig'))}
regional = list(csv.DictReader(open(out / 'register.csv', encoding='utf-8-sig')))
areas = {a['id']: a for a in world['areas'].values()}
docs = {d['path']: d for d in book['docs']}
nation_by_path = {r['Vault path']: r['Nation key'] for r in regional if r['Stable key'] == r['Nation key'] and r['Vault path']}

def norm(s):
    return re.sub(r'[^a-z0-9]+', ' ', s.lower().replace('`', "'").replace('’', "'")).strip()

title_index = defaultdict(list)
for p, d in docs.items():
    for t in [d['name'], *d.get('alias', [])]:
        title_index[norm(t)].append(p)

VENNER = 'World/Nations/South Erisdar/Vennerian Trade Republic.md'
ANOS = 'World/Nations/South Erisdar/Anos Plutocracy.md'
AENID = 'World/Nations/West Erisdar/Aenid Kingdom.md'

# Colour groups whose owner is verified by the owner's ruling, the lore or a
# single printed nation title inside the group. Distant members are allowed
# only where the lore lists them as holdings (Venner, Anos).
VERIFIED = {
    '#7db592': VENNER,   # Vennerian Pride is a listed Venner colony; WD-169 ruling
    '#baba57': ANOS,     # Arrow of Anos and Tatak are listed Anos holdings; WD-012 ruling
    '#baba69': AENID,    # Aenid owns Erima island; AENID KINGDOM lettering around every member
    '#adbc77': 'World/Nations/Cubri Archipelago/Aocubri.md',  # sole nation of the Cubri Archipelago
    '#5aa04a': 'World/Nations/Meble/Sousu.md',  # Sousu Manga and Sousu Cherlote island holdings
}
LOCAL_RANGE = 800  # world units; single-title groups beyond this are left for review
SKIP = {'wd-000'}  # multi-label base polygon under the regional maps

# Holdings: parse "Colonies & Holdings" tables and "Owns:" lines from the book.
holdings = defaultdict(dict)  # owner path -> {holding title: holding path or None}
def link_target(text):
    t = text.split('|')[0].split('#')[0].strip()
    t = t.split('/')[-1]
    hits = title_index.get(norm(t), [])
    return hits[0] if len(hits) == 1 else None
for p, d in docs.items():
    text = d.get('text', '')
    sec = re.search(r'^## (?:Colonies & Holdings|Island Holdings|Holdings)\n(.*?)(?=^## |\Z)', text, re.M | re.S)
    if sec:
        for row in re.findall(r'^(?:\||-)\s*\*\*(.+?)\*\*', sec.group(1), re.M):
            m = re.match(r'\[\[(.+?)\]\]', row)
            if m:
                raw = m.group(1)
                shown = raw.split('|')[-1]
                holdings[p][shown.strip()] = link_target(raw)
            else:
                holdings[p][row.strip()] = None
    for m in re.finditer(r'^- Owns:\s*(.+)$', text, re.M):
        for raw in re.findall(r'\[\[(.+?)\]\]', m.group(1)):
            holdings[p][raw.split('|')[-1].strip()] = link_target(raw)
# Articles named '<Owner> <Place>' (Sousu Megrel, Anos Marti) are holdings too.
for p, d in docs.items():
    for q, e in docs.items():
        if p != q and p.startswith('World/Nations/') and d['name'].startswith(e['name'] + ' ') and q in holdings:
            holdings[q].setdefault(d['name'], p)
parent_of = {hp: owner for owner, hs in holdings.items() for hp in hs.values() if hp}

def nearby(k):
    return [t.strip() for t in reg[k]['Nearby lettering for review'].split('|') if t.strip()]

def holding_title(owner, title):
    # Drop the owner's own name words: lettering reads 'Maloca' for 'Anos Maloca'.
    own = set(norm(owner_name(owner)).split()) | {'venner'} if owner == VENNER else set(norm(owner_name(owner)).split())
    t = norm(re.sub(r'\(.*?\)', '', title))
    short = ' '.join(w for w in t.split() if w not in own)
    return t, short

def holding_for(owner, k, letterings=None):
    """Return (title, path) of the owner's holding printed near area k."""
    hs = holdings.get(owner, {})
    for lettering in letterings if letterings is not None else nearby(k):
        n = norm(lettering)
        best = None
        for title, path in hs.items():
            t, short = holding_title(owner, title)
            if not t:
                continue
            # Exact, lettering contains the whole holding title, the title
            # contains the whole lettering (two words or more), or the
            # lettering equals the title without the owner's name.
            if n == t or n == short or re.search(r'\b' + re.escape(t) + r'\b', n) or (len(n.split()) >= 2 and re.search(r'\b' + re.escape(n) + r'\b', t)):
                if best is None or len(t) > len(norm(best[0])):
                    best = (title, path)
        if best:
            return best
    return None

def owner_name(path):
    return docs[path]['name'] if path in docs else Path(path).stem

groups = defaultdict(list)
for k, a in areas.items():
    if k not in SKIP:
        groups[a['fill']].append(k)

result = {}
def assign(k, owner, basis, note):
    rec = {'owner': owner_name(owner), 'article': owner, 'basis': basis, 'note': note}
    nk = nation_by_path.get(owner)
    if nk:
        rec['nation'] = nk
    label = reg[k]['Lettering inside']
    if label:
        rec['name'] = reg[k]['Lettering inside'].split('|')[0].strip()
        if reg[k]['Article path'] and reg[k]['Article path'] != owner:
            rec['holding'] = reg[k]['Article path']
    else:
        h = holding_for(owner, k)
        if h:
            rec['name'] = h[0]
            if h[1]:
                rec['holding'] = h[1]
        else:
            rec['name'] = owner_name(owner)
    result[k] = rec

TITLED = {'Exact nation title', 'Spelling candidate', 'Nation alias'}
def owned_by(k, owner):
    p = reg[k]['Article path']
    if p == owner or parent_of.get(p) == owner:
        return True
    label = norm(reg[k]['Lettering inside'].split('|')[0])
    return any(label in holding_title(owner, t) for t in holdings.get(owner, {}))

for fill, keys in groups.items():
    titled = [k for k in keys if reg[k]['Status'] in TITLED and reg[k]['Article path']]
    owners = {parent_of.get(reg[k]['Article path'], reg[k]['Article path']) for k in titled}
    if fill in VERIFIED:
        owner = VERIFIED[fill]
        for k in keys:
            if reg[k]['Lettering inside'] and not owned_by(k, owner):
                print('kept own identity:', k, reg[k]['Lettering inside'])
                continue  # a different printed nation keeps its own identity
            assign(k, owner, 'colour', 'Same world-map colour as ' + owner_name(owner))
        continue
    if len(owners) != 1:
        continue
    owner = owners.pop()
    far = [k for k in keys if not reg[k]['Lettering inside'] and min(math.dist(areas[k]['pin'], areas[t]['pin']) for t in titled) > LOCAL_RANGE]
    if far:
        print('left for review (distant member):', fill, owner_name(owner), far)
        continue
    for k in keys:
        if not reg[k]['Lettering inside'] or k in titled:
            assign(k, owner, 'colour', 'Same world-map colour as ' + owner_name(owner))

# Printed holdings that carry their own title still belong to the parent.
for k, r in reg.items():
    p = r['Article path']
    if k not in result and p in parent_of and k not in SKIP:
        assign(k, parent_of[p], 'holding', owner_name(parent_of[p]) + ' lists this place among its holdings')

# Remaining unlabelled areas: propose the nearest printed nation lettering.
# Skip nations whose colour is already known elsewhere, their holdings and
# nations printed inside another polygon: those would contradict the map.
taken = set(nation_by_path) | {r['Vault path'] for r in regional if r['Vault path']} | {v.get('article') for v in result.values()} | {v.get('holding') for v in result.values()} | set(parent_of) \
    | {r['Article path'] for r in reg.values() if r['Article path']}
def propose(k):
    for lettering in nearby(k):
        n = norm(lettering)
        if any(n in holding_title(o, t) for o, hs in holdings.items() for t in hs):
            continue  # a listed holding of some nation, whose colour differs here
        hits = [p for p in title_index.get(n, []) if p.startswith('World/Nations/') and docs[p]['fields'].get('status') != 'hub']
        if len(hits) == 1 and hits[0] not in taken:
            return hits[0]
open_keys = [k for k, r in reg.items() if k not in result and k not in SKIP and not r['Lettering inside'] and sum(areas[k]['cells'])]
for fill, keys in groups.items():
    members = [k for k in keys if k in open_keys]
    if not members:
        continue
    ownerless = not any(reg[k]['Lettering inside'] for k in keys)
    votes = defaultdict(int)
    for k in members:
        p = propose(k)
        if p:
            votes[p] += 1
    for k in members:
        p = max(votes, key=votes.get) if ownerless and votes else propose(k)
        if p:
            result[k] = {'name': docs[p]['name'], 'proposal': p, 'basis': 'lettering', 'note': 'Nearest printed nation lettering · unconfirmed'}

# The Erima archipelago south of Venner has its own colour. ERIMA is printed
# there, but the Erima article puts Erima island under Aenid, whose colour is
# different. Name it from the lettering and leave the owner open.
for k in groups['#5abc6b']:
    result.setdefault(k, {'name': 'Erima Archipelago', 'basis': 'lettering', 'note': 'ERIMA is printed here · owner unconfirmed'})

(out / 'world-owners.json').write_text(json.dumps(dict(sorted(result.items())), ensure_ascii=False, indent=1), encoding='utf-8')
by = defaultdict(int)
for v in result.values():
    by[v['basis']] += 1
left = [k for k, r in reg.items() if k not in result and not r['Lettering inside'] and sum(areas[k]['cells']) and k not in SKIP]
print(len(result), 'areas assigned', dict(by), '·', len(left), 'unlabelled areas left:', ' '.join(left))
