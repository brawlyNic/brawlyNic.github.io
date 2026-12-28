"""Natur für die Gebiete auf Nyx IV: Gelände als Höhenfeld, Felswände, Brocken, Basaltsäulen, Eis.
Alles hat den Stoff 'natur' (natur.js). Je Ecke stehen darin vier Anteile: Schnee, Eis, Ruß, Geflecht. Der Rest ist Fels."""
import math
import random
import numpy as np
import geo
from geo import _karte, block, welt

ZELLE = .5                                      # Raster des Geländes in Metern
KACHEL = 8                                      # Zellen je Lightmap-Stück
ALBEDO = np.array([[.62, .68, .74], [.20, .36, .46], [.018, .017, .016], [.03, .02, .025]]); FELS = np.array([.085, .088, .096])
wehen = []                                      # Schneeanwehungen an Hindernissen: (x, z, Radius, Höhe, Auslauf)
rnd = random.Random(21)


# ---------- Rauschen ----------
def _zahl(i, saat):
    h = (i[..., 0] * 374761393 + i[..., 1] * 668265263 + i[..., 2] * 2147483647 + saat * 1274126177) & 0xffffffff
    h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; return ((h ^ (h >> 16)) & 0xffff) / 65535


def rausch(p, saat=0):
    """Glattes Rauschen von 0 bis 1 an den Punkten p (..., 3)"""
    p = np.asarray(p, float); i = np.floor(p).astype('i8'); f = p - i; f = f * f * f * (f * (f * 6 - 15) + 10); r = 0
    for k in range(8):
        e = np.array([k & 1, k >> 1 & 1, k >> 2]); g = np.where(e, f, 1 - f).prod(-1); r = r + _zahl(i + e, saat) * g
    return r


def fbm(p, okt=5, saat=0, grat=False):
    """Mehrere Lagen Rauschen, etwa -1 bis 1. grat: scharfe Kämme"""
    p = np.asarray(p, float); s = 0; a = 1; n = 0
    for k in range(okt):
        q = rausch(p * 2.03 ** k + k * 17.3, saat + k) * 2 - 1; s = s + a * ((1 - 2 * abs(q)) if grat else q); n += a; a *= .5
    return s / n * 1.5


def eben(x, z, m=1., y=0.):
    """Punkte (x, y, z) / m fürs Rauschen"""
    return np.stack(np.broadcast_arrays(np.asarray(x, float) / m, y, np.asarray(z, float) / m), -1)


