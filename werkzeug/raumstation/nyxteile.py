"""Was Menschen auf Nyx IV hinterlassen haben: Wegmarken der Bohrmannschaft, Sonden, Fallschirme, Gepäck."""
import math
import random
import numpy as np
import geo
from geo import *
from bauteile import *
from gelaende import fbm, eben, stufe, block_an, eiszapfen

WARMLICHT = (1, .62, .30)
lampen = []                                     # Lichter der Wegmarken, für LICHTER


def auf(grund, x, z, h=0.):
    return verschiebe(x, float(grund(x, z)) + h, z)


def wegmarke(x, z, grund, w=0., an=True, kraft=55):
    """Stange mit Wimpel und Leuchte, steht alle paar Meter am Weg zum Lager"""
    y = float(grund(x, z))
    with lage(verschiebe(x, y, z), drehe('y', w), drehe('z', random.uniform(-7, 7))):
        schlauch([(0, -.3, 0), (0, 2.1, 0)], .025, 8, **STAHL); kasten((0, 1.2, 0), (.06, .34, .06), .01, **ORANGE); kasten((0, .7, 0), (.06, .12, .06), .01, **HELL)
        kasten((0, 2.18, 0), (.13, .2, .13), .02, **DUNKEL); kasten((0, 2.18, 0), (.10, .12, .145), .012, **(LICHT('#ffb45e', 9, 1) if an else dict(GRAU))); kasten((0, 2.31, 0), (.17, .04, .17), .012, **ORANGE)
        n = 7; P = [np.array([.03 + i / n * .55, 1.9 - j * .26 - i * .012, .05 * math.sin(i * 1.3) * i / n]) for i in range(n + 1) for j in (0, 1)]; pos, nr, st = [], [], []
        for s in (1, -1):
            for i in range(n):
                a, b, c, d = P[2 * i + 1], P[2 * i + 3], P[2 * i + 2], P[2 * i]; pos += geo._quad(a, b, c, d); nr += [(0, 0, s)] * 6; st += geo._quad((i * .08, 0), (i * .08 + .08, 0), (i * .08 + .08, .26), (i * .08, .26))
        geo._karte(pos, nr, st, [.2] * len(pos), dict(ORANGE, kind='weich', rau=.8))
    if an:
        lampen.append(dict(art='POINT', ort=(x + .1, y + 2.05, z + .12), ziel=(x, 0, z), energy=kraft, shadow_soft_size=.12, color=WARMLICHT, grp=1))


