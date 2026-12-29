"""Baukasten für die Außenansichten der offenen Eiswelt (raeume/aussen_*.py): Hallen, Türme, Tore, Lampen, Schneewehen.
Alles steht auf y = 0 des Platzes. Gebacken wird mit gleichmäßig weißem Himmel: Lichtgruppe 0 ist nur Verdeckung, Lampen liegen in Gruppe 1.
Sonne, Schatten und Himmelsfarbe kommen im Spiel dazu (eiswelt/licht.js). Kein gelaende.gitter benutzen, 'natur' gibt es hier nicht."""
import math
import random
import numpy as np
import geo
from geo import *
from bauteile import *

_kasten, _schlauch, _dreh = kasten, schlauch, dreh


def kasten(mitte, mass, fase=.008, ohne='', **opt):
    """Wie geo.kasten, teilt aber alles, was für eine Lightmap-Karte zu lang ist (Grenze 24 m)"""
    l = max(mass); n = math.ceil(l / 21)
    if n < 2:
        return _kasten(mitte, mass, fase, ohne, **opt)
    a = list(mass).index(l); m = list(mass); m[a] = l / n
    for k in range(n):
        c = list(mitte); c[a] += (k + .5) * l / n - l / 2; _kasten(tuple(c), tuple(m), fase, ohne, **opt)


