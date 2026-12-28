"""Eisschlucht zwischen Absturzstelle und Nyx-1: gewundener Weg, Spalte mit Eisbrücke, Talkessel mit abgestürzter Frachtsonde, Eiswand, Blick auf den Bohrturm."""
import math
import random
import numpy as np
import geo
from geo import *
from bauteile import *
from gelaende import *
import nyxteile as nt
from nyxteile import wegmarke, fallschirm, leinen, rucksack, seilrolle, auf

random.seed(31)
MITTE = [(1, 60), (0, 48), (0, 40), (3.5, 33), (0, 26), (-7, 20), (-6.5, 12), (-1, 6), (0, -2), (.5, -10), (3.5, -18), (0, -26), (-6.5, -32.5), (-8, -39), (-5, -47), (0, -60)]
BREIT = [4.5, 4.5, 4.8, 4.0, 3.8, 5.2, 4.2, 5.4, 5.2, 7.0, 10.5, 7.6, 3.1, 4.6, 5.6, 9.]
WEG = Weg(MITTE, BREIT)
SONNE = np.array([-.34, .50, -.62]) / np.linalg.norm([-.34, .50, -.62])
SPALTE = lambda x: -2.0 + .16 * x + .5 * np.sin(np.asarray(x) * .9)
WAND = (-6.6, -32.6, 24.)                        # Eiswand: x, z, Drehung
SONDE_ = (7.6, -19.0, -53.)                      # Frachtsonde: x, z, Drehung


def hoehe(x, z):
    e, d, t = WEG(x, z); h = .4 + fbm(eben(x, z, 9.), 4, 13) * .7 + fbm(eben(x, z, 2.6), 3, 18) * .16 - .3 * np.exp(-(d / 1.6) ** 2) + 1.5 * stufe(.62, 1.25, e) + .9 * stufe(20, 40, z) - .4 * stufe(-28, -44, z)
    s = np.abs(z - SPALTE(x)); h = h * (1 - .7 * stufe(7, 4, s)); h = h - 13. * stufe(3.7, .5, s) ** .8 - .25 * stufe(4.6, 3.6, s)
    a, b, w = SONDE_; k, _ = strecke(x, z, (a - 1.5, b - 2.), (a - 8, b - 10.5)); h = h - .55 * stufe(2.6, 1.2, k) + .45 * np.exp(-((k - 2.8) / .7) ** 2); return h


def anteile(x, z, y, ny):
    e, d, t = WEG(x, z); w = fbm(eben(x, z, 2.4), 4, 22); s = np.abs(z - SPALTE(x)); eis = np.maximum(stufe(1.5, .7, d + w * 1.2) * stufe(.05, .5, fbm(eben(x, z, 8.), 3, 33) + .3), stufe(4.6, 3.4, s + w * .8)); eis = np.maximum(eis, stufe(3.2, 1.5, np.hypot(x - WAND[0], z - WAND[1]) + w)) * .97
    russ = .8 * stufe(3.4, 1.0, np.hypot(x - SONDE_[0] - 1, z - SONDE_[1]) + w * 1.5); return stufe(.46, .74, ny + w * .10) * (1 - .75 * eis), eis, russ, 0 * x


GELAENDE = Gelaende(-24, 24, -58, 54, hoehe, anteile, loch=lambda x, z: WEG(x, z)[0] > 1.5)


