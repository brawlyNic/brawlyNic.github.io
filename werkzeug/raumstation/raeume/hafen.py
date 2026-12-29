"""Landefeld des Weltraumhafens Nyx: Halle mit Schiebetor, darin die Fähre Nyx 7. Davor die runde Platte mit Prallwänden als Deckung, Tank mit vereister Leitung, drei Zellenschränke, Abfertigung mit Funkpult, Kontrollturm. Arena für den Koloss."""
import math
import random
import numpy as np
import geo
from geo import *
from bauteile import *
from gelaende import *
import gelaende
import nyxteile as nt
from nyxteile import wegmarke, auf, huette, ofen, raupe
import gang
import labor
import aussen as au
import lumenwrack as lw

random.seed(53)
nt.leihen(gang, {'poster': 'zettel1'}); nt.leihen(labor)
SONNE = np.array([.62, .16, -.76]) / np.linalg.norm([.62, .16, -.76])
RP = 16.                                        # Radius der Platte
Y0 = .30
HALLE = (-11.5, 11.5, -28.6, -9.6)                # Innenmaße, Tor vorn bei z = -9.6
HH = 8.4; TOR = (6.9, 7.0)                       # halbe Breite und Höhe der Öffnung
SCHIFF = (0., -18.9)                             # Fähre, Bug zum Tor
TURM = (-20.6, -13.6)
FUNK = (-20.6, -15.4, 10.6, 15.8)
TANK = (20.2, 1.6, 10)                           # Mitte, Drehung
WAENDE = [(62, 11.2, 4.6), (120, 11.0, 5.0), (168, 11.8, 5.2), (346, 11.6, 5.0)]      # Prallwände: Winkel, Abstand, Länge
ZELLEN = [(-15.2, -3.4, 80), (15.4, -6.6, -62), (10.8, 11.6, -140)]      # Schränke: x, z, Blickrichtung der Tür
RAND = [(12.6, -29.5), (22, -25), (29, -14), (30, 0), (29, 13), (24, 23), (15, 28.6), (3.4, 30.2), (-3.4, 30.2), (-15, 28.6), (-24, 23), (-29.5, 12), (-30, -2), (-27, -16), (-20, -26), (-12.6, -29.5)]


def in_feld(x, z, f):
    return np.maximum(np.maximum(f[0] - x, x - f[1]), np.maximum(f[2] - z, z - f[3]))


def hoehe(x, z):
    r = np.hypot(x, z); h = .45 + fbm(eben(x, z, 10.), 4, 83) * .75 + fbm(eben(x, z, 3.), 3, 88) * .16 + 1.7 * stufe(23, 32, r)
    h = h + (Y0 - .07 - h) * stufe(RP + 3.2, RP - .2, r); d = in_feld(x, z, (FUNK[0] - .6, FUNK[1] + .6, FUNK[2] - .6, FUNK[3] + .6)); h = h + (Y0 - .04 - h) * stufe(1.8, .2, d)
    d = in_feld(x, z, HALLE); h = h + (Y0 - .12 - h) * stufe(3.4, 1.4, d)
    k, _ = strecke(x, z, (0, 15), (1.5, 26)); h = h - .16 * np.exp(-((np.abs(k - .95)) / .4) ** 2); return h


def anteile(x, z, y, ny):
    r = np.hypot(x, z); w = fbm(eben(x, z, 2.6), 4, 82); eis = stufe(.20, .55, fbm(eben(x, z, 7.), 3, 93)) * stufe(17, 20, r) * .9; k = np.hypot(x, z + 5)
    russ = .7 * stufe(1.2, .3, in_feld(x, z, (13.5, 27, -20, -14)) + w * 2); return stufe(.44, .72, ny + w * .1) * (1 - .8 * eis), eis, np.maximum(russ, .9 * stufe(7, 3, k)), 0 * x


GELAENDE = Gelaende(-34, 34, -36, 35, hoehe, anteile, loch=lambda x, z: np.hypot(x / 1.02, z) > 33.6)
BETON = dict(kind='weich', farbe='#6b6d6c', rau=.88)


def platte():
    """Runde Startplatte aus Stahltafeln, mit Leuchtring und Warnkante"""
    R = random.Random(3); m = 2.0; n = 8
    for i in range(-n, n):
        for j in range(-n, n):
            x, z = (i + .5) * m, (j + .5) * m
            if max(math.hypot(x + a * m / 2, z + b * m / 2) for a in (-1, 1) for b in (-1, 1)) > RP - .9 or z < HALLE[3] + .5 and abs(x) < HALLE[1] + 1.4:
                continue
            with lage(verschiebe(x, Y0 - .035 + R.uniform(-.006, .006), z), drehe('x', R.uniform(-.3, .3))):
                kasten((0, 0, 0), (m - .04, .07, m - .04), .012, 'u', **dict(PLATTE, farbe=R.choice(['#5d6466', '#686f71', '#545b5e', '#636a69'])))
    for a in range(36):                         # Rand: Ringstücke, jedes zweite gelb
        w0, w1 = a * math.pi / 18, (a + 1) * math.pi / 18
        if math.sin((w0 + w1) / 2) * RP < HALLE[3] + 1.2:
            continue
        e = [(math.cos(w) * r, math.sin(w) * r) for w, r in ((w0, RP - 2.4), (w1, RP - 2.4), (w1, RP), (w0, RP))]; st = dict(PLATTE, farbe='#4c5356')
        o = [np.array([x, Y0 - .045, z]) for x, z in e]; flaeche(o[0], o[1], o[2], o[3], **st); f = [np.array([math.cos(w) * r, Y0 + y, math.sin(w) * r]) for w, r, y in ((w0, RP - .55, .0), (w1, RP - .55, .0), (w1, RP + .05, .0), (w0, RP + .05, .0), (w0, RP + .3, -.4), (w1, RP + .3, -.4))]
        g = dict(GELB, rau=.7) if a % 2 else dict(DUNKEL, rau=.7); flaeche(f[0], f[1], f[2], f[3], **g); flaeche(f[3], f[2], f[5], f[4], **dict(BETON, dichte=.4))
        if a % 3 == 0:
            w = (w0 + w1) / 2
            with lage(verschiebe(math.cos(w) * (RP - .9), Y0, math.sin(w) * (RP - .9))):
                dreh([(.13, -.05), (.13, .02), (.10, .05), (0, .05)], 14, 40, **LICHT('#ffb257', 9, 1))
    for r, b in ((5.6, .16), (8.4, .10), (4.4, .05)):       # Zielkreise
        dreh([(r, Y0 + .012), (r + b, Y0 + .012)][::-1], 72, **dict(ORANGE, rau=.7, dichte=.3))
    s = 3
    for z in range(-15, 16, s):                 # Boden in Streifen
        k = math.sqrt(max(0, RP * RP - max(abs(z), abs(z + s)) ** 2))
        if k > 1:
            FEST.append([-k, k, z, z + s, 'platte'])


