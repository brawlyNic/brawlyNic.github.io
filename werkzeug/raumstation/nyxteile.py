"""Was Menschen auf Nyx IV hinterlassen haben: Wegmarken der Bohrmannschaft, Sonden, Fallschirme, Gepäck."""
import math
import random
import numpy as np
import geo
from geo import *
from bauteile import *
from gelaende import fbm, eben, stufe, block_an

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