def frachtsonde():
    """Liegt auf der Seite, Achse entlang x: vorn Tank, in der Mitte der Laderaum mit Klappe, hinten der warme Reaktor"""
    x, z, w = SONDE_; y = float(hoehe(np.float64(x), np.float64(z))); T_ = dict(HELL, farbe='#a9a595')
    with lage(verschiebe(x, y + .85, z), drehe('y', w), drehe('z', -5), drehe('x', 6)):
        with lage(verschiebe(1.1, 0, 0), drehe('z', -90)):
            dreh([(0, 0), (1.25, 0), (1.32, .07), (1.32, .5), (1.36, .54), (1.36, .7), (1.32, .74), (1.32, 1.9), (1.26, 2.1), (1.05, 2.45), (.7, 2.7), (.3, 2.82), (0, 2.84)], 32, 36, buckel=None, **T_); dreh([(1.33, 1.1), (1.345, 1.1), (1.345, 1.5), (1.33, 1.5)], 32, **ORANGE)
        with lage(verschiebe(-1.1, 0, 0), drehe('z', 90)):
            dreh([(0, 0), (1.25, 0), (1.32, .07), (1.32, .9), (1.2, 1.0)], 32, 36, **T_); dreh([(1.05, 1.0), (1.05, 1.9), (.95, 2.0), (0, 2.0)], 24, 36, **EISEN)
            for k in range(14):                 # Kühlrippen des Reaktors, glimmen noch
                with lage(drehe('y', k * 360 / 14)):
                    kasten((1.22, 1.5, 0), (.36, .86, .035), .008, **DUNKEL); kasten((1.07, 1.5, .10), (.03, .7, .06), .008, **LICHT('#ff5a1c', 5, 1))
            dreh([(.35, 2.0), (.42, 2.1), (.62, 2.55), (.8, 3.0), (.78, 3.0), (.58, 2.5), (.3, 2.05)], 24, 60, **STAHL)
        # Laderaum: offener Rahmen, Klappe zur Talseite
        for s in (-1, 1):
            with lage(verschiebe(s * 1.08, 0, 0), drehe('z', 90)):
                dreh([(0, -.03), (1.28, -.03), (1.28, .03), (0, .03)], 32, 30, **GRAU)
        kasten((0, -.93, .1), (2.1, .08, 1.6), .015, **dict(PLATTE, farbe='#5b5f60')); kasten((0, 1.12, -.05), (2.1, .1, 1.3), .03, **T_); kasten((0, .1, -.92), (2.1, 2.0, .1), .02, **GRAU); kasten((0, -.98, -.0), (2.1, .3, 1.9), .06, **T_)
        for a, h in ((-.6, .15), (.55, .15)):
            kasten((a, h, -.55), (.9, .04, .6), .008, **DUNKEL)
        kasten((0, 1.05, .45), (1.5, .03, .06), .006, **LICHT(BERNSTEIN, 14, 1))
        for a, b, c, st in ((-.65, -.62, -.4, OLIV), (.62, -.62, -.35, ORANGE), (-.62, .38, -.6, GRAU)):
            with lage(verschiebe(a, b - .24, c)):
                kiste(.75, .45, .5, st)
        with lage(verschiebe(.5, .19, -.52)), beweglich('brenner'):      # Schneidbrenner mit zwei Flaschen
            for q in (-.12, .06):
                with lage(verschiebe(q, 0, -.05)):
                    dreh([(0, 0), (.07, 0), (.08, .02), (.08, .34), (.05, .4), (.02, .42), (0, .42)], 14, 40, **(dict(ORANGE) if q > 0 else BLAU))
            schlauch([(-.12, .42, -.05), (.05, .55, .1), (.3, .3, .2), (.12, .06, .24), (-.2, .05, .22)], .014, 6, 5, **GUMMI); kasten((-.25, .06, .22), (.34, .05, .06), .012, **DUNKEL); schlauch([(-.42, .06, .22), (-.6, .06, .22), (-.68, .1, .22)], .018, 8, 3, **KUPFER)
        with lage(verschiebe(0, 1.02, .82)), beweglich('klappe', punkt=(0, 0, 0)):
            with lage(verschiebe(0, -.92, .12), drehe('x', 5)):
                kasten((0, 0, 0), (2.05, 1.86, .07), .03, **T_); kasten((0, 0, .045), (1.6, 1.4, .03), .012, 'h', **ORANGE); kasten((0, -.62, .08), (.5, .07, .06), .015, **DUNKEL); kleber('fracht', 0, .15, 1.2, .6, .0605); kleber('warnung', .5, -.45, .5, .25, .0605); kleber('russ', -.6, -.5, 1.1, 1.1, .061)
        for s in (-1, 1):                       # Reste der Landebeine und Solarflügel
            schlauch([(1.6, -.6, s * 1.1), (2.2, -.9, s * 1.7), (2.5, -.4, s * 2.3)], .05, 8, **STAHL)
        with lage(verschiebe(.2, 1.15, -.3), drehe('y', 12), drehe('x', -38)):
            kasten((0, .05, -1.6), (1.5, .05, 2.6), .01, **dict(kind='lack', farbe='#0c1426', rau=.12))
            for k in range(4):
                kasten((0, .08, -.45 - k * .75), (1.5, .015, .03), .002, **STAHL)
            for k in (-.38, 0, .38):
                kasten((k, .08, -1.6), (.02, .015, 2.6), .002, **STAHL)
        with lage(verschiebe(2.2, 1.0, .3), drehe('z', -40)):
            dreh([(.05, 0), (.05, .12), (.03, .15), (0, .15)], 10, **LICHT(ROT, 14, 1))
    c = math.cos(math.radians(w)); s = math.sin(math.radians(w)); block_an(x + 2.4 * c, z - 2.4 * s, 2.9, 2.5, math.radians(w), 2.2); block_an(x - 2.4 * c, z + 2.4 * s, 2.9, 2.5, math.radians(w), 2.2); block_an(x - .5 * s, z - .5 * c, 2.2, 1.6, math.radians(w), 2.2)


