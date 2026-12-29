"""Absturzstelle auf Nyx IV: Die Lumen hat eine Furche ins Eisfeld gerissen und liegt in drei Stücken. Tiefe Sonne in der Lücke der Felswand, dort geht es weiter."""
import math
import random
import numpy as np
import geo
from geo import *
from bauteile import *
from gelaende import *
import lumenwrack as lw

random.seed(77)
BUG = (1.5, .62, -9.0, 22., 3.0, -5.)            # x, y, z des Schiffsursprungs, Drehung, Nase tief, Schlagseite
HECK = (-6.5, .85, 13.5, -58., -8., 27.)
TRIEB = (10.5, 1.0, 17.5, 28., 24., 16.)
FURCHE = weich([(15, 40), (12.5, 27), (8.5, 14), (5.4, 3), (3.2, -5)], 1.)[0]
SONNE = np.array([.42, .30, .86]) / np.linalg.norm([.42, .30, .86])
RAND = [(-21, -30), (-9, -32), (4, -29), (15, -31), (23, -25), (22, -12), (25, 0), (22.5, 12), (24, 24), (21.5, 31), (18.8, 33.5), (18.4, 41)]
RAND2 = [(12.4, 41), (12.6, 33.5), (8, 31), (-4, 33), (-15, 31), (-23, 25), (-22, 12), (-25, 0), (-22, -14), (-23.5, -25), (-21, -30)]


def matrix(l):
    x, y, z, w, n, r = l; return verschiebe(x, y, z) @ drehe('y', w) @ drehe('x', n) @ drehe('z', r)


MB = matrix(BUG); MBI = np.linalg.inv(MB)


def furche(x, z):
    d = np.full(np.shape(x), 99.); t = np.zeros(np.shape(x))
    for k in range(len(FURCHE) - 1):
        e, _ = strecke(x, z, FURCHE[k], FURCHE[k + 1]); n = e < d; d = np.where(n, e, d); t = np.where(n, k / (len(FURCHE) - 2), t)
    return d, t


def im_schiff(x, z):
    """Lage im Rumpf (x, z) und Höhe des Bodens dort"""
    o = MB @ [0, lw.BODEN, 0, 1]; n = MB[:3, 1]; y = o[1] - ((x - o[0]) * n[0] + (z - o[2]) * n[2]) / n[1]; p = [MBI[i, 0] * x + MBI[i, 1] * y + MBI[i, 2] * z + MBI[i, 3] for i in (0, 2)]; return p[0], p[1], y


def hoehe(x, z):
    h = fbm(eben(x, z, 13.), 4, 3) * 1.05 + fbm(eben(x, z, 4.), 3, 8) * .22 + .35
    h = h + 2.6 * np.exp(-((x + 16) ** 2 + (z - 21) ** 2) / 34) + 1.3 * np.exp(-((x + 17) ** 2 + (z + 20) ** 2) / 60)        # Aussicht, Buckel im Nordwesten
    d, t = furche(x, z); tief = .35 + .75 * t; w = 2.5 + .5 * fbm(eben(x, z, 3.), 2, 31)
    h = h * (1 - .75 * stufe(6, 2.5, d)) - tief * stufe(w + .7, w - 1.0, d) + (.30 + .5 * t) * np.exp(-((d - w - 1.2) / 1.0) ** 2) * (1 + .5 * fbm(eben(x, z, 1.3), 3, 40))
    bx, bz, y = im_schiff(x, z); drin = stufe(2.6, 1.55, np.abs(bx)) * stufe(-9.6, -8.2, bz) * stufe(4.6, 1.6, bz)
    h = h * (1 - drin) + (y - .05) * drin; rand = np.exp(-((np.abs(bx) - 2.7) / .8) ** 2) * stufe(-8, -5, bz) * stufe(2.2, .5, bz); return h + .55 * rand


def anteile(x, z, y, ny):
    d, t = furche(x, z); w = fbm(eben(x, z, 2.2), 4, 12); eis = stufe(2.6, 1.0, d + w * 1.1) * .95 + stufe(.75, 1.15, fbm(eben(x, z, 9.), 3, 60)) * .9
    russ = np.zeros_like(x)
    for bx, bz, r, k in ((HECK[0], HECK[2], 5.2, 1.), (TRIEB[0], TRIEB[2], 4.2, 1.), (4.2, -4.0, 3.2, .7), (8.5, 14, 3, .5)):
        russ = np.maximum(russ, k * stufe(r, r * .25, np.hypot(x - bx, z - bz) + w * 1.8))
    return np.maximum(stufe(.46, .74, ny + w * .10), .42 * stufe(4.6, 3.4, d)) * (1 - .75 * np.clip(eis, 0, 1)), np.clip(eis, 0, 1), russ, 0 * x