def dreh(profil, seg=16, kante=40, **opt):
    """Wie geo.dreh, große Körper aber in Sektoren"""
    p = np.asarray(profil, float); r = p[:, 0].max()
    if 2 * math.pi * r < 21:
        return _dreh(profil, seg, kante, **opt)
    teile = math.ceil(2 * math.pi * r / 17); je = max(2, round(seg / teile)); d = np.diff(p, axis=0); n = np.stack([d[:, 1], -d[:, 0]], 1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    def ecke(k, q):                              # weiche Normale, wenn der Knick flach ist
        o = k - 1 if q == k else k + 1
        if 0 <= o < len(n) and n[k] @ n[o] > math.cos(math.radians(kante)):
            m = n[k] + n[o]; return m / np.linalg.norm(m)
        return n[k]
    for k in range(len(d)):
        l = np.linalg.norm(d[k])
        for s in range(teile):
            pos, nr, st = [], [], []
            for i in range(je):
                w = [(s + (i + e) / je) / teile * 2 * math.pi for e in (0, 1)]
                for e, q in ((0, k), (0, k + 1), (1, k + 1), (0, k), (1, k + 1), (1, k)):
                    c, z = math.cos(w[e]), math.sin(w[e]); m = ecke(k, q); pos.append((c * p[q, 0], p[q, 1], z * p[q, 0])); nr.append((c * m[0], m[1], z * m[0])); st.append(((i + e) / je * 2 * math.pi * r / teile, 0 if q == k else l))
            geo._karte(pos, nr, st, [0] * len(pos), dict(opt))


def schlauch(punkte, radius, seg=8, glatt=0, enden=False, **opt):
    p = [np.array(q, float) for q in punkte]; f = [p[0]]
    for a, b in zip(p, p[1:]):
        n = math.ceil(np.linalg.norm(b - a) / 11); f += [a + (b - a) * k / n for k in range(1, n + 1)] if n > 1 else [b]
    if len(f) == len(p) and sum(np.linalg.norm(b - a) for a, b in zip(p, p[1:])) < 20:
        return _schlauch(punkte, radius, seg, glatt, enden, **opt)
    t = [f[0]]; l = 0.
    for a, b in zip(f, f[1:]):
        d = np.linalg.norm(b - a)
        if l + d > 19 and len(t) > 1:
            _schlauch(t, radius, seg, glatt, enden, **opt); t = [a]; l = 0.
        t.append(b); l += d
    _schlauch(t, radius, seg, glatt, enden, **opt)


SCHNEEW = dict(kind='weich', farbe='#cfd8df', rau=.85, dichte=.35)
BETON = dict(kind='lack', farbe='#74787a', rau=.85)
WARM = '#ffb468'
CY = '#7fe6ff'
lampen = []
BODEN = []
FEST = []


def gemeinsam(modul):
    """Angaben, die für alle Außenansichten gleich sind"""
    modul.update(TAFEL='eis', PROBENRASTER=[20, 12, 20], HIMMEL=[(-1, (.55, .55, .55)), (-.05, (.6, .6, .6)), (.05, (1, 1, 1)), (1, (1, 1, 1))], SCHNEE=.62, WEITE=60, LICHTER=lampen, BODEN=BODEN, INNEN=None, SONDE=[0, 30, 0])


def punktlicht(x, y, z, kraft=300, farbe=(1, .72, .42), r=.12):
    lampen.append(dict(art='POINT', ort=(x, y, z), ziel=(0, 0, 0), energy=kraft, shadow_soft_size=r, color=farbe, grp=1))


def platte(x0, x1, z0, z1, y=.06, mass=3.0, art='platte'):
    """Vorplatz aus Betonplatten"""
    nx, nz = max(1, round((x1 - x0) / mass)), max(1, round((z1 - z0) / mass)); a, b = (x1 - x0) / nx, (z1 - z0) / nz
    for i in range(nx):
        for j in range(nz):
            f = random.uniform(.9, 1.08); kasten((x0 + (i + .5) * a, y - .15 + random.uniform(-.012, .008), z0 + (j + .5) * b), (a - .04, .3, b - .04), .02, 'u', **dict(BETON, dichte=.35, farbe=tuple(v * f for v in hexfarbe('#6d7274'))))
    m = welt([(x0, y, z0), (x1, y, z1)]); FEST.append([*sorted((round(float(m[0][0]), 2), round(float(m[1][0]), 2))), *sorted((round(float(m[0][2]), 2), round(float(m[1][2]), 2))), art]); BODEN.append([*FEST[-1][:4], y, y])


def wehe(x, z, l, t, h, w=0., saat=1):
    """Schneewehe: weicher Buckel, Länge l entlang x, Tiefe t"""
    R = random.Random(saat); n, m = max(8, round(l / .8)), 10; ph = [R.uniform(0, 6) for _ in range(4)]; P = np.zeros((n + 1, m + 1, 3))
    for i in range(n + 1):
        for j in range(m + 1):
            u, v = i / n * 2 - 1, j / m * 2 - 1; k = max(0, 1 - u * u) ** .7 * max(0, 1 - v * v) ** 1.2; P[i, j] = (u * l / 2, -.12 + h * k * (1 + .3 * math.sin(u * 5 + ph[0]) + .15 * math.sin(v * 7 + ph[1] + u * 3)), v * t / 2 + .15 * math.sin(u * 4 + ph[2]))
    a = np.gradient(P, axis=0); b = np.gradient(P, axis=1); N = np.cross(b, a); N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-9; pos, nr, st = [], [], []
    for i in range(n):
        for j in range(m):
            e = [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]
            for q in (0, 1, 2, 0, 2, 3):
                pos.append(P[e[q]]); nr.append(N[e[q]]); st.append((e[q][0] * l / n, e[q][1] * t / m))
    with lage(verschiebe(x, 0, z), drehe('y', w)):
        geo._karte(pos, nr, st, [0] * len(pos), dict(SCHNEEW))


def fenster(x, y, b, h, an=True, em=1.3, teile=2):
    kasten((x, y, .05), (b + .24, h + .24, .12), .02, 'h', **DUNKEL); kasten((x, y, .10), (b, h, .05), .008, 'h', **(LICHT(WARM, em, 1) if an else dict(kind='lack', farbe='#0b1116', rau=.08)))
    for k in range(1, teile):
        kasten((x - b / 2 + k * b / teile, y, .13), (.05, h, .05), .008, 'h', **DUNKEL)
    kasten((x, y - h / 2 - .1, .16), (b + .3, .07, .22), .02, **GRAU)


def wand(b, h, stil, fen=(), sockel_=.7, loecher=()):
    """Außenwand auf der xy-Ebene, mittig. loecher: (x, Breite, Höhe) für Tore, dort bleibt sie offen"""
    n = max(1, round(b / 3.4)); s = b / n
    flaeche((-b / 2, -.4, -.05), (b / 2, -.4, -.05), (b / 2, h, -.05), (-b / 2, h, -.05), **dict(stil, dichte=.15, farbe=tuple(v * .7 for v in hexfarbe(stil['farbe'])))) if b < 23 else None
    for i in range(n):
        x = -b / 2 + (i + .5) * s; frei = [l for l in loecher if abs(x - l[0]) < l[1] / 2 + s / 2 - .1]; u = max([sockel_] + [l[2] + .1 for l in frei]); f = random.uniform(.93, 1.05)
        if h - u > .3:
            with lage(verschiebe(x, 0, 0)):
                wellwand(s - .06, h - u, .07, .34, y=u, **dict(stil, dichte=.55, farbe=tuple(v * f for v in hexfarbe(stil['farbe']))))
        if not frei:
            kasten((x, sockel_ / 2 - .2, .06), (s - .02, sockel_ + .4, .2), .03, 'h', **dict(BETON, dichte=.5))
    for i in range(n + 1):
        x = -b / 2 + i * s
        if not any(abs(x - l[0]) < l[1] / 2 - .05 for l in loecher):
            kasten((x, h / 2, .07), (.2, h, .16), .025, 'hu', **dict(GRAU, dichte=.5))
    kasten((0, h - .12, .09), (b, .24, .2), .03, 'h', **dict(DUNKEL, dichte=.4))
    for q in fen:
        fenster(*q)


def huelle(x0, x1, z0, z1, h, stil, dach='flach', fen={}, loecher={}, sperre=True, schnee=.34, stich=1.8):
    """Geschlossener Baukörper. fen und loecher je Blickrichtung ('+x' ...), gemessen von der Wandmitte"""
    X, Z, b, t = (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0
    for nach, (x, z, l) in {'+z': (X, z1, b), '-z': (X, z0, b), '+x': (x1, Z, t), '-x': (x0, Z, t)}.items():
        with lage(wandrahmen(x, z, nach)):
            wand(l, h, stil, fen.get(nach, ()), loecher=loecher.get(nach, ()))
    D = dict(stil, dichte=.4)
    if dach == 'flach':
        kasten((X, h + .12, Z), (b + .5, .3, t + .5), .05, **dict(DUNKEL, dichte=.4)); kasten((X, h + .25 + schnee / 2, Z), (b + .15, schnee, t + .15), schnee * .48, 'u', **SCHNEEW)
        for _ in range(int(b * t / 40)):
            q, r = random.uniform(x0 + 1, x1 - 1), random.uniform(z0 + 1, z1 - 1); kasten((q, h + .7, r), (random.uniform(.7, 1.5), 1.0, random.uniform(.7, 1.3)), .05, 'u', **GRAU); kasten((q, h + 1.26, r), (.8, .2, .8), .09, 'u', **SCHNEEW)
    else:                                       # Tonne entlang der langen Seite
        laengs = b >= t; L, q = (b, t) if laengs else (t, b); n = 10
        with lage(verschiebe(X, h, Z), drehe('y', 90 if laengs else 0)):
            pk = [(math.cos(w) * (q / 2 + .25), math.sin(w) * stich) for w in np.linspace(math.pi, 0, n + 1)]; stk = max(1, math.ceil(L / 12)); l = (L + .5) / stk
            for (ax, ay), (cx, cy) in zip(pk, pk[1:]):
                for s in range(stk):
                    zz = -L / 2 - .25 + s * l; flaeche((ax, ay, zz + l), (cx, cy, zz + l), (cx, cy, zz), (ax, ay, zz), **D)
            for s in range(0, round(L / 3.4) + 1):
                zz = -L / 2 + s * L / round(L / 3.4); schlauch([(x * 1.01, y + .05, zz) for x, y in pk], .09, 6, **dict(GRAU, dichte=.3))
            for s in (-1, 1):
                with lage(verschiebe(0, 0, s * L / 2), drehe('y', 0 if s > 0 else 180)):
                    prisma([(-q / 2, 0), (q / 2, 0)] + [(x * .985, y * .97) for x, y in pk[::-1]][1:-1], .06, .01, **D)
    if sperre:
        block(X, Z, b + .3, t + .3, h + 1)


def tor(b, h, stil=GELB, auf=0., streifen=True):
    """Rolltor auf der xy-Ebene, Unterkante bei auf"""
    for s in (-1, 1):
        kasten((s * (b / 2 + .2), (h + .3) / 2, .12), (.4, h + .3, .34), .04, 'u', **dict(stil))
    kasten((0, h + .22, .14), (b + .8, .5, .42), .05, **GRAU); n = round((h - auf) / .42)
    for k in range(n):
        kasten((0, auf + (k + .5) * (h - auf) / n, .02), (b, (h - auf) / n - .03, .08), .02, 'h', **dict(kind='lack', farbe='#8b9397', rau=.5, dichte=.6))
    if streifen:
        kleber('streifen', 0, auf + .3, b - .1, .24, .0615)
    if auf:
        flaeche((-b / 2, 0, -.6), (b / 2, 0, -.6), (b / 2, auf, -.6), (-b / 2, auf, -.6), farbe='#050708', dichte=.2)


def eingang(schild=None, b=1.7, h=2.4, vor=1.1, breit=4.6, an=True):
    """Eingang mit Windfang auf der Wand: hier geht es hinein. Liefert die Stelle davor (lokal zur Wand)"""
    for s in (-1, 1):
        kasten((s * (b / 2 + .22), (h + .4) / 2, vor / 2), (.4, h + .4, vor), .05, 'hu', **ORANGE)
    kasten((0, h + .3, vor / 2 + .05), (b + 1.1, .36, vor + .3), .06, **ORANGE); kasten((0, h + .58, vor / 2 + .05), (b + 1.0, .24, vor + .2), .11, 'u', **SCHNEEW)
    kasten((0, h / 2, .06), (b, h, .1), .02, 'h', **HELL); kasten((0, h / 2, .12), (.05, h - .1, .04), .01, 'h', **DUNKEL)
    for s in (-1, 1):
        kasten((s * b / 4, h * .66, .12), (b * .3, h * .24, .03), .01, 'h', **LICHT(WARM, 2 if an else 0, 1)); kasten((s * (b / 2 - .02), h / 2, .16), (.05, h * .8, .05), .012, 'h', **LICHT(BERNSTEIN, 8, 1)); kleber('streifen', s * b / 4, .2, b / 2 - .08, .16, .1115)
    kasten((0, h + .08, vor + .05), (b * .6, .07, .16), .02, **LICHT('#ffe2b4', 22, 1)); kasten((0, .03, vor), (b + .8, .1, 2.0), .02, **dict(PLATTE))
    if schild:
        kasten((0, h + 1.22, .16), (breit + .2, breit / 4 + .2, .14), .03, **DUNKEL); kleber(schild, 0, h + 1.22, breit, breit / 4, .2315); kasten((0, h + 1.22 + breit / 8 + .22, .5), (breit * .8, .08, .12), .02, **DUNKEL); kasten((0, h + 1.22 + breit / 8 + .175, .5), (breit * .76, .02, .08), .004, **LICHT('#fff0d8', 16, 1))
    o = welt([(0, h - .1, vor + .5), (0, 1.2, vor + 1.0), (0, h + 1.3, 1.6)]); punktlicht(*o[0], 170); punktlicht(*o[2], 160, (1, .9, .75)) if schild else None
    for s in (-1, 1):
        block(s * (b / 2 + .22), vor / 2, .4, vor, 3)
    return [round(float(v), 2) for v in o[1]]


def laterne(x, z, h=6., w=0., arm=1.4, kraft=1500):
    with lage(verschiebe(x, 0, z), drehe('y', w)):
        kasten((0, .2, 0), (.7, .8, .7), .06, **BETON); schlauch([(0, .4, 0), (0, h, 0), (0, h + .25, arm * .4), (0, h + .2, arm)], .07, 8, 2, **GRAU); kasten((0, h + .12, arm), (.34, .14, .7), .04, **DUNKEL); kasten((0, h + .04, arm), (.24, .02, .56), .004, **LICHT('#ffe2b4', 26, 1)); block(0, 0, .6, .6, h)
        p = welt([(0, h - .1, arm)])[0]
    lampen.append(dict(art='SPOT', ort=tuple(p), ziel=(p[0], 0, p[2] + .01), energy=kraft, spot_size=2.4, spot_blend=.8, shadow_soft_size=.2, color=(1, .80, .52), grp=1))


def gitterturm(b, h, oben=None, stil=None, felder=None, fuss=True):
    """Gitterturm um die y-Achse, b breit unten, oben breit oben"""
    D = stil or dict(ORANGE, farbe='#9c4a1c'); D = dict(D, dichte=.35); o = b * .35 if oben is None else oben; n = felder or max(2, round(h / (b * .9))); s = lambda y: (b + (o - b) * y / h) / 2; E = [(1, 1), (-1, 1), (-1, -1), (1, -1)]; e = lambda k, y: np.array([E[k % 4][0] * s(y), y, E[k % 4][1] * s(y)])
    for k in range(4):
        schlauch([e(k, -.4), e(k, h * .5), e(k, h)], .05 + b * .022, 8, **D)
        if fuss:
            p = e(k, 0); kasten((p[0], .15, p[2]), (.9, .9, .9), .08, **BETON); block(p[0], p[2], .9, .9, h)
        for i in range(n):
            a, c = i * h / n, (i + 1) * h / n; schlauch([e(k, c), e(k + 1, c)], .03 + b * .011, 6, **D); schlauch([e(k, a), e(k + 1, c)], .02 + b * .009, 5, **D); schlauch([e(k + 1, a), e(k, c)], .02 + b * .009, 5, **D)
    return s


def warnlicht(x, y, z, r=.14):
    with lage(verschiebe(x, y, z)):
        dreh([(r, 0), (r, r * 1.4), (r * .6, r * 2), (0, r * 2)], 12, 40, **LICHT(ROT, 26, 1))


def rohr(p, r=.35, stil=None, stuetzen=True, glatt=0):
    """Rohrleitung mit Flanschen, auf Stützen"""
    st = dict(stil or STAHL, dichte=.4); schlauch(p, r, 14, glatt, **st); p = [np.array(q, float) for q in p]
    for a, b in zip(p, p[1:]):
        l = np.linalg.norm(b - a); n = int(l // 4)
        for k in range(1, n + 1):
            q = a + (b - a) * k / (n + 1); d = (b - a) / l; schlauch([q - d * .06, q + d * .06], r * 1.22, 14, enden=True, **dict(EISEN, dichte=.4))
            if stuetzen and abs(d[1]) < .3 and q[1] > r + .2:
                kasten((q[0], q[1] / 2 - r / 2 - .1, q[2]), (.22, q[1] - r + .2, .22), .03, 'ou', **dict(GRAU, dichte=.4))


def zaun(p, h=2.4, abstand=3.0):
    for a, b in zip(p, p[1:]):
        a, b = np.array(a, float), np.array(b, float); l = np.linalg.norm(b - a); n = max(1, round(l / abstand)); w = math.atan2(b[1] - a[1], b[0] - a[0])
        for k in range(n + 1):
            x, z = a + (b - a) * k / n; kasten((x, h / 2 - .1, z), (.1, h + .2, .1), .015, 'u', **dict(GRAU, dichte=.4))
            if k < n:
                for y in np.linspace(.35, h - .1, 5):
                    q = a + (b - a) * (k + 1) / n; schlauch([(x, y, z), ((x + q[0]) / 2, y - .05, (z + q[1]) / 2), (q[0], y, q[1])], .014, 4, **dict(EISEN, dichte=.25))
        m = (a + b) / 2
        with lage(verschiebe(m[0], 0, m[1]), drehe('y', -math.degrees(w))):
            block(0, 0, l, .3, h)


def tank(x, z, r, l, w=0., y=None, stil=None, schild='treibstoff'):
    """Liegender Tank auf Böcken"""
    y = y or r + .5; S = stil or dict(HELL, farbe='#a9ada8')
    with lage(verschiebe(x, 0, z), drehe('y', w)):
        for s in (-l * .28, l * .28):
            kasten((0, (y - r * .5) / 2, s), (r * 1.6, y - r * .5 + .3, .4), .05, 'u', **BETON)
        with lage(verschiebe(0, y, 0), drehe('x', 90)):
            dreh([(0, -l / 2), (r * .6, -l / 2 + r * .08), (r * .9, -l / 2 + r * .3), (r, -l / 2 + r * .6), (r, 0), (r, l / 2 - r * .6), (r * .9, l / 2 - r * .3), (r * .6, l / 2 - r * .08), (0, l / 2)], 28, 40, **dict(S, dichte=.6)); [dreh([(r + .01, q), (r + .04, q), (r + .04, q + .14), (r + .01, q + .14)], 28, **dict(ORANGE, dichte=.4)) for q in (-l * .3, l * .3 - .14)]
        kasten((0, y + r * .96, 0), (r * 1.1, .3, l * .8), .14, 'u', **SCHNEEW); block(0, 0, r * 2, l, y + r)
        if schild:
            for s, n in ((1, '+x'), (-1, '-x')):
                with lage(wandrahmen(s * (r + .02), 0, n)):
                    kleber(schild, 0, y, r * 1.3, r * .65, .01)


def schildmast(x, z, h=15., w=0.):
    """Sender eines Schildwerks: Dreibein mit leuchtenden Ringen. raum.beweglich['schildlicht'] geht mit dem Werk aus"""
    with lage(verschiebe(x, 0, z), drehe('y', w)):
        kasten((0, .4, 0), (4.4, 1.2, 4.4), .12, 'u', **BETON); kasten((0, 1.3, 0), (3.2, .7, 3.2), .1, 'u', **DUNKEL); block(0, 0, 4.4, 4.4, h)
        for k in range(3):
            a = k * 2.0944 + .5; schlauch([(math.cos(a) * 3.6, -.2, math.sin(a) * 3.6), (math.cos(a) * 1.5, h * .45, math.sin(a) * 1.5), (math.cos(a) * .9, h, math.sin(a) * .9)], .2, 10, 4, **dict(GRAU, dichte=.5)); kasten((math.cos(a) * 3.6, .1, math.sin(a) * 3.6), (1.1, .7, 1.1), .08, **BETON); block(math.cos(a) * 3.6, math.sin(a) * 3.6, 1.1, 1.1, 3)
        dreh([(1.1, 1.6), (.9, 2.0), (.5, 2.6), (.42, h * .5), (.5, h - 1), (.9, h - .3), (.95, h), (0, h)], 20, 30, **dict(STAHL, dichte=.6))
        for k in range(5):
            y = h * (.28 + k * .15); r = 1.75 - k * .16; schlauch([(math.cos(a) * r, y, math.sin(a) * r) for a in np.linspace(0, 2 * math.pi, 7)], .16, 8, **dict(DUNKEL, dichte=.5))
        with beweglich('schildlicht', punkt=(0, h, 0)):
            for k in range(5):
                y = h * (.28 + k * .15); r = 1.56 - k * .16; schlauch([(math.cos(a) * r, y, math.sin(a) * r) for a in np.linspace(0, 2 * math.pi, 7)], .07, 6, **LICHT(CY, 26, 1))
            dreh([(.5, h + .02), (.42, h + .5), (.16, h + 1.1), (0, h + 1.2)], 14, 40, **LICHT(CY, 30, 1))
        with lage(wandrahmen(0, 2.21, '+z')):
            kleber('schildwerk', 0, .52, .4, .85, .001)
        p = welt([(0, h * .6, 2.4)])[0]
    punktlicht(*p, 900, (.35, .85, 1), .6)


def kistenhaufen(x, z, saat=1):
    R = random.Random(saat)
    for k in range(3):
        with lage(verschiebe(x + R.uniform(-1.2, 1.2), 0, z + R.uniform(-1.2, 1.2)), drehe('y', R.uniform(0, 90))):
            stapel(R.randrange(3), R.choice([OLIV, GRAU, ORANGE, BLAU]))
    for k in range(3):
        a, b = x + R.uniform(-2, 2), z + R.uniform(-2, 2)
        with lage(verschiebe(a, 0, b)):
            tonne(R.choice([BLAU, ORANGE, GRAU])); block(0, 0, .6, .6, .9)
