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
SKIP = {'wd-000'}  # Northaxeland's polygon also lies under the regional maps; named below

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
        # The article title carries the canonical spelling (Lumina Kingdom, not 'Lumina kingdom').
        rec['name'] = owner_name(reg[k]['Article path']) if reg[k]['Article path'] in docs else reg[k]['Lettering inside'].split('|')[0].strip()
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

# Owner rulings (Mikhail, 2026-12-15) that override colour and lettering.
ERIMA = 'World/Nations/Luminous Sea Islands/Erima.md'
HARPIES = 'World/Species/Harpies/Harpies.md'
RULINGS = {
    # "Erima island is from Aenid": the ERIMA islands south of Venner.
    **{k: (AENID, ERIMA, 'Erima', 'Erima island belongs to the Aenid Kingdom (owner ruling)') for k in groups['#5abc6b']},
    # The teal area east of Mongrel Forest is the Harpies area, not Erislod.
    'wd-056': (None, HARPIES, 'Harpies', 'Harpies area (owner ruling)'),
}
# Areas with several printed names: the nation title among them, checked on
# the world painting (NORTHAXELAND over the -boria provinces, Mann Order
# around Erilian Occupied, Sus Principality around Sossan, Asatru).
PRINTED = {
    'wd-000': 'World/Nations/North Erisdar/Northaxeland.md',
    'wd-036': 'World/Nations/North Erisdar/Mann Order.md',
    'wd-025': 'World/Nations/Meble/Sus Principality.md',
}
for k, path in PRINTED.items():
    RULINGS[k] = (path, None, owner_name(path), 'Nation title printed inside this area on the world map')
asatru = next((reg[k]['Article path'] for k in reg if reg[k]['Lettering inside'] == 'ASATRU EMPIRE'), None)
if asatru:
    RULINGS['wd-115'] = (asatru, "World/Locations/Knight's Thorn.md", "Knight's Thorn", 'ASATRU and Knight’s thorn are printed here; same colour as the Asatru Empire')
# Checked one by one on the world painting (audit 2026-12-15).
TESSA = 'World/Nations/Dissenbarg/Tessa.md'
CORINITE = 'World/Organizations/Corinite League/Corinite League.md'
MATTERBLEAK = 'World/Nations/West Erisdar/Matterbleak.md'
for k in ('wd-066', 'wd-067', 'wd-193'):
    RULINGS[k] = (TESSA, 'World/Nations/Dissenbarg/Tessalian Tibia.md', 'Tessalian Tibia', 'Tibia is printed here; the Corinite League article says Tessa holds Tibia')
for k in ('wd-194', 'wd-195'):
    RULINGS[k] = (CORINITE, None, 'Corinite League', 'Unlettered islands in the Corinite League colour')
for k in ('wd-044', 'wd-045', 'wd-046'):
    RULINGS[k] = (MATTERBLEAK, None, 'Matterbleak', 'Islets off Korin and Merito in Matterbleak’s colour')
RULINGS['wd-283'] = (None, HARPIES, 'Harpies', 'Same colour as the Harpies areas of Tuba and Dissenbarg')
EVIDENCE = {'wd-066', 'wd-067', 'wd-193', 'wd-194', 'wd-195', 'wd-044', 'wd-045', 'wd-046', 'wd-283'}
for k, (owner, holding, name, note) in RULINGS.items():
    rec = {'name': name, 'basis': 'printed' if k in PRINTED else 'colour' if k in EVIDENCE else 'ruling', 'note': note}
    if holding:
        rec['holding'] = holding
    if owner:
        rec.update(owner=owner_name(owner), article=owner)
        if nation_by_path.get(owner):
            rec['nation'] = nation_by_path[owner]
    result[k] = rec

# Lettering names checked one by one against the world painting.
AUDITED = {'wd-047', 'wd-048', 'wd-111', 'wd-132', 'wd-134', 'wd-160', 'wd-188', 'wd-191', 'wd-192',
           'wd-268', 'wd-269', 'wd-270', 'wd-271'}
for k in AUDITED:
    if result.get(k, {}).get('basis') == 'lettering':
        result[k].update(basis='printed', note='Name printed beside this area on the world map')

(out / 'world-owners.json').write_text(json.dumps(dict(sorted(result.items())), ensure_ascii=False, indent=1), encoding='utf-8')
by = defaultdict(int)
for v in result.values():
    by[v['basis']] += 1
left = [k for k, r in reg.items() if k not in result and not r['Lettering inside'] and sum(areas[k]['cells']) and k not in SKIP]
print(len(result), 'areas assigned', dict(by), '·', len(left), 'unlabelled areas left:', ' '.join(left))
