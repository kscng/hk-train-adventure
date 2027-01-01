#!/usr/bin/env python3
"""Turns the transport project's map files into the game's data/ folder.
Run: python3 tools/export.py <path to transport_optimization>
Reads only: OpenStreetMap extract (ODbL), Lands Department 5 m terrain, MTR station list."""
import heapq, json, math, pathlib, sys
import numpy as np
import osm

SRC = pathlib.Path(sys.argv[1])
OUT = pathlib.Path(__file__).resolve().parent.parent / 'data'
LON0, LAT0 = 114.13, 22.35                      # the game's origin; x east, z south, metres
KX, KZ = 111320 * math.cos(math.radians(LAT0)), 110740
px = lambda lon: (np.asarray(lon) - LON0) * KX
pz = lambda lat: -(np.asarray(lat) - LAT0) * KZ

# ---- terrain (HK1980 grid, int16 decimetres, rows from the north)
f = SRC / 'web/data/hk-dtm-5m.bin'
cols, rows = np.fromfile(f, '<i4', 2); west, south, cell = np.fromfile(f, '<f8', 3, offset=8)
dtm = np.memmap(f, '<i2', 'r', 32, (int(rows), int(cols)))
A, E2 = 6378388.0, 2 / 297 - 1 / 297 ** 2
def merid(p):
    return A * ((1 - E2/4 - 3*E2*E2/64) * p - 3/8 * (E2 + E2*E2/4) * np.sin(2*p) + 15/256 * E2*E2 * np.sin(4*p))
P0, L0 = math.radians(22 + 18/60 + 43.68/3600), math.radians(114 + 10/60 + 42.8/3600)
def hk80(x, z):
    lon, lat = np.asarray(x) / KX + LON0, -np.asarray(z) / KZ + LAT0
    p, dl = np.radians(lat + 5.5/3600), np.radians(lon - 8.8/3600) - L0
    s, c, t = np.sin(p), np.cos(p), np.tan(p); nu = A / np.sqrt(1 - E2*s*s); rho = A*(1-E2) / (1 - E2*s*s)**1.5
    return 836694.05 + nu*(dl*c + (dl*c)**3/6 * (nu/rho - t*t)), 819069.8 + merid(p) - merid(P0) + nu*s*dl*dl/2*c
def ground(x, z, src=dtm, r0=0, c0=0):
    e, n = hk80(x, z)
    c = np.floor((e - west) / cell).astype(int); r = np.floor((south + rows*cell - n) / cell).astype(int)
    ok = (c >= 0) & (c < cols) & (r >= 0) & (r < rows)
    v = np.where(ok, src[np.clip(r - r0, 0, src.shape[0]-1), np.clip(c - c0, 0, src.shape[1]-1)], 0) / 10.0
    return np.where(v < -50, 0, v)

print('reading map…')
I, X, Y, pts, ways, rels = osm.load(SRC / 'input/osm/hong-kong.osm.pbf')
def xy(refs):
    k = np.clip(np.searchsorted(I, refs), 0, len(I)-1); ok = I[k] == refs; k = k[ok]
    return np.c_[px(X[k]), pz(Y[k])]
name = lambda t: t.get('name:en') or t.get('name') or ''
zh = lambda t: t.get('name:zh') or ''
R1 = lambda a: np.round(np.asarray(a, float), 1).reshape(-1).tolist()

def rings(members):                              # outer rings of a multipolygon
    segs = [ways[i][1].tolist() for i in members if i in ways]; out = []
    while segs:
        r = segs.pop()
        while r[0] != r[-1]:
            for k, s in enumerate(segs):
                if s[0] == r[-1]: r += s[1:]; break
                if s[-1] == r[-1]: r += s[-2::-1]; break
            else: break
            segs.pop(k)
        if len(r) > 3 and r[0] == r[-1]: out.append(np.array(r))
    return out
shapes = [(t, r) for t, r in ways.values() if t and len(r)]
for t, role, mem, ty in rels:
    if t.get('type') in ('multipolygon', 'site') and any(k in t for k in ('building','attraction','natural','water','landuse','leisure','highway')):
        shapes += [(t, r) for r in rings([m for m, ro, k in zip(mem, role, ty) if k == 1 and ro in ('outer', '')])]