def eiswand():
    """Verschließt die engste Stelle. Das Loch brennt natur.schmelz hinein, siehe raeume/schlucht.js"""
    x, z, w = WAND; b, h = 9., 7.5; y = float(hoehe(np.float64(x), np.float64(z)))
    with lage(verschiebe(x, y - .5, z), drehe('y', w)):
        with beweglich('eiswand'):
            n, m = 30, 24; U, V = np.meshgrid(np.linspace(-b / 2, b / 2, n + 1), np.linspace(0, h, m + 1), indexing='ij')
            for s in (1, -1):
                bauch = .35 + .5 * (V / h) ** 2 + .28 * abs(np.sin(U * 2.6 + fbm(eben(U, V, 2.), 2, 5) * 2)) + .3 * fbm(np.stack([U, V * .4, 0 * U], -1) / .9, 3, 6 + s); P = np.stack([U, V, s * bauch], -1); N = normalen(P); N *= np.sign((N * [0, 0, s]).sum()); G = np.zeros((*P.shape[:2], 4)); G[..., 1] = 1; G[..., 0] = stufe(.35, .8, N[..., 1]) * .8 + stufe(.9, .1, V) * .7
                gitter(P, N, G, (b / n, h / m), dichte=.7)
        block(0, 0, b, 1.4, h, name='eiswand')


STEINE = [(2.9, 28.6, 1.0), (-10.2, 23.4, 1.5), (-3.6, 17.4, 1.1), (-9.4, 11.2, 1.1), (3.0, 8.2, 1.1), (-4.8, -9.6, 1.5), (5.4, -9.0, 1.2), (-3.6, -17.5, 1.9), (1.2, -21.2, 1.35), (10.8, -12.6, 1.7), (-5.2, -23.4, 1.3), (5.0, -27.2, 1.7), (2.8, -14.4, 1.1), (-10.6, -36.2, 1.1), (-4.6, -40.8, 1.3), (3.2, 42.4, 1.1), (-3.0, 36.6, 1.0)]


