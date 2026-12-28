"""Kleiner Geometrie-Baukasten für die Raumstation.

Alles in Metern und im Koordinatensystem des Spiels (x rechts, y oben, z nach hinten).
Jedes Bauteil besteht aus "Karten" (Dreiecke mit ebener Abwicklung). Die Abwicklung dient
gleichzeitig als Detail-UV und als Platz in der Lightmap.
"""
import math
import random
import numpy as np

KINDS = ['lack', 'metall', 'boden', 'weich', 'natur']
karten = []          # alle Karten der Szene
kollision = []       # (x, z, halbe Breite, halbe Tiefe, Drehung, Höhe)
kasten_namen = {}    # Name -> Nummer in kollision
tueren = {}           # Name -> Daten für raum.js, siehe bauteile.tuer
bewegliche = {}      # Name -> Verschiebung im offenen Zustand
_stapel = [np.eye(4)]
_an = [None]


def hexfarbe(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def verschiebe(x=0, y=0, z=0):
    m = np.eye(4); m[:3, 3] = (x, y, z); return m


def drehe(achse, grad):
    a = math.radians(grad); c, s = math.cos(a), math.sin(a)
    m = np.eye(4); i, j = {'x': (1, 2), 'y': (2, 0), 'z': (0, 1)}[achse]
    m[i, i] = c; m[j, j] = c; m[i, j] = -s; m[j, i] = s
    return m


def rahmen(ursprung, u, v, w):
    m = np.eye(4); m[:3, 0] = u; m[:3, 1] = v; m[:3, 2] = w; m[:3, 3] = ursprung
    return m


class lage:
    """with lage(M1, M2, ...): verschachtelte Koordinatensysteme"""
    def __init__(self, *ms):
        self.m = _stapel[-1]
        for x in ms:
            self.m = self.m @ x

    def __enter__(self):
        _stapel.append(self.m); return self

    def __exit__(self, *a):
        _stapel.pop()


class beweglich:
    """with beweglich(Name, Verschiebung): alles darin wird ein eigenes, verschiebbares Netz, drehbar um punkt.
    Gedreht wird um die Achsen des Bauteils, nicht der Welt: Der letzte Wert ist sein Winkel um die Hochachse (wie bei block)."""
    def __init__(self, name, schub=(0, 0, 0), punkt=(0, 0, 0)):
        m = _stapel[-1]
        self.name = name; bewegliche[name] = [round(float(v), 4) for v in (*(m[:3, :3] @ np.asarray(schub, float)), *welt([punkt])[0], math.atan2(-m[2, 0], m[0, 0]))]

    def __enter__(self):
        _an.append(self.name)

    def __exit__(self, *a):
        _an.pop()


def welt(p):
    m = _stapel[-1]
    return np.asarray(p, float) @ m[:3, :3].T + m[:3, 3]


def block(x, z, bx, bz, h=2.0, name=None):
    """Hindernis im aktuellen Koordinatensystem (Mitte, volle Breite/Tiefe). Mit Namen im Spiel als raum.kasten[name] schaltbar"""
    if name:
        kasten_namen[name] = len(kollision)
    m = _stapel[-1]; p = welt([(x, 0, z)])[0]
    kollision.append([round(float(v), 3) for v in
                      (p[0], p[2], bx / 2, bz / 2, math.atan2(-m[2, 0], m[0, 0]), h)])


STANDARD = dict(kind='lack', farbe='#b4b8b3', rau=.55, met=0., em=0., grp=0, dichte=1., bake=True, versteckt=False)


def _karte(pos, nrm, st, wear, opt):
    m = _stapel[-1]
    pos = np.asarray(pos, float).reshape(-1, 3)
    nrm = np.asarray(nrm, float).reshape(-1, 3) @ m[:3, :3].T
    nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-12
    st = np.asarray(st, float).reshape(-1, 2)
    wear = np.array(wear, float).reshape(-1)
    # Umlaufsinn an die Normalen angleichen
    d = pos.reshape(-1, 3, 3)
    falsch = np.where((np.cross(d[:, 1] - d[:, 0], d[:, 2] - d[:, 0]) @ m[:3, :3].T * nrm.reshape(-1, 3, 3).sum(1)).sum(1) < 0)[0]
    pos = pos.copy(); st = st.copy()
    for q in (pos, nrm, st, wear):
        t = q[falsch * 3 + 1].copy(); q[falsch * 3 + 1] = q[falsch * 3 + 2]; q[falsch * 3 + 2] = t
    o = {**STANDARD, **opt}
    f = o['farbe']
    if isinstance(f, str):
        f = hexfarbe(f)
    karten.append(dict(an=_an[-1], pos=welt(pos), nrm=nrm, st=st - st.min(0), wear=wear,
                       farbe=f, versatz=(random.random() * 8, random.random() * 8),
                       **{k: o[k] for k in ('kind', 'rau', 'met', 'em', 'grp', 'dichte', 'bake', 'versteckt')}))


def _quad(a, b, c, d):
    return [a, b, c, a, c, d]


_ACHSEN = {'r': (0, 1), 'l': (0, -1), 'o': (1, 1), 'u': (1, -1), 'v': (2, 1), 'h': (2, -1)}


def kasten(mitte, mass, fase=.008, ohne='', **opt):
    """Quader mit gefasten Kanten. ohne: weggelassene Seiten (r l o u v h)"""
    c = np.asarray(mitte, float); h = np.asarray(mass, float) / 2
    b = min(fase, h.min() * .9)
    for name, (ax, sg) in _ACHSEN.items():
        if name in ohne:
            continue
        i, j = (ax + 1) % 3, (ax + 2) % 3
        if sg < 0:
            i, j = j, i

        def P(si, sj, ein_i=0., ein_j=0., tiefe=0.):
            p = np.zeros(3); p[ax] = sg * (h[ax] - tiefe)
            p[i] = si * (h[i] - ein_i); p[j] = sj * (h[j] - ein_j); return p + c
        n = np.zeros(3); n[ax] = sg
        pos = _quad(P(-1, -1, b, b), P(1, -1, b, b), P(1, 1, b, b), P(-1, 1, b, b))
        nrm = [n] * 6; wear = [0] * 6
        if b > 0:
            # jede Fase gehört zur Seite mit der kleineren Achse, Ecken zur x-Seite
            for (q, s, andere) in ((i, 1, j), (i, -1, j), (j, 1, i), (j, -1, i)):
                if q < ax:
                    continue
                m = np.zeros(3); m[q] = s

                def E(t, aussen):
                    p = np.zeros(3); p[andere] = t * (h[andere] - b)
                    p[ax] = sg * (h[ax] - (b if aussen else 0)); p[q] = s * (h[q] - (0 if aussen else b))
                    return p + c
                v = [E(-1, 0), E(1, 0), E(1, 1), E(-1, 1)]; nn = [n, n, m, m]
                if np.dot(np.cross(v[1] - v[0], v[2] - v[0]), n + m) < 0:
                    v = v[::-1]; nn = nn[::-1]
                pos += _quad(*v); nrm += _quad(*nn); wear += [1] * 6
            if ax == 0:
                for s1 in (-1, 1):
                    for s2 in (-1, 1):
                        a = c + [sg * h[0], s1 * (h[1] - b), s2 * (h[2] - b)]
                        d = c + [sg * (h[0] - b), s1 * h[1], s2 * (h[2] - b)]
                        e = c + [sg * (h[0] - b), s1 * (h[1] - b), s2 * h[2]]
                        t = [a, d, e]; tn = [np.array([sg, 0, 0.]), np.array([0, s1, 0.]), np.array([0, 0, float(s2)])]
                        if np.dot(np.cross(d - a, e - a), [sg, s1, s2]) < 0:
                            t = t[::-1]; tn = tn[::-1]
                        pos += t; nrm += tn; wear += [1] * 3
        pos = np.array(pos)
        _karte(pos, nrm, pos[:, [i, j]], wear, opt)


def _ohren(p):
    """Dreieckszerlegung eines einfachen Polygons (gegen den Uhrzeigersinn)"""
    idx = list(range(len(p))); tri = []
    kreuz = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    while len(idx) > 3:
        for k in range(len(idx)):
            a, b, c = idx[k - 1], idx[k], idx[(k + 1) % len(idx)]
            if kreuz(p[a], p[b], p[c]) <= 1e-10:
                continue
            if any(kreuz(p[a], p[b], p[q]) > 1e-10 and kreuz(p[b], p[c], p[q]) > 1e-10 and kreuz(p[c], p[a], p[q]) > 1e-10
                   for q in idx if q not in (a, b, c)):
                continue
            tri += [a, b, c]; idx.pop(k); break
        else:
            idx.pop(0)
    return tri + idx


def prisma(profil, tiefe, fase=.01, hinten=False, seiten=True, **opt):
    """Polygon in der xy-Ebene, nach +z um tiefe ausgezogen, Vorderkante gefast"""
    p = np.asarray(profil, float)
    if sum(p[k - 1][0] * p[k][1] - p[k][0] * p[k - 1][1] for k in range(len(p))) < 0:
        p = p[::-1]
    n = len(p)
    e = np.roll(p, -1, 0) - p; e /= np.linalg.norm(e, axis=1, keepdims=True)
    aus = np.stack([e[:, 1], -e[:, 0]], 1)
    b = fase
    innen = np.array([p[k] - (aus[k - 1] + aus[k]) * b / (1 + aus[k - 1] @ aus[k]) for k in range(n)])
    tri = _ohren(innen)
    V = lambda q, z: np.array([q[0], q[1], z])
    pos = [V(innen[t], tiefe) for t in tri]; nrm = [(0, 0, 1)] * len(tri); wear = [0] * len(tri)
    for k in range(n):
        l = (k + 1) % n; m = V(aus[k], 0)
        if b > 0:
            pos += _quad(V(p[k], tiefe - b), V(p[l], tiefe - b), V(innen[l], tiefe), V(innen[k], tiefe))
            nrm += _quad(m, m, (0, 0, 1), (0, 0, 1)); wear += [1] * 6
    pos = np.array(pos); _karte(pos, nrm, pos[:, :2], wear, opt)
    if seiten:
        for k in range(n):
            l = (k + 1) % n; m = V(aus[k], 0); L = np.linalg.norm(p[l] - p[k])
            _karte(_quad(V(p[k], 0), V(p[l], 0), V(p[l], tiefe - b), V(p[k], tiefe - b)), [m] * 6,
                   _quad((0, 0), (L, 0), (L, tiefe - b), (0, tiefe - b)), [0] * 6, opt)
    if hinten:
        tri = _ohren(p)[::-1]; pos = np.array([V(p[t], 0) for t in tri])
        _karte(pos, [(0, 0, -1)] * len(tri), pos[:, :2] * [-1, 1], [0] * len(tri), opt)


def flaeche(a, b, c, d, **opt):
    """Ebenes Viereck, gegen den Uhrzeigersinn von vorne gesehen"""
    a, b, c, d = (np.asarray(v, float) for v in (a, b, c, d))
    n = np.cross(b - a, d - a); n /= np.linalg.norm(n)
    u = (b - a) / np.linalg.norm(b - a); v = np.cross(n, u)
    q = _quad(a, b, c, d)
    _karte(q, [n] * 6, [((p - a) @ u, (p - a) @ v) for p in q], [0] * 6, opt)


def schlauch(punkte, radius, seg=8, glatt=0, enden=False, **opt):
    """Rohr/Kabel entlang von Punkten. glatt: Zwischenpunkte je Abschnitt (Catmull-Rom)"""
    p = np.asarray(punkte, float)
    r = np.full(len(p), radius, float) if np.isscalar(radius) else np.asarray(radius, float)
    if glatt:
        q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); aus = []; ra = []
        for k in range(1, len(q) - 2):
            for t in np.arange(glatt) / glatt:
                a, b, c, d = q[k - 1:k + 3]
                aus.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
                ra.append(r[k - 1] * (1 - t) + r[k] * t)
        p = np.vstack([aus, p[-1:]]); r = np.array(ra + [r[-1]])
    t = np.gradient(p, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True)
    u = np.cross(t[0], [0, 1, 0]); u = u if np.linalg.norm(u) > .1 else np.cross(t[0], [1, 0, 0])
    ringe = []; normalen = []; w = np.linspace(0, 2 * math.pi, seg + 1)
    for k in range(len(p)):
        u = u - t[k] * (u @ t[k]); u /= np.linalg.norm(u); v = np.cross(t[k], u)
        nn = np.outer(np.cos(w), u) + np.outer(np.sin(w), v)
        normalen.append(nn); ringe.append(p[k] + nn * r[k])
    laenge = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    um = 2 * math.pi * r.max()
    pos = []; nrm = []; st = []
    for k in range(len(p) - 1):
        for j in range(seg):
            ec = [(k, j), (k + 1, j), (k + 1, j + 1), (k, j + 1)][::-1]
            pos += _quad(*[ringe[a][b] for a, b in ec]); nrm += _quad(*[normalen[a][b] for a, b in ec])
            st += _quad(*[(laenge[a], um * b / seg) for a, b in ec])
    _karte(pos, nrm, st, [0] * len(pos), opt)
    if enden:
        for k, s in ((0, -1), (-1, 1)):
            q = []
            for j in range(seg):
                q += [p[k], ringe[k][j], ringe[k][j + 1]][::s]
            q = np.array(q); d = q - p[k]
            _karte(q, [t[k] * s] * len(q), np.stack([d @ normalen[k][0], d @ normalen[k][seg // 4]], 1), [0] * len(q), opt)


def dreh(profil, seg=16, kante=40, buckel=None, **opt):
    """Drehkörper um die y-Achse, profil = [(Radius, Höhe)...] von unten nach oben"""
    p = np.asarray(profil, float); w = np.linspace(0, 2 * math.pi, seg + 1)
    d = np.diff(p, axis=0); fn = np.stack([d[:, 1], -d[:, 0]], 1); fn /= np.linalg.norm(fn, axis=1, keepdims=True) + 1e-12
    um = 2 * math.pi * p[:, 0].max()
    for k in range(len(d)):
        def n2(q):       # weiche Kante nur bei flachem Winkel
            nb = q if q == k else q - 1
            o = (k - 1) if q == k else (k + 1)
            if 0 <= o < len(d) and fn[o] @ fn[k] > math.cos(math.radians(kante)):
                return fn[o] + fn[k]
            return fn[k]
        a, b = n2(k), n2(k + 1); pos = []; nrm = []; st = []; L = np.linalg.norm(d[k])
        R = lambda q, j: np.array([p[q][0] * math.cos(w[j]), p[q][1], -p[q][0] * math.sin(w[j])])
        N = lambda q, j: np.array([q[0] * math.cos(w[j]), q[1], -q[0] * math.sin(w[j])])
        flach = abs(d[k][1]) < 1e-6
        for j in range(seg):
            ec = [(k, j), (k, j + 1), (k + 1, j + 1), (k + 1, j)]
            pos += _quad(*[R(*x) for x in ec])
            nrm += _quad(*[N(a if x[0] == k else b, x[1]) for x in ec])
            st += _quad(*([R(*x)[[0, 2]] for x in ec] if flach else
                          [(um * x[1] / seg, 0 if x[0] == k else L) for x in ec]))
        pos = np.array(pos)
        ok = np.repeat(np.linalg.norm(np.cross(pos[1::3] - pos[::3], pos[2::3] - pos[::3]), axis=1) > 1e-9, 3)
        _karte(pos[ok], np.array(nrm)[ok], np.array(st)[ok], np.zeros(ok.sum()), opt)


def schraube(x, y, z=0, r=.014, **opt):
    """Sechskantkopf auf der xy-Ebene, zeigt nach +z"""
    o = dict(kind='metall', farbe='#8a8f92', rau=.4, met=1., dichte=.4); o.update(opt)
    with lage(verschiebe(x, y, z), drehe('x', 90)):
        dreh([(r, 0), (r, r * .6), (r * .8, r * .85), (0, r * .85)], seg=6, kante=10, **o)


# ---------- Lightmap-Packung ----------

def packe(groesse, rand=2):
    """Weist jeder Karte einen Platz in der quadratischen Lightmap zu; liefert Texel je Meter"""
    backen = [k for k in karten if k['bake']]
    masse = np.array([k['st'].max(0) * k['dichte'] for k in backen])

    def versuch(d):
        wh = np.maximum(np.ceil(masse * d).astype(int) + 1, 2)
        dreh_ = wh[:, 1] > wh[:, 0]
        b = np.where(dreh_, wh[:, 1], wh[:, 0]); h = np.where(dreh_, wh[:, 0], wh[:, 1])
        if b.max() > groesse - 2 * rand:
            return None
        x = y = rand; zeile = 0; platz = np.zeros((len(b), 2), int)
        for i in np.lexsort((-b, -h)):
            if x + b[i] + rand > groesse:
                x = rand; y += zeile + rand; zeile = 0
            if y + h[i] + rand > groesse:
                return None
            platz[i] = (x, y); x += b[i] + rand; zeile = max(zeile, h[i])
        return platz, wh, dreh_
    lo, hi = 5., 400.
    for _ in range(14):
        m = (lo + hi) / 2
        if versuch(m): lo = m
        else: hi = m
    platz, wh, dreh_ = versuch(lo)
    for k, p, g, q in zip(backen, platz, wh, dreh_):
        s = k['st'] / np.maximum(k['st'].max(0), 1e-9) * (g - 1)
        if q:
            s = s[:, ::-1]
        k['lm'] = (s + p + .5) / groesse
    return lo