# ---- railway
net = json.load(open(SRC / 'input/reference/mtr-network.json')); st = net['stations']
pos = {k: (float(px(v['lng'])), float(pz(v['lat']))) for k, v in st.items()}
RELNAME = {'AEL':['Airport Express'],'DRL':['Disneyland Resort'],'EAL':['East Rail'],'ISL':['Island Line'],'KTL':['Kwun Tong'],'SIL':['South Island'],
           'TCL':['Tung Chung'],'TKL':['Tseung Kwan O'],'TML':['Tuen Ma'],'TWL':['Tsuen Wan']}
def graph(ids):
    g, tun = {}, {}
    for i in ids:
        if i not in ways or 'railway' not in ways[i][0] or ways[i][0]['railway'] == 'platform': continue
        t, r = ways[i]; r = r.tolist(); P = xy(r)
        if len(P) != len(r): continue
        u = 1 if 'tunnel' in t or t.get('location') == 'underground' or int(float(t.get('layer', '0').split(';')[0])) < 0 else 2 if 'bridge' in t else 0
        for a, b, p, q in zip(r, r[1:], P, P[1:]):
            d = math.dist(p, q); g.setdefault(a, []).append((b, d, u)); g.setdefault(b, []).append((a, d, u)); tun[a] = p; tun[b] = q
    return g, tun
def route(g, at, a, b):
    ids = list(at); P = np.array([at[i] for i in ids])
    d1, d2 = np.hypot(*(P - pos[a]).T), np.hypot(*(P - pos[b]).T)
    goal = {ids[k]: d2[k] for k in np.flatnonzero(d2 < d2.min() + 60)}
    Q = [(d1[k] * 3, ids[k]) for k in np.flatnonzero(d1 < d1.min() + 60)]; heapq.heapify(Q); best = {n: d for d, n in Q}; prev = {}; done = set()
    while Q:
        d, n = heapq.heappop(Q)
        if n in done: continue
        done.add(n)
        if n in goal and d1.min() + d2.min() < 800: break
        for m, w, u in g[n]:
            if d + w < best.get(m, 1e18): best[m] = d + w; prev[m] = (n, u); heapq.heappush(Q, (d + w, m))
    else: return None
    out = []
    while n in prev: p, u = prev[n]; out.append((n, u)); n = p
    return [(n, out[-1][1] if out else 0)] + out[::-1], d
def chain(line, stations):
    best = None
    cands = [[m for m, k in zip(mem, ty) if k == 1] for t, _, mem, ty in rels if t.get('type') == 'route' and t.get('route') in ('subway','train') and any(s in name(t) for s in RELNAME[line])]
    cands.append(sorted({m for c in cands for m in c}))
    for ids in cands:
        g, at = graph(ids)
        if not g: continue
        legs = [route(g, at, a, b) for a, b in zip(stations, stations[1:])]
        if any(l is None for l in legs): continue
        cost = sum(l[1] for l in legs)
        if best is None or cost < best[0]: best = cost, legs, at
    if not best: raise SystemExit(f'no track for {line} {stations}')
    P, U = [], []
    for legs, _ in best[1]:
        for n, u in legs:
            p = best[2][n]
            if not P or math.dist(P[-1], p) > .5: P.append(tuple(map(float, p))); U.append(u)
    return np.array(P), np.array(U)
def resample(P, U, step):
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; q = np.linspace(0, s[-1], max(2, int(s[-1] / step) + 1))
    return np.c_[np.interp(q, s, P[:,0]), np.interp(q, s, P[:,1])], U[np.minimum(np.searchsorted(s, q), len(U)-1)], q