FEST = []


def dreh_ring(r):
    schlauch([(math.cos(a) * r, math.sin(a) * r, .02) for a in np.linspace(0, 2 * math.pi, 21)], .05, 7, **EISEN)


HST = dict(HELL, farbe='#8f989a'); KURBEL = (9.6, -8.0); KISTE = (-8.8, -11.6, 25)


def halle():
    """Schiffshalle: außen Wellblech und Schnee, innen Stahlrahmen, Kranbahn, Lampen. Das Tor läuft auf Schienen vor der Wand zur Seite"""
    x0, x1, z0, z1 = HALLE; b, t = x1 - x0, z1 - z0; D = .5; zm = (z0 + z1) / 2; tb, th = TOR
    with lage(verschiebe(0, Y0, 0)):
        n = 8; m = 7                             # Boden
        for i in range(n):
            for j in range(m):
                kasten((x0 + (i + .5) * b / n, -.06, z0 + (j + .5) * t / m), (b / n - .03, .12, t / m - .03), .01, 'u', **dict(kind='lack', farbe=random.choice(['#5f6769', '#666e70', '#59615f']), rau=.55, dichte=.7))
        for s in (-1, 1):                        # Fahrspur
            for k in range(6):
                kasten((s * 2.9, .004, z0 + 1.6 + k * 3.1), (.14, .012, 2.6), .003, 'u', **dict(GELB, rau=.6))
        for nach, X, Z, l in (('-x', x0 - D, zm, t + 2 * D), ('+x', x1 + D, zm, t + 2 * D), ('-z', 0, z0 - D, b)):      # Außenwände
            with lage(wandrahmen(X, Z, nach)):
                au.wand(l, HH + .5, HST, [(k * 4.6, 6.6, 2.6, .8) for k in (-1, 0, 1)])
        for nach, X, Z, l in (('+x', x0, zm, t), ('-x', x1, zm, t), ('+z', 0, z0, b)):      # Innenwände
            with lage(wandrahmen(X, Z, nach)):
                k = round(l / 3.2); q = l / k
                for i in range(k):
                    u = -l / 2 + (i + .5) * q; kasten((u, .7, .04), (q - .04, 1.5, .1), .02, 'h', **dict(BETON, dichte=.6)); wellwand(q - .04, HH - 1.5, .05, .3, y=1.48, **dict(HELL, farbe='#a7aca6', dichte=.5)) if False else None
                    with lage(verschiebe(u, 0, 0)):
                        wellwand(q - .04, HH - 1.46, .05, .3, y=1.46, **dict(HELL, farbe='#9aa19d', dichte=.5))
                for i in range(k + 1):
                    kasten((-l / 2 + i * q, HH / 2, .14), (.24, HH, .28), .03, 'h', **dict(ORANGE, farbe='#a8501f', dichte=.6))
                kasten((0, 1.5, .10), (l, .10, .10), .02, 'h', **DUNKEL)
        # Vorderwand mit Öffnung
        for s in (-1, 1):
            u = s * (tb + (x1 + D - tb) / 2); w = x1 + D - tb
            with lage(wandrahmen(u, z1 + D, '+z')):
                au.wand(w, HH + .5, HST)
            with lage(wandrahmen(s * (tb + (x1 - tb) / 2), z1, '-z')):
                wellwand(x1 - tb - .06, HH, .05, .3, y=.0, **dict(HELL, farbe='#9aa19d', dichte=.5))
            kasten((s * (tb + .05), th / 2, z1 + D / 2), (.34, th, D + .3), .04, 'u', **dict(GELB, rau=.6)); block(u, z1 + D / 2, w, D + .1, 9)
            for k in range(5):
                kasten((s * (tb - .13), .9 + k * 1.3, z1 + D / 2), (.03, .5, .10), .008, **LICHT('#ffb257', 10, 1))
        kasten((0, (th + HH) / 2 + .3, z1 + D / 2), (2 * tb + .4, HH - th + .6, D), .04, **dict(HST, dichte=.5)); kasten((0, th + .02, z1 + D / 2), (2 * tb + .3, .3, D + .3), .04, **dict(GELB, rau=.6))
        with lage(verschiebe(0, 0, z1 + D + .52)):       # Schild über dem Tor
            kasten((0, HH - .28, 0), (7.6, 1.9, .16), .04, **DUNKEL); kleber('hafen', 0, HH - .28, 7.2, 1.8, .085); kasten((0, HH + .86, .4), (6.4, .10, .14), .02, **DUNKEL); kasten((0, HH + .80, .4), (6.2, .02, .10), .005, **LICHT('#fff0d8', 18, 1))
        nt.lampen.append(dict(art='AREA', ort=(0, Y0 + HH + .8, z1 + 1.5), ziel=(0, Y0 + 5, z1 + .2), shape='RECTANGLE', size=6, size_y=.2, energy=160, color=(1, .86, .66), grp=1))
        # Laufschiene und Torflügel
        au.kasten((0, th + .52, z1 + D + .30), (4 * tb + 1.2, .20, .34), .03, **DUNKEL); au.kasten((0, .03, z1 + D + .30), (4 * tb + .8, .06, .20), .015, 'u', **EISEN)
        for s, n in ((-1, 'torl'), (1, 'torr')):
            for k in (0, 1):
                kasten((s * (tb * 1.98), (th + .5) / 2, z1 + D + .30 + (.34 if k else -.34)), (.22, th + .7, .14), .03, 'u', **GRAU) if s * tb * 1.98 > 0 or True else None
            with beweglich(n, (s * (tb - .1), 0, 0), (s * tb / 2, Y0, z1 + D + .30)):
                X = s * tb / 2
                with lage(verschiebe(X, 0, z1 + D + .30)):
                    for a in (0, 1):
                        with lage(drehe('y', 180 * a)):
                            for i in range(3):
                                with lage(verschiebe((i - 1) * tb / 3, 0, .06)):
                                    wellwand(tb / 3 - .05, th - .3, .05, .3, y=.25, **dict(kind='lack', farbe='#7f8b8d', rau=.5, dichte=.6))
                            for y in (.22, th / 2, th - .02):
                                kasten((0, y, .10), (tb - .02, .26, .10), .02, 'h', **dict(GRAU, farbe='#5a6468'))
                            for q in (-1, 1):
                                kasten((q * (tb / 2 - .1), th / 2 + .1, .10), (.2, th - .1, .10), .02, 'h', **dict(GRAU, farbe='#5a6468'))
                            kleber('streifen', 0, .75, tb - .5, .30, .155); kleber('b1' if s < 0 else 'b2', 0, 4.4, 2.0, 2.0, .155)
                    for q in (-1, 1):
                        with lage(verschiebe(q * tb * .32, th + .28, 0), drehe('x', 90)):
                            dreh([(.16, -.05), (.2, -.03), (.2, .03), (.16, .05), (0, .05)], 18, 40, **STAHL)
        block(0, z1 + D + .30, 2 * tb, .4, 9, 'tor')
        # Dach: außen Tonne mit Schnee, innen Decke mit Bindern
        au.kasten((0, HH + .74, zm), (b + 2 * D + .6, .3, t + 2 * D + .6), .06, **dict(DUNKEL, dichte=.4)); au.kasten((0, HH + 1.06, zm), (b + 2 * D + .3, .42, t + 2 * D + .3), .2, 'u', **au.SCHNEEW)
        for i in range(4):
            for j in range(4):
                X, Z = x0 + (i + .5) * b / 4, z0 + (j + .5) * t / 4; kasten((X, HH + .04, Z), (b / 4 - .03, .08, t / 4 - .03), .01, 'o', **dict(HELL, farbe='#8b928f', dichte=.4))
        for k in range(1, 6):
            Z = z0 + k * t / 6
            for y, r in ((HH - .12, .09), (HH - .9, .07)):
                schlauch([(x0 + .1, y, Z), (0, y, Z), (x1 - .1, y, Z)], r, 6, **dict(ORANGE, farbe='#a8501f', dichte=.4))
            for i in range(10):
                a = x0 + i * b / 10; schlauch([(a, HH - (.12 if i % 2 else .9), Z), (a + b / 10, HH - (.9 if i % 2 else .12), Z)], .035, 5, **dict(GRAU, dichte=.35))
        for Z in (-14., -23.):
            for X in (-6.5, 0, 6.5):
                kasten((X, HH - 1.02, Z), (2.2, .10, .5), .03, **DUNKEL); kasten((X, HH - 1.08, Z), (2.0, .02, .36), .005, **LICHT('#fff1da', 13, 1)); nt.lampen.append(dict(art='AREA', ort=(X, Y0 + HH - 1.12, Z), ziel=(X, 0, Z + .01), shape='RECTANGLE', size=2, size_y=.4, energy=520, color=(1, .88, .72), grp=1))
        # Kranbahn mit Katze
        for s in (-1, 1):
            kasten((s * (x1 - .55), 6.3, zm), (.34, .44, t - .4), .03, **dict(GELB, rau=.6, dichte=.5))
        kasten((0, 6.75, -26.2), (b - .8, .5, .5), .04, **dict(GELB, rau=.6, dichte=.6)); kasten((3.4, 6.35, -26.2), (1.0, .5, .8), .05, **DUNKEL); schlauch([(3.4, 6.1, -26.2), (3.4, 4.4, -26.2)], .03, 6, **STAHL); kasten((3.4, 4.25, -26.2), (.3, .4, .2), .05, **ORANGE)
        # Einrichtung: Werkbänke, Regale, Sauerstoff, Gerüst neben dem Schiff
        for Z, st in ((-16.6, OLIV), (-21.2, BLAU)):
            with lage(verschiebe(x0 + .75, 0, Z), drehe('y', 90)):
                kasten((0, .86, 0), (3.0, .08, .9), .02, **dict(STAHL, dichte=.8)); [kasten((q, .42, 0), (.10, .84, .8), .02, **GRAU) for q in (-1.4, 0, 1.4)]; kasten((-.8, .55, .05), (1.1, .5, .7), .02, **ORANGE); kasten((.2, 1.5, -.36), (2.8, 1.0, .06), .015, **DUNKEL)
                for i in range(11):
                    schlauch([(-1.1 + i * .24, 1.85, -.30), (-1.1 + i * .24, 1.85 - random.uniform(.2, .6), -.30)], random.uniform(.012, .03), 6, enden=True, **random.choice([STAHL, ORANGE, GUMMI]))
                kasten((.7, 1.02, .1), (.5, .24, .34), .03, **st); kasten((0, 2.12, -.25), (2.2, .06, .12), .01, **LICHT('#fff0d8', 9, 1)); block(0, 0, 3.0, .95, 1.6)
            nt.lampen.append(dict(art='POINT', ort=(x0 + 1.1, Y0 + 1.9, Z), ziel=(0, 0, 0), energy=40, shadow_soft_size=.2, color=(1, .85, .65), grp=1))
        for i in range(5):
            with lage(verschiebe(x1 - .7, 0, -25.6 + i * .55)):
                dreh([(0, 0), (.2, 0), (.22, .04), (.22, 1.35), (.12, 1.55), (.06, 1.7), (0, 1.7)], 18, 40, **(BLAU if i % 2 else dict(HELL, farbe='#b9bcb6')))
        block(x1 - .7, -24.5, .6, 2.9, 1.7)
        with lage(verschiebe(x1 - 1.1, 0, -13.0)):
            stapel(2, OLIV)
        with lage(verschiebe(KISTE[0], 0, KISTE[1]), drehe('y', KISTE[2])):     # Notvorrat
            kasten((0, .30, 0), (1.3, .56, .72), .04, **ORANGE); kasten((0, .30, .365), (.5, .2, .02), .006, 'h', **HELL); [kasten((q, .36, .37), (.08, .16, .04), .01, **STAHL) for q in (-.45, .45)]; block(0, 0, 1.3, .72, .7)
            with beweglich('deckel', (0, 0, 0), (0, .58, -.34)):
                kasten((0, .63, 0), (1.32, .12, .74), .03, **dict(ORANGE, farbe='#b4532a'))
        with lage(verschiebe(KURBEL[0], 0, KURBEL[1])):  # Torwinde außen
            kasten((0, .55, -.1), (.62, 1.1, .5), .05, **GELB); kasten((0, .08, -.1), (.9, .16, .8), .03, **DUNKEL); kleber('klein1', 0, .62, .5, .125, .1515); kasten((0, 1.16, -.1), (.5, .14, .4), .03, **DUNKEL); kasten((.16, .9, .155), (.10, .06, .02), .006, **LICHT(BERNSTEIN, 12, 1))
            schlauch([(0, 1.2, -.2), (0, 4.5, -.75), (0, th + .4, -.9)], .03, 6, **STAHL); block(0, -.1, .9, .8, 1.2)
            with beweglich('kurbel', (0, 0, 0), (0, 1.12, .24)):
                with lage(verschiebe(0, 1.12, .16), drehe('x', 90)):
                    schlauch([(math.cos(a) * .24, .08, math.sin(a) * .24) for a in np.linspace(0, 2 * math.pi, 21)], .022, 7, **dict(ORANGE, farbe='#a02c1e')); [schlauch([(math.cos(a) * .24, .08, math.sin(a) * .24), (-math.cos(a) * .24, .08, -math.sin(a) * .24)], .015, 5, **STAHL) for a in (0, 1.05, 2.09)]; dreh([(.05, -.02), (.05, .12), (0, .12)], 14, 40, **STAHL); schlauch([(.24, .08, 0), (.24, .22, 0)], .024, 8, enden=True, **DUNKEL)
        for s in (-1, 1):
            block(s * (x1 + D / 2), zm, D + .1, t + 1.4, 9)
        block(0, z0 - D / 2, b + 1.4, D + .1, 9)
    nt.innen.append([x0, x1, z0, z1, Y0 - .15, Y0 + HH + .1]); BODEN.append([x0 - .4, x1 + .4, z0 - .4, z1 + D + .8, Y0, Y0])


