"""Erweiterungsgebiet zusätzlich zum 480-m-Band: Donaupark, UNO-City, Donauturm, Alte Donau und alles zwischen Neuer und
Alter Donau = konvexe Hülle aus der Alten Donau (+ Uferrand) und dem Inselabschnitt daneben."""
import json, math
import numpy as np
from scipy.spatial import ConvexHull

LAT0, LON0 = 48.226, 16.43
KX = 111320 * math.cos(math.radians(LAT0)); KY = 110574
ALTE_DONAU = (75, 30218)                        # Relationen Untere / Obere Alte Donau
RAND = 250.0                                   # m Uferstreifen jenseits der Alten Donau


def hull_latlon():
    water = json.load(open('osm_water.json'))['elements']
    ad = [g for e in water if e['type'] == 'relation' and e['id'] in ALTE_DONAU for m in e['members'] for g in m.get('geometry') or []]
    isl = [e for e in json.load(open('island.json'))['elements'] if e['id'] == 183963191][0]['geometry']
    lats = [g['lat'] for g in ad]
    pts = []
    for g in ad:
        x, y = (g['lon'] - LON0) * KX, (g['lat'] - LAT0) * KY
        pts += [(x + RAND * math.cos(a), y + RAND * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 12, endpoint=False)]
    pts += [((g['lon'] - LON0) * KX, (g['lat'] - LAT0) * KY) for g in isl if min(lats) - .002 <= g['lat'] <= max(lats) + .002]
    pts = np.array(pts)
    return [(LAT0 + y / KY, LON0 + x / KX) for x, y in pts[ConvexHull(pts).vertices]]