def stufe(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def strecke(x, z, a, b):
    """Abstand zur Strecke a-b und Lage darauf (0 bis 1)"""
    a, b = np.array(a, float), np.array(b, float); d = b - a; t = np.clip(((x - a[0]) * d[0] + (z - a[1]) * d[1]) / (d @ d), 0, 1)
    return np.hypot(x - a[0] - d[0] * t, z - a[1] - d[1] * t), t


# ---------- Netz mit Anteilen je Ecke ----------
def netz(P, N, G, st, **opt):
    """P, N (n, 3), G (n, 4), st (n, 2): je drei Ecken ein Dreieck, eine Lightmap-Karte"""
    G = np.clip(G, 0, 1); f = FELS * np.ones((len(P), 1)); f = f * (1 - G[:, :1]) + ALBEDO[0] * G[:, :1]
    for k in (1, 2, 3):
        f = f * (1 - G[:, k:k + 1]) + ALBEDO[k] * G[:, k:k + 1]
    _karte(P, N, st, G[:, 3], {'kind': 'natur', 'rau': .9, **opt}); geo.karten[-1].update(gewicht=_gedreht(geo.karten[-1]['pos'], P, G), albedo=_gedreht(geo.karten[-1]['pos'], P, f))


def _gedreht(neu, alt, w):
    """_karte dreht falsch herum liegende Dreiecke um, die Werte je Ecke müssen mit"""
    a = welt(alt); w = np.array(w, float); t = np.where(np.abs(a - neu).sum(1).reshape(-1, 3).sum(1) > 1e-9)[0]
    h = w[t * 3 + 1].copy(); w[t * 3 + 1] = w[t * 3 + 2]; w[t * 3 + 2] = h; return w


def gitter(P, N, G, schritt, st=None, kachel=KACHEL, weg=None, **opt):
    """Punktgitter (a, b, 3) als Netz, zerlegt in Lightmap-Stücke. schritt: Meter je Zelle für die Abwicklung, weg: Zellen, die niemand sieht"""
    A, B = P.shape[:2]
    for i in range(0, A - 1, kachel):
        for j in range(0, B - 1, kachel):
            I, J = np.meshgrid(np.arange(i, min(i + kachel, A - 1)), np.arange(j, min(j + kachel, B - 1)), indexing='ij'); I, J = I.ravel(), J.ravel()
            if weg is not None:
                b = ~weg[I, J]; I, J = I[b], J[b]
                if not len(I):
                    continue
            # Diagonale so legen, dass Grate nicht zerfransen
            kurz = np.linalg.norm(P[I, J] - P[I + 1, J + 1], axis=1) <= np.linalg.norm(P[I + 1, J] - P[I, J + 1], axis=1)
            ai = np.where(kurz[:, None], np.stack([I, I + 1, I + 1, I, I + 1, I], 1), np.stack([I, I + 1, I, I + 1, I + 1, I], 1)).ravel()
            aj = np.where(kurz[:, None], np.stack([J, J, J + 1, J, J + 1, J + 1], 1), np.stack([J, J, J + 1, J, J + 1, J + 1], 1)).ravel()
            s = np.stack([ai * schritt[0], aj * schritt[1]], 1) if st is None else st[ai, aj]
            netz(P[ai, aj], N[ai, aj], G[ai, aj], s, **opt)


def normalen(P, um=False):
    f = lambda a: (np.roll(P, -1, a) - np.roll(P, 1, a)) if um and a == 1 else np.gradient(P, axis=a)
    n = np.cross(f(1), f(0)); return n / (np.linalg.norm(n, axis=-1, keepdims=True) + 1e-12)


# ---------- Gelände ----------
class Gelaende:
    """hoehe(x, z) in Metern, anteile(x, z, y, ny) liefert (Schnee, Eis, Ruß, Geflecht). loch(x, z): True, wo kein Boden gebaut wird (hinter den Felswänden)"""
    def __init__(self, x0, x1, z0, z1, hoehe, anteile, loch=None):
        self.b = (x0, x1, z0, z1); self.f = hoehe; self.g = anteile; self.loch = loch

    def __call__(self, x, z):
        h = np.asarray(self.f(np.asarray(x, float), np.asarray(z, float)), float)
        for wx, wz, r, a, w in wehen:
            h = h + a * np.exp(-(np.maximum(0, np.hypot(x - wx, z - wz) - r) / w) ** 2)
        return h

    def bauen(self, dichte=.5):
        x0, x1, z0, z1 = self.b; x = np.arange(x0, x1 + 1e-6, ZELLE); z = np.arange(z0, z1 + 1e-6, ZELLE); X, Z = np.meshgrid(x, z, indexing='ij'); Y = self(X, Z)
        P = np.stack([X, Y, Z], -1); N = normalen(P); N = N * np.sign(N[..., 1:2] + 1e-9); G = np.stack(np.broadcast_arrays(*self.g(X, Z, Y, N[..., 1])), -1).astype(float)
        L = self.loch(X, Z) if self.loch else None; weg = None if L is None else L[:-1, :-1] & L[1:, :-1] & L[:-1, 1:] & L[1:, 1:]
        gitter(P, N, G, (ZELLE, ZELLE), dichte=dichte, weg=weg)
        self.X, self.Z, self.Y, self.G, self.N = X, Z, Y, G, N

    def daten(self):
        """Höhe und Untergrund fürs Spiel: raum.boden und raum.untergrund"""
        import base64
        lo, hi = float(self.Y.min()), float(self.Y.max()); q = np.round((self.Y - lo) / max(hi - lo, 1e-6) * 65535).astype('<u2')
        art = np.where(self.G[..., 0] > .45, 0, np.where(self.G[..., 1] > .45, 1, 2)).astype('u1')       # Schnee, Eis, Fels
        b = lambda a: base64.b64encode(a.T.tobytes()).decode()          # Zeilen entlang x
        return dict(x0=self.b[0], z0=self.b[2], schritt=ZELLE, nx=self.Y.shape[0], nz=self.Y.shape[1], von=lo, bis=hi, werte=b(q), art=b(art))


def weich(punkte, schritt=.45, zu=False):
    """Linienzug (x, z) glätten und gleichmäßig abtasten"""
    p = np.asarray(punkte, float); q = np.vstack([p[-1:], p, p[:2]]) if zu else np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); a = []
    for k in range(1, len(q) - 2):
        for t in np.arange(16) / 16:
            u, v, w, y = q[k - 1:k + 3]; a.append(.5 * (2 * v + (w - u) * t + (2 * u - 5 * v + 4 * w - y) * t * t + (3 * v - u - 3 * w + y) * t ** 3))
    a = np.array(a + [q[-2]]); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(a, axis=0), axis=1))]; n = max(4, round(l[-1] / schritt)); s = np.linspace(0, l[-1], n + 1)
    return np.stack([np.interp(s, l, a[:, 0]), np.interp(s, l, a[:, 1])], 1), s