def faehre():
    x, z = SCHIFF
    with lage(verschiebe(x, Y0, z), drehe('y', 180)):
        with beweglich('faehre', (0, 0, 0), (0, 0, 0)):
            lw.fremd('faehre', True, .8)
        for X, Z, r in ((0, -5.6, .9), (-1.75, 2.5, .9), (1.75, 2.5, .9)):
            block(X, Z, r, r, 2)
        block(0, -.4, 4.0, 13.4, 5); block(0, 5.0, 6.8, 5.0, 5); block(-3.4, -3.75, 2.2, 1.3, 2)      # Rumpf, Triebwerke, Treppe
        nt.lampen.append(dict(art='POINT', ort=(x + 1.3, Y0 + 3.3, z + 3.75), ziel=(0, 0, 0), energy=60, shadow_soft_size=.15, color=(1, .84, .6), grp=1))
    for s in (-1, 1):
        nt.lampen.append(dict(art='SPOT', ort=(x + s * .74, Y0 + 1.72, z + 7.6), ziel=(x + s * 1.6, 0, z + 20), energy=1500, spot_size=.9, spot_blend=.7, shadow_soft_size=.08, color=(1, .93, .8), grp=1))


def kontrollturm():
    """Tower neben der Halle: Schaft aus Beton, oben die verglaste Kanzel"""
    x, z = TURM; y = float(GELAENDE(x, z))
    with lage(verschiebe(x, y, z), drehe('y', -35)):
        au.kasten((0, 1.4, 0), (5.6, 3.6, 5.6), .1, **dict(BETON, dichte=.6)); block(0, 0, 5.8, 5.8, 9)
        for k in range(4):
            kasten((0, 4.6 + k * 2.6, 0), (3.4 - k * .1, 2.55, 3.4 - k * .1), .10, **dict(BETON, farbe=['#6f7271', '#767978', '#6a6d6c', '#737675'][k], dichte=.5)); kasten((0, 4.6 + k * 2.6, 1.72 - k * .05), (.5, 1.1, .06), .02, 'h', **LICHT('#ffc98a', 3 if k % 2 else .4, 1))
        kasten((0, 14.0, 0), (6.4, .4, 6.4), .08, **dict(DUNKEL)); kasten((0, 15.0, 0), (5.6, 1.7, 5.6), .1, **dict(HST)); kasten((0, 18.3, 0), (6.6, .4, 6.6), .08, **DUNKEL); kasten((0, 18.66, 0), (6.3, .4, 6.3), .18, 'u', **au.SCHNEEW)
        for w in range(4):
            with lage(drehe('y', w * 90)):
                for k in range(4):
                    kasten(((k - 1.5) * 1.42, 17.0, 2.78), (1.36, 2.2, .06), .012, **(LICHT('#8fd8e8', .8, 1) if (w * 4 + k) % 5 == 1 else dict(kind='lack', farbe='#0c161c', rau=.06)))
                for k in range(5):
                    kasten(((k - 2) * 1.42, 17.0, 2.82), (.1, 2.3, .14), .02, **GRAU)
                schlauch([(-3.1, 14.2, 3.1), (-3.1, 15.1, 3.1), (3.1, 15.1, 3.1), (3.1, 14.2, 3.1)], .035, 6, **dict(GELB, dichte=.4))
        kasten((1.6, 1.15, 2.84), (1.2, 2.2, .1), .02, **ORANGE); kasten((1.6, 2.45, 3.0), (1.6, .1, .7), .03, **DUNKEL); kasten((1.6, 2.38, 3.1), (.7, .03, .16), .008, **LICHT('#ffe2b4', 16, 1))
        with lage(verschiebe(-1.0, 1.3, 2.81)):
            kleber('nyx', 0, .2, 2.4, 1.2, .001)
        schlauch([(0, 18.6, 0), (0, 22.6, 0)], .06, 8, **STAHL); dreh_kopf(22.6); [schlauch([(-.6 + k * .1, 20 + k * .7, 0), (.6 - k * .1, 20 + k * .7, 0)], .02, 5, **STAHL) for k in range(4)]
        with lage(verschiebe(1.7, 18.8, -1.2), drehe('y', 30), drehe('x', 48)):
            dreh([(0, 0), (.6, .08), (1.1, .3), (1.5, .64), (1.52, .66), (1.1, .26), (.6, .04), (0, -.04)], 28, 40, **HELL); schlauch([(0, 0, 0), (0, 1.0, 0)], .02, 6, **STAHL)
    nt.lampen.append(dict(art='POINT', ort=(x + 1.4, y + 16.8, z + 1.4), ziel=(0, 0, 0), energy=120, shadow_soft_size=.3, color=(.6, .9, 1), grp=1))


