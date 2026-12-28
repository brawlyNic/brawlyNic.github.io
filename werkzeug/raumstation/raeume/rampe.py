"""Startrampe von Nyx-1: runde Platte mit Rückkehrkapsel und Versorgungsturm, Prallwände als Deckung, Tank mit vereister Leitung, drei Zellenschränke, Funkbude. Arena für den Koloss."""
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

random.seed(53)
nt.leihen(gang, {'poster': 'poster'}); nt.leihen(labor)
SONNE = np.array([.62, .16, -.76]) / np.linalg.norm([.62, .16, -.76])
RP = 16.                                        # Radius der Platte
Y0 = .30
KAPSEL = (0., -3.)
FUNK = (-20.6, -15.4, 10.6, 15.8)
TANK = (20.2, 1.6, 10)                           # Mitte, Drehung
WAENDE = [(62, 11.2, 4.6), (120, 11.0, 5.0), (178, 11.4, 5.2), (238, 10.8, 4.8), (285, 11.6, 4.6), (346, 11.2, 5.0)]      # Prallwände: Winkel, Abstand, Länge
ZELLEN = [(-13.6, -7.4, 60), (10.4, -12.0, -40), (10.8, 11.6, -140)]      # Schränke: x, z, Blickrichtung der Tür
RAND = [(-8, -31), (4, -31.5), (15, -29), (24, -23), (29, -12), (29.5, 1), (28.5, 13), (24, 23), (15, 29), (6, 30.5), (-6, 30), (-17, 28), (-25, 21), (-29, 10), (-29.5, -3), (-27, -15), (-19, -25)]


def in_feld(x, z, f):
    return np.maximum(np.maximum(f[0] - x, x - f[1]), np.maximum(f[2] - z, z - f[3]))


def hoehe(x, z):
    r = np.hypot(x, z); h = .45 + fbm(eben(x, z, 10.), 4, 83) * .75 + fbm(eben(x, z, 3.), 3, 88) * .16 + 1.7 * stufe(23, 32, r)
    h = h + (Y0 - .07 - h) * stufe(RP + 3.2, RP - .2, r); d = in_feld(x, z, (FUNK[0] - .6, FUNK[1] + .6, FUNK[2] - .6, FUNK[3] + .6)); h = h + (Y0 - .04 - h) * stufe(1.8, .2, d)
    k, _ = strecke(x, z, (0, 15), (1.5, 26)); h = h - .16 * np.exp(-((np.abs(k - .95)) / .4) ** 2); return h


def anteile(x, z, y, ny):
    r = np.hypot(x, z); w = fbm(eben(x, z, 2.6), 4, 82); eis = stufe(.20, .55, fbm(eben(x, z, 7.), 3, 93)) * stufe(17, 20, r) * .9; k = np.hypot(x - KAPSEL[0], z - KAPSEL[1])
    russ = .7 * stufe(1.2, .3, in_feld(x, z, (13.5, 27, -20, -14)) + w * 2); return stufe(.44, .72, ny + w * .1) * (1 - .8 * eis), eis, np.maximum(russ, .9 * stufe(7, 3, k)), 0 * x


GELAENDE = Gelaende(-34, 34, -36, 35, hoehe, anteile, loch=lambda x, z: np.hypot(x / 1.02, z) > 33.6)
BETON = dict(kind='weich', farbe='#6b6d6c', rau=.88)