def schneeanteil(P, N, ab=.42, bis=.78, saat=3):
    return stufe(ab, bis, N[..., 1] + fbm(P / 1.7, 3, saat) * .22)


def felswand(punkte, hoch, grund, neigung=.32, wucht=1., eis=None, zu=False, schritt=.5, saat=1, kante=5., dichte=.42, sperre=True, dach=0., krone=None, geflecht=None):
    """Felswand entlang der Punkte (x, z), das Gebiet liegt rechts der Laufrichtung. hoch: Zahl oder Funktion der Lauflänge, grund: Gelände.
    eis(P): Anteil Eis, dach > 0: Wand neigt sich oben über das Gebiet (Höhle, Überhang), geflecht(P): Anteil Geflecht, krone(x, z): feste Oberkante statt hoch, für Wände an Gruben"""
    c, s = weich(punkte, schritt, zu); d = np.gradient(c, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); n = np.stack([-d[:, 1], d[:, 0]], 1)
    k = np.ones(9) / 9; n = np.stack([np.convolve(np.pad(n[:, i], 4, 'wrap' if zu else 'edge'), k, 'valid') for i in (0, 1)], 1); n /= np.linalg.norm(n, axis=1, keepdims=True)
    fuss = grund(c[:, 0], c[:, 1]) - .7; H = np.array([hoch(t) if callable(hoch) else hoch for t in s], float); H = H * (1 + .22 * fbm(eben(s, 0, 7.), 3, saat + 50)); H = H if krone is None else np.maximum(1., H + krone(c[:, 0], c[:, 1]) - fuss); reihen = max(6, round(H.max() / schritt)); v = np.linspace(0, 1, reihen + 1)
    U, V = np.meshgrid(np.arange(len(c)), v, indexing='ij')
    Y = fuss[:, None] + V * (H[:, None] + .7); h = V * H[:, None]
    B = np.stack([c[U, 0], Y, c[U, 1]], -1); roh = fbm(B / [5.5, 7.5, 5.5], 3, saat) * 1.7 + fbm(B / [1.9, 3.4, 1.9], 3, saat + 9, True) * .62
    t = Y / 1.45 + fbm(B / 6, 2, saat + 20) * 1.1; absatz = (np.floor(t) + stufe(.72, 1., t - np.floor(t))) * 1.45            # Schichten: Absätze, auf denen Schnee liegt
    aus = -neigung * (absatz - fuss[:, None]) + roh * wucht * (.35 + .65 * stufe(0, 2.2, h)) + dach * stufe(.3, 1., V) ** 2
    P = B + np.stack([n[U, 0], 0 * U, n[U, 1]], -1) * aus[..., None]
    if kante:                                   # Oberkante läuft nach hinten aus
        m = 5; L = np.arange(1, m + 1) / m * kante; Q = np.stack([P[:, -1] + np.stack([-n[:, 0] * l, .25 * l + .5 * fbm(eben(c[:, 0], c[:, 1], 3, l), 3, saat + 4), -n[:, 1] * l], -1) for l in L], 1); P = np.concatenate([P, Q], 1)
    N = normalen(P); innen = np.stack([n[:, 0], np.zeros(len(n)), n[:, 1]], -1)[:, None]
    if (N * (innen + [0, .3, 0])).sum() < 0:
        N = -N
    G = np.zeros((*P.shape[:2], 4)); G[..., 0] = np.maximum(schneeanteil(P, N), stufe(1.1, .2, P[..., 1] - fuss[:, None] - .7) * .75)
    if eis is not None:
        G[..., 1] = eis(P); G[..., 0] *= 1 - .7 * G[..., 1]
    if geflecht is not None:
        G[..., 3] = geflecht(P); G[..., 0] *= .3                         # nur in der Höhle: dort liegt kein Schnee
    gitter(P, N, G, (schritt, schritt), dichte=dichte)
    if sperre:                                  # Kollision folgt dem Fuß der Wand in Brusthöhe
        r = min(reihen, max(1, round(1.3 / schritt))); f = P[:, :r + 1][np.arange(len(P)), np.argmax((P[:, :r + 1][..., [0, 2]] * n[:, None]).sum(-1), 1)][:, [0, 2]]
        for a in range(0, len(f) - 1, 3):
            b = min(a + 3, len(f) - 1); p, q = f[a], f[b]; m = (p + q) / 2 - n[(a + b) // 2] * .75; e = q - p; block_an(m[0], m[1], np.linalg.norm(e) + .5, 1.5, math.atan2(-e[1], e[0]), 9)
    return P


def block_an(x, z, bx, bz, winkel, h):
    with geo.lage(geo.verschiebe(x, 0, z), geo.drehe('y', math.degrees(winkel))):
        block(0, 0, bx, bz, h)


# ---------- Brocken ----------
_KUGEL = {}


def _kugel(n):
    if n not in _KUGEL:
        g = (1 + 5 ** .5) / 2; v = np.array([(-1, g, 0), (1, g, 0), (-1, -g, 0), (1, -g, 0), (0, -1, g), (0, 1, g), (0, -1, -g), (0, 1, -g), (g, 0, -1), (g, 0, 1), (-g, 0, -1), (-g, 0, 1)], float)
        f = np.array([(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)])
        for _ in range(n):
            t = v[f]; m = np.concatenate([(t[:, 0] + t[:, 1]) / 2, (t[:, 1] + t[:, 2]) / 2, (t[:, 2] + t[:, 0]) / 2]); alle = np.concatenate([v, m]); k = len(f); q = len(v)
            a, b, c = q + np.arange(k), q + k + np.arange(k), q + 2 * k + np.arange(k); f = np.concatenate([np.stack([f[:, 0], a, c], 1), np.stack([a, f[:, 1], b], 1), np.stack([c, b, f[:, 2]], 1), np.stack([a, b, c], 1)])
            _, erst, inv = np.unique(np.round(alle, 7), axis=0, return_index=True, return_inverse=True); v = alle[erst]; f = inv.ravel()[f]
        _KUGEL[n] = v / np.linalg.norm(v, axis=1, keepdims=True), f
    return _KUGEL[n]


def koerper(v, f, G=None, dichte=.6, glatt=.7, **opt):
    """Geschlossenes Netz: Karten nach Hauptrichtung der Dreiecke, weiche Normalen. G(v, n) liefert die Anteile je Ecke"""
    t = v[f]; fn = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); vn = np.zeros_like(v)
    for k in range(3):
        np.add.at(vn, f[:, k], fn)
    vn /= np.linalg.norm(vn, axis=1, keepdims=True) + 1e-12; fe = fn / (np.linalg.norm(fn, axis=1, keepdims=True) + 1e-12); W = G(v, vn)
    ax = np.argmax(abs(fe), 1); seite = ax * 2 + (fe[np.arange(len(fe)), ax] < 0)
    for s in range(6):
        i = np.where(seite == s)[0]
        if len(i):
            e = f[i].ravel(); n = vn[e] * glatt + np.repeat(fe[i], 3, 0) * (1 - glatt); a = [1, 0, 0][s // 2], [2, 2, 1][s // 2]; netz(v[e], n, W[e], v[e][:, a], dichte=dichte, **opt)


def brocken(x, z, r, grund, hoch=.8, fein=3, eis=0., saat=None, sperre=True, wehe=True, tief=.25, dichte=.6, schnee=1.):
    """Felsbrocken, halb eingeschneit. r: Radius (oder Radien x, z). Unter fein 2 nur Kleinkram ohne Kollision"""
    q = random.Random(saat if saat is not None else rnd.random()); rx, rz = r if isinstance(r, tuple) else (r, r * q.uniform(.75, 1.1)); g = max(rx, rz); v, f = _kugel(fein); v = v.copy(); o = q.uniform(0, 99)
    for _ in range(11):                         # ebene Bruchflächen
        w, k = q.uniform(0, 6.28), q.uniform(-.35, 1.); e = np.array([math.cos(w) * math.sqrt(1 - k * k), k, math.sin(w) * math.sqrt(1 - k * k)]); d = q.uniform(.62, .9); u = v @ e; v -= np.maximum(0, u - d)[:, None] * e * .93
    n = v / np.linalg.norm(v, axis=1, keepdims=True); v = v + n * (fbm(v * 1.6 + o, 4, 5) * .10 + fbm(v * 4 + o, 3, 6, True) * .035)[:, None]
    w = q.uniform(0, 6.28); v = v * [rx, g * hoch, rz]; v = v @ geo.drehe('y', math.degrees(w))[:3, :3].T; y = float(grund(x, z))
    v = v + [x, y + g * hoch * (1 - 2 * tief) - .02, z]; f = f[(v[f][..., 1] > (grund(v[f][..., 0], v[f][..., 2]) - .25)).any(1)]
    def G(p, m):
        a = np.zeros((len(p), 4)); a[:, 0] = np.maximum(schneeanteil(p, m, .5, .82), stufe(.4, -.05, p[:, 1] - grund(p[:, 0], p[:, 2])) * .8) * schnee; a[:, 1] = eis; a[:, 0] *= 1 - .5 * eis; return a
    koerper(v, f, G, dichte)
    if wehe and g > .5:
        wehen.append((x + .35 * g, z + .25 * g, g * .75, g * .20 * schnee, g * .7))
    if sperre and g > .45:
        block_an(x, z, rx * 1.55, rz * 1.55, w, g * hoch * 1.5)


def basalt(x, z, breite, tiefe, hoch, grund, winkel=0., r=.42, saat=2, dichte=.5, sperre=True, schnee=1.):
    """Gruppe sechseckiger Basaltsäulen, hoch(u, v) oder Zahl, u und v von -1 bis 1"""
    q = random.Random(saat); w = math.radians(winkel); c, s = math.cos(w), math.sin(w); dx, dz = r * 1.5, r * math.sqrt(3); I, J = int(breite / 2 / dx) + 1, int(tiefe / 2 / dz) + 1; hs = {}
    for i in range(-I, I + 1):
        for j in range(-J, J + 1):
            a, b = i * dx, (j + (i % 2) * .5) * dz; u, v = a / (breite / 2), b / (tiefe / 2)
            if u * u + v * v > 1 + q.uniform(-.25, .1):
                continue
            h = (hoch(u, v) if callable(hoch) else hoch * (1 - .55 * (u * u + v * v))) * q.uniform(.82, 1.12); hs[i, j] = (a, b, max(.2, h))
    for a, b, h in hs.values():
        X, Z = x + a * c + b * s, z - a * s + b * c; y = float(grund(X, Z)); o = q.uniform(-.06, .06); p = q.uniform(-.06, .06); R = r * .985
        e = [(X + math.cos(k * math.pi / 3 + w * -1) * R, Z + math.sin(k * math.pi / 3 - w) * R) for k in range(6)]
        ob = [np.array([ex, y + h + (ex - X) * o + (ez - Z) * p, ez]) for ex, ez in e]; f = .05
        M = np.mean(ob, 0); ib = [t + (M - t) * f / r - [0, 0, 0] for t in ob]; ub = [t - [0, f, 0] for t in ob]
        P, N, G, S = [], [], [], []; auf = np.array([-o, 1, -p])
        for k in range(1, 5):
            P += [ib[0], ib[k], ib[k + 1]]
        N += [auf] * 12; G += [(schnee, 0, 0, 0)] * 12; S += [(t[0], t[2]) for t in P]
        for k in range(6):
            l = (k + 1) % 6; m = np.array([(e[k][0] + e[l][0]) / 2 - X, 0, (e[k][1] + e[l][1]) / 2 - Z]); m /= np.linalg.norm(m); t = [ub[k], ub[l], ib[l], ib[k]]; t = [t[g] for g in (0, 1, 2, 0, 2, 3)]
            P += t; N += [m, m, auf, m, auf, auf]; G += [(.35 * schnee, 0, 0, 0)] * 6; S += [(g[0], g[2]) for g in t]
        netz(np.array(P), np.array(N), np.array(G), np.array(S), dichte=dichte)
        P, N, G, S = [], [], [], []; T = np.array([0, .35, .7, 1.]) if h > 1.5 else np.array([0, .6, 1.])       # Mantel als eine Karte
        for k in range(6):
            l = (k + 1) % 6; m = np.array([(e[k][0] + e[l][0]) / 2 - X, 0, (e[k][1] + e[l][1]) / 2 - Z]); m /= np.linalg.norm(m); fu = [np.array([e[i_][0], y - .4, e[i_][1]]) for i_ in (k, l)]
            for t0, t1 in zip(T, T[1:]):
                d = [fu[0] + (ub[k] - fu[0]) * t0, fu[1] + (ub[l] - fu[1]) * t0, fu[1] + (ub[l] - fu[1]) * t1, fu[0] + (ub[k] - fu[0]) * t1]; g = [d[i_] for i_ in (0, 1, 2, 0, 2, 3)]
                P += g; N += [m] * 6; G += [(.7 * schnee * max(0, 1 - (p_[1] - y) / .5), 0, 0, 0) for p_ in g]; S += [(k * r + (r if i_ in (1, 2) else 0), d[i_][1]) for i_ in (0, 1, 2, 0, 2, 3)]
        netz(np.array(P), np.array(N), np.array(G), np.array(S), dichte=dichte * .8)
    if sperre and hs:                           # je Spalte ein Kasten
        for i in {k[0] for k in hs}:
            b = [v for k, v in hs.items() if k[0] == i]; lo, hi = min(t[1] for t in b), max(t[1] for t in b); a = b[0][0]; m = (lo + hi) / 2
            block_an(x + a * c + m * s, z - a * s + m * c, dx + .1, hi - lo + dz, w, max(t[2] for t in b))


def eiszapfen(x, y, z, l, r, n=6):
    """Hängt von y herunter"""
    k = rnd.uniform(0, 6.28); T = [0, .25, .55, .8, 1]; R = [1, .74, .42, .2, .01]; P, N, S = [], [], []; sx, sz = rnd.uniform(-.04, .04) * l, rnd.uniform(-.04, .04) * l
    e = lambda i, j: np.array([x + sx * T[i] + math.cos(k + j / n * 6.2832) * r * R[i], y - l * T[i], z + sz * T[i] + math.sin(k + j / n * 6.2832) * r * R[i]]); m = lambda j: np.array([math.cos(k + j / n * 6.2832), -.15, math.sin(k + j / n * 6.2832)])
    for i in range(4):
        for j in range(n):
            q = [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]
            for a in (0, 1, 2, 0, 2, 3):
                P.append(e(*q[a])); N.append(m(q[a][1])); S.append((q[a][1] * r, T[q[a][0]] * l))
    netz(np.array(P), np.array(N), np.tile([0, 1, 0, 0.], (len(P), 1)), np.array(S), dichte=.5)


def eisplatte(x, z, r, dick, grund, kipp=(0, 0), hebe=0., saat=None, sperre=True, schnee=.55):
    """Aufgeworfene Scholle: unregelmäßiges Vieleck mit steilen Rändern"""
    q = random.Random(saat if saat is not None else rnd.random()); n = q.randint(5, 8); w = sorted(q.uniform(0, 6.28) * .35 + i / n * 6.28 for i in range(n)); y = float(grund(x, z)) + hebe
    M = geo.verschiebe(x, y, z) @ geo.drehe('x', kipp[0]) @ geo.drehe('z', kipp[1]); T = lambda p: np.asarray(p, float) @ M[:3, :3].T + M[:3, 3]; D = lambda v: np.asarray(v, float) @ M[:3, :3].T
    e = [(math.cos(a) * r * q.uniform(.7, 1.1), math.sin(a) * r * q.uniform(.7, 1.1)) for a in w]; f = min(.08, dick * .2); P, N, G, S = [], [], [], []
    for k in range(n):
        a, b = e[k], e[(k + 1) % n]; i = [(p[0] * (1 - f / r), dick, p[1] * (1 - f / r)) for p in (a, b)]; P += [(0, dick, 0), *i]; N += [(0, 1, 0)] * 3; G += [(schnee, 1, 0, 0), (schnee * .6, 1, 0, 0), (schnee * .6, 1, 0, 0)]
    S = [(p[0], p[2]) for p in P]; netz(T(P), D(N), np.array(G, float), np.array(S), dichte=.6); P, N, S = [], [], []; u = 0
    for k in range(n):
        a, b = e[k], e[(k + 1) % n]; l = math.dist(a, b); m = np.array([(b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l]); d = [(a[0], -.8, a[1]), (b[0], -.8, b[1]), (b[0], dick - f, b[1]), (a[0], dick - f, a[1])]; i = [(b[0] * (1 - f / r), dick, b[1] * (1 - f / r)), (a[0] * (1 - f / r), dick, a[1] * (1 - f / r))]
        for g, h in ((d, [m] * 4), ([d[3], d[2], *i], [m, m, (0, 1, 0), (0, 1, 0)])):
            for o in (0, 1, 2, 0, 2, 3):
                P.append(g[o]); N.append(h[o]); S.append((u + (l if o in (1, 2) else 0), g[o][1] + (0 if h is None else 0)))
        u += l
    netz(T(P), D(N), np.tile([0, 1, 0, 0.], (len(P), 1)), np.array(S), dichte=.6)
    if sperre:
        block_an(x, z, r * 1.5, r * 1.5, 0, dick + abs(math.sin(math.radians(kipp[0]))) * r)


def schlauchwand(mitte, breite, schritt=.6):
    """Zwei Wandlinien links und rechts eines Wegs: mitte [(x, z)], breite: halbe Breite je Punkt. Liefert (rechts, links) für felswand"""
    c = np.array(mitte, float); d = np.gradient(c, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); n = np.stack([-d[:, 1], d[:, 0]], 1) * np.array(breite, float)[:, None]; return [tuple(p) for p in (c + n)[::-1]], [tuple(p) for p in c - n]


class Weg:
    """Abstand eines Orts von der Mitte eines gewundenen Wegs, geteilt durch die halbe Breite dort"""
    def __init__(self, mitte, breite):
        q = np.array([(*p, b) for p, b in zip(mitte, breite)], float); p = weich(q[:, :2], .8)[0]; l = [np.argmin(np.hypot(*(p - m[:2]).T)) for m in q]; self.p = p; self.b = np.interp(np.arange(len(p)), l, q[:, 2])

    def __call__(self, x, z):
        x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); e = np.full(x.shape, 1e9); d = e.copy(); t = np.zeros(x.shape)
        for i, (p, b) in enumerate(zip(self.p, self.b)):
            a = np.hypot(x - p[0], z - p[1]); k = a / b < e; e = np.where(k, a / b, e); d = np.where(k, a, d); t = np.where(k, i / len(self.p), t)
        return e, d, t


def eisbruecke(a, b, breite, dick, bogen=.5, saat=4, schnee=.8, dichte=.7):
    """Gewachsene Eisbrücke zwischen zwei Punkten (x, y, z). Liefert Bodenstücke für BODEN (nur entlang z)"""
    a, b = np.array(a, float), np.array(b, float); l = np.linalg.norm(b - a); n = max(8, round(l / .35)); m = 20; t = np.linspace(0, 1, n + 1); w = np.arange(m + 1) / m * 2 * np.pi; T_, W = np.meshgrid(t, w, indexing='ij'); d = (b - a) / l; q = np.array([-d[2], 0, d[0]])
    M = a + (b - a) * T_[..., None]; M[..., 1] += bogen * np.sin(np.pi * T_); r = breite * (1 + .9 * abs(2 * T_ - 1) ** 4); u = dick * (1 + 2.6 * abs(2 * T_ - 1) ** 3); si = np.sin(W); rau = fbm(np.stack([M[..., 0] / 1.1 + np.cos(W) * .8, si * .8, M[..., 2] / 1.1], -1), 3, saat)
    P = M + q * (np.cos(W) * np.sign(1) * r * (1 + .10 * rau))[..., None]; P[..., 1] += np.where(si > 0, -.16 * (1 - si) - .05, -.21 + u * -abs(si) ** .8 * (1 + .35 * rau)); P[:, -1] = P[:, 0]
    N = normalen(P[:, :-1], um=True); N = np.concatenate([N, N[:, :1]], 1); N *= np.sign((N * (P - M + [0, dick * .5, 0])).sum()); G = np.zeros((*P.shape[:2], 4)); G[..., 1] = 1; G[..., 0] = stufe(.55, .9, N[..., 1]) * schnee
    gitter(P, N, G, (l / n, 2 * breite / m * 1.8), dichte=dichte); k = np.linspace(0, 1, 9); h = a[1] + (b[1] - a[1]) * k + bogen * np.sin(np.pi * k); z = a[2] + (b[2] - a[2]) * k; o = []
    for i in range(8):
        i0, i1 = (i, i + 1) if z[i] < z[i + 1] else (i + 1, i); o.append([round(float(a[0] - breite), 2), round(float(a[0] + breite), 2), round(float(z[i0]), 2), round(float(z[i1]), 2), round(float(h[i0]), 3), round(float(h[i1]), 3), 'z'])
    return o