def dreh_kopf(y):
    with lage(verschiebe(0, y, 0)):
        dreh([(.14, 0), (.14, .2), (.08, .3), (0, .3)], 14, 40, **LICHT(ROT, 24, 1))


def zaunwand():
    """Strahlschutzwand rund um das Feld: Betonteile mit schrägem Fuß, oben Gitter und Lampen. Am Südende ein geschlossenes Rolltor"""
    R = random.Random(12); q = 0
    for i, (a, b) in enumerate(zip(RAND, RAND[1:])):
        a, b = np.array(a, float), np.array(b, float); l = np.linalg.norm(b - a); w = -math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])); n = max(1, round(l / 3.1)); s = l / n; tor = i == 7
        for k in range(n):
            x, z = a + (b - a) * (k + .5) / n; y = min(float(GELAENDE(*(a + (b - a) * t / n))) for t in (k, k + .5, k + 1)) - .15; q += 1
            with lage(verschiebe(x, y, z), drehe('y', w)):
                if tor:
                    for m in range(8):
                        kasten((0, .3 + m * .48, 0), (s - .02, .45, .12), .03, **dict(kind='lack', farbe='#7f8b8d', rau=.5, dichte=.6))
                else:
                    kasten((0, 1.7, 0), (s - .05, 3.9 + R.uniform(-.06, .06), .42), .05, 'u', **dict(BETON, farbe=R.choice(['#6b6e6d', '#747776', '#626665', '#6f7270']), dichte=.6))
                    for g in (-1, 1):
                        kasten((0, .5, g * .36), (s - .08, 1.1, .4), .14, 'u', **dict(BETON, dichte=.5))
                    kasten((0, 3.72, 0), (s - .02, .12, .52), .03, **(dict(GELB, rau=.7) if q % 2 else DUNKEL))
                    if q % 3 == 0:
                        g = 1 if (np.array([x, z]) @ np.array([-(b - a)[1], (b - a)[0]])) < 0 else -1
                        with lage(drehe('y', 0 if g > 0 else 180), verschiebe(0, 0, .212)):
                            kleber(R.choice(['gefahr', 'russ', 'b3', 'pfeil', 'russ']), 0, 2.2, 1.3, 1.3, .002); kasten((0, 3.45, .16), (.9, .14, .3), .03, **DUNKEL); kasten((0, 3.37, .18), (.8, .02, .22), .005, **LICHT('#ffd9a0', 16, 1)); o = welt([(0, 3.1, .6)])[0]
                        nt.lampen.append(dict(art='POINT', ort=tuple(o), ziel=(0, 0, 0), energy=130, shadow_soft_size=.15, color=(1, .74, .44), grp=1))
        m = (a + b) / 2
        with lage(verschiebe(m[0], 0, m[1]), drehe('y', w)):
            block(0, 0, l + .3, .7, 5)
            if tor:
                for g in (-1, 1):
                    kasten((g * (l / 2), 2.4, 0), (.5, 5.6, .7), .06, **dict(ORANGE)); 
                kasten((0, 4.9, 0), (l + .6, .7, .8), .06, **ORANGE)
                with lage(drehe('y', 0 if m[1] < 0 else 180), verschiebe(0, 5.9, .1)):
                    kasten((0, 0, 0), (5.2, 1.4, .16), .04, **DUNKEL); kleber('hafen', 0, 0, 5.0, 1.25, .085)
        wehen.append((m[0] * .95, m[1] * .95, 1.4, .3, .9))