def felsen():
    R = random.Random(12)
    for i, (x, z, r) in enumerate(STEINE):
        brocken(x, z, (r, r * R.uniform(.7, 1.)), GELAENDE, R.uniform(1.0, 1.45), 4 if r > 1.6 else 3, saat=i + 60, eis=.8 if i % 5 == 2 else 0)
        for _ in range(3):
            a, d = R.uniform(0, 6.28), r * R.uniform(1.0, 1.5); brocken(x + math.cos(a) * d, z + math.sin(a) * d, r * R.uniform(.14, .32), GELAENDE, 1., 2, saat=R.random(), dichte=.5)
    basalt(-11.6, 17.0, 3.4, 5.0, lambda u, v: 4.6 - 3.0 * (u + 1) / 2 - .8 * abs(v), GELAENDE, 0, saat=5); basalt(12.6, -24.6, 5.0, 4.0, lambda u, v: 1.4 + 4.6 * (u + 1) / 2 - abs(v), GELAENDE, 30, saat=8); basalt(-7.6, -15.6, 3.6, 4.6, lambda u, v: 4.2 - 3.0 * (u + 1) / 2, GELAENDE, 0, saat=13); basalt(6.9, 35.4, 3.0, 3.6, lambda u, v: 1.2 + 3. * (u + 1) / 2, GELAENDE, 0, saat=17)
    n = 0
    while n < 110:
        x, z = R.uniform(-15, 15), R.uniform(-46, 44); e = float(WEG(x, z)[0])
        if e < 1 and abs(z - float(SPALTE(x))) > 4.6:
            n += 1
            if e > .3:
                brocken(x, z, R.uniform(.05, .24), GELAENDE, .9, 1, saat=R.random(), tief=.15, dichte=.4)
    for x, z, r, a, b in ((-3.4, 4.0, .9, 20, -14), (4.3, 3.1, 1.1, -24, 8), (3.6, -7.8, 1.0, 26, 6), (-3.8, -6.9, .8, -14, 20), (-2.6, -28.6, .9, 18, 22), (-10.4, -29.6, 1.2, -20, 26)):
        eisplatte(x, z, r, .35, GELAENDE, (a, b), .05, R.random(), sperre=r > .85)


def spalte():
    a, b = float(GELAENDE(-.0, 3.0)), float(GELAENDE(.0, -7.4)); BODEN.extend(eisbruecke((0, a + .12, 3.0), (0, b + .12, -7.4), 1.35, .75, .35))
    for x in np.arange(-7.5, 7.6, 1.5):         # Kanten der Spalte und Rand der Brücke sind Sperren
        for s in (-1, 1):
            if abs(x) > 1.6:
                block(x, float(SPALTE(x)) + s * 3.6, 1.6, .9, .4)
    for s in (-1, 1):
        block(s * 1.5, -2.2, .35, 8.6, .4)
    for z, w in ((3.7, 0), (-8.2, 180)):
        for s in (-1, 1):                       # Eisschrauben, an denen das Handseil hängt
            y = float(GELAENDE(s * 1.25, z))
            with lage(verschiebe(s * 1.25, y, z), drehe('z', -s * 7)):
                schlauch([(0, -.2, 0), (0, 1.12, 0)], .03, 8, **STAHL); dreh([(0, 1.1), (.05, 1.1), (.05, 1.16), (0, 1.16)], 10, **ORANGE)
    with beweglich('seil'):
        for s in (-1, 1):
            p, q = np.array([s * 1.34, float(GELAENDE(s * 1.25, 3.7)) + 1.06, 3.7]), np.array([s * 1.34, float(GELAENDE(s * 1.25, -8.2)) + 1.06, -8.2])
            schlauch([p + (q - p) * t - [0, .30 * math.sin(math.pi * t), 0] for t in np.linspace(0, 1, 15)], .018, 6, 1, **dict(GUMMI, farbe='#c06a1e'))


