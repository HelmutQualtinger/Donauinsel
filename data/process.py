"""Build scene.json + scene.bin for the Donauinsel race from OSM tiles (tiles_osm/, osm_water.json, island.json) and
Terrarium elevation tiles (tiles/). Everything is rotated into a frame where the island runs along +Z (north -> south);
X is lateral (+X = east side = Donau). Cells are 8 m. Kept: a band of 480 m around the island plus the area up to the Alte Donau (extent.py); class 255 = outside."""
import json, math, glob, heapq, struct, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from extent import hull_latlon

LAT0, LON0 = 48.226, 16.43
KX = 111320 * math.cos(math.radians(LAT0)); KY = 110574
STEP = 8.0; BAND = 480.0
rng = np.random.default_rng(7)

# ------------------------------------------------------------------ load OSM
els = {}
for fn in sorted(glob.glob('tiles_osm/*.json')) + ['osm_water.json']:
    try: d = json.load(open(fn))
    except Exception as e: print('skip', fn, e); continue
    for e in d['elements']: els[(e['type'], e['id'])] = e
print(len(els), 'osm elements')
isl = json.load(open('island.json'))['elements']
isl = [e for e in isl if e['id'] == 183963191][0]['geometry']

def enz(lat, lon): return (lon - LON0) * KX, -(lat - LAT0) * KY          # X east, Z south
E0 = np.array([enz(p['lat'], p['lon']) for p in isl])
C = E0.mean(0)
# principal axis, pointing south-east (north tip -> south tip)
u, s, vt = np.linalg.svd(E0 - C); D = vt[0]
if D[1] < 0: D = -D
def rot(x, z):                                      # (east, south) -> (lateral, along)
    x = np.asarray(x) - C[0]; z = np.asarray(z) - C[1]
    return x * D[1] - z * D[0], x * D[0] + z * D[1]
def unrot(lx, al):
    x = lx * D[1] + al * D[0] + C[0]; z = -lx * D[0] + al * D[1] + C[1]; return x, z
def w(lat, lon):
    x, z = enz(lat, lon); a, b = rot(x, z); return float(a), float(b)
def wg(geom): return [w(g['lat'], g['lon']) for g in geom]
ISL = np.array(wg(isl))
print('rotation: axis', D, 'island along', ISL[:, 1].min(), ISL[:, 1].max(), 'lateral', ISL[:, 0].min(), ISL[:, 0].max())

# ------------------------------------------------------------------ grid
EXT = np.array([w(a, b) for a, b in hull_latlon()])          # Donaupark, UNO-City, Alte Donau (extent.py)
x0 = math.floor((ISL[:, 0].min() - BAND - 40) / STEP) * STEP; x1 = max(ISL[:, 0].max() + BAND, EXT[:, 0].max()) + 40
z0 = math.floor((ISL[:, 1].min() - BAND - 40) / STEP) * STEP; z1 = ISL[:, 1].max() + BAND + 40
NX = int((x1 - x0) / STEP) + 1; NZ = int((z1 - z0) / STEP) + 1
print('grid', NX, 'x', NZ)
def cell(x, z): return (np.asarray(x) - x0) / STEP, (np.asarray(z) - z0) / STEP   # fractional (col,row)
def new_img(): return Image.new('L', (NX, NZ), 0)
def poly_img(img_polys, fill=1, base=None):
    im = base or new_img(); dr = ImageDraw.Draw(im)
    for pts in img_polys:
        dr.polygon([((x - x0) / STEP, (z - z0) / STEP) for x, z in pts], fill=fill)
    return im
island = np.asarray(poly_img([ISL])) > 0
dist = ndimage.distance_transform_edt(~island) * STEP
inband = (dist < BAND) | (np.asarray(poly_img([EXT])) > 0)