GELAENDE = Gelaende(-29, 29, -37, 43, hoehe, anteile)


def schiff():
    with lage(MB):
        lw.stueck(lambda m: m[:, 2] < 2.8, [(0, 0, 1, 1.5, -1)], ruß=.28, delle=.05, saat=4)
        lw.innen(-3.6, 1.2); lw.aussen(-3.55, 1.0, 1, 7, .15)
        # Notsitz und ein fester Platz für Edda, gegenüber das Fach mit Lotses Rechnerkern
        with lage(verschiebe(-.86, lw.BODEN, -2.3), drehe('y', 90)):
            kasten((0, .24, 0), (1.5, .44, .5), .04, **DUNKEL); kasten((0, .49, .02), (1.44, .1, .48), .035, **POLSTER); kasten((0, .85, -.2), (1.4, .5, .08), .03, **POLSTER)
            with lage(verschiebe(.3, .55, .02), drehe('y', 8)):
                kasten((0, .05, 0), (.8, .1, .42), .045, **dict(STOFF, farbe='#b9763a'))
        with lage(verschiebe(1.02, lw.BODEN, -2.6), drehe('y', -90)):
            kasten((0, .95, 0), (1.0, 1.5, .34), .03, **GRAU); kasten((0, 1.25, .17), (.8, .6, .04), .012, **DUNKEL); kasten((0, .55, .17), (.8, .45, .03), .01, **HELL)
            for k in range(6):
                kasten((-.32 + k * .055, 1.47, .195), (.03, .03, .012), .003, **LICHT(CYAN if k % 3 else BERNSTEIN, 4))
        block(-.95, -2.3, .55, 1.6, 1.); block(1.08, -2.6, .45, 1.1, 1.7); block(0, -3.75, 3.4, .5, 3)
        for s in (-1, 1):
            block(s * 1.62, -1.2, .4, 5.2, 3); block(s * 2.05, -.3, .9, 3.2, 1.1)
        block(0, -6.4, 3.5, 5.0, 3); block(0, -9.4, 2.4, 1.6, 1.6)
    with lage(matrix(HECK)):
        lw.stueck(lambda m: (m[:, 2] > 1.5) & ~((m[:, 0] > 1.7) & (m[:, 2] > 3.05)), [(0, 0, 1, 2.6, 1)], ruß=.75, delle=.09, saat=9)
        lw.innen(2.6, 4.0, licht=False, saat=11); lw.aussen(2.9, 3.95, -1, 8, .55)
    x, y, z, w, *_ = HECK
    with lage(verschiebe(x, 0, z), drehe('y', w)):
        block(-.3, 5.2, 4.4, 6.2, 3); block(.1, 2.0, 3.6, 2.0, 1.6)
    with lage(matrix(TRIEB)):
        with lage(verschiebe(-2.5, -.35, -7.2)):
            lw.stueck(lambda m: (m[:, 0] > 1.7) & (m[:, 2] > 3.05), [(0, 0, 1, 4.9, 1)], ruß=.85, delle=.06, saat=6)
        for k in range(9):
            a = random.uniform(0, 6.28); schlauch([(.5 * math.cos(a), .5 * math.sin(a), -1.9), (.9 * math.cos(a), .9 * math.sin(a), -2.5), (1.1 * math.cos(a + .3), 1.1 * math.sin(a + .3) - .2, -3.0)], random.choice([.02, .035, .05]), 6, 4, enden=True, **random.choice([STAHL, KUPFER, GUMMI]))
    with lage(verschiebe(TRIEB[0], 0, TRIEB[2]), drehe('y', TRIEB[3])):
        block(0, .5, 1.9, 4.6, 2.4)


def blech(x, z, b, t, w, kipp, stil, rippen=True):
    with lage(verschiebe(x, float(GELAENDE(x, z)) + .1, z), drehe('y', w), drehe('x', kipp)):
        n = 4; p = [(-b / 2, 0), (b / 2, 0)] + [(b / 2 - k / n * b + random.uniform(-.12, .12), t * random.uniform(.72, 1.1)) for k in range(n + 1)]
        prisma(p, .04, .01, hinten=True, **stil)
        if rippen:
            for q in np.arange(-b / 2 + .2, b / 2, .5):
                kasten((q, t * .4, -.05), (.06, t * .75, .08), .01, **DUNKEL)