def prallwaende():
    """Halbhohe Betonwände, die den Triebwerksstrahl ablenken: Deckung, die auch der Koloss nicht umwirft"""
    R = random.Random(6)
    for i, (w, r, l) in enumerate(WAENDE):
        a = math.radians(w); x, z = math.cos(a) * r, math.sin(a) * r; g = 90 - w
        with lage(verschiebe(x, Y0, z), drehe('y', g)):
            for k in range(3):                  # drei Segmente
                u = (k - 1) * l / 3
                kasten((u, 1.35, 0), (l / 3 - .05, 2.75, .52), .05, **dict(BETON, farbe=R.choice(['#6b6d6c', '#747674', '#626564']))); kasten((u, .28, -.38), (l / 3 - .08, .6, .34), .08, **BETON); kasten((u, .28, .38), (l / 3 - .08, .6, .34), .08, **BETON)
                kasten((u, 2.76, 0), (l / 3 - .02, .10, .60), .02, **(GELB if (k + i) % 2 else DUNKEL))
            with lage(verschiebe(0, 1.55, .262)):
                kleber('russ' if i % 2 else 'gefahr', l * .22, .1, 1.1, 1.1, .001); kleber('streifen', 0, -.72, l - .3, .16, .001)
            with lage(verschiebe(0, 1.55, -.262), drehe('y', 180)):
                kleber('russ', -.3, .2, 2.0, 2.0, .001); kleber('lande', l * .24, .45, .9, .9, .002)
            for s in (-1, 1):
                kasten((s * (l / 2 - .3), 2.92, 0), (.22, .22, .22), .03, **DUNKEL); kasten((s * (l / 2 - .3), 2.92, .115), (.15, .15, .015), .005, **LICHT('#ffb257', 12, 1))
            block(0, 0, l + .05, 1.0, 2.9)
        nt.lampen.append(dict(art='POINT', ort=(x - math.cos(a) * .7, Y0 + 2.9, z - math.sin(a) * .7), ziel=(0, 0, 0), energy=95, shadow_soft_size=.1, color=(1, .64, .32), grp=1))
        wehen.append((x + math.cos(a) * 1.2, z + math.sin(a) * 1.2, .8, .16, .9))