def platte():
    """Runde Startplatte aus Stahltafeln, mit Leuchtring und Warnkante"""
    R = random.Random(3); m = 2.0; n = 8
    for i in range(-n, n):
        for j in range(-n, n):
            x, z = (i + .5) * m, (j + .5) * m
            if max(math.hypot(x + a * m / 2, z + b * m / 2) for a in (-1, 1) for b in (-1, 1)) > RP - .9 or math.hypot(x - KAPSEL[0], z - KAPSEL[1]) < 2.2:
                continue
            with lage(verschiebe(x, Y0 - .035 + R.uniform(-.006, .006), z), drehe('x', R.uniform(-.3, .3))):
                kasten((0, 0, 0), (m - .04, .07, m - .04), .012, 'u', **dict(PLATTE, farbe=R.choice(['#5d6466', '#686f71', '#545b5e', '#636a69'])))
    for a in range(36):                         # Rand: Ringstücke, jedes zweite gelb
        w0, w1 = a * math.pi / 18, (a + 1) * math.pi / 18; e = [(math.cos(w) * r, math.sin(w) * r) for w, r in ((w0, RP - 2.4), (w1, RP - 2.4), (w1, RP), (w0, RP))]; st = dict(PLATTE, farbe='#4c5356')
        o = [np.array([x, Y0 - .045, z]) for x, z in e]; flaeche(o[0], o[1], o[2], o[3], **st); f = [np.array([math.cos(w) * r, Y0 + y, math.sin(w) * r]) for w, r, y in ((w0, RP - .55, .0), (w1, RP - .55, .0), (w1, RP + .05, .0), (w0, RP + .05, .0), (w0, RP + .3, -.4), (w1, RP + .3, -.4))]
        g = dict(GELB, rau=.7) if a % 2 else dict(DUNKEL, rau=.7); flaeche(f[0], f[1], f[2], f[3], **g); flaeche(f[3], f[2], f[5], f[4], **dict(BETON, dichte=.4))
        if a % 3 == 0:
            w = (w0 + w1) / 2
            with lage(verschiebe(math.cos(w) * (RP - .9), Y0, math.sin(w) * (RP - .9))):
                dreh([(.13, -.05), (.13, .02), (.10, .05), (0, .05)], 14, 40, **LICHT('#ffb257', 9, 1))
    for r, b in ((5.6, .16), (8.4, .10)):       # Zielkreise
        dreh([(r, Y0 + .012), (r + b, Y0 + .012)][::-1], 72, **dict(ORANGE, rau=.7, dichte=.3))
    s = 3
    for z in range(-15, 16, s):                 # Boden in Streifen
        k = math.sqrt(max(0, RP * RP - max(abs(z), abs(z + s)) ** 2))
        if k > 1:
            FEST.append([-k, k, z, z + s, 'platte'])


FEST = []


def bein(w):
    with lage(drehe('y', w)):
        schlauch([(1.5, 1.35, 0), (2.7, .25, 0)], .09, 10, **STAHL); schlauch([(1.5, .75, 0), (2.62, .3, 0)], .055, 8, **EISEN); dreh_teller(2.75)


def dreh_teller(x):
    with lage(verschiebe(x, 0, 0)):
        dreh([(.42, 0), (.42, .05), (.2, .14), (.1, .3), (0, .3)], 18, 40, **GRAU)