def truemmer():
    W = dict(kind='lack', farbe='#c5c0b2', rau=.5); O = dict(ORANGE); R = random.Random(8)
    for x, z, b, t, w, k, s in ((6.8, 6.5, 2.2, 1.7, 40, -62, W), (-1.8, 6.2, 1.8, 1.4, -70, -80, W), (13.5, 11, 2.4, 1.9, 200, -48, O), (3.4, 20, 1.5, 1.2, 10, -84, W), (-12.5, 9, 1.9, 1.5, 120, -70, W), (7.6, -9.5, 1.7, 1.6, -30, -55, W), (-3.5, -16.5, 1.2, 1.0, 70, -78, O), (15.8, 22, 1.4, 1.1, 60, -80, W)):
        blech(x, z, b, t, w, k, s)
    for _ in range(90):                         # Splitter entlang der Furche
        i = R.randrange(4, len(FURCHE) - 3); x, z = FURCHE[i] + np.array([R.gauss(0, 3.2), R.gauss(0, 1.5)]); s = R.uniform(.05, .28)
        with lage(verschiebe(x, float(GELAENDE(x, z)) + s * .1, z), drehe('y', R.uniform(0, 360)), drehe('x', R.uniform(-50, 50))):
            kasten((0, 0, 0), (s * R.uniform(.8, 2.6), s * .16, s * R.uniform(.7, 1.6)), s * .03, **R.choice([W, DUNKEL, STAHL, GRAU, O]))
    for x, z, w, kip, st in ((-12.6, -7.4, 20, 0, OLIV), (-13.9, -6.4, -35, 14, ORANGE), (-12.2, -5.6, 70, 0, GRAU), (-9.4, -3.6, 15, 38, GRAU), (2.2, 11.6, 50, 20, OLIV), (13.9, 4.6, -20, -12, GRAU)):
        with lage(verschiebe(x, float(GELAENDE(x, z)) - .05, z), drehe('y', w), drehe('z', kip)):
            kiste(.95, .6, .65, st)
        block_an(x, z, .95, .65, math.radians(w), .6)
    with lage(verschiebe(-13.4, float(GELAENDE(-13.4, -7.6)) + .48, -7.6), drehe('y', 5), drehe('z', 6)):
        kiste(.7, .45, .5, HELL)
    # Werkzeugschrank der Lumen, aufgeplatzt: hier liegt der Bolzenwerfer
    x, z = -9.6, 3.4; y = float(GELAENDE(x, z))
    with lage(verschiebe(x, y - .06, z), drehe('y', 118), drehe('x', -7)):
        kasten((0, .95, -.28), (1.5, 1.9, .06), .015, **GRAU); kasten((-.73, .95, 0), (.05, 1.9, .56), .012, **ORANGE); kasten((.73, .95, 0), (.05, 1.9, .56), .012, **ORANGE)
        for h in (.03, .62, 1.2, 1.88):
            kasten((0, h, 0), (1.44, .045, .54), .01, **DUNKEL)
        kasten((0, 1.82, .2), (1.2, .03, .05), .006, **LICHT(WEISS, 11)); R2 = random.Random(3)
        for h in (.66, .06):
            for k in range(4):
                kasten((-.5 + k * .33, h + .11, R2.uniform(-.08, .1)), (R2.uniform(.12, .26), R2.uniform(.12, .24), .2), .02, **R2.choice([OLIV, GELB, GRAU, HELL]))
        with lage(verschiebe(.76, 0, .26), drehe('y', -112)):
            kasten((.37, .95, 0), (.72, 1.82, .04), .012, **ORANGE)
    block_an(x, z, 1.6, .7, math.radians(118), 1.9)
    # Notsender auf der Anhöhe
    x, z = -16.2, 20.6; y = float(GELAENDE(x, z))
    with lage(verschiebe(x, y, z), drehe('y', 25)):
        for a in (20, 140, 260):
            with lage(drehe('y', a)):
                schlauch([(0, 1.0, 0), (.75, -.1, 0)], .025, 7, **STAHL)
        schlauch([(0, .4, 0), (0, 3.4, 0)], .03, 8, **ORANGE); schlauch([(0, 3.4, 0), (0, 4.6, 0)], .012, 6, **STAHL)
        for h, b in ((2.6, .9), (3.0, .6), (3.35, .36)):
            schlauch([(-b / 2, h, 0), (b / 2, h, 0)], .010, 5, enden=True, **STAHL)
        kasten((0, .82, .1), (.46, .5, .26), .03, **GELB); kasten((0, .9, .235), (.32, .2, .02), .006, **DUNKEL)
        for k in range(3):
            kasten((-.1 + k * .1, .68, .24), (.045, .045, .02), .008, **LICHT([ROT, BERNSTEIN, ROT][k], 5))
        block(0, 0, .7, .7, 1.4)
    with lage(verschiebe(x + 1.5, y - .1, z + .5), drehe('y', -30)):
        kiste(.8, .5, .55, ORANGE); block(0, 0, .8, .55, .5)