def tank():
    x, z, w = TANK; y = float(GELAENDE(x, z))
    with lage(verschiebe(x, y, z), drehe('y', w)):
        for s in (-1.6, 1.6):
            kasten((0, .45, s), (2.4, 1.1, .4), .05, **BETON)
        with lage(verschiebe(0, 1.95, 0), drehe('x', 90)):
            dreh([(0, -3.1), (.7, -3.0), (1.15, -2.7), (1.35, -2.2), (1.35, 2.2), (1.15, 2.7), (.7, 3.0), (0, 3.1)], 30, 40, **dict(HELL, farbe='#aeb2ad')); [dreh([(1.355, h), (1.39, h), (1.39, h + .14), (1.355, h + .14)], 30, **ORANGE) for h in (-1.9, 1.76)]
        with lage(wandrahmen(-1.36, 0, '-x')):
            kleber('treibstoff', 0, 2.0, 2.2, .8, .006)
        schlauch([(-1.1, 1.2, 1.0), (-1.75, 1.1, 1.0), (-2.0, .75, 1.0), (-2.0, .32, .8)], .11, 10, 4, **STAHL); kasten((-1.75, .55, 1.0), (.6, .9, .5), .05, **ORANGE); kasten((-2.06, .72, 1.0), (.03, .28, .34), .01, **DUNKEL); kasten((-2.08, .72, 1.0), (.01, .10, .22), .003, **LICHT(BERNSTEIN, 10, 1))
        with lage(verschiebe(-1.75, 1.42, 1.0)):
            schlauch([(0, -.45, 0), (0, 0, 0)], .03, 8, **STAHL); schlauch([(math.cos(a) * .20, 0, math.sin(a) * .20) for a in np.linspace(0, 2 * math.pi, 19)], .022, 7, **dict(ORANGE, farbe='#a02c1e')); [schlauch([(math.cos(a) * .20, 0, math.sin(a) * .20), (-math.cos(a) * .20, 0, -math.sin(a) * .20)], .015, 5, **STAHL) for a in (0, 1.57)]
        with beweglich('frost', punkt=(-1.75, .3, 1.0)):      # Eispanzer auf dem Ventil
            R = random.Random(4)
            for k in range(9):
                v, f = gelaende._kugel(2); r = R.uniform(.20, .38); o = np.array([-1.85 + R.uniform(-.30, .22), .35 + R.uniform(0, 1.0), 1.0 + R.uniform(-.32, .32)]); p = v * r * [1, 1.25, 1] * (1 + .25 * fbm(v * 1.7 + k * 3, 3, k)[:, None]) + o; koerper(p, f, lambda a, n: np.tile([.15, 1, 0, 0.], (len(a), 1)), .6)
        block(0, 0, 2.9, 6.4, 3.2); block(-1.8, 1.0, .8, .8, 1.4)
        with lage(verschiebe(-2.1, 0, -1.7), drehe('y', -80)):
            waermelampe()
    a = math.radians(w); p = np.array([x - 2.0 * math.cos(a) + .8 * math.sin(a), 0, z + 2.0 * math.sin(a) + .8 * math.cos(a)]); q = [(p[0], p[2]), (17.4, 3.4), (15.5, 2.2), (11.0, .2), (9.6, -4.0), (8.8, -8.4), (8.2, -12.0)]; c, _ = weich(q, .5)
    for d, r, st in ((0, .075, STAHL), (.24, .04, GUMMI)):       # Leitung zur Fähre, liegt unter Schutzblechen
        P = [(X, max(float(GELAENDE(X, Z)), Y0 if math.hypot(X, Z) < RP else -9) + .09, Z + d) for X, Z in c]; [schlauch(P[i:i + 14], r, 8, 1, **st) for i in range(0, len(P) - 1, 13)]
    for i in range(3, len(c) - 3, 5):
        X, Z = c[i]; d = c[i + 1] - c[i]
        with lage(verschiebe(X, max(float(GELAENDE(X, Z)), Y0 if math.hypot(X, Z) < RP else -9), Z + .1), drehe('y', math.degrees(math.atan2(-d[1], d[0])))):
            kasten((0, .10, 0), (.16, .22, .62), .03, **(GELB if i % 2 else DUNKEL))
    nt.lampen.append(dict(art='POINT', ort=(x - 2.6, y + 1.5, z - 1.6), ziel=(0, 0, 0), energy=130, shadow_soft_size=.15, color=(1, .42, .14), grp=1))


def zellenschrank(k):
    x, z, w = ZELLEN[k]
    with lage(verschiebe(x, Y0, z), drehe('y', w)):
        kasten((0, .10, 0), (1.7, .2, 1.1), .03, **DUNKEL); kasten((0, 1.15, -.16), (1.6, 1.95, .66), .05, **dict(BLAU, farbe='#3d5c68')); kasten((-.62, 1.15, .22), (.32, 1.95, .16), .03, **dict(BLAU, farbe='#3d5c68')); kasten((.62, 1.15, .22), (.32, 1.95, .16), .03, **dict(BLAU, farbe='#3d5c68'))
        kasten((0, .45, .22), (.94, .55, .16), .03, **GRAU); kasten((0, 1.98, .22), (.94, .30, .16), .03, **GRAU); kasten((0, 1.28, .175), (.92, 1.1, .02), .004, **dict(DUNKEL, farbe='#14181b')); kasten((0, 2.2, -.1), (1.75, .12, .95), .03, **ORANGE)
        for s in (-1, 1):
            schlauch([(s * .42, .75, .24), (s * .42, 1.80, .24)], .025, 7, **STAHL)
        with beweglich(f'zelle{k + 1}'):
            with lage(verschiebe(0, 1.27, .30)):
                dreh([(0, -.46), (.20, -.46), (.22, -.42), (.22, -.30), (.17, -.28), (.17, .28), (.22, .30), (.22, .42), (.20, .46), (0, .46)], 20, 36, **EISEN); dreh([(.172, -.27), (.178, -.27), (.178, .27), (.172, .27)], 20, **LICHT('#4fe3ff', 9, 1)); schlauch([(-.10, .46, 0), (-.10, .56, 0), (.10, .56, 0), (.10, .46, 0)], .018, 7, **ORANGE)
        with beweglich(f'aus{k + 1}'):
            kasten((.62, 1.75, .305), (.12, .12, .02), .004, **LICHT(ROT, 12, 1))
        with beweglich(f'an{k + 1}'):
            kasten((.62, 1.75, .305), (.12, .12, .02), .004, **LICHT('#5dff8a', 12, 1))
        kleber('ziffern', -.62, 1.7, .26, .10, .302); kleber('warnung', .0, .45, .5, .25, .302)
        with lage(verschiebe(.0, 2.26, -.1)):
            dreh([(.12, 0), (.12, .16), (.06, .2), (0, .2)], 12, 40, **LICHT(BERNSTEIN, 14, 1))
        block(0, -.05, 1.75, 1.05, 2.3)
    a = math.radians(w); nt.lampen.append(dict(art='POINT', ort=(x + math.sin(a) * .9, Y0 + 2.5, z + math.cos(a) * .9), ziel=(0, 0, 0), energy=110, shadow_soft_size=.1, color=(1, .66, .34), grp=1))


