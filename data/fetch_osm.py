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
        r = subprocess.run(['curl', '-s', '-m', str(timeout), '-A', 'donauinsel-race/1.0', '--data-urlencode', 'data=' + q, EPS[attempt % 2]], capture_output=True).stdout
        try:
            json.loads(r); return r
        except Exception:
            time.sleep(5 * (attempt + 1))
    return None


for k, (la, lo) in enumerate(tiles):
    fn = f'tiles_osm/t{k}.json'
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