STEINE = [(-7.5, -13, 1.5), (9.5, -4.5, 1.7), (11.6, -2.6, 1.0), (15.5, -9, 2.2), (17.5, 5.5, 1.8), (-15.5, -1.5, 1.6), (-17.2, 7.5, 2.0), (-13.6, 15.2, 1.3), (-2.2, 24.5, 1.9), (3.2, 26.4, 1.2), (-9.2, 24.4, 1.4), (18.0, 14.6, 1.5), (7.8, -17.4, 1.7), (-2.5, -23.5, 2.1), (13.6, -20.5, 1.6), (-13.5, -19.5, 1.4), (-6.4, 4.6, .8), (1.0, 15.8, 1.0), (-14.8, -11.5, 1.1), (18.6, -17, 1.2), (4.6, -23.8, 1.0)]


def felsen():
    R = random.Random(5)
    for i, (x, z, r) in enumerate(STEINE):
        brocken(x, z, (r, r * R.uniform(.7, 1.)), GELAENDE, R.uniform(.85, 1.25), 4 if r > 1.7 else 3, saat=i + 30)
        for _ in range(3):
            a, d = R.uniform(0, 6.28), r * R.uniform(1.0, 1.5); brocken(x + math.cos(a) * d, z + math.sin(a) * d, r * R.uniform(.14, .32), GELAENDE, 1., 2, saat=R.random(), dichte=.5)
    basalt(-19.0, -8.5, 5.5, 4.5, lambda u, v: 5.2 - 3.6 * (u + 1) / 2 - 1.2 * abs(v), GELAENDE, 10, saat=3); basalt(19.4, -4.5, 4.2, 5.5, lambda u, v: 1.2 + 4.4 * (u + 1) / 2 - abs(v), GELAENDE, 0, saat=6)
    basalt(8.6, 28.6, 5.0, 3.4, lambda u, v: 1.0 + 4.6 * (v + 1) / 2, GELAENDE, 0, saat=9); basalt(-4.6, -28.0, 6.0, 3.6, lambda u, v: 5.0 - 3.6 * (v + 1) / 2, GELAENDE, 0, saat=12)
    for _ in range(150):
        x, z = R.uniform(-21, 21), R.uniform(-29, 30)
        if furche(np.array([x]), np.array([z]))[0][0] > 3.4 and abs(im_schiff(x, z)[0]) > 3:
            brocken(x, z, R.uniform(.05, .2), GELAENDE, .9, 1, saat=R.random(), tief=.15, dichte=.4)
    for i in range(3, len(FURCHE) - 5, 1):      # Schollen, vom Rumpf aufgeworfen
        d = FURCHE[i + 1] - FURCHE[i - 1]; d /= np.linalg.norm(d); n = np.array([-d[1], d[0]])
        for s in (-1, 1):
            if R.random() < .62 and not (i < 12 and R.random() < .5):
                x, z = FURCHE[i] + n * s * R.uniform(3.0, 4.2); r = R.uniform(.45, 1.15); w = R.uniform(18, 52) * s
                eisplatte(x, z, r, R.uniform(.16, .4), GELAENDE, (w * d[0] * 1. + R.uniform(-8, 8), -w * n[0] * s + R.uniform(-8, 8)), .05, R.random(), sperre=r > .8)