def kapsel():
    """Rückkehrkapsel auf ihrem Startring. Luke zur Funkbude hin (+z), drinnen drei Sitze"""
    x, z = KAPSEL; T_ = dict(HELL, farbe='#b9b3a4')
    with lage(verschiebe(x, Y0, z)):
        dreh([(2.35, -.3), (2.35, .0), (2.25, .06), (0, .06)][::1], 36, 30, **DUNKEL)
        for w in (45, 135, 225, 315):
            bein(w)
        dreh([(.9, .30), (1.55, .42), (1.85, .55), (1.9, .62), (1.9, 1.25), (1.86, 1.30)], 40, 30, **EISEN)            # Antriebsring
        for k in range(4):                      # Triebwerke
            a = k * math.pi / 2 + .4
            with lage(verschiebe(math.cos(a) * .85, 0, math.sin(a) * .85)):
                dreh([(.14, .55), (.18, .45), (.30, .22), (.36, .12)][::-1], 18, 50, **KUPFER); dreh([(0, .5), (.14, .5)][::-1], 14, **DUNKEL)
        for k in range(12):
            with lage(drehe('y', k * 30 + 12)):
                kasten((1.9, .95, 0), (.06, .5, .24), .012, **(ORANGE if k % 3 == 0 else GRAU))
        # Zelle: Kegelmantel in Feldern, vorn Öffnung für die Luke
        prof = [(2.05, 1.30), (2.12, 1.40), (2.10, 1.62), (1.72, 2.75), (1.22, 3.85), (1.02, 4.12), (.95, 4.18)]; n = 24
        for k in range(n):
            w0, w1 = k / n * 2 * math.pi, (k + 1) / n * 2 * math.pi; m = math.degrees((w0 + w1) / 2) % 360; luke = 68 < m < 112
            for i, ((r0, y0), (r1, y1)) in enumerate(zip(prof, prof[1:])):
                if luke and i == 2:
                    continue
                q = [np.array([math.cos(w) * r, y, math.sin(w) * r]) for w, r, y in ((w1, r0, y0), (w0, r0, y0), (w0, r1, y1), (w1, r1, y1))]; flaeche(*q, **(ORANGE if i == 1 and k % 6 in (0, 1) else DUNKEL if i in (0, 5) else dict(T_, farbe=['#b9b3a4', '#aea899', '#c2bcad'][(k // 2 + i) % 3])))
        dreh([(.95, 4.18), (.9, 4.3), (.62, 4.42), (.6, 4.75), (.5, 4.86), (0, 4.9)], 24, 36, **ORANGE)
        for k in (1, 2, 4, 5):                  # Bullaugen
            a = math.radians(90 + k * 60)
            with lage(verschiebe(math.cos(a) * 1.60, 3.0, math.sin(a) * 1.60), drehe('y', 90 - math.degrees(a)), drehe('x', -19)):
                dreh_ring(.27); kasten((0, 0, .015), (.40, .40, .02), .008, **LICHT('#ffc98a', 6, 1))
        # Innenraum
        dreh([(1.75, 1.42), (1.70, 1.6), (1.45, 2.75), (.9, 3.95), (0, 4.0)][::-1], 24, 40, **dict(CREME, dichte=.5)); dreh([(1.75, 1.42), (0, 1.42)], 24, **dict(DUNKEL, dichte=.4))
        for a in (-.72, 0, .72):
            with lage(verschiebe(a, 1.44, -.55), drehe('y', -a * 18)):
                kasten((0, .22, .1), (.5, .12, .5), .04, **SENF); kasten((0, .62, -.2), (.5, .8, .12), .04, **SENF); kasten((0, .12, .05), (.4, .2, .4), .03, **DUNKEL)
        with lage(verschiebe(0, 2.85, -.72), drehe('x', 24)):
            kasten((0, 0, 0), (1.3, .4, .08), .02, **DUNKEL); bildschirm('leben', -.32, .0, .5, .26, .045, .02)
            with beweglich('nav'):
                kasten((.30, 0, .07), (.34, .24, .07), .015, **GRAU); kasten((.30, .03, .108), (.24, .10, .01), .004, **LICHT('#5dff8a', 9, 1))
        for s in (-1, 1):                       # Lukenrahmen und offene Luke
            schlauch([(s * .80, 1.52, 1.98), (s * .70, 2.80, 1.55)], .06, 8, **ORANGE)
        schlauch([(-.80, 1.52, 1.98), (.80, 1.52, 1.98)], .06, 8, **ORANGE); schlauch([(-.70, 2.80, 1.55), (.70, 2.80, 1.55)], .06, 8, **ORANGE)
        with lage(verschiebe(-.86, 1.5, 1.96)), beweglich('luke', punkt=(0, 0, 0)):
            with lage(drehe('y', -112), drehe('x', -19)):
                kasten((.76, .66, 0), (1.46, 1.36, .12), .05, **T_); kasten((.76, .66, .07), (1.1, .9, .03), .012, 'h', **ORANGE); kasten((.76, .8, .10), (.34, .34, .02), .008, **LICHT('#ffc98a', 4, 1))
        for h in range(5):                      # Trittleiter
            kasten((0, .22 + h * .26, 2.98 - h * .19), (1.0, .05, .24), .012, **PLATTE)
        for s in (-.52, .52):
            schlauch([(s, .05, 3.1), (s, 1.4, 2.12)], .03, 8, **GELB); schlauch([(s, 1.05, 3.0), (s, 2.2, 2.16)], .022, 7, **GELB); schlauch([(s, .05, 3.0), (s, 1.05, 3.0)], .022, 7, **GELB)
        with lage(verschiebe(0, 0, 0), drehe('y', 118)):
            with lage(verschiebe(0, 2.1, 1.93), drehe('x', -19)):
                kleber('nyx1', 0, .1, 1.3, .32, .03)
        block(0, 0, 4.0, 4.0, 5); block(0, 2.6, 1.2, 1.2, 1.6)
        nt.lampen.append(dict(art='POINT', ort=(x, Y0 + 3.4, z + .1), ziel=(0, 0, 0), energy=70, shadow_soft_size=.15, color=(1, .72, .42), grp=1))
        for w in (45, 165, 285):
            a = math.radians(w); nt.lampen.append(dict(art='POINT', ort=(x + math.cos(a) * 2.9, Y0 + .3, z + math.sin(a) * 2.9), ziel=(0, 0, 0), energy=60, shadow_soft_size=.08, color=(1, .62, .30), grp=1))
            with lage(verschiebe(math.cos(a) * 2.9, .06, math.sin(a) * 2.9)):
                kasten((0, 0, 0), (.3, .12, .3), .03, **DUNKEL); kasten((0, .07, 0), (.2, .02, .2), .005, **LICHT('#ffa84e', 14, 1))


def dreh_ring(r):
    schlauch([(math.cos(a) * r, math.sin(a) * r, .02) for a in np.linspace(0, 2 * math.pi, 21)], .05, 7, **EISEN)


def versorgungsturm():
    """Gitterturm hinter der Kapsel mit Arm und Nabelleitung"""
    x, z = KAPSEL[0] - .4, KAPSEL[1] - 5.4; h = 10.4
    with lage(verschiebe(x, Y0, z)):
        for a in (-.8, .8):
            for b in (-.8, .8):
                kasten((a, h / 2, b), (.16, h, .16), .02, **dict(GELB, farbe='#a8611f')); kasten((a, .12, b), (.5, .24, .5), .04, **BETON)
        n = 5
        for k in range(n):
            y0, y1 = k * h / n + .2, (k + 1) * h / n
            for (a, b), (c, d) in (((-.8, -.8), (.8, -.8)), ((.8, -.8), (.8, .8)), ((.8, .8), (-.8, .8)), ((-.8, .8), (-.8, -.8))):
                schlauch([(a, y0, b), (c, y1, d)], .035, 6, **EISEN); schlauch([(a, y1, b), (c, y1, d)], .045, 6, **EISEN)
        for k in range(1, 26):
            kasten((.0, k * .4, .86), (.5, .035, .05), .008, **STAHL)
        with lage(verschiebe(0, 4.55, 0)):      # Arm
            kasten((.35, 0, 2.5), (.5, .12, 4.2), .02, **GRAU); [schlauch([(s, 0, .8), (s, .75, 1.6 + .2), (s, .75, 3.6), (s, .05, 4.5)], .035, 7, **dict(GELB, farbe='#a8611f')) for s in (.12, .58)]
        for i, r in enumerate((.07, .05, .04)):
            schlauch([(.2 + i * .14, 0.2, .9), (.2 + i * .14, 4.3, .95), (.2 + i * .14, 4.42, 2.6), (.2 + i * .14, 4.1, 3.6), (.15 + i * .12, 3.2, 3.95)], r, 8, 4, **(ORANGE if i == 0 else GUMMI))
        dreh([(.12, h), (.12, h + .25), (.06, h + .32), (0, h + .32)], 12, 40, **LICHT(ROT, 22, 1)); block(0, 0, 2., 2., 9)
        for s in (-1, 1):
            with lage(verschiebe(s * .9, h - .6, .9), drehe('y', s * 28), drehe('x', 42)):
                kasten((0, 0, 0), (.7, .45, .22), .04, **DUNKEL); kasten((0, 0, .115), (.58, .34, .02), .008, **LICHT('#ffe6bd', 28, 1))
            nt.lampen.append(dict(art='SPOT', ort=(x + s * 1.2, Y0 + h - .75, z + 1.4), ziel=(x + s * 7, 0, z + 11), energy=5200, spot_size=1.5, spot_blend=.6, shadow_soft_size=.2, color=(1, .82, .58), grp=1))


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
                kleber('russ', -.3, .2, 2.0, 2.0, .001); kleber('bohr3', l * .24, .45, 1.2, .48, .002)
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
    a = math.radians(w); p = np.array([x - 2.0 * math.cos(a) + .8 * math.sin(a), 0, z + 2.0 * math.sin(a) + .8 * math.cos(a)]); q = [(p[0], p[2]), (17.4, 3.4), (15.5, 2.2), (11.0, .2), (6.0, -2.0), (2.2, -2.8)]; c, _ = weich(q, .5)
    for d, r, st in ((0, .075, STAHL), (.24, .04, GUMMI)):       # Leitung zur Kapsel, liegt unter Schutzblechen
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
    bildschirm('leben', -.62, 1.62, .84, .42, .10, .05)
    bildschirm('alarm', .46, 1.62, .84, .42, .10, .05, farbe='#c23318'); kasten((.95, 1.12, .4), (.07, .30, .07), .02, **DUNKEL); schlauch([(.95, 1.2, .42), (.9, 1.0, .55), (.8, .92, .6)], .012, 5, 3, **GUMMI)
    kleber('lkarte', -.62, 2.25, .75, .50, .034); kleber('poster', .50, 2.25, .45, .34, .034)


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


STEINE = [(-22.6, -9.4, 1.9), (22.8, 13.4, 1.8), (-8.6, 23.0, 1.6), (10.6, 23.6, 1.5), (-23.6, 4.0, 1.6), (24.6, -12.2, 1.9), (6.0, -25.2, 1.7), (-13.6, -21.0, 1.8), (17.4, 19.4, 1.4), (-21.4, 19.0, 1.7), (15.8, -22.4, 1.6)]


def aufbauen():
    BODEN.clear(); FEST.clear(); R = random.Random(5); platte(); kapsel(); versorgungsturm(); prallwaende(); tank(); [zellenschrank(k) for k in range(3)]; funkbude()
    for x, z, w in ((-12.6, -14.6, 40), (15.2, -9.4, -58), (16.0, 12.4, -128), (-12.0, 16.4, 144)):
        mast(x, z, w)
    with lage(auf(GELAENDE, 6.2, 24.6, -.05), drehe('y', 152)):
        raupe()
    for i, (x, z, r) in enumerate(STEINE):
        brocken(x, z, (r, r * R.uniform(.7, 1.)), GELAENDE, R.uniform(.95, 1.4), 4 if r > 1.7 else 3, saat=i + 170, eis=.8 if i % 4 == 1 else 0)
        for _ in range(3):
            a, d = R.uniform(0, 6.28), r * R.uniform(1.0, 1.5); brocken(x + math.cos(a) * d, z + math.sin(a) * d, r * R.uniform(.14, .32), GELAENDE, 1., 2, saat=R.random(), dichte=.5)
    basalt(-24.6, -15.4, 4.0, 5.0, lambda u, v: 5.2 - 3.2 * (u + 1) / 2, GELAENDE, 0, saat=5); basalt(25.4, 6.6 + 1.6, 4.0, 5.0, lambda u, v: 2.0 + 3.2 * (u + 1) / 2, GELAENDE, 0, saat=9)
    for x, z, w, art, st in ((-20.4, -3.4, 80, 1, OLIV), (-3.6, 20.6, 15, 2, None), (19.6, -5.6, 30, 1, GRAU), (13.4, 17.8, -30, 0, None)):
        with lage(auf(GELAENDE, x, z, -.05), drehe('y', w)):
            stapel(art, st)
    with lage(auf(GELAENDE, -19.2, -15.2, -.05), drehe('y', 48)):
        container(5.8, stil=dict(BLAU, farbe='#4c6b6e'), schild='nyx1')
    with lage(auf(GELAENDE, 19.6, -17.0, -.05), drehe('y', -28)):
        container(5.8, stil=ROSTROT, schild='nyx1')
    for x, z, st in ((-14.4, 9.2, BLAU), (-13.8, 9.6, ORANGE), (17.6, -3.0, BLAU), (18.2, -3.5, ORANGE), (17.7, -3.9, BLAU), (-21.8, 9.4, GRAU)):
        with lage(auf(GELAENDE, x, z, .02), drehe('z', R.uniform(-3, 3))):
            tonne(st)
        block(x, z, .6, .6, .9)
    for x, z, w in ((-2.6, 20.8, 180), (-1.6, 25.6, 160), (14.6, 7.0 + 10.6, 90)):
        wegmarke(x, z, GELAENDE, w)
    felswand(RAND, 6.6, GELAENDE, .34, 1.0, lambda P: stufe(.3, .7, fbm(P / [6., 9., 6.], 3, 61)) * .95, zu=True, saat=95, schritt=.6)
    n = 0
    while n < 70:
        x, z = R.uniform(-27, 27), R.uniform(-28, 28); r = math.hypot(x, z)
        if RP + 1 < r < 27 and in_feld(x, z, (FUNK[0] - 1, FUNK[1] + 1, FUNK[2] - 1, FUNK[3] + 1)) > 0:
            n += 1; brocken(x, z, R.uniform(.05, .25), GELAENDE, .9, 1, saat=R.random(), tief=.15, dichte=.4)
    GELAENDE.bauen(); LICHTER.extend(nt.lampen); orte()


def INNEN(p):
    m = (np.hypot(p[:, 0] - KAPSEL[0], p[:, 2] - KAPSEL[1]) < 1.9) & (p[:, 1] > Y0 + 1.4) & (p[:, 1] < Y0 + 4.05) | (np.hypot(p[:, 0] - KAPSEL[0], p[:, 2] - KAPSEL[1]) < 7.5) & (p[:, 1] < Y0 + .1)
    for x0, x1, z0, z1, y0, y1 in nt.innen:
        m |= (p[:, 0] > x0) & (p[:, 0] < x1) & (p[:, 2] > z0) & (p[:, 2] < z1) & (p[:, 1] > y0) & (p[:, 1] < y1)
    return m


BODEN = []
PUNKTE = {}


def orte():
    p = lambda x, z, h=1.1: [round(float(x), 2), round(float(max(GELAENDE(x, z), Y0 if math.hypot(x, z) < RP else -9)) + h, 2), round(float(z), 2)]; a = math.radians(TANK[2]); vor = lambda k: p(ZELLEN[k][0] + math.sin(math.radians(ZELLEN[k][2])) * .75, ZELLEN[k][1] + math.cos(math.radians(ZELLEN[k][2])) * .75, 1.3)
    PUNKTE.update(start=p(1.4, 24.4, 0), blick=3, kapsel=p(KAPSEL[0], KAPSEL[1] + 3.4, 1.4), tank=p(TANK[0] - 2.35 * math.cos(a) + 1.0 * math.sin(a), TANK[1] + 2.35 * math.sin(a) + 1.0 * math.cos(a), .9), energie1=vor(0), energie2=vor(1), energie3=vor(2), funk=[FUNK[1] - 1.0, Y0 + 1.1, FUNK[2] + 3.9],
                  brut1=p(-3.0, -22.6, .1), brut2=p(23.0, -5.6, .1), brut3=p(-24.0, -.6, .1), brut4=p(18.4, 15.8, .1), richtung=[z[2] for z in ZELLEN], waerme=[p(FUNK[0] + 2.6, FUNK[2] + 2.6)[::2]], dampf=[KAPSEL[0], Y0 + .2, KAPSEL[1] + .4], turm=[-70, 0, 170], dach=[i[:4] for i in nt.innen][:6], fest=[[a, b, c, d, 'platte'] for a, b, c, d in [FUNK]] + FEST,
                  wege=[[0, 13.6], [-6, 7], [6, 7], [8, -4], [4, -14], [-6, -13.6], [-8, -1.5], [19, 9.6], [-19, -8], [0, 19.6], [0, -20]])


GRENZEN = [-28, 28, -29.5, 28.5]
SPIEGEL = [[-29, 0, -30], [29, 9, 29]]; SONDE = [5, 3, 5]; LEITLICHT = [float(v) for v in SONNE * .5 + [0, .5, 0]]; DUNST = [.10, .115, .165, .012]; BELICHTUNG = 2.1; WEITE = 90; SCHNEE = .5
HIMMEL = [(-1, (.012, .018, .028)), (0, (.17, .16, .20)), (.10, (.12, .14, .21)), (.45, (.055, .085, .16)), (1, (.03, .055, .12))]
LICHTER = [dict(art='SUN', ort=tuple(SONNE * 50), ziel=(0, 0, 0), energy=1.9, angle=.05, color=(1, .52, .30))]