def fallschirm(x, z, r, grund, saat=1, w=0.):
    """Fallschirm, der über dem Boden zusammengesunken ist"""
    q = random.Random(saat); n, m = 40, 12; f = [q.uniform(0, 6.3) for _ in range(5)]
    def P(i, j):
        a, t = i / n * 2 * math.pi, j / m; R = r * t * (1 + .22 * math.sin(2 * a + f[0]) + .12 * math.sin(5 * a + f[1])); X = x + math.cos(a + w) * R * 1.35; Z = z + math.sin(a + w) * R * .8
        h = .05 + (.42 * abs(math.sin(4.5 * a + f[2] + t * 1.5)) ** .7 * math.sin(math.pi * min(1, t * 1.05)) ** .8 + .7 * math.exp(-((t - .25) / .22) ** 2) * (.6 + .4 * math.sin(a * 2 + f[3]))) * r / 3; return np.array([X, float(grund(X, Z)) + h, Z])
    G = [[P(i % n, j) for j in range(m + 1)] for i in range(n + 1)]
    for k in range(8):                          # Bahnen, abwechselnd orange und hell
        pos, nr, st = [], [], []
        for i in range(k * n // 8, (k + 1) * n // 8):
            for j in range(m):
                e = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
                if j == 0:
                    e = [(i, 0), (i + 1, 1), (i, 1)]; o = (0, 1, 2)
                else:
                    o = (0, 1, 2, 0, 2, 3)
                for c in o:
                    a, b = e[c]; g = G[a][b]; u = G[(a + 1) % n][b] - G[(a - 1) % n][b]; v = G[a][min(m, b + 1)] - G[a][max(0, b - 1)]; nn = np.cross(v, u) if b else np.array([0, 1., 0]); nn = nn if nn[1] > 0 else -nn
                    pos.append(g); nr.append(nn / (np.linalg.norm(nn) + 1e-9)); st.append((g[0], g[2]))
        geo._karte(pos, nr, st, [0] * len(pos), dict(kind='weich', farbe='#b4501c' if k % 2 else '#c9c3b2', rau=.85))


def leinen(x, z, r, ziel, grund, n=9, saat=2):
    q = random.Random(saat)
    for _ in range(n):
        a = q.uniform(0, 6.28); p = np.array([x + math.cos(a) * r, 0, z + math.sin(a) * r * .8]); d = np.array(ziel, float); pk = []
        for t in np.linspace(0, 1, 9):
            c = p + (d - p) * t; c[0] += .25 * math.sin(t * 7 + a); y = float(grund(c[0], c[2])) + .03; c[1] = y + max(0, (d[1] - y)) * max(0, t - .7) / .3; pk.append(c)
        schlauch(pk, .009, 4, 1, **dict(GUMMI, farbe='#8f8a7a'))


def rucksack(stil=None):
    s = stil or dict(STOFF, farbe='#7a3a1c')
    kasten((0, .30, 0), (.42, .58, .24), .07, **s); kasten((0, .20, .15), (.32, .30, .10), .035, **s); kasten((0, .64, .0), (.46, .10, .20), .045, **dict(STOFF, farbe='#39424a')); kasten((0, .42, .13), (.40, .04, .02), .006, **DUNKEL)
    for a in (-1, 1):
        kasten((a * .13, .33, .205), (.03, .30, .015), .004, **DUNKEL); schlauch([(a * .15, .56, -.12), (a * .19, .42, -.24), (a * .15, .12, -.13)], .018, 6, 4, **DUNKEL)


def seilrolle(r=.22):
    for k in range(5):
        schlauch([(r * math.cos(a) * (1 + .05 * k), .03 + k * .028 + .01 * math.sin(a * 3 + k), r * math.sin(a) * (1 + .04 * (k % 2))) for a in np.linspace(0, 2 * math.pi, 21)], .016, 6, **dict(GUMMI, farbe='#b7641e'))


# ---------- Hütten ----------
HH = 2.95                                       # lichte Höhe
B = 2.6
innen = []                                      # Quader ohne Schnee: x0, x1, z0, z1, y0, y1


def gibts(name):
    from raumwahl import ATLAS
    return name in ATLAS['kleber']


def leihen(modul, kleber_=None, schirme=None):
    """Bauteile eines anderen Raums mitbenutzen: dessen Aufkleber und Schirme, die es hier nicht gibt, ersetzen oder weglassen"""
    k0, s0, b0 = kleber, schirm, bildschirm; kn, sn = kleber_ or {}, schirme or {}
    modul.kleber = lambda n, *a, **k: k0(kn.get(n, n), *a, **k) if gibts(kn.get(n, n)) else None
    modul.schirm = lambda n, *a, **k: s0(sn.get(n, n), *a, **k); modul.bildschirm = lambda n, *a, **k: b0(sn.get(n, n), *a, **k); return modul


def tuerfeld(t, farbe, h=HH, breit=1.4, hoch=2.2):
    """Wandfeld mit Türöffnung, so tief wie die Wand"""
    z, d = (.06 - t) / 2, t + .06; s_ = (B - breit) / 2
    for s in (-1, 1):
        kasten((s * (breit / 2 + s_ / 2), h / 2, z), (s_, h, d), .015, 'ou', **HELL); kasten((s * (breit / 2 + .05), hoch / 2, .07), (.12, hoch + .1, .05), .012, 'h', **ORANGE); kasten((s * (breit / 2 + .05), hoch / 2, -t - .05), (.12, hoch + .1, .08), .012, **ORANGE); block(s * (breit / 2 + s_ / 2), z, s_, d, 9)
    kasten((0, (h + hoch) / 2, z), (breit, h - hoch, d), .015, 'ourl', **HELL); kasten((0, hoch + .05, .07), (breit + .24, .12, .05), .012, 'h', **ORANGE); kasten((0, hoch + .05, -t - .05), (breit + .24, .12, .08), .012, **ORANGE)
    kasten((0, -.03, z), (breit, .06, d + .5), .01, **dict(PLATTE, farbe='#5d6365')); kasten((0, hoch + .32, -t - .08), (.5, .16, .12), .03, **DUNKEL); kasten((0, hoch + .30, -t - .15), (.4, .08, .02), .008, **LICHT('#ffc27a', 12, 1))


def fensterfeld(t, farbe, h=HH, licht=2.2):
    """Bereiftes Fenster, von innen und außen warm hinterleuchtet"""
    b, u, o = 1.7, 1.25, 2.1; z, d = (.06 - t) / 2, t + .06
    kasten((0, u / 2, z), (B - .02, u, d), .012, 'ou', **HELL); kasten((0, (h + o) / 2, z), (B - .02, h - o, d), .012, 'ou', **HELL)
    for s in (-1, 1):
        kasten((s * (b / 2 + (B - b) / 4), (u + o) / 2, z), ((B - b) / 2 - .01, o - u, d), .012, 'ou', **HELL); kasten((s * (b / 2 + .03), (u + o) / 2, -t - .03), (.08, o - u + .14, .06), .01, **DUNKEL)
    kasten((0, u - .04, .1), (b + .3, .05, .2), .012, **DUNKEL); kasten((0, u - .03, -t - .04), (b + .14, .07, .1), .01, **DUNKEL); kasten((0, o + .03, -t - .04), (b + .14, .07, .1), .01, **DUNKEL); kasten((0, (u + o) / 2, -t + .12), (b, o - u, .02), 0, 'rlou', **LICHT('#ffca8c', licht, 1))
    for x in (-b / 6, b / 6):
        kasten((x, (u + o) / 2, -t + .12), (.035, o - u, .06), .006, **DUNKEL)
    block(0, -.2, B, .5, 9)


def aussenfeld(t, farbe, n, h=HH):
    """Außenhaut hinter einem gewöhnlichen Wandfeld"""
    with lage(verschiebe(0, 0, -t), drehe('y', 180)):
        flaeche((-B / 2, -.4, 0), (B / 2, -.4, 0), (B / 2, h, 0), (-B / 2, h, 0), **dict(DUNKEL, dichte=.4))
        wellwand(B - .1, 1.9, .05, .22, y=.28, **farbe); kasten((0, .12, .04), (B, .34, .09), .012, 'h', **DUNKEL); kasten((0, 2.32, .04), (B, .16, .08), .012, 'h', **HELL); kasten((0, 2.68, .03), (B, .5, .06), .012, 'h', **farbe); kasten((-B / 2, 1.4, .05), (.14, 2.95, .12), .02, 'h', **GRAU)
        if n % 3 == 1:
            kasten((.3, 1.5, .12), (.7, .6, .2), .03, 'h', **GRAU); lamellen(.3, 1.5, .5, .4, 5, .22)
        elif n % 3 == 2:
            schlauch([(-.8, .1, .16), (-.8, 2.5, .16), (.2, 2.62, .16), (B / 2, 2.62, .16)], .045, 8, 3, **STAHL)


def schneehaube(x0, x1, z0, z1, y, h=.32, ueber=.12):
    from gelaende import gitter, normalen
    nx, nz = max(6, round((x1 - x0) / .5)), max(6, round((z1 - z0) / .5)); U, V = np.meshgrid(np.linspace(0, 1, nx + 1), np.linspace(0, 1, nz + 1), indexing='ij'); X, Z = x0 - ueber + U * (x1 - x0 + 2 * ueber), z0 - ueber + V * (z1 - z0 + 2 * ueber); rand = np.minimum(np.minimum(U, 1 - U) * (x1 - x0), np.minimum(V, 1 - V) * (z1 - z0))
    Y = y + h * (stufe(-.05, .8, rand)) * (1 + .35 * fbm(eben(X, Z, 2.3), 3, 41)) + .02 - .14 * (rand < 1e-6) * (1 + .8 * fbm(eben(X, Z, .8), 2, 42)); P = np.stack([X, Y, Z], -1); N = normalen(P); N *= np.sign(N[..., 1:2] + 1e-9); G = np.zeros((*P.shape[:2], 4)); G[..., 0] = 1; gitter(P, N, G, (.5, .5), dichte=.45)


def huette(x0, x1, z0, z1, y0, waende, farbe, lampen_=None, boden=None, tief=None, h=HH, kraft=70, ton=(1, .74, .46)):
    """Beheizte Hütte aus 2,6 m breiten Feldern. waende: {'+x': [...]} nach Blickrichtung der Wand, je Feld eine Funktion, 'tuer', 'fenster' oder ('n', f) für Nischen. tief: Wandstärke je Seite"""
    ecke = {'-z': (x1, z1), '-x': (x1, z0), '+z': (x0, z0), '+x': (x0, z1)}; tief = {'-z': .5, '-x': .5, '+z': .5, '+x': .5, **(tief or {})}
    with lage(verschiebe(0, y0, 0)):
        bodenplatten(x0, x1, z0, z1, 1.3, farbe=boden or dict(PLATTE, farbe='#6f6a60')); decke(x0, x1, z0, z1, h, 1.3, lampen_ or {}, GRAU, '#ffd9a8', 10)
        for nach, felder in waende.items():
            t = tief[nach]; f = []; X, Z = ecke[nach]
            for i, w in enumerate(felder):
                f.append(('t', lambda t=t: tuerfeld(t, farbe, h)) if w == 'tuer' else ('f', lambda t=t: fensterfeld(t, farbe, h)) if w == 'fenster' else w)
                if w not in ('tuer', 'fenster'):
                    with lage(wandrahmen(X, Z, nach), verschiebe((i + .5) * B, 0, 0)):
                        aussenfeld(t, farbe, i + len(nach) + int(abs(X)), h)
            reihe(X, Z, nach, f, h)
        ax0, ax1, az0, az1 = x0 - tief['+x'], x1 + tief['-x'], z0 - tief['+z'], z1 + tief['-z']
        for X in (ax0, ax1):
            for Z in (az0, az1):
                kasten((X + (.14 if X == ax0 else -.14), h / 2 - .1, Z + (.14 if Z == az0 else -.14)), (.44, h + .6, .44), .03, **GRAU); block(X + (.2 if X == ax0 else -.2), Z + (.2 if Z == az0 else -.2), .5, .5, h)
        kasten(((ax0 + ax1) / 2, h + .24, (az0 + az1) / 2), (ax1 - ax0 + .4, .36, az1 - az0 + .4), .04, **dict(farbe, dichte=.5))
        schneehaube(ax0 - .15, ax1 + .15, az0 - .15, az1 + .15, h + .43)
        for _ in range(int((ax1 - ax0 + az1 - az0) * 1.1)):
            if random.random() < .5:
                eiszapfen(random.uniform(ax0, ax1), h + .08, random.choice([az0 - .17, az1 + .17]), random.uniform(.15, .7), random.uniform(.02, .05))
            else:
                eiszapfen(random.choice([ax0 - .17, ax1 + .17]), h + .08, random.uniform(az0, az1), random.uniform(.15, .7), random.uniform(.02, .05))
    innen.append([ax0 + .1, ax1 - .1, az0 + .1, az1 - .1, y0 - .1, y0 + h + .2])
    for (i, j), g in (lampen_ or {}).items():
        lampen.append(dict(art='AREA', ort=(x0 + (i + .5) * 1.3, y0 + h - .12, z0 + (j + .5) * 1.3), ziel=(x0 + (i + .5) * 1.3, 0, z0 + (j + .5) * 1.3 + .01), shape='RECTANGLE', size=.3, size_y=.9, energy=kraft, color=ton, grp=1))
    return [x0 - tief['+x'], x1 + tief['-x'], z0 - tief['+z'], z1 + tief['-z'], y0, y0]


def ofen():
    """Kajas Heizung: Stahlofen mit Lüfter, Rohren und glühendem Fenster, steht auf der xz-Ebene, vorn ist +z"""
    kasten((0, .08, 0), (1.0, .16, .7), .02, **DUNKEL); kasten((0, .72, 0), (.92, 1.12, .62), .05, **dict(ORANGE, farbe='#a8461a')); kasten((-.12, .62, .32), (.5, .5, .04), .02, 'h', **DUNKEL); kasten((-.12, .62, .335), (.40, .40, .03), .01, 'h', **LICHT('#ff7a2a', 9, 1))
    for k in range(5):
        kasten((-.28 + k * .08, .62, .36), (.018, .44, .02), .004, 'h', **EISEN)
    lamellen(0, 1.12, .7, .2, 4, .315); kasten((.32, .62, .33), (.2, .5, .03), .01, 'h', **HELL)
    for y in (.76, .62, .48):
        with lage(verschiebe(.32, y, .35), drehe('x', 90)):
            dreh([(.045, -.01), (.045, .03), (.02, .04), (0, .04)], 12, 40, **DUNKEL)
    schlauch([(.1, 1.28, -.1), (.1, 2.2, -.1), (.1, 2.9, -.1)], .09, 14, **STAHL); schlauch([(-.44, .3, 0), (-.75, .3, .02), (-.8, .12, .05), (-.8, .12, 1.4)], .035, 8, 4, **KUPFER)
    block(0, 0, 1.0, .7, 1.4)


# ---------- Fahrzeug ----------
def raupe():
    """Schneeraupe, fährt nach +z"""
    O = dict(ORANGE)
    for s in (-1, 1):
        with lage(verschiebe(s * 1.0, .05, 0), drehe('y', 90)):
            prof = [(-2.2, .35), (-1.8, .0), (1.8, .0), (2.2, .35), (2.25, .65), (1.95, .92), (-1.95, .92), (-2.25, .65)]
            with lage(verschiebe(0, 0, -.33)):
                prisma(prof, .66, .03, hinten=True, **GUMMI)
            for q, r in ((-1.75, .38), (-.9, .30), (0, .30), (.9, .30), (1.75, .38)):
                for d in (-1, 1):
                    with lage(verschiebe(q, .46, d * .335), drehe('x', 90 * d)):
                        dreh([(0, .02), (r * .4, .03), (r * .8, .0), (r, .015), (r, -.02)][::-1], 18, 40, **STAHL)
            l = np.array(prof + prof[:1]); d_ = np.r_[0, np.cumsum(np.hypot(*np.diff(l, axis=0).T))]
            for t in np.arange(0, d_[-1], .24):
                px, py = np.interp(t, d_, l[:, 0]), np.interp(t, d_, l[:, 1]); ax, ay = np.interp(t + .05, d_, l[:, 0]) - px, np.interp(t + .05, d_, l[:, 1]) - py
                with lage(verschiebe(px, py, 0), drehe('z', math.degrees(math.atan2(ay, ax)))):
                    kasten((0, -.02, 0), (.07, .06, .70), .01, **EISEN)
    kasten((0, .85, 0), (1.35, .5, 3.9), .05, **DUNKEL); kasten((0, 1.22, -.95), (2.3, .5, 2.2), .06, **O)
    with lage(verschiebe(-1.05, 1.1, 0), drehe('y', 90)):      # Kabine
        prisma([(.0, 0), (0, 1.35), (-1.35, 1.35), (-1.95, .55), (-1.95, 0)], 2.1, .05, hinten=True, **O)
    G = dict(kind='lack', farbe='#0a1218', rau=.06)
    with lage(verschiebe(0, 1.1 + .98, 1.66), drehe('x', -36.9)):
        kasten((0, 0, .01), (1.75, .78, .03), .02, 'h', **G)
    for s in (-1, 1):
        with lage(wandrahmen(s * 1.05, .0, '+x' if s > 0 else '-x')):
            prisma([(-s * a, b) for a, b in ((.1, 1.6), (.1, 2.3), (1.25, 2.3), (1.62, 1.75), (1.62, 1.6))][::s], .02, .006, **G)
    kasten((0, 1.12, 2.05), (1.9, .4, .25), .05, **O)
    for s in (-1, 1):
        kasten((s * .7, 1.15, 2.19), (.34, .2, .06), .03, **LICHT('#fff0d0', 14, 1)); kasten((s * .75, 2.56, 1.0), (.26, .16, .14), .03, **LICHT('#fff0d0', 14, 1)); schlauch([(s * .8, .6, 1.9), (s * .8, .55, 2.75)], .06, 8, **GELB)
    with lage(verschiebe(0, .55, 2.95), drehe('y', -90), drehe('z', 0)):      # Schild
        with lage(verschiebe(0, 0, -1.6)):
            prisma([(-.05, -.45), (.12, -.45), (-.06, -.1), (-.06, .35), (.14, .62), (.02, .64), (-.18, .36), (-.18, -.12)], 3.2, .015, hinten=True, **GELB)
    for z, h in ((-1.4, .55), (-.6, .5)):
        with lage(verschiebe(0, 1.47, z), drehe('y', 3)):
            kiste(1.3, h, .7, random.choice([OLIV, GRAU]))
    schlauch([(-.85, 1.4, -1.9), (-.85, 2.6, -1.9), (-.8, 2.75, -2.0)], .06, 10, 2, **STAHL); schlauch([(.9, 2.4, .1), (.95, 3.9, -.1)], .01, 5, **STAHL)
    for s in (-1, 1):
        kasten((s * 1.0, 1.02, 0), (.72, .05, 4.3), .015, **DUNKEL)
    block(0, .1, 2.8, 5.0, 2.4)


def korb(y=0.):
    """Förderkorb am Seil, offen nach +z"""
    with beweglich('korb'):
        for a in range(8):
            w = a * math.pi / 4 + .39; schlauch([(1.15 * math.cos(w), y, 1.15 * math.sin(w)), (1.15 * math.cos(w), y + 2.2, 1.15 * math.sin(w))], .025, 7, **GELB)
        for h in (.02, .55, 1.1, 2.2):
            w = np.linspace(2.0, 7.4, 22) if h in (.55, 1.1) else np.linspace(0, 6.283, 25); schlauch([(1.15 * math.cos(q), y + h, 1.15 * math.sin(q)) for q in w], .028, 7, **GELB)
        with lage(verschiebe(0, y + .03, 0), drehe('y', 45)):
            gitterrost(1.6, 1.6)
        dreh([(0, y + 2.25), (.25, y + 2.25), (.2, y + 2.4), (0, y + 2.4)], 12, 40, **DUNKEL)