def aufbauen():
    felsen(); spalte(); frachtsonde(); eiswand(); re, li = schlauchwand(MITTE, BREIT); eis = lambda P: np.maximum(stufe(.05, .5, fbm(P / [6., 11., 6.], 3, 91)), stufe(8, 4, np.abs(P[..., 2] - SPALTE(P[..., 0])))) * .96
    krone = lambda x, z: 1. + 0 * x; hoch = lambda s: 12.
    felswand(re, hoch, GELAENDE, .16, 1.0, eis, saat=22, schritt=.62, krone=krone, dach=1.6); felswand(li, hoch, GELAENDE, .16, 1.0, eis, saat=25, schritt=.62, krone=krone, dach=1.6)
    R = random.Random(4)
    for x, z, h, l, b in ((-4.6, -31.0, 6.4, 14, 2.4), (-9.6, -33.0, 6.6, 10, 1.4), (-5.6, 1.5, 6.0, 12, 1.6), (5.6, -4.5, 5.8, 12, 1.6), (4.6, 24.5, 6.4, 9, 1.2)):
        for _ in range(l):
            eiszapfen(x + R.uniform(-b, b), h + R.uniform(-.8, .6), z + R.uniform(-1, 1), R.uniform(.5, 2.2), R.uniform(.05, .15))
    for x, z, w in ((2.0, 38.5, 20), (-2.6, 24.2, 200), (-9.2, 14.6, 90), (2.4, 5.4, 10), (-2.4, -10.6, 170), (-1.6, -24.4, 60), (-9.6, -37.6, 80), (-1.8, -43.4, 20)):
        wegmarke(x, z, GELAENDE, w)
    with lage(auf(GELAENDE, 3.4, 5.6), drehe('y', -35), drehe('x', -8)):
        rucksack()
    with lage(auf(GELAENDE, 2.7, 6.3)):
        seilrolle()
    with lage(auf(GELAENDE, 3.9, 6.5, .02), drehe('y', 50)):
        kasten((0, .03, 0), (.7, .05, .06), .01, **HOLZ); kasten((-.33, .04, 0), (.05, .05, .4), .008, **STAHL)
    fallschirm(1.0, -16.2, 2.5, GELAENDE, 3, .4); leinen(1.0, -16.2, 2.4, (6.4, float(GELAENDE(6.4, -18.4)) + 1.2, -18.4), GELAENDE, 9)
    for x, z, w, k, st in ((5.0, -16.4, 30, 12, OLIV), (9.8, -16.6, -50, 0, ORANGE), (4.6, -22.6, 70, 24, GRAU)):
        with lage(auf(GELAENDE, x, z, -.05), drehe('y', w), drehe('z', k)):
            kiste(.95, .6, .65, st)
        block_an(x, z, .95, .65, math.radians(w), .6)
    GELAENDE.bauen(); LICHTER.extend(nt.lampen); orte()


BODEN = []
PUNKTE = {}


def orte():
    p = lambda x, z, h=1.1: [x, round(float(GELAENDE(x, z)) + h, 2), z]; q = SONDE_; r = math.radians(q[2]); vor = lambda a, b, h: p(round(q[0] + a * math.cos(r) + b * math.sin(r), 2), round(q[1] - a * math.sin(r) + b * math.cos(r), 2), h)
    PUNKTE.update(start=p(0, 41, 0), blick=8, seil=p(2.0, 4.6), bruecke=p(0, -8.6, .6), sonde=vor(-.4, 1.55, 1.2), brenner=vor(.5, 1.5, 1.2), eiswand=p(-5.7, -30.9, 1.3), ausgang=p(-5.6, -42.6), brut1=p(-7.6, 18.4, .1), brut2=p(1.4, 34.0, .1), brut3=p(6.6, -12.6, .1), brut4=p(-1.2, -28.2, .1),
                  dampf=vor(-2.6, .9, 1.4), glut=vor(-2.4, .2, .8), waerme=[vor(-2.6, 1.4, 0)[::2]], loch=[WAND[0], float(GELAENDE(WAND[0], WAND[1])) + 1.2, WAND[1], WAND[2]], turm=[6, 0, -190], klappe=SONDE_[2],
                  wege=[[0, 36], [0, 27], [-7, 18], [-3, 9], [0, -10], [5, -13], [-2, -20], [3, -24], [-3, -28]])


GRENZEN = [-18, 18, -45, 43.6]
SPIEGEL = [[-12, 0, -45], [14, 9, 44]]; SONDE = [2, 3, -14]; LEITLICHT = [float(v) for v in SONNE * .5 + [0, .5, 0]]; DUNST = [.085, .125, .165, .013]; BELICHTUNG = 2.3; WEITE = 90; SCHNEE = .62
HIMMEL = [(-1, (.02, .03, .035)), (0, (.26, .32, .38)), (.15, (.24, .31, .39)), (.5, (.16, .24, .34)), (1, (.11, .18, .28))]
LICHTER = [dict(art='SUN', ort=tuple(SONNE * 50), ziel=(0, 0, 0), energy=9., angle=.02, color=(1, .80, .60)),
           dict(art='AREA', ort=(0, -9.5, -1.5), ziel=(0, 5, -1.9), shape='RECTANGLE', size=9, size_y=2, energy=900, color=(.20, .72, 1)),
           dict(art='POINT', ort=(SONDE_[0] + .5, 2.2, SONDE_[1] + 3.4), ziel=(0, 0, 0), energy=130, shadow_soft_size=.4, color=(1, .45, .15), grp=1)]
