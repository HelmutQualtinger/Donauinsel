"""Fetch OSM data around the Donauinsel (way 183963191) from Overpass in small bbox tiles (sequential, with retries)."""
import json, math, os, subprocess, time
import numpy as np
from scipy import ndimage
from PIL import Image, ImageDraw
EPS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter']
LAT0, LON0 = 48.226, 16.43
KX = 111320 * math.cos(math.radians(LAT0)); KY = 110574
isl = [e for e in json.load(open('island.json'))['elements'] if e['id'] == 183963191][0]['geometry']
pts = np.array([((p['lon'] - LON0) * KX, (p['lat'] - LAT0) * KY) for p in isl])
# raster of the island (20 m cells) -> distance -> band of 520 m around it
S = 20; x0, y0 = pts[:, 0].min() - 700, pts[:, 1].min() - 700
W = int((pts[:, 0].max() + 700 - x0) / S) + 1; H = int((pts[:, 1].max() + 700 - y0) / S) + 1
im = Image.new('L', (W, H), 0); ImageDraw.Draw(im).polygon([((x - x0) / S, (y - y0) / S) for x, y in pts], fill=1)
dist = ndimage.distance_transform_edt(np.asarray(im) == 0) * S
band = dist < 520
TILE = 0.010  # degrees lat
DLON = TILE * KY / KX
minlat = min(p['lat'] for p in isl); maxlat = max(p['lat'] for p in isl)
minlon = min(p['lon'] for p in isl); maxlon = max(p['lon'] for p in isl)
tiles = []
lat = minlat - 0.006
while lat < maxlat + 0.006:
    lon = minlon - 0.01
    while lon < maxlon + 0.01:
        xs = np.linspace((lon - LON0) * KX, (lon + DLON - LON0) * KX, 6); ys = np.linspace((lat - LAT0) * KY, (lat + TILE - LAT0) * KY, 6)
        hit = False
        for x in xs:
            for y in ys:
                i = int((y - y0) / S); j = int((x - x0) / S)
                if 0 <= i < H and 0 <= j < W and band[i, j]: hit = True
        if hit: tiles.append((round(lat, 5), round(lon, 5)))
        lon += DLON
    lat += TILE
print(len(tiles), 'tiles', flush=True)
os.makedirs('tiles_osm', exist_ok=True)


def post(q, timeout):
    for attempt in range(8):
        r = subprocess.run(['curl', '-s', '-m', str(timeout), '-A', 'osm-fetch/1.0', '--data-urlencode', 'data=' + q, EPS[attempt % 2]], capture_output=True).stdout
        try:
            json.loads(r); return r
        except Exception:
            time.sleep(5 * (attempt + 1))
    return None


# Erweiterungsgebiet (extent.py): zusätzliche Kacheln im selben Raster, eigene Dateinamen (die Nummern t0.. bleiben stabil)
from extent import hull_latlon
HULL = hull_latlon()
him = Image.new('L', (800, 800), 0)
hla0, hlo0 = min(a for a, b in HULL), min(b for a, b in HULL)
ImageDraw.Draw(him).polygon([((b - hlo0) * 5000, (a - hla0) * 5000) for a, b in HULL], fill=1)
him = np.asarray(him)
extra = []
lat = minlat - 0.006
while lat < maxlat + 0.006:
    lon = minlon - 0.01
    while lon < maxlon + 0.01:
        hit = any(0 <= int((a - hla0) * 5000) < 800 and 0 <= int((b - hlo0) * 5000) < 800 and him[int((a - hla0) * 5000), int((b - hlo0) * 5000)]
                  for a in np.linspace(lat, lat + TILE, 12) for b in np.linspace(lon, lon + DLON, 12))
        if hit and (round(lat, 5), round(lon, 5)) not in tiles: extra.append((round(lat, 5), round(lon, 5)))
        lon += DLON
    lat += TILE
print(len(extra), 'extra tiles', flush=True)
jobs = [(f'tiles_osm/t{k}.json', t) for k, t in enumerate(tiles)] + [(f'tiles_osm/e_{a}_{b}.json', (a, b)) for a, b in extra]

# Höhenkacheln (Terrarium z15) für das Erweiterungsgebiet nachladen
def tile_xy(la, lo):
    n = 2 ** 15
    return int((lo + 180) / 360 * n), int((1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n)
tx0, ty1 = tile_xy(hla0 - .003, hlo0 - .004); tx1, ty0 = tile_xy(max(a for a, b in HULL) + .003, max(b for a, b in HULL) + .004)
have = [l.strip() for l in open('tiles/list.txt')]
for x in range(tx0, tx1 + 1):
    for y in range(ty0, ty1 + 1):
        fn = f'tiles/15_{x}_{y}.png'
        if not os.path.exists(fn):
            subprocess.run(['curl', '-sf', '-m', '60', '-A', 'osm-fetch/1.0', '-o', fn, f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/{x}/{y}.png'])
        if os.path.exists(fn) and f'15/{x}/{y}' not in have: have.append(f'15/{x}/{y}'); print('dem', x, y, flush=True)
open('tiles/list.txt', 'w').write('\n'.join(have) + '\n')

for k, (fn, (la, lo)) in enumerate(jobs):
    if os.path.exists(fn) and os.path.getsize(fn) > 100: continue
    bb = f'{la},{lo},{la + TILE},{lo + DLON}'
    q = (f'[out:json][timeout:120];(way["building"]({bb});way["building:part"]({bb});way["highway"]({bb});way["railway"]({bb});way["man_made"="bridge"]({bb});'
         f'way["natural"]({bb});way["landuse"]({bb});way["leisure"]({bb});way["waterway"="riverbank"]({bb});node["natural"="tree"]({bb}););out geom;')
    r = post(q, 200)
    if r: open(fn, 'wb').write(r); print(k, len(json.loads(r)['elements']), flush=True)
    else: print(k, 'FAILED', flush=True)
    time.sleep(1.5)
fn = 'osm_water.json'
if not os.path.exists(fn):
    bb = f'{minlat - 0.005},{minlon - 0.01},{maxlat + 0.005},{maxlon + 0.01}'
    q = f'[out:json][timeout:240];(relation["natural"="water"]({bb});relation["waterway"="riverbank"]({bb});way["natural"="water"]({bb});way["waterway"="riverbank"]({bb}););out geom;'
    r = post(q, 300)
    if r: open(fn, 'wb').write(r); print('water', len(r) // 1024, 'KB')
print('DONE')