def pultfeld():
    """Funkpult unter dem Fenster"""
    kasten((0, 1.45, .0), (2.56, 2.9, .06), .01, 'h', **dict(CREME)); kasten((0, .42, .34), (2.3, .84, .62), .03, **GRAU)
    with lage(verschiebe(0, .92, .36), drehe('x', -72)):
        kasten((0, 0, 0), (2.3, .66, .07), .02, **DUNKEL); [kasten((-.95 + k * .14, -.15, .05), (.08, .08, .04), .012, 'h', **(LICHT(BERNSTEIN, 5, 1) if k in (2, 7, 8) else ORANGE if k % 4 == 0 else GRAU)) for k in range(14)]
        for k in range(4):
            with lage(verschiebe(-.8 + k * .28, .12, .04), drehe('x', 90)):
                dreh([(.06, 0), (.06, .04), (.05, .06), (0, .06)], 16, 40, **STAHL)
    bildschirm('start', -.62, 1.62, .84, .42, .10, .05)
    bildschirm('alarm', .46, 1.62, .84, .42, .10, .05, farbe='#c23318'); kasten((.95, 1.12, .4), (.07, .30, .07), .02, **DUNKEL); schlauch([(.95, 1.2, .42), (.9, 1.0, .55), (.8, .92, .6)], .012, 5, 3, **GUMMI)
    kleber('eiskarte', -.62, 2.25, .75, .50, .034); kleber('zettel2', .50, 2.25, .30, .40, .034)


def funkbude():
    x0, x1, z0, z1 = FUNK
    b = huette(x0, x1, z0, z1, Y0, {'-z': [feld_spinde, feld_kisten], '+z': ['fenster', feld_spinde], '+x': [feld_server, feld_kisten], '-x': ['tuer', pultfeld]}, dict(ORANGE, farbe='#8f4a24'), {(1, 1): 0, (2, 2): 0}, kraft=72, ton=(1, .72, .42)); BODEN.append(b)
    with lage(verschiebe(-19.6, Y0, 14.7), drehe('y', 90)):
        ofen()
    with lage(verschiebe(-17.2, Y0, 12.4), drehe('y', 60)):
        stuhl()
    with lage(verschiebe(-19.9, Y0 + 3.7, 12.0)):       # Antennen auf dem Dach
        schlauch([(0, 0, 0), (0, 4.8, 0)], .05, 8, **STAHL); [schlauch([(-.7 + k * .1, 2 + k * .7, 0), (.7 - k * .1, 2 + k * .7, 0)], .018, 6, **STAHL) for k in range(4)]
        dreh([(.07, 4.8), (.07, 4.95), (0, 5.0)], 10, 40, **LICHT(ROT, 18, 1))
        with lage(verschiebe(2.4, .0, 1.6), drehe('y', 40), drehe('x', 52)):
            dreh([(0, 0), (.5, .07), (.9, .26), (1.2, .52), (1.22, .54), (.9, .22), (.5, .03), (0, -.04)], 28, 40, **HELL); schlauch([(0, 0, 0), (0, .8, 0)], .018, 6, **STAHL)


def mast(x, z, w):
    y = float(GELAENDE(x, z)); a = math.radians(w)
    with lage(verschiebe(x, y, z), drehe('y', w)):
        kasten((0, .15, 0), (.9, .7, .9), .06, **BETON); schlauch([(0, .3, 0), (0, 8.2, 0)], .11, 10, **EISEN); kasten((0, 8.2, 0), (2.4, .14, .14), .02, **EISEN)
        for s in (-.8, 0, .8):
            with lage(verschiebe(s, 8.2, .18), drehe('x', 48)):
                kasten((0, 0, 0), (.66, .5, .22), .04, **DUNKEL); kasten((0, 0, .115), (.54, .38, .02), .008, **LICHT('#ffe6bd', 26, 1))
        block(0, 0, .9, .9, 6)
    nt.lampen.append(dict(art='SPOT', ort=(x + math.sin(a) * .6, y + 8.0, z + math.cos(a) * .6), ziel=(x + math.sin(a) * 11, 0, z + math.cos(a) * 11), energy=6200, spot_size=1.75, spot_blend=.65, shadow_soft_size=.22, color=(1, .84, .62), grp=1))


STEINE = [(22.8, 13.4, 1.5), (-8.6, 23.0, 1.3), (10.6, 23.6, 1.2), (-23.6, 4.0, 1.4), (17.4, 19.4, 1.2), (-21.4, 19.0, 1.5)]