TG = 90.0; TX0, TZ0, TW, TH = -33000, -25000, 745, 560
def smooth(a, n):
    k = np.hanning(n + 2)[1:-1]; return np.convolve(np.pad(a, n // 2, 'edge'), k / k.sum(), 'valid')[:len(a)]
gx, gz = np.meshgrid(TX0 + np.arange(TW) * TG, TZ0 + np.arange(TH) * TG)
off = np.array([-30, 0, 30]); H = np.median([ground(gx + a, gz + b) for a in off for b in off], axis=0)
H = np.maximum(H, 0)
def coarse(x, z):
    u, v = (x - TX0) / TG, (z - TZ0) / TG; i, j = np.floor(u).astype(int), np.floor(v).astype(int); u, v = u - i, v - j
    i = np.clip(i, 0, TW-2); j = np.clip(j, 0, TH-2)
    return (H[j,i]*(1-u) + H[j,i+1]*u)*(1-v) + (H[j+1,i]*(1-u) + H[j+1,i+1]*u)*v
routes, outdoor = [], []
for r in net['routes']:
    if not r['id'].endswith('UT') or 'RAC' in r['stations']: continue
    P, U = chain(r['line'], r['stations']); P, U, s = resample(P, U, 20)
    n = 7                                         # straighten out short tunnel/bridge flickers
    under = smooth((U == 1).astype(float), n) > .5; bridge = smooth((U == 2).astype(float), n) > .5
    g = coarse(P[:,0], P[:,1]); lo = np.minimum.reduce([g, *(coarse(P[:,0]+a, P[:,1]+b) for a, b in ((60,0),(-60,0),(0,60),(0,-60)))])
    y = np.where(under, np.minimum(lo - 14, 0), np.where(bridge | (g < 1.5), np.maximum(g + 7, 11), g + 2.5))
    y = smooth(y, 31); y = np.where(under, y, np.maximum(y, g + 2))
    for way in (range(1, len(y)), range(len(y) - 2, -1, -1)):      # no steeper than 7%: lift the low side
        for i in way: j = i - 1 if way.step > 0 else i + 1; y[i] = max(y[i], y[j] - .07 * s[1])
    y = smooth(y, 5)
    at, last = [], 0
    for k in r['stations']:
        d = np.hypot(*(P - pos[k]).T); d[:last] = 1e9; i = int(d.argmin()); at.append(round(float(s[i]))); last = i + 1
        if d[i] > 400: print('  far from track:', r['id'], k, round(d[i]))
    assert all(a < b for a, b in zip(at, at[1:])), r['id']
    routes.append(dict(id=r['id'][:-3], line=r['line'], stations=r['stations'], at=at, len=round(float(s[-1])), step=float(s[1]),
                       x=R1(P[:,0]), z=R1(P[:,1]), y=R1(y), u=''.join('1' if a else '0' for a in under)))
    outdoor.append(P[~under]); print(' ', r['id'], f'{s[-1]/1000:.1f} km', f'{100*under.mean():.0f}% underground')
json.dump(dict(stations={k: dict(en=v['en'], zh=v['tc'], x=round(pos[k][0]), z=round(pos[k][1])) for k, v in st.items()}, lines=net['lines'], routes=routes),
          open(OUT / 'mtr.json', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(dict(x0=TX0, z0=TZ0, step=TG, w=TW, h=TH), open(OUT / 'terrain.json', 'w')); np.round(H * 10).astype('<i2').tofile(OUT / 'terrain.bin')

if sys.argv[2:] == ['mtr']: raise SystemExit     # only the railway: python3 tools/export.py <source> mtr

# ---- buildings as turned boxes
def tall(t, area, seed):
    try: return min(490, float(t['height'].split()[0]))
    except (KeyError, ValueError): pass
    try: return float(t['building:levels']) * 3.1 + 1
    except (KeyError, ValueError): pass
    k = t.get('building'); j = .75 + (seed * 37 % 50) / 100
    return j * {'apartments': 60, 'residential': 45, 'house': 9, 'detached': 9, 'industrial': 28, 'commercial': 45, 'office': 70, 'hotel': 60, 'roof': 5, 'school': 20}.get(k, 7 if area < 120 else 16)
def box(P):
    from_hull = P[:-1]; best = None
    e = np.diff(P, axis=0); L = np.hypot(*e.T); 
    for a in np.unique(np.round(np.arctan2(e[L > 1][:,1], e[L > 1][:,0]) % (math.pi/2), 2))[:40]:
        c, s = math.cos(a), math.sin(a); u = from_hull @ (c, s); v = from_hull @ (-s, c); w, d = np.ptp(u), np.ptp(v)
        if best is None or w*d < best[0]: m, n = (u.max()+u.min())/2, (v.max()+v.min())/2; best = w*d, m*c - n*s, m*s + n*c, w, d, a
    return best
shoelace = lambda P: abs(np.dot(P[:-1,0], P[1:,1]) - np.dot(P[1:,0], P[:-1,1])) / 2
O = np.concatenate(outdoor); near = {}
for x, z in O: near.setdefault((int(x // 100), int(z // 100)), []).append((x, z))
B = []
for n, (t, r) in enumerate(shapes):
    if t.get('building', 'no') in ('no', 'train_station', 'construction') or len(r) < 4 or r[0] != r[-1]: continue
    P = xy(r)
    if len(P) < 4: continue
    b = box(P); ar = shoelace(P)
    if not b or ar < 25: continue
    _, x, z, w, d, a = b; k = math.sqrt(max(.35, min(1, ar / (w*d + .1)))); w *= k; d *= k
    c, s = math.cos(a), math.sin(a); hit = False
    for i in range(int((x-w-d)//100), int((x+w+d)//100)+1):
        for j in range(int((z-w-d)//100), int((z+w+d)//100)+1):
            for q in near.get((i, j), ()):
                dx, dz = q[0]-x, q[1]-z
                if abs(dx*c + dz*s) < w/2 + 9 and abs(-dx*s + dz*c) < d/2 + 9: hit = True; break
    if not hit: B.append((x, z, w, d, a, tall(t, ar, n)))
B = np.array(B); by = coarse(B[:,0], B[:,1])
np.round(np.c_[B[:,0]/2, B[:,1]/2, B[:,2]*2, B[:,3]*2, B[:,4]*1e4, B[:,5]*10, by*10]).clip(-32768, 32767).astype('<i2').tofile(OUT / 'buildings.bin')
print('buildings', len(B))

# ---- the two parks
def track(match, closed=True):
    """Joins every matching way into the longest run through the track, a loop if there is one."""
    W = [(t, r.tolist()) for t, r in ways.values() if match(t)]
    W = [(t, r) for t, r in W if inpark(xy(r[:1]))]
    ends = {n for _, r in W for n in (r[0], r[-1])}; g = {}
    for t, r in W:
        cut = [0] + [i for i in range(1, len(r)-1) if r[i] in ends] + [len(r)-1]
        for a, b in zip(cut, cut[1:]):
            s = r[a:b+1]; L = float(np.hypot(*np.diff(xy(s), axis=0).T).sum())
            g.setdefault(s[0], []).append((s, L))
            if t.get('oneway') != 'yes': g.setdefault(s[-1], []).append((s[::-1], L))
    best = [0, None, False]
    def go(n, start, seen, path, L):
        if len(path) > 40: return
        loop = bool(path) and n == start; score = L * (4 if loop else 1)
        if score > best[0]: best[:] = [score, list(path), loop]
        if loop: return
        for s, l in g.get(n, ()):
            key = (min(s[0], s[-1]), max(s[0], s[-1]), round(l))
            if key not in seen: go(s[-1], start, seen | {key}, path + [s], L + l)
    for n in list(g): go(n, n, frozenset(), [], 0)
    if not best[1]: return None
    ids = best[1][0][:1] + [i for s in best[1] for i in s[1:]]
    return dict(p=R1(xy(np.array(ids)) - C), loop=best[2])
def has(s): return lambda t: t.get('roller_coaster') == 'track' and s in str(t)
RIDES = {
 'disney': dict(box=(114.0335, 22.3040, 114.0475, 22.3185), exit='DIS', paths=[
   ('Hong Kong Disneyland Railroad', '香港迪士尼樂園鐵路', 'train', lambda t: t.get('railway') == 'miniature' and 'name' in t),
   ('Big Grizzly Mountain', '大灰熊山極速礦車', 'coaster', lambda t: t.get('roller_coaster') == 'track' and t.get('maxspeed') == '72'),
   ("Wandering Oaken's Sliding Sleighs", '雪嶺滑雪橇', 'coaster', has('Sleighs')),
   ('Jungle River Cruise', '森林河流之旅', 'boat', lambda t: name(t) == 'Jungle River Cruise' and 'waterway' in t),
   ('Frozen Ever After', '魔雪奇幻之旅', 'boat', lambda t: name(t) == 'Frozen Ever After' and t.get('attraction') == 'boat_ride')]),
 'ocean': dict(box=(114.1645, 22.2295, 114.1800, 22.2492), exit='OCP', paths=[
   ('Hair Raiser', '動感快車', 'coaster', has('Hair Raiser')),
   ('Arctic Blast', '北極飛車', 'coaster', has('Arctic Blast')),
   ('The Dragon', '瘋狂過山車', 'coaster', has('Dragon')),
   ('The Rapids', '熱帶激流', 'boat', lambda t: name(t) == 'The Rapids'),
   ('Cable Car', '登山纜車', 'cable', lambda t: name(t) == 'Ocean Park cable car'),
   ('Ocean Express', '海洋列車', 'funicular', lambda t: name(t) == 'Ocean Express'),
   ('Toto the Loco', '嘟嘟火車', 'train', lambda t: t.get('railway') == 'miniature')])}
def openh(h, r):
    from numpy.lib.stride_tricks import sliding_window_view as win
    for fn in (np.min, np.max):
        for ax in (0, 1): h = fn(win(np.pad(h, [(r, r) if ax == k else (0, 0) for k in (0, 1)], 'edge'), 2*r+1, ax), -1)
    return h
for key, cfg in RIDES.items():
    lo0, la0, lo1, la1 = cfg['box']; x0, x1, z0, z1 = float(px(lo0)), float(px(lo1)), float(pz(la1)), float(pz(la0)); C = np.array([(x0+x1)/2, (z0+z1)/2])
    inpark = lambda P: len(P) > 0 and bool(((P[:,0] > x0) & (P[:,0] < x1) & (P[:,1] > z0) & (P[:,1] < z1)).any())
    G = 6.0; w, h = int((x1-x0)/G)+1, int((z1-z0)/G)+1
    X2, Z2 = np.meshgrid(x0 + np.arange(w)*G, z0 + np.arange(h)*G); hh = openh(np.maximum(ground(X2, Z2), 0), 3)
    hh = (hh + np.roll(hh,1,0) + np.roll(hh,-1,0) + np.roll(hh,1,1) + np.roll(hh,-1,1)) / 5
    areas, lines, blds, spots, trees = [], [], [], [], []
    for n, (t, r) in enumerate(shapes):
        P = xy(r)
        if not inpark(P) or len(P) < 2: continue
        closed = r[0] == r[-1] and len(P) > 3; q = R1(P - C)
        if closed and t.get('building', 'no') != 'no': blds.append(dict(p=q, h=round(min(tall(t, shoelace(P), n), 26 if inpark(P.mean(0, keepdims=True)) and key == 'disney' else 200), 1), n=name(t), k=t['building']))
        kind = ('water' if t.get('natural') == 'water' or t.get('leisure') == 'swimming_pool' or 'water' in t or t.get('amenity') == 'fountain' or t.get('waterway') == 'canal' else
                'wood' if t.get('natural') in ('wood', 'scrub') or t.get('landuse') == 'forest' else 'sand' if t.get('natural') in ('sand', 'beach') else
                'grass' if t.get('landuse') in ('grass', 'flowerbed', 'greenfield') or t.get('natural') == 'grassland' or t.get('leisure') in ('garden', 'park', 'pitch') else
                'flower' if t.get('landuse') == 'flowerbed' else 'plaza' if t.get('highway') in ('pedestrian', 'footway') or t.get('man_made') in ('pier', 'quay') else
                'parking' if t.get('amenity') == 'parking' else None)
        if closed and kind and not (t.get('highway') and t.get('area') != 'yes' and kind == 'plaza' and 'type' not in t): areas.append((-shoelace(P), dict(k=kind, p=q)))
        elif t.get('highway') and 'tunnel' not in t: lines.append(dict(k='path' if t['highway'] in ('footway','pedestrian','path','steps','corridor') else 'road', p=q))
        if 'attraction' in t and name(t) and t['attraction'] != 'theme_area': spots.append(dict(n=name(t), zh=zh(t), k=t['attraction'], p=R1((P.min(0)+P.max(0))/2 - C), r=round(float(np.ptp(P, axis=0).max()/2), 1)))
    for x, y, t, _ in pts:
        P = np.array([[px(x), pz(y)]], float)
        if not inpark(P): continue
        if t.get('natural') == 'tree': trees += R1(P - C)
        if 'attraction' in t and name(t): spots.append(dict(n=name(t), zh=zh(t), k=t['attraction'], p=R1(P - C), r=6))
    seen = set(); spots = [s for s in spots if not (s['n'] in seen or seen.add(s['n']))]
    paths = []
    for en, c, k, m in cfg['paths']:
        T = track(m); print('  ', en, 'MISSING' if not T else (len(T['p'])//2, 'loop' if T['loop'] else 'open', round(float(np.hypot(*np.diff(np.array(T['p']).reshape(-1,2), axis=0).T).sum())))) 
        if T: paths.append(dict(n=en, zh=c, k=k, **T))
    json.dump(dict(cx=float(C[0]), cz=float(C[1]), w=w, h=h, step=G, exit=R1(np.array(pos[cfg['exit']]) - C), heights=np.round(hh*10).astype(int).reshape(-1).tolist(),
                   areas=[a for _, a in sorted(areas, key=lambda a: a[0])], lines=lines, buildings=blds, spots=spots, trees=trees, paths=paths),
              open(OUT / f'{key}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print(key, w, h, 'height', hh.min(), hh.max(), len(areas), len(lines), len(blds), 'trees', len(trees)//2)
    print('   ', [(s['n'], s['k'], s['p']) for s in spots])
