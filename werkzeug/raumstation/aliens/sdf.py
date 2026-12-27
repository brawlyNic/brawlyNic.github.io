"""Körper als Abstandsfeld: Muskeln, Knochen und Sehnen sind weich verschmolzene Kegel und Ellipsoide.
Jede Form gehört zu einem Knochen (für die Gewichte) und hat einen Stoff (für die Farben)."""
import numpy as np
from numba import njit, prange

HAUT, GEWAECHS, FLEISCH, ZAHN, KERN = range(5)
SP = 24          # Spalten je Form: Art, a3, b3, ra, rb, k, Knochen, Stoff, Dreh9, Abzug, Rand


class Koerper:
    def __init__(self):
        self.knochen, self.nr, self.formen, self.dornen, self.straenge = [], {}, [], [], []; self.gruppe = 0; self.in_kette = False

    def gelenk(self, name, eltern, ort, spitze=None):
        self.nr[name] = len(self.knochen)
        self.knochen.append(dict(name=name, eltern=self.nr[eltern] if eltern else -1, ort=[float(x) for x in ort], spitze=spitze))

    def ort(self, name):
        return np.array(self.knochen[self.nr[name]]['ort'])

    def kegel(self, a, b, ra, rb, kn, k=.03, stoff=HAUT, ab=0):
        if not self.in_kette: self.gruppe += 1
        z = np.zeros(SP); z[22] = self.gruppe; z[0] = 0; z[1:4] = a; z[4:7] = b; z[7:12] = ra, rb, k, self.nr[kn], stoff; z[21] = ab; self.formen.append(z)

    def ei(self, m, r, kn, k=.03, stoff=HAUT, dreh=None, ab=0, spalt=0.):
        """Ellipsoid; dreh = Matrix, deren Zeilen die Achsen sind"""
        self.gruppe += 1; z = np.zeros(SP); z[22] = self.gruppe; z[0] = 1; z[1:4] = m; z[4:7] = r; z[9:12] = k, self.nr[kn], stoff
        z[12:21] = (np.eye(3) if dreh is None else dreh).ravel(); z[21] = ab; self.formen.append(z)

    def keil(self, m, h, kn, k=.004, stoff=FLEISCH, dreh=None, welle=0., ab=1):
        """Kasten, meist als gezackter Schnitt"""
        self.gruppe += 1; z = np.zeros(SP); z[22] = self.gruppe; z[0] = 2; z[1:4] = m; z[4:7] = h; z[7] = welle; z[9:12] = k, self.nr[kn], stoff
        z[12:21] = (np.eye(3) if dreh is None else dreh).ravel(); z[21] = ab; self.formen.append(z)

    def muskel(self, a, b, r, kn, bauch=.45, k=.018, ende=.35, versatz=(0, 0, 0), stoff=HAUT):
        a, b = np.array(a, float), np.array(b, float); m = a + (b - a) * bauch + np.array(versatz)
        t = np.linspace(0, 1, 7); p = a * ((1 - t) ** 2)[:, None] + (2 * m - (a + b) / 2) * (2 * t * (1 - t))[:, None] + b * (t ** 2)[:, None]
        u = np.where(t < bauch, t / bauch, (1 - t) / (1 - bauch)); self.sehne(p, r * (ende + (1 - ende) * np.sin(u * np.pi / 2) ** 1.3), kn, k, stoff)

    def sehne(self, punkte, r, kn, k=.008, stoff=HAUT):
        p = np.array(punkte, float); r = np.broadcast_to(r, len(p))
        self.gruppe += 1; self.in_kette = True      # Glieder einer Kette verschmelzen hart, sonst entstehen Perlen
        for i in range(len(p) - 1):
            self.kegel(p[i], p[i + 1], r[i], r[i + 1], kn, k, stoff)
        self.in_kette = False

    def dorn(self, punkte, r, kn, stoff=ZAHN, seiten=6, kn2=None):
        """Eigenes Netz: Zähne, Krallen, Stacheln. Mit kn2 ein Faden, der zwischen zwei Knochen gespannt ist."""
        self.dornen.append((np.array(punkte, float), np.broadcast_to(np.array(r, float), len(punkte)).copy(), self.nr[kn], stoff, seiten, -1 if kn2 is None else self.nr[kn2]))

    def fertig(self):
        return np.array(self.formen)


def spiegel(p):
    return np.array(p, float) * np.array([-1, 1, 1])


def bogen(*p, n=8):
    """Glatte Kurve durch die Punkte (Catmull-Rom)"""
    p = np.array(p, float); q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); aus = []
    for i in range(1, len(q) - 2):
        for t in np.linspace(0, 1, n, endpoint=False):
            a, b, c, d = q[i - 1:i + 3]
            aus.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(aus + [p[-1]])