def aufbauen():
    BODEN.clear(); FEST.clear(); R = random.Random(5); platte(); halle(); faehre(); prallwaende(); tank(); [zellenschrank(k) for k in range(3)]; funkbude(); kontrollturm(); zaunwand()
    for x, z, w in ((-16.4, -8.4, 62), (16.4, -12.6, -40), (16.0, 12.4, -128), (-12.0, 16.4, 144)):
        mast(x, z, w)
    with lage(auf(GELAENDE, 6.2, 24.6, -.05), drehe('y', 152)):
        raupe()
    for i, (x, z, r) in enumerate(STEINE):
        brocken(x, z, (r, r * R.uniform(.7, 1.)), GELAENDE, R.uniform(.95, 1.4), 4 if r > 1.7 else 3, saat=i + 170, eis=.8 if i % 4 == 1 else 0)
        for _ in range(3):
            a, d = R.uniform(0, 6.28), r * R.uniform(1.0, 1.5); brocken(x + math.cos(a) * d, z + math.sin(a) * d, r * R.uniform(.14, .32), GELAENDE, 1., 2, saat=R.random(), dichte=.5)
    for x, z, w, art, st in ((-20.4, -3.4, 80, 1, OLIV), (-3.6, 20.6, 15, 2, None), (19.6, -5.6, 30, 1, GRAU), (13.4, 17.8, -30, 0, None)):
        with lage(auf(GELAENDE, x, z, -.05), drehe('y', w)):
            stapel(art, st)
    with lage(auf(GELAENDE, -25.2, -6.4, -.05), drehe('y', 84)):
        container(5.8, stil=dict(BLAU, farbe='#4c6b6e'), schild='fracht')
    with lage(auf(GELAENDE, 19.6, -17.0, -.05), drehe('y', -28)):
        container(5.8, stil=ROSTROT, schild='fracht')
    for x, z, st in ((-14.4, 9.2, BLAU), (-13.8, 9.6, ORANGE), (17.6, -3.0, BLAU), (18.2, -3.5, ORANGE), (17.7, -3.9, BLAU), (-21.8, 9.4, GRAU)):
        with lage(auf(GELAENDE, x, z, .02), drehe('z', R.uniform(-3, 3))):
            tonne(st)
        block(x, z, .6, .6, .9)
    for x, z, w in ((-2.6, 20.8, 180), (-1.6, 25.6, 160), (14.6, 7.0 + 10.6, 90)):
        wegmarke(x, z, GELAENDE, w)
    n = 0
    while n < 70:
        x, z = R.uniform(-27, 27), R.uniform(-28, 28); r = math.hypot(x, z)
        if RP + 1 < r < 27 and in_feld(x, z, HALLE) > 1.5 and in_feld(x, z, (FUNK[0] - 1, FUNK[1] + 1, FUNK[2] - 1, FUNK[3] + 1)) > 0:
            n += 1; brocken(x, z, R.uniform(.05, .25), GELAENDE, .9, 1, saat=R.random(), tief=.15, dichte=.4)
    GELAENDE.bauen(); LICHTER.extend(nt.lampen); orte()


def INNEN(p):
    m = np.zeros(len(p), bool)
    for x0, x1, z0, z1, y0, y1 in nt.innen:
        m |= (p[:, 0] > x0) & (p[:, 0] < x1) & (p[:, 2] > z0) & (p[:, 2] < z1) & (p[:, 1] > y0) & (p[:, 1] < y1)
    return m


BODEN = []
PUNKTE = {}


def orte():
    p = lambda x, z, h=1.1: [round(float(x), 2), round(float(max(GELAENDE(x, z), Y0 if math.hypot(x, z) < RP or z < HALLE[3] and abs(x) < HALLE[1] else -9)) + h, 2), round(float(z), 2)]; a = math.radians(TANK[2]); vor = lambda k: p(ZELLEN[k][0] + math.sin(math.radians(ZELLEN[k][2])) * .75, ZELLEN[k][1] + math.cos(math.radians(ZELLEN[k][2])) * .75, 1.3)
    PUNKTE.update(start=p(1.4, 24.4, 0), blick=3, hallentor=p(KURBEL[0], KURBEL[1] + .42, 1.12), schiff=p(4.9, SCHIFF[1] + 3.75, 1.3), tank=p(TANK[0] - 2.35 * math.cos(a) + 1.0 * math.sin(a), TANK[1] + 2.35 * math.sin(a) + 1.0 * math.cos(a), .9), energie1=vor(0), energie2=vor(1), energie3=vor(2), funk=[FUNK[1] - 1.0, Y0 + 1.1, FUNK[2] + 3.9],
                  turm=p(-14.6, -8.6), kiste=p(KISTE[0] + .1, KISTE[1] + .75, .5), kistenort=[KISTE[0], KISTE[1], KISTE[2]], brut1=p(-24.4, -11.0, .1), brut2=p(25.0, -8.6, .1), brut3=p(-25.4, 1.4, .1), brut4=p(20.4, 17.8, .1), richtung=[z[2] for z in ZELLEN], waerme=[p(FUNK[0] + 2.6, FUNK[2] + 2.6)[::2]], zischen=[TANK[0] - 1.9, Y0 + .6, TANK[1] + 1.2], fernturm=[-70, 0, 170], dach=[i[:4] for i in nt.innen][:6],
                  fest=[[a, b, c, d, 'platte'] for a, b, c, d in [FUNK, HALLE]] + FEST, schiffsort=[SCHIFF[0], Y0, SCHIFF[1]], hallenlicht=[[x, Y0 + HH - .8, z] for z in (-14, -23) for x in (-6.5, 6.5)],
                  wege=[[0, 13.6], [-6, 7], [6, 7], [8, -4], [0, -6.6], [-8, -1.5], [19, 9.6], [-21, 1], [0, 19.6], [-5.6, -13], [6.6, -13], [22, -8]])


GRENZEN = [-28.6, 28.6, -28.4, 28.6]
TAFEL = 'eis'; PROBENRASTER = [1.6, 2., 1.6]; SPIEGEL = [[-29, 0, -30], [29, 9, 29]]; SONDE = [5, 3, 2]; LEITLICHT = [float(v) for v in SONNE * .5 + [0, .5, 0]]; DUNST = [.10, .115, .165, .012]; BELICHTUNG = 2.1; WEITE = 90; SCHNEE = .5
HIMMEL = [(-1, (.012, .018, .028)), (0, (.17, .16, .20)), (.10, (.12, .14, .21)), (.45, (.055, .085, .16)), (1, (.03, .055, .12))]
LICHTER = [dict(art='SUN', ort=tuple(SONNE * 50), ziel=(0, 0, 0), energy=1.9, angle=.05, color=(1, .52, .30))]