# ------------------------------------------------------------------ rings of multipolygons
def assemble(members):
    segs = [m['geometry'] for m in members if m.get('geometry')]
    rings = []; segs = [[(g['lat'], g['lon']) for g in s] for s in segs]
    while segs:
        cur = segs.pop(0)
        while cur[0] != cur[-1]:
            for i, s in enumerate(segs):
                if s[0] == cur[-1]: cur = cur + s[1:]; segs.pop(i); break
                if s[-1] == cur[-1]: cur = cur + s[::-1][1:]; segs.pop(i); break
                if s[-1] == cur[0]: cur = s + cur[1:]; segs.pop(i); break
                if s[0] == cur[0]: cur = s[::-1] + cur[1:]; segs.pop(i); break
            else: break
        if len(cur) > 3: rings.append([w(a, b) for a, b in cur])
    return rings

# ------------------------------------------------------------------ land classes
# 0 grass, 1 forest, 2 water, 3 paved, 4 sand, 5 urban, 6 scrub, 7 pitch, 8 farmland
cls = np.zeros((NZ, NX), np.uint8)
layers = {k: [] for k in ('urban', 'forest', 'scrub', 'sand', 'farm', 'pitch', 'paved', 'water', 'waterin', 'grass')}
def tag_layer(t):
    lu, nat, le, am = t.get('landuse'), t.get('natural'), t.get('leisure'), t.get('amenity')
    if lu in ('forest',) or nat == 'wood': return 'forest'
    if nat in ('scrub', 'heath') or lu == 'meadow' and False: return 'scrub'
    if nat in ('beach', 'sand'): return 'sand'
    if lu in ('residential', 'commercial', 'industrial', 'retail', 'railway', 'construction', 'garages', 'education'): return 'urban'
    if lu in ('farmland', 'orchard', 'vineyard', 'farmyard', 'allotments'): return 'farm'
    if le in ('pitch', 'golf_course', 'track', 'stadium', 'sports_centre') : return 'pitch'
    if am == 'parking' or t.get('highway') in ('pedestrian', 'footway') and t.get('area') == 'yes' or lu == 'plaza': return 'paved'
    if nat == 'water' or t.get('waterway') == 'riverbank' or lu == 'basin': return 'water'
    if lu in ('grass', 'meadow', 'recreation_ground', 'village_green', 'cemetery') or le in ('park', 'garden', 'playground', 'dog_park'): return 'grass'
    return None
buildings, roads, bridges_raw, trees = [], [], [], []
for (typ, eid), e in els.items():
    t = e.get('tags', {})
    if typ == 'node':
        if t.get('natural') == 'tree': trees.append(w(e['lat'], e['lon']))
        continue
    if typ == 'relation':
        if (t.get('natural') == 'water' or t.get('waterway') == 'riverbank'):
            outer = [m for m in e.get('members', []) if m.get('role') == 'outer' and m['type'] == 'way']
            inner = [m for m in e.get('members', []) if m.get('role') == 'inner' and m['type'] == 'way']
            layers['water'] += assemble(outer); layers['waterin'] += assemble(inner)
        continue
    g = e.get('geometry')
    if not g: continue
    closed = e['nodes'][0] == e['nodes'][-1]
    if 'building' in t and closed:
        buildings.append((eid, wg(g), t)); continue
    if 'highway' in t or 'railway' in t:
        if t.get('area') == 'yes' and closed and 'highway' in t:
            layers['paved'].append(wg(g)); continue
        roads.append((eid, e['nodes'], wg(g), t)); continue
    if t.get('man_made') == 'bridge': continue
    if closed:
        L = tag_layer(t)
        if L: layers[L].append(wg(g))
print(len(buildings), 'buildings', len(roads), 'ways', len(trees), 'trees')

# paint: order low -> high priority
order = [('grass', 0), ('farm', 8), ('urban', 5), ('forest', 1), ('scrub', 6), ('sand', 4), ('pitch', 7), ('paved', 3), ('water', 2)]
for name, c in order:
    if not layers[name]: continue
    m = np.asarray(poly_img(layers[name])) > 0
    cls[m] = c
    if name == 'water' and layers['waterin']:
        mi = np.asarray(poly_img(layers['waterin'])) > 0; cls[mi & (cls == 2)] = 0
water = cls == 2
# the island polygon is land by definition; ponds on it (inner water holes) are kept only if OSM says water inside
# raster slop at the shore: the outer 12 m of the island polygon are land, never water (inner ponds stay)
cls[island & water & (ndimage.distance_transform_edt(island) * STEP <= 12)] = 0
water = cls == 2
print('water cells', water.sum(), 'island cells', island.sum())