def aufbauen():
    felsen(); schiff(); truemmer()
    eis = lambda P: stufe(.35, .75, fbm(P / [6., 9., 6.], 3, 71)) * .95
    felswand(RAND, lambda s: 9.5 - 3.6 * stufe(62, 84, s), GELAENDE, .30, 1.0, eis, saat=2); felswand(RAND2, lambda s: 5.4 + 4.0 * stufe(38, 62, s), GELAENDE, .30, 1.0, eis, saat=5)
    for x, z, h, l in ((-20.6, -9, 7, 12), (20.2, -20, 7, 10)):
        for _ in range(l):
            eiszapfen(x + rnd.uniform(-1, 1), h + rnd.uniform(-1, .6), z + rnd.uniform(-2, 2), rnd.uniform(.5, 1.8), rnd.uniform(.05, .13))
    GELAENDE.bauen(); orte()


PUNKTE = {}
_w = lambda x, y, z: [round(float(v), 2) for v in (MB @ [x, y, z, 1])[:3]]


def orte():
    p = lambda x, z, h=1.1: [x, round(float(GELAENDE(x, z)) + h, 2), z]
    PUNKTE.update(start=_w(.1, 0, -1.4), blick=202, edda=_w(-.8, -.2, -2.3), lotsenkern=_w(.8, .3, -2.6), bug=p(-4.3, -18.0), heck=p(-5.6, 9.6), triebwerk=p(9.0, 14.2, 1.3), notsender=p(-16.2, 20.4, 1.0), vorrat=p(-12.9, -7.2, .7), bolzen=p(-9.2, 3.2), aussicht=p(-14.6, 19.2),
                  ausgang=p(15.5, 31.6), brut1=p(-19.6, 14.5, .1), brut2=p(18.6, -10.5, .1), brut3=p(-19, -24, .1), brut4=p(13.5, 29.5, .1),
                  feuer=[[*p(-7.9, 11.2, .1), 1.5], [*p(-9.6, 14.6, .2), 1.1], [*p(11.4, 15.0, .1), 1.3], [*p(8.0, 18.9, .1), .8], [*p(5.4, -3.6, .0), .7]], rauch=[[*p(-9.0, 13.6, 1.4), 1.2], [*p(10.8, 18.2, 1.2), .8]],
                  dampf=_w(1.2, .6, .6), funken=_w(.6, .9, .7), waerme=[[-8.6, 12.6], [10.6, 16.4], [5.4, -3.6]], fest=[[-1.2, 5.6, -13.5, -7.6, 'platte'], [-.4, 5.2, -7.6, -5.6, 'platte']],
                  wege=[[4.5, 0], [6.5, 9], [1, 20], [-10, 20], [-14, 11], [-11, 1], [-9, -9], [-8, -19], [5, -19.5], [12, -14], [13.5, 0], [14, 12]])


INNEN = lambda p: (lambda q: (abs(q[:, 0]) < 1.45) & (q[:, 2] > -9) & (q[:, 2] < 1.6) & (q[:, 1] < 1.2) & (q[:, 1] > lw.BODEN - .1))(p @ MBI[:3, :3].T + MBI[:3, 3])
GRENZEN = [-24, 24, -31, 33.5]
SPIEGEL = [[-24, 0, -31], [24, 5.5, 34]]; SONDE = [4.5, 3.4, 2]; LEITLICHT = [float(v) for v in SONNE * .7 + [0, .3, 0]]; DUNST = [.085, .115, .150, .0075]; BELICHTUNG = 2.0; WEITE = 90; SCHNEE = .62
HIMMEL = [(-1, (.02, .025, .03)), (0, (.30, .32, .36)), (.12, (.22, .27, .34)), (.45, (.12, .18, .27)), (1, (.07, .12, .21))]
_f = lambda x, z, e, r=.5: dict(art='POINT', ort=(x, float(hoehe(np.float64(x), np.float64(z))) + 1.0, z), ziel=(x, 0, z + .01), energy=e, shadow_soft_size=r, color=(1, .42, .12), grp=1)
LICHTER = [dict(art='SUN', ort=tuple(SONNE * 50), ziel=(0, 0, 0), energy=9.5, angle=.02, color=(1, .70, .45)),
           _f(-7.6, 11.0, 900), _f(-9.8, 14.8, 500), _f(11.6, 14.8, 700), _f(7.8, 19.0, 300), _f(5.5, -3.5, 160),
           dict(art='AREA', ort=_w(-.5, .95, -1.6), ziel=_w(-.2, -.9, -1.5), shape='RECTANGLE', size=.3, size_y=2, energy=16, color=(1, .78, .52), grp=1)]