@njit(cache=True, fastmath=True)
def form(f, x, y, z):
    px, py, pz = x - f[1], y - f[2], z - f[3]
    if f[0] == 0:                                    # Kegel mit runden Enden (Näherung über den nächsten Achspunkt)
        bx, by, bz = f[4] - f[1], f[5] - f[2], f[6] - f[3]; l2 = bx * bx + by * by + bz * bz + 1e-12
        h = (px * bx + py * by + pz * bz) / l2; l = l2 ** .5
        qx, qy, qz = px - bx * h, py - by * h, pz - bz * h; q = (qx * qx + qy * qy + qz * qz) ** .5
        h += (f[7] - f[8]) / l * q / l * -1.; h = min(max(h, 0.), 1.)
        qx, qy, qz = px - bx * h, py - by * h, pz - bz * h
        return (qx * qx + qy * qy + qz * qz) ** .5 - (f[7] + (f[8] - f[7]) * h)
    u = f[12] * px + f[13] * py + f[14] * pz; v = f[15] * px + f[16] * py + f[17] * pz; w = f[18] * px + f[19] * py + f[20] * pz
    if f[0] == 1:
        a = ((u / f[4]) ** 2 + (v / f[5]) ** 2 + (w / f[6]) ** 2) ** .5; b = ((u / f[4] ** 2) ** 2 + (v / f[5] ** 2) ** 2 + (w / f[6] ** 2) ** 2) ** .5
        if b < 1e-6: return -min(f[4], f[5], f[6])
        return max(a * (a - 1.) / b, -min(f[4], f[5], f[6]))
    if f[7] > 0: u += f[7] * (np.sin(v * 95.) + .5 * np.sin(v * 41. + 1.))
    a, b, c = abs(u) - f[4], abs(v) - f[5], abs(w) - f[6]; m = max(a, b, c)
    if m <= 0: return m
    return (max(a, 0.) ** 2 + max(b, 0.) ** 2 + max(c, 0.) ** 2) ** .5


@njit(cache=True, fastmath=True)
def feld(F, liste, n, x, y, z):
    d = 1e3; i = 0
    while i < n:
        f = F[liste[i]]; e = form(f, x, y, z); k = f[9]; i += 1
        while i < n and F[liste[i], 22] == f[22]:
            e = min(e, form(F[liste[i]], x, y, z)); i += 1
        if f[21] > 0:
            h = max(k - abs(d + e), 0.) / k; d = max(d, -e) + h * h * k * .25
        else:
            h = max(k - abs(d - e), 0.) / k; d = min(d, e) - h * h * k * .25
    return d


@njit(cache=True, fastmath=True)
def neigung(F, liste, n, x, y, z, e):
    a = feld(F, liste, n, x + e, y, z) - feld(F, liste, n, x - e, y, z); b = feld(F, liste, n, x, y + e, z) - feld(F, liste, n, x, y - e, z)
    c = feld(F, liste, n, x, y, z + e) - feld(F, liste, n, x, y, z - e); l = (a * a + b * b + c * c) ** .5 + 1e-12
    return np.array([a / l, b / l, c / l])


@njit(cache=True, fastmath=True)
def naechste(F, x, y, z):
    m = 9.; w = 0
    for i in range(len(F)):
        if F[i, 21] == 0:
            d = form(F[i], x, y, z)
            if d < m: m = d; w = i
    return w


@njit(cache=True, parallel=True, fastmath=True)
def zellen(F, ur, g, nz, rand):
    """Für jede Zelle die Formen, die darin eine Rolle spielen"""
    N = nz[0] * nz[1] * nz[2]; zahl = np.zeros(N, np.int32); L = np.zeros((N, 420), np.int16); halb = g * .87 + rand
    for c in prange(N):
        i, r = c // (nz[1] * nz[2]), c % (nz[1] * nz[2]); j, k = r // nz[2], r % nz[2]
        x, y, z = ur[0] + (i + .5) * g, ur[1] + (j + .5) * g, ur[2] + (k + .5) * g; n = 0
        for f in range(len(F)):
            if form(F[f], x, y, z) < halb * (1.6 if F[f, 0] == 1 else 1.15) + F[f, 9] and n < 420:
                L[c, n] = f; n += 1
        zahl[c] = n
    return zahl, L


@njit(cache=True, parallel=True, fastmath=True)
def raster(F, ur, g, nz, zahl, L, u):
    """Feld auf einem feinen Gitter, u Punkte je Zelle"""
    D = np.full((nz[0] * u, nz[1] * u, nz[2] * u), np.float32(1.)); s = g / u
    for c in prange(nz[0] * nz[1] * nz[2]):
        i, r = c // (nz[1] * nz[2]), c % (nz[1] * nz[2]); j, k = r // nz[2], r % nz[2]; n = zahl[c]
        if n == 0: continue
        for a in range(u):
            for b in range(u):
                for e in range(u):
                    D[i * u + a, j * u + b, k * u + e] = feld(F, L[c], n, ur[0] + (i * u + a) * s, ur[1] + (j * u + b) * s, ur[2] + (k * u + e) * s)
    return D


class Gitter:
    def __init__(self, F, g=.032, rand=.012):
        lo = np.full(3, 1e3); hi = -lo
        for f in F:
            if f[21] > 0: continue
            if f[0] == 0: a = np.minimum(f[1:4] - f[7], f[4:7] - f[8]); b = np.maximum(f[1:4] + f[7], f[4:7] + f[8])
            else: r = np.linalg.norm(f[4:7]) if f[0] == 2 else f[4:7].max(); a = f[1:4] - r; b = f[1:4] + r
            lo = np.minimum(lo, a); hi = np.maximum(hi, b)
        self.F = F; self.g = g; self.ur = lo - g; self.nz = np.ceil((hi - lo + 2 * g) / g).astype(np.int64)
        self.zahl, self.L = zellen(F, self.ur, g, self.nz, rand)
        if self.zahl.max() >= 420: print('WARNUNG: Zelle übervoll')

    def netz(self, u):
        from skimage.measure import marching_cubes
        D = raster(self.F, self.ur, self.g, self.nz, self.zahl, self.L, u)
        v, t, _, _ = marching_cubes(D, 0.); return (v * self.g / u + self.ur).astype('f8'), t.astype('i4')
