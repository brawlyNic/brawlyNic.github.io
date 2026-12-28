"""Grundriss mit Hindernissen, begehbarer Fläche und benannten Orten: python plan.py <Raum> <Bild.png>
Meldet Orte, die vom Start aus nicht auf 1,6 m erreichbar sind (offene Türen und name=... Kästen zählen als offen mit OFFEN=1)."""
import math
import os
import sys
import numpy as np
from PIL import Image, ImageDraw
from raumwahl import raum
import geo

raum.aufbauen(); assert max(k['st'].max() for k in geo.karten) < 23.9, 'Karte länger als 24 m, export.py bricht damit ab'; P = {**raum.PUNKTE, **raum.PUNKTE.get('ziele', {})}; g = raum.GRENZEN; S = .1; R = .3
weg = {i for t in geo.tueren.values() for i in t['kaesten']} | set(geo.kasten_namen.values()) if os.environ.get('OFFEN') else set()
xs = np.arange(g[0], g[1], S); zs = np.arange(g[2], g[3], S); X, Z = np.meshgrid(xs, zs); frei = np.ones(X.shape, bool)
for i, k in enumerate(geo.kollision):
    if i in weg:
        continue
    c, q = math.cos(k[4]), math.sin(k[4]); dx, dz = X - k[0], Z - k[1]
    frei &= np.hypot(np.maximum(abs(dx * c - dz * q) - k[2], 0), np.maximum(abs(dx * q + dz * c) - k[3], 0)) >= R
st = P['start']; i0, j0 = int((st[2] - g[2]) / S), int((st[0] - g[0]) / S); da = np.zeros_like(frei)
if not frei[i0, j0]:
    print('START IST BLOCKIERT')
da[i0, j0] = True
while True:
    n = da.copy(); n[1:] |= da[:-1]; n[:-1] |= da[1:]; n[:, 1:] |= da[:, :-1]; n[:, :-1] |= da[:, 1:]; n &= frei
    if n.sum() == da.sum():
        break
    da = n
print('begehbar', round(da.sum() * S * S, 1), 'm²')
F = 40; b = Image.new('RGB', (int((g[1] - g[0]) * F), int((g[3] - g[2]) * F)), '#30363b')
b.paste(Image.fromarray(np.where(da[..., None], [96, 140, 110], np.where(frei[..., None], [120, 90, 60], [40, 45, 50])).astype('u1')).resize(b.size, 0)); d = ImageDraw.Draw(b)
for k in geo.kollision:
    c, q = math.cos(k[4]), math.sin(k[4])
    d.polygon([((k[0] + a * k[2] * c + e * k[3] * q - g[0]) * F, (k[1] - a * k[2] * q + e * k[3] * c - g[2]) * F) for a, e in ((-1, -1), (1, -1), (1, 1), (-1, 1))], outline='#e2682a')
for n, v in P.items():
    if isinstance(v, (list, tuple)) and len(v) == 3 and not isinstance(v[0], (list, tuple)):
        w = np.where(da, np.hypot(X - v[0], Z - v[2]), 99).min(); x, y = (v[0] - g[0]) * F, (v[2] - g[2]) * F
        d.ellipse((x - 5, y - 5, x + 5, y + 5), fill='#ff4030' if w > 1.6 else '#7fe6ff'); d.text((x + 7, y - 6), n, fill='white')
        if w > 1.6:
            print('nicht erreichbar:', n, round(w, 1))
b.save(sys.argv[2])