# ------------------------------------------------------------------ building mask & footprints
def rdp(pts, eps):
    pts = np.asarray(pts)
    if len(pts) < 4: return pts
    a, b = pts[0], pts[-1]; ab = b - a; L = np.hypot(*ab)
    d = np.abs(np.cross(ab, pts - a)) / L if L > 0 else np.hypot(*(pts - a).T)
    i = int(np.argmax(d))
    if d[i] > eps: return np.vstack([rdp(pts[:i + 1], eps)[:-1], rdp(pts[i:], eps)])
    return np.array([a, b])
def parse_h(v):
    try: return float(str(v).replace('m', '').replace(',', '.').split()[0])
    except Exception: return None
bpoly, bh, bcol = [], [], []
poly_all = []
for eid, pts, t in buildings:
    p = np.array(pts[:-1]); area = 0.5 * abs(np.dot(p[:, 0], np.roll(p[:, 1], 1)) - np.dot(p[:, 1], np.roll(p[:, 0], 1)))
    cxm, czm = p.mean(0); ci, cj = int((czm - z0) / STEP), int((cxm - x0) / STEP)
    if not (0 <= ci < NZ and 0 <= cj < NX) or not inband[ci, cj] or area < 20: continue
    q = rdp(np.array(pts), 0.6)[:-1]
    if len(q) < 3: continue
    if len(q) > 60: q = rdp(np.array(pts), 2.0)[:-1]
    h = parse_h(t.get('height')); lv = parse_h(t.get('building:levels'))
    if h is None:
        if lv is not None: h = lv * 3.2 + 1.5
        else:
            b = t.get('building', 'yes'); h = {'house': 7, 'detached': 7, 'garage': 3, 'garages': 3, 'shed': 3, 'roof': 4, 'apartments': 16, 'residential': 14, 'commercial': 16, 'industrial': 9, 'office': 20, 'retail': 8, 'church': 18, 'cathedral': 30, 'hut': 3, 'kiosk': 3, 'service': 4}.get(b, 10 + (area > 600) * 4)
    bpoly.append(q); bh.append(min(h, 260)); poly_all.append(q.tolist())
print(len(bpoly), 'buildings kept')
bmask = np.asarray(poly_img([p for p in bpoly])) > 0
bmask = ndimage.binary_dilation(bmask, iterations=1)

# ------------------------------------------------------------------ terrain (Terrarium z15)
Z = 15; NT = 2 ** Z
tl = [l.strip() for l in open('tiles/list.txt')]
txs = sorted({int(t.split('/')[1]) for t in tl}); tys = sorted({int(t.split('/')[2]) for t in tl})
mos = np.full((len(tys) * 256, len(txs) * 256), np.nan)
for t in tl:
    _, a, b = map(int, t.split('/'))
    try: im = np.asarray(Image.open(f'tiles/{Z}_{a}_{b}.png').convert('RGB')).astype(float)
    except Exception: continue
    mos[(b - tys[0]) * 256:(b - tys[0] + 1) * 256, (a - txs[0]) * 256:(a - txs[0] + 1) * 256] = im[..., 0] * 256 + im[..., 1] + im[..., 2] / 256 - 32768
