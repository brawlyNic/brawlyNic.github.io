"""Kachelbare Oberflächen für Nyx IV: python natur_texturen.py <Zielordner>
fels.webp, schnee.webp, eis.webp: Normale (RG, Gefälle nach links und oben) + Höhe oder Risse (B). wolken.webp: Rauschen in drei Größen für den Himmel"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree

AUS = sys.argv[1]; N = 1024; rng = np.random.default_rng(11)


def rauschen(n, a, lo=0, hi=1e9, sx=1, sy=1):
    f = np.fft.rfft2(rng.standard_normal((n, n))); k = np.hypot(np.fft.rfftfreq(n)[None] * n * sx, np.fft.fftfreq(n)[:, None] * n * sy); k[0, 0] = 1; f *= k ** -a * (k >= lo) * (k <= hi); f[0, 0] = 0
    r = np.fft.irfft2(f, (n, n)); return r / r.std()


stufe = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))


def zellen(zahl, verzug, n=N):
    """Voronoi, kachelbar: Zufallswert der Zelle, Abstand zum Rand"""
    p = rng.uniform(0, n, (zahl, 2)); q = np.concatenate([p + [i * n, j * n] for i in (-1, 0, 1) for j in (-1, 0, 1)]); y, x = np.mgrid[:n, :n].astype('f8')
    d, i = cKDTree(q).query(np.stack([y + verzug[0], x + verzug[1]], -1).reshape(-1, 2), 2); return (i[:, 0] % zahl).reshape(n, n), (d[:, 1] - d[:, 0]).reshape(n, n)


def speichern(name, h, b, staerke, n=N):
    gx, gy = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * staerke, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * staerke; l = np.sqrt(gx ** 2 + gy ** 2 + 1)
    Image.fromarray((np.clip(np.stack([-gx / l * .5 + .5, -gy / l * .5 + .5, b], -1), 0, 1) * 255 + .5).astype('u1')).save(f'{AUS}/{name}.webp', quality=86, method=6)


v = (rauschen(N, 1.8, 2) * 16, rauschen(N, 1.8, 2) * 16)
# Fels: gebrochene, gekippte Flächen in zwei Größen, Risse, Korn
h = np.zeros((N, N)); y, x = np.mgrid[:N, :N]
for zahl, hoch in ((46, 9.), (240, 4.2)):
    i, rand = zellen(zahl, v); a, b, c = rng.normal(0, 1, (3, zahl)); lage = nd.gaussian_filter(c[i], 2.2, mode='wrap'); kipp = nd.gaussian_filter(np.sin(a[i] * 9 + (x * np.cos(a[i] * 5) + y * np.sin(a[i] * 5)) / N * 6.2832 * np.round(1 + abs(b[i]))), 1.5, mode='wrap')
    h += hoch * (lage * .7 + kipp * .35) - hoch * .55 * np.exp(-(rand / 3.2) ** 2)
h += rauschen(N, 1.5, 4) * 2.2 + rauschen(N, .9, 40) * .8
hoch = np.clip(.5 + (h - nd.gaussian_filter(h, 60, mode='wrap')) / 34, 0, 1); speichern('fels', h, hoch, .16)
# Schnee: Windrippen, Kruste, Körner
w = rauschen(N, 1.7, 3, sx=.55); rip = np.sin((y + v[0] * 2.2 + rauschen(N, 2., 2) * 14) / N * 6.2832 * 13); rip = np.where(rip > 0, rip ** .7, rip * .6) * stufe(-1.2, 1.4, rauschen(N, 1.7, 2)); kr = rauschen(N, 1.1, 24)
h = w * 3.2 + rip * 3.4 + kr * .55 + rauschen(N, .3, 120) * .28; speichern('schnee', h, np.clip(.5 + (w * .5 + rip * .6 + kr * .25) / 5, 0, 1), .13)
# Eis: glatt, mit weißen Rissen in der Tiefe
_, r1 = zellen(26, (v[0] * 1.6, v[1] * 1.6)); _, r2 = zellen(150, v); s1, s2 = stufe(-.6, 1.2, rauschen(N, 1.6, 2)), stufe(-.2, 1.2, rauschen(N, 1.6, 3))
risse = np.maximum(np.exp(-(r1 / 2.6) ** 2) * (.35 + .65 * s1), np.exp(-(r2 / 1.6) ** 2) * s2 * .7); schlier = stufe(-.4, 2.4, rauschen(N, 1.5, 3, sy=.4)) * .45
h = rauschen(N, 2.1, 2, 60) * 6 - np.exp(-(r1 / 3) ** 2) * 1.4 * s1 + rauschen(N, 1., 50) * .12; speichern('eis', h, np.clip(risse + schlier, 0, 1), .10)
M = 256; Image.fromarray((np.clip(np.stack([.5 + rauschen(M, a, lo) * .19 for a, lo in ((2., 2), (1.75, 4), (1.4, 8))], -1), 0, 1) * 255).astype('u1')).save(f'{AUS}/wolken.webp', quality=92, method=6)