gx = x0 + np.arange(NX) * STEP; gz = z0 + np.arange(NZ) * STEP
LX, LZ = np.meshgrid(gx, gz)
ex, ez = unrot(LX, LZ)
lon = LON0 + ex / KX; lat = LAT0 - ez / KY
px = ((lon + 180) / 360 * NT - txs[0]) * 256 - 0.5
py = ((1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * NT - tys[0]) * 256 - 0.5
H = ndimage.map_coordinates(np.nan_to_num(mos, nan=np.nanmedian(mos)), [py, px], order=1, mode='nearest')
# buildings: replace by the ground around them
idx = ndimage.distance_transform_edt(bmask, return_distances=False, return_indices=True)
H = np.where(bmask, H[idx[0], idx[1]], H)
H = ndimage.gaussian_filter(H, 0.8)
# water level: nearest water-cell height (smoothed inside the water), bed below it
wm = cls == 2
Wl = np.where(wm, H, np.nan)
wsm = ndimage.gaussian_filter(np.where(wm, H, 0), 12) / np.maximum(ndimage.gaussian_filter(wm.astype(float), 12), 1e-4)
wi = ndimage.distance_transform_edt(~wm, return_distances=False, return_indices=True)
WL = wsm[wi[0], wi[1]]
WL = ndimage.gaussian_filter(WL, 4)
print('water level', np.percentile(WL[wm], [5, 50, 95]) if wm.any() else None, 'land', np.percentile(H[~wm & inband], [5, 50, 95]))
sm = ndimage.gaussian_filter(wm.astype(float), 1.1)
sx = np.clip((sm - 0.3) / 0.4, 0, 1); sx = sx * sx * (3 - 2 * sx)
bed = WL - 1.2 - 3.5 * np.clip(ndimage.distance_transform_edt(wm) * STEP / 60, 0, 1)
H = H * (1 - sx) + bed * sx
H = np.maximum(H, np.where(sx < .05, H, -1e9)) if False else H

# ------------------------------------------------------------------ route (Dijkstra over island paths)
ALLOW = {'cycleway': 1.0, 'service': 1.25, 'residential': 1.25, 'unclassified': 1.25, 'tertiary': 1.2, 'secondary': 1.3, 'primary': 1.3, 'living_street': 1.3,
         'path': 1.9, 'track': 1.9, 'footway': 1.9, 'pedestrian': 1.9, 'bridleway': 2.5}
isl_d = ndimage.binary_dilation(island, iterations=1)
def on_island(x, z):
    i, j = int((z - z0) / STEP), int((x - x0) / STEP)
    return 0 <= i < NZ and 0 <= j < NX and isl_d[i, j]
G = {}; coords = {}
for eid, nodes, pts, t in roads:
    hw = t.get('highway')
    if hw not in ALLOW or t.get('tunnel') in ('yes', 'building_passage') or t.get('bridge') in ('yes', 'viaduct') or t.get('area') == 'yes': continue
    f = ALLOW[hw]
    if t.get('surface') in ('asphalt', 'paved', 'concrete', 'paving_stones'): f *= .8
    elif t.get('surface') in ('ground', 'dirt', 'grass', 'gravel', 'sand', 'unpaved', 'fine_gravel', 'compacted', 'earth', 'mud'): f *= 2.2
    if t.get('bicycle') == 'no' or t.get('access') in ('private', 'no') or t.get('motor_vehicle') == 'no' and hw in ('primary', 'secondary'): f *= 6
    if t.get('bicycle') in ('designated',) or t.get('cycleway') or hw == 'cycleway': f *= .85
    for a in range(len(nodes) - 1):
        p, q = pts[a], pts[a + 1]
        if not (on_island(*p) and on_island(*q)): continue
        coords[nodes[a]] = p; coords[nodes[a + 1]] = q
        L = math.hypot(q[0] - p[0], q[1] - p[1])
        G.setdefault(nodes[a], []).append((nodes[a + 1], L * f, L)); G.setdefault(nodes[a + 1], []).append((nodes[a], L * f, L))
# components
comp = {}; ncomp = 0
for n in G:
    if n in comp: continue
    st = [n]; comp[n] = ncomp
    while st:
        a = st.pop()
        for b, _, _ in G[a]:
            if b not in comp: comp[b] = ncomp; st.append(b)
    ncomp += 1
sizes = np.bincount(list(comp.values()))
print('graph', len(G), 'nodes', ncomp, 'components, largest', sizes.max())
# connect components by virtual links between nearest nodes of neighbouring components (pedestrian shortcuts across gaps)
big = [c for c in range(ncomp) if sizes[c] >= 15]
keys = [n for n in G if comp[n] in big]
arr = np.array([coords[n] for n in keys])
from scipy.spatial import cKDTree
tree = cKDTree(arr)
for ci, n in enumerate(keys):
    for dj in tree.query_ball_point(arr[ci], 120):
        m = keys[dj]
        if comp[m] != comp[n]:
            L = math.hypot(*(arr[ci] - arr[dj])); G[n].append((m, L * 4, L)); G[m].append((n, L * 4, L))
def dijkstra(src, dst):
    dd = {src: 0}; pr = {}; pq = [(0, src)]
    while pq:
        d, a = heapq.heappop(pq)
        if a == dst: break
        if d > dd.get(a, 1e18): continue
        for b, c, L in G[a]:
            nd = d + c
            if nd < dd.get(b, 1e18): dd[b] = nd; pr[b] = a; heapq.heappush(pq, (nd, b))
    if dst not in pr: return None
    path = [dst]
    while path[-1] != src: path.append(pr[path[-1]])
    return path[::-1]
# start = northernmost, end = southernmost node of the main network (inside the island centre line region)
zs = {n: coords[n][1] for n in keys}
start = min(zs, key=zs.get); end = max(zs, key=zs.get)
path = dijkstra(start, end)
if path is None: sys.exit('no route')
rp = np.array([coords[n] for n in path])
print('route nodes', len(rp), 'raw length', np.hypot(*np.diff(rp, axis=0).T).sum())
# resample 2 m, smooth, resample 3 m
def resample(p, step):
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    s = np.arange(0, d[-1], step); return np.c_[np.interp(s, d, p[:, 0]), np.interp(s, d, p[:, 1])]
rp = resample(rp, 2.0)
rp = np.c_[ndimage.gaussian_filter1d(rp[:, 0], 5, mode='nearest'), ndimage.gaussian_filter1d(rp[:, 1], 5, mode='nearest')]
rp = resample(rp, 3.0)
print('route', len(rp), 'points', 3.0 * len(rp), 'm')
def hs(x, z, A=None):
    A = H if A is None else A
    return ndimage.map_coordinates(A, [(np.asarray(z) - z0) / STEP, (np.asarray(x) - x0) / STEP], order=1, mode='nearest')
rh = ndimage.gaussian_filter1d(hs(rp[:, 0], rp[:, 1]), 10, mode='nearest')     # sigma 10 pts = 30 m
# the route must never dip below the water surface: keep it >= 0.8 m above the local water level
wlr = hs(rp[:, 0], rp[:, 1], WL)
rh = np.maximum(rh, wlr + 0.8); rh = ndimage.gaussian_filter1d(rh, 4, mode='nearest'); rh = np.maximum(rh, wlr + 0.8)
# burn the route into the terrain (path surface + 10 m fade)
acc = np.zeros_like(H); wsum = np.zeros_like(H); wmax = np.zeros_like(H)
for (x, z), h in zip(rp, rh):
    r = 14; i0, i1 = int((z - r - z0) / STEP), int((z + r - z0) / STEP) + 1; j0, j1 = int((x - r - x0) / STEP), int((x + r - x0) / STEP) + 1
    i0, j0 = max(i0, 0), max(j0, 0); i1, j1 = min(i1, NZ - 1), min(j1, NX - 1)
    d = np.hypot(LX[i0:i1 + 1, j0:j1 + 1] - x, LZ[i0:i1 + 1, j0:j1 + 1] - z)
    ww = np.clip(1 - (d - 4) / 9, 0, 1)
    acc[i0:i1 + 1, j0:j1 + 1] += ww * h; wsum[i0:i1 + 1, j0:j1 + 1] += ww
    wmax[i0:i1 + 1, j0:j1 + 1] = np.maximum(wmax[i0:i1 + 1, j0:j1 + 1], ww)
H = np.where(wsum > 0, H * (1 - wmax) + acc / np.maximum(wsum, 1e-9) * wmax, H)
cls[(wmax > 0.35) & (cls == 2)] = 0          # corridor of land along the route (no water mesh over the path)
print('route climb: min', rh.min(), 'max', rh.max())

# ------------------------------------------------------------------ roads inside the band + bridges
WID = {'motorway': 18, 'motorway_link': 8, 'trunk': 14, 'primary': 12, 'secondary': 10, 'tertiary': 8, 'unclassified': 6, 'residential': 6, 'living_street': 5, 'service': 4,
       'pedestrian': 5, 'footway': 2.5, 'path': 2, 'cycleway': 3, 'track': 3, 'steps': 2, 'rail': 3.2, 'tram': 3, 'light_rail': 3.2, 'subway': 3.2, 'primary_link': 7, 'secondary_link': 6, 'trunk_link': 8}
CLASSMAP = {'motorway': 0, 'motorway_link': 0, 'trunk': 0, 'trunk_link': 0, 'primary': 0, 'primary_link': 0, 'secondary': 0, 'secondary_link': 0, 'tertiary': 0, 'unclassified': 1, 'residential': 1,
            'living_street': 1, 'service': 1, 'pedestrian': 2, 'footway': 2, 'path': 3, 'cycleway': 2, 'track': 3, 'steps': 2, 'rail': 4, 'tram': 4, 'light_rail': 4, 'subway': 4}
rd_xy, rd_off, rd_cls, rd_w = [], [0], [], []
br = {}      # chain key -> list
for eid, nodes, pts, t in roads:
    kind = t.get('highway') or t.get('railway'); wd = WID.get(kind)
    if wd is None or t.get('tunnel') in ('yes', 'building_passage', 'culvert') or str(t.get('layer', '0')).startswith('-'): continue
    if t.get('railway') in ('abandoned', 'disused', 'platform', 'construction', 'proposed') or t.get('highway') in ('proposed', 'construction', 'platform'): continue
    p = np.array(pts); mid = p.mean(0); i, j = int((mid[1] - z0) / STEP), int((mid[0] - x0) / STEP)
    if not (0 <= i < NZ and 0 <= j < NX and inband[i, j]): continue
    if t.get('bridge') in ('yes', 'viaduct', 'movable') and kind not in ('steps',):
        grp = 'rail' if 'railway' in t else ('foot' if kind in ('footway', 'path', 'cycleway', 'pedestrian', 'track') else 'road')
        br[eid] = dict(nodes=nodes, pts=pts, w=wd, grp=grp, name=t.get('name', ''), kind=kind); continue
    rd_xy.extend(pts); rd_off.append(len(rd_xy)); rd_cls.append(CLASSMAP[kind]); rd_w.append(wd)
# merge touching bridge ways into chains
ends = {}
for k, b in br.items():
    for n in (b['nodes'][0], b['nodes'][-1]): ends.setdefault((n, b['grp']), []).append(k)
used = set(); chains = []
for k in br:
    if k in used: continue
    chain = [k]; used.add(k)
    ch = list(br[k]['pts']); nodes = list(br[k]['nodes'])
    grow = True
    while grow:
        grow = False
        for side in (0, 1):
            n = nodes[-1] if side == 0 else nodes[0]
            for k2 in ends.get((n, br[k]['grp']), []):
                if k2 in used: continue
                b2 = br[k2]
                if side == 0:
                    if b2['nodes'][0] == n: ch += list(b2['pts'])[1:]; nodes += b2['nodes'][1:]
                    elif b2['nodes'][-1] == n: ch += list(b2['pts'])[::-1][1:]; nodes += b2['nodes'][::-1][1:]
                    else: continue
                else:
                    if b2['nodes'][-1] == n: ch = list(b2['pts'])[:-1] + ch; nodes = b2['nodes'][:-1] + nodes
                    elif b2['nodes'][0] == n: ch = list(b2['pts'])[::-1][:-1] + ch; nodes = b2['nodes'][::-1][:-1] + nodes
                    else: continue
                used.add(k2); chain.append(k2); grow = True; break
    chains.append(dict(pts=ch, w=max(br[c]['w'] for c in chain), grp=br[k]['grp'], name=next((br[c]['name'] for c in chain if br[c]['name']), ''), n=len(chain)))
bridges = []
for c in chains:
    p = np.array(c['pts']); L = np.hypot(*np.diff(p, axis=0).T).sum()
    if L < 40: continue
    # only keep chains that cross water (some points over water) - otherwise it is a small footbridge: still keep if > 80 m
    ii = np.clip(((p[:, 1] - z0) / STEP).astype(int), 0, NZ - 1); jj = np.clip(((p[:, 0] - x0) / STEP).astype(int), 0, NX - 1)
    ow = (cls[ii, jj] == 2).mean()
    if ow < .15 and L < 120: continue
    c['p'] = resample(p, 6.0) if L > 12 else p; c['L'] = L; bridges.append(c)
print(len(bridges), 'bridge chains', [(b['name'], int(b['L']), b['grp']) for b in bridges if b['L'] > 250])

# ------------------------------------------------------------------ pack
bin_parts = []; man = {}
def pack(name, a, dtype):
    a = np.ascontiguousarray(a, dtype=dtype); off = sum(len(x) for x in bin_parts)
    pad = (-off) % 8
    if pad: bin_parts.append(b'\0' * pad); off += pad
    bin_parts.append(a.tobytes()); man[name] = dict(offset=off, count=int(a.size), dtype=np.dtype(dtype).name)
cls_out = np.where(inband, cls, 255).astype(np.uint8)
# keep terrain outside the band flat (not rendered)
pack('H', np.clip((H - 100) * 100, 0, 65535), np.uint16)
pack('WL', np.clip((WL - 100) * 100, 0, 65535), np.uint16)
pack('CLS', cls_out, np.uint8)
pack('track', rp, np.float32); pack('trackH', rh, np.float32)
pack('rdXY', np.array(rd_xy), np.float32); pack('rdOff', rd_off, np.uint32); pack('rdCls', rd_cls, np.uint8); pack('rdW', np.array(rd_w) * 10, np.uint8)
bxy = []; boff = [0]
for q in bpoly: bxy.extend(q.tolist()); boff.append(len(bxy))
pack('bXY', np.array(bxy), np.float32); pack('bOff', boff, np.uint32); pack('bH', bh, np.float32)
bid = [int(rng.integers(0, 255)) for _ in bpoly]; pack('bRnd', bid, np.uint8)
tr = np.array([t for t in trees if 0 <= int((t[1] - z0) / STEP) < NZ and 0 <= int((t[0] - x0) / STEP) < NX and inband[int((t[1] - z0) / STEP), int((t[0] - x0) / STEP)]])
pack('trees', tr, np.float32)
bxy2 = []; boff2 = [0]
for b in bridges: bxy2.extend(b['p'].tolist()); boff2.append(len(bxy2))
pack('brXY', np.array(bxy2), np.float32); pack('brOff', boff2, np.uint32); pack('brW', [b['w'] * 10 for b in bridges], np.uint16)
pack('brGrp', [{'road': 0, 'rail': 1, 'foot': 2}[b['grp']] for b in bridges], np.uint8)
open('../scene.bin', 'wb').write(b''.join(bin_parts))
scene = dict(origin=[LAT0, LON0], center=C.tolist(), axis=D.tolist(), grid=dict(x0=x0, z0=z0, step=STEP, nx=NX, nz=NZ, hoff=100, hscale=100),
             waterLevel=float(np.median(WL[wm])), bin=man, bridgeNames=[b['name'] for b in bridges], routeLen=float(3.0 * len(rp)),
             island=dict(along=[float(ISL[:, 1].min()), float(ISL[:, 1].max())]))
json.dump(scene, open('../scene.json', 'w'))
print('scene.bin', sum(len(x) for x in bin_parts) // 1024, 'KB')
# debug preview
vis = np.zeros((NZ, NX, 3), np.uint8)
pal = {0: (150, 190, 110), 1: (60, 110, 60), 2: (80, 130, 200), 3: (170, 170, 170), 4: (230, 210, 150), 5: (200, 160, 140), 6: (120, 130, 80), 7: (120, 200, 120), 8: (200, 200, 120), 255: (255, 255, 255)}
for k, v in pal.items(): vis[cls_out == k] = v
vis[bmask & inband] = (120, 90, 80)
img = Image.fromarray(vis); dr = ImageDraw.Draw(img)
dr.line([((x - x0) / STEP, (z - z0) / STEP) for x, z in rp], fill=(255, 0, 0), width=1)
for b in bridges: dr.line([((x - x0) / STEP, (z - z0) / STEP) for x, z in b['p']], fill=(255, 0, 255), width=2)
img.transpose(Image.ROTATE_90).save('/tmp/scene_preview.png')

from bundle_local import bundle                               # Kopien für den Start per file://
bundle()
