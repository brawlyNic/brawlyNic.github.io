"""Bohrlager Nyx-1: vier beheizte Hütten um einen verschneiten Hof, Bohrturm über dem Loch, Generator, Schneeraupe. Bleche und Fels sind sicher, im Schnee wohnt der Gräber."""
import math
import random
import numpy as np
import geo
from geo import *
from bauteile import *
from gelaende import *
import nyxteile as nt
from nyxteile import wegmarke, rucksack, seilrolle, auf, huette, ofen, HH
import gang
import labor

random.seed(19)
nt.leihen(gang, {'poster': 'poster'}); nt.leihen(labor)
SONNE = np.array([-.72, .36, .42]) / np.linalg.norm([-.72, .36, .42])
Y0 = .16
WOHN, LABOR, WERK, FALK = (-17.2, -12., -4., 9.), (-15.0, -9.8, -20.8, -13.), (9.5, 17.3, -19., -11.2), (11.2, 16.4, 13., 20.8)
GEN = (14., 18.4, .2, 5.4)
TURM = (0., -19.8)
STEGE = [(-8.6, -6.4, -11.4, 20.5), (-11.9, 13.6, -11.2, -9.2), (-6.4, 9.6, 10.6, 12.6), (9.4, 11.0, -9.2, 18.6), (-11.4, -8.6, 1.4, 3.6), (11.0, 13.8, 1.8, 3.8), (-2.2, 2.2, -14.6, -11.2)]
FELD = [(WOHN[0] - 1.2, WOHN[1] + .6, WOHN[2] - .6, WOHN[3] + .6), (LABOR[0] - .6, LABOR[1] + .6, LABOR[2] - .6, LABOR[3] + .6), (WERK[0] - .6, WERK[1] + .6, WERK[2] - .6, WERK[3] + .6), (FALK[0] - .6, FALK[1] + .6, FALK[2] - .6, FALK[3] + .6), GEN, (TURM[0] - 4.4, TURM[0] + 4.4, TURM[1] - 4.4, TURM[1] + 5.2)]
RAND = [(-9, -29.5), (4, -28.5), (15, -27), (24, -22), (27.5, -11), (26, 1), (27.5, 12), (24, 23), (14, 29), (2, 28), (-10, 29.5), (-20, 25), (-26.5, 15), (-25.5, 2), (-27, -10), (-22, -23)]
KOJEN = random.Random(5)


def in_feld(x, z, f):
    return np.maximum(np.maximum(f[0] - x, x - f[1]), np.maximum(f[2] - z, z - f[3]))


def hoehe(x, z):
    h = .35 + fbm(eben(x, z, 11.), 4, 23) * .75 + fbm(eben(x, z, 3.2), 3, 28) * .16 + 1.6 * stufe(20, 29, np.hypot(x, z * .95)); h = h * (1 - .35 * stufe(12, 6, np.hypot(x - 2, z - 1)))
    for f in STEGE:
        h = h + (.02 - h) * stufe(1.5, .2, in_feld(x, z, f))
    for f in FELD:
        h = h + (.0 - h) * stufe(1.9, .3, in_feld(x, z, f))
    return h


def anteile(x, z, y, ny):
    w = fbm(eben(x, z, 2.2), 4, 52); fels = stufe(3.2, 1.6, in_feld(x, z, FELD[5]) + w * 1.2) * .8; spur = stufe(1.5, .6, np.abs(np.hypot(x + 2.5, z - 34) - 15.5) + w * .5) * .0; eis = stufe(1.0, 1.4, fbm(eben(x, z, 8.), 3, 71)) * .9
    russ = np.maximum(.8 * stufe(3.4, .8, np.hypot(x - 18.6, z - 2.8) + w * 1.4), .55 * stufe(4.5, 1.2, np.hypot(x, z + 19.8) + w * 2)); g = .9 * stufe(3.6, 1.6, np.hypot(x - TURM[0], z - TURM[1]) + w * 1.8)
    return np.clip(stufe(.44, .72, ny + w * .10) * (1 - .7 * eis) - fels - spur, 0, 1), eis, russ, g


GELAENDE = Gelaende(-32, 32, -34, 34, hoehe, anteile)
T = lambda f, *a, **k: (lambda: f(*a, **k))


# ---------- Hütten ----------
def innenwand(bild=None):
    def f():
        feld_holz(True, bild, 0)
    return f


def feld_karten():
    feld_glatt(); kasten((0, 2.05, .1), (2.3, 1.2, .03), .01, 'h', **HOLZ); kleber('lkarte', -.35, 2.05, 1.5, 1.0, .1165, 1); kleber('wort', .8, 2.15, .42, .5, .1165, -4)


def feld_belegschaft():
    feld_glatt(); kasten((0, 2.05, .1), (1.6, 1.2, .03), .01, 'h', **HOLZ); kleber('leute', -.3, 2.08, .68, .9, .1165, 2); kleber('klein2', .5, 2.3, .4, .1, .1165)


def werkbank():
    kasten((0, .88, .4), (2.5, .07, .78), .015, **HOLZ); kasten((0, .3, .4), (2.3, .04, .6), .01, **DUNKEL)
    for x in (-1.1, 1.1):
        for z in (.1, .7):
            kasten((x, .44, z), (.08, .86, .08), .01, **EISEN)
    kasten((0, 1.9, .03), (2.5, 1.1, .04), .01, 'h', **GRAU); R = random.Random(4)
    for k in range(9):
        x = -1.05 + k * .26; h = R.uniform(.25, .6); kasten((x, 2.1 - h / 2 + .2, .07), (R.uniform(.03, .07), h, .03), .008, **R.choice([STAHL, EISEN, ORANGE])); kasten((x, 2.32 - h, .07), (.10, .08, .04), .012, **R.choice([ORANGE, DUNKEL, STAHL]))
    kasten((0, 2.62, .3), (2.0, .06, .16), .012, **DUNKEL); kasten((0, 2.585, .3), (1.8, .015, .1), .004, **LICHT('#ffe0b0', 11, 1)); block(0, .4, 2.5, .85, .95)


def wohnmodul():
    x0, x1, z0, z1 = WOHN
    b = huette(x0, x1, z0, z1, Y0, {'+z': [gang.kueche, gang.getraenke], '-z': [feld_belegschaft, innenwand('poster')], '-x': [innenwand(), 'fenster', 'tuer', 'fenster', feld_spinde],
                                    '+x': [('n', T(feld_kojen, 2, (.0, .6), (True, False))), ('n', T(feld_kojen, 5, (.8, .2), (False, True))), ('n', T(feld_kojen, 9, (1, 0.), (False, True))), innenwand(), feld_kisten]}, ORANGE, {(1, 1): 0, (2, 4): 0, (1, 7): 0}, tief={'+x': 1.2})
    BODEN.append(b)
    with lage(verschiebe(-14.4, Y0, -.9), drehe('y', 90)):
        gang.tisch(1)                           # gedeckt für sieben, einer hat gegessen
    with lage(verschiebe(-14.4, Y0 + .84, -.4)):
        R = random.Random(6)
        for k in range(9):
            with lage(verschiebe(R.uniform(-.3, .3), 0, R.uniform(-.9, .4))):
                dreh([(0, 0), (.04, 0), (.04, .105), (.036, .108), (0, .10)], 12, 40, **R.choice([STAHL, dict(ORANGE), STAHL]))
    gang.haengelampe(-14.4, Y0 - .9, .0) if False else None
    with lage(verschiebe(-15.6, Y0, 5.9)):
        gang.teppich(-1.2, 1.4, -1.6, 1.0, dict(STOFF, farbe='#5a3a30'))
    for x, z, w in ((-13.0, 8.2, 30), (-13.6, 8.4, -20)):
        with lage(verschiebe(x, Y0, z), drehe('y', w)):
            rucksack(dict(STOFF, farbe=random.choice(['#39505a', '#6b3a34'])))


def labor_():
    x0, x1, z0, z1 = LABOR
    b = huette(x0, x1, z0, z1, Y0, {'+z': [labor.vitrine, T(labor.feld_klinik, 'probe')], '-z': ['tuer', T(labor.feld_klinik)], '-x': [T(labor.feld_klinik, 'befund'), 'fenster', feld_tanks], '+x': [T(labor.feld_klinik), feld_server, T(labor.feld_klinik)]}, dict(HELL, farbe='#a9ada4'), {(1, 1): 0, (2, 4): 0}, dict(PLATTE, farbe='#7b8380'), ton=(1, .86, .68))
    BODEN.append(b)
    with lage(verschiebe(-12.5 - 2.2, Y0, -16.9 + 3.3)):
        labor.analyse()
    with lage(verschiebe(-14.2, Y0, -15.0)):    # Bohrkerne im Gestell
        for k in range(3):
            kasten((0, .25 + k * .5, 0), (.5, .04, 1.9), .01, **STAHL)
            for i in range(4):
                schlauch([(-.16 + i * .11, .32 + k * .5, -.85), (-.16 + i * .11, .32 + k * .5, .85)], .05, 10, enden=True, kind='lack', farbe='#8fb2bd' if (i + k) % 4 else '#3a1f2c', rau=.15)
        for z in (-.9, .9):
            kasten((0, .7, z), (.5, 1.4, .05), .01, **GRAU)
        block(0, 0, .55, 1.9, 1.4)


def werkstatt():
    x0, x1, z0, z1 = WERK; F = dict(BLAU, farbe='#3c5a66')
    b = huette(x0, x1, z0, z1, Y0, {'+z': [feld_rohre, werkbank, feld_kisten], '-x': [feld_spinde, feld_offen, 'fenster'], '+x': [feld_tanks, werkbank, feld_konsole], '-z': [feld_glatt, None, None]}, F, {(1, 1): 0, (4, 1): 0, (2, 4): 0}, dict(PLATTE, farbe='#5c5f5e'), kraft=95)
    BODEN.append(b)
    with lage(verschiebe(0, Y0, 0)):            # Rolltor, halb oben
        for x in (x0 - .2, x0 + 5.2):
            kasten((x, HH / 2, z1 + .3), (.36, HH, .5), .03, **GELB); block(x, z1 + .25, .4, .6, 9)
        kasten((x0 + 2.5, HH - .16, z1 + .28), (5.1, .62, .5), .04, **GRAU)
        for k in range(4):
            kasten((x0 + 2.5, HH - .55 - k * .11, z1 + .22), (4.9, .10, .05), .01, **STAHL)
        with lage(verschiebe(x0 + 2.5, HH + .18, z1 + .56)):
            kleber('streifen', 0, -.42, 4.8, .22, .002)
    with lage(verschiebe(15.1, Y0, -14.6), drehe('y', 200)):
        stapler()
    # Echolot auf dem Schlitten
    with lage(verschiebe(12.0, Y0, -15.3), drehe('y', 24)):
        for s in (-1, 1):
            schlauch([(s * .4, .06, -.9), (s * .4, .06, .7), (s * .4, .22, .95)], .03, 8, 3, **ORANGE)
        kasten((0, .2, -.1), (.9, .06, 1.5), .015, **DUNKEL); kasten((0, .42, -.45), (.7, .4, .6), .04, **OLIV); kleber('klein3', 0, .45, .4, .1, -.1495)
        with beweglich('schall'):
            with lage(verschiebe(0, .42, .35), drehe('x', 62)):
                dreh([(.06, -.3), (.09, -.28), (.10, 0), (.16, .12), (.30, .26), (.31, .27), (.27, .25), (.13, .1), (0, .06)], 26, 40, **STAHL); dreh([(.305, .24), (.325, .24), (.325, .28), (.305, .28)], 26, **ORANGE); kasten((0, -.16, -.12), (.1, .3, .12), .02, **DUNKEL)
        block(0, -.05, 1.0, 1.7, .9)


def falk():
    x0, x1, z0, z1 = FALK
    b = huette(x0, x1, z0, z1, Y0, {'+z': [feld_karten, innenwand()], '-z': [innenwand(), feld_kisten], '-x': [feld_server, 'fenster', innenwand('poster')], '+x': [innenwand(), 'tuer', feld_spinde]}, dict(ROSTROT, farbe='#7c3a28'), {(1, 1): 0, (2, 4): 0}, kraft=62, ton=(1, .68, .38))
    BODEN.append(b); zt = z1 - 1.5 * B_
    with lage(verschiebe(x0 - .42, Y0, zt)), beweglich('falktuer', (0, 0, 1.42)):      # Schiebetür mit Sehschlitz
        kasten((0, 1.1, 0), (.10, 2.2, 1.44), .02, **dict(GRAU, farbe='#4c5559')); kasten((-.06, .7, 0), (.04, .9, 1.1), .012, **ORANGE); kasten((-.06, 1.62, 0), (.03, .13, .5), .01, kind='lack', farbe='#0a0d10', rau=.1); kasten((-.09, 1.1, .5), (.06, .4, .06), .015, **STAHL)
        for y in (.3, 1.9):
            kasten((-.07, y, 0), (.04, .08, 1.3), .01, **DUNKEL)
        with lage(wandrahmen(-.05, 0, '-x')):
            kleber('krallen', .2, 1.3, .9, .9, .041, 20)
    block(x0 - .3, zt, .5, 1.5, 3, name='falktuer')
    with lage(verschiebe(15.7, Y0, 18.9), drehe('y', -90)):
        ofen(); kleber('pruefer', -.12, 1.05, .34, .15, .3165)
    with lage(verschiebe(13.4, Y0, 14.35), drehe('y', 4)):
        kasten((0, .76, 0), (1.7, .06, .8), .015, **HOLZ); block(0, 0, 1.7, .8, .8)
        for x in (-.75, .75):
            kasten((x, .37, 0), (.06, .74, .7), .01, **DUNKEL)
        with lage(verschiebe(-.2, .795, .05), drehe('x', -90)):
            kasten((0, 0, 0), (.9, .6, .006), 0, 'h', **CREME); kleber('lkarte', 0, 0, .86, .56, .0042)
        for k in range(3):
            with lage(verschiebe(.55, .79, -.2 + k * .16)):
                dreh([(0, 0), (.04, 0), (.04, .105), (0, .105)], 12, 40, **(STAHL if k else ORANGE))
        with lage(verschiebe(.72, .79, .25)):
            dreh([(.05, 0), (.06, .02), (.06, .14), (.03, .18), (0, .18)], 12, 40, **LICHT('#ffb060', 5, 1))
    with lage(verschiebe(12.2, Y0, 19.7), drehe('y', 90)):
        labor.bett(True)
    with lage(verschiebe(14.4, Y0, 17.4), drehe('y', 120)):
        stuhl()
    with lage(verschiebe(12.1, Y0 + 1.1, 16.0 - .1), drehe('z', 78)):       # Harpune an der Tür
        schlauch([(0, -.6, 0), (0, .8, 0)], .018, 8, **STAHL)


B_ = 2.6


# ---------- Hof ----------
def generator():
    x0, x1, z0, z1 = GEN; y = float(hoehe(np.float64(16.), np.float64(3.)))
    bodenplatten(x0, x1, z0, z1, 1.47, y=y + .10); BODEN.append([x0, x1, z0, z1, y + .1, y + .1]); y += .1
    for x in (x0 + .15, x1 - .15):
        for z in (z0 + .15, z1 - .15):
            kasten((x, y + 1.5, z), (.14, 3., .14), .015, **GELB); block(x, z, .2, .2, 3)
    kasten(((x0 + x1) / 2, y + 3.08, (z0 + z1) / 2), (x1 - x0 + .5, .14, z1 - z0 + .5), .02, **GRAU); nt.schneehaube(x0 - .25, x1 + .25, z0 - .25, z1 + .25, y + 3.15); nt.innen.append([x0, x1, z0, z1, y - .1, y + 3.05])
    with lage(verschiebe(16.6, y, 2.8)):
        kasten((0, .14, 0), (1.9, .28, 4.4), .03, **DUNKEL); kasten((.0, 1.0, -.9), (1.5, 1.4, 2.3), .06, **dict(GELB, farbe='#a87a22')); kasten((0, .95, 1.3), (1.3, 1.2, 1.6), .08, **EISEN)
        for k in range(6):
            kasten((-.5, 1.65, .75 + k * .2), (.26, .22, .14), .03, **STAHL); schlauch([(-.62, 1.6, .75 + k * .2), (-.8, 1.55, .75 + k * .2), (-.82, 1.3, .8 + k * .2)], .03, 7, 3, **KUPFER)
        with lage(wandrahmen(-.75, -.9, '-x')):
            lamellen(.55, 1.05, .9, .8, 9, .0); kasten((-.55, 1.15, .02), (.8, .9, .06), .015, 'h', **DUNKEL); bildschirm('alarm', -.55, 1.32, .56, .28, .05, .03, farbe='#c23318'); [kasten((-.8 + k * .13, .92, .07), (.07, .07, .04), .012, 'h', **(LICHT(BERNSTEIN, 5) if k == 1 else ORANGE)) for k in range(5)]; kleber('treibstoff', .5, .45, .7, .26, .0025)
        with lage(wandrahmen(0, -2.05, '-z')):
            lamellen(0, 1.0, 1.2, 1.1, 12, .0)
        schlauch([(.5, 1.5, 1.4), (.72, 2.0, 1.5), (.75, 2.9, 1.5), (.75, 4.4, 1.5)], .11, 12, 3, **STAHL)
        block(0, 0, 1.9, 4.4, 2)


def bohrturm():
    x, z = TURM; H_ = 25.; y = .30; s_ = lambda h: 3.3 - 2.3 * h / H_; e = lambda k, h: np.array([x + (1 if k in (0, 3) else -1) * s_(h), y + h, z + (1 if k < 2 else -1) * s_(h)]); D = dict(EISEN, farbe='#59483c', dichte=.45); L = [0, 4.2, 8.2, 12., 15.6, 19., 22.2, 25.]
    for k in range(4):
        schlauch([e(k, 0) - [0, .6, 0], e(k, 12)], .13, 8, **D); schlauch([e(k, 12), e(k, H_)], .13, 8, **D); kasten(tuple(e(k, 0) + [0, -.2, 0]), (.8, .5, .8), .04, **GRAU); block(e(k, 0)[0], e(k, 0)[2], .8, .8, 9)
        for i, (a, b) in enumerate(zip(L, L[1:])):
            q = (k + 1) % 4; schlauch([e(k, b), e(q, b)], .07, 6, **D)
            if not (i == 0 and k == 0):         # vorn offen
                schlauch([e(k, a), e(q, b)], .045, 6, **D); schlauch([e(q, a), e(k, b)], .045, 6, **D)
    # Deck mit Loch in der Mitte
    for i in range(-2, 3):
        for j in range(-2, 3):
            if abs(i) == 2 or abs(j) == 2:
                with lage(verschiebe(x + i * 1.6, y, z + j * 1.6)):
                    gitterrost(1.58, 1.58, dichte=.35)
    BODEN.append([x - 4., x + 4., z - 4., z + 4., y, y]); BODEN.append([x - 1.6, x + 1.6, z + 4., z + 5.4, y, .06, 'z']); kasten((x, .12, z + 4.75), (3.2, .10, 1.5), .02, **dict(PLATTE))
    with lage(verschiebe(x, 0, z)):
        dreh([(2.35, .27), (2.35, .33), (1.75, .33), (1.75, -7.)][::-1], 28, 30, **dict(EISEN, dichte=.4)); dreh([(0, -6.5), (1.75, -6.5)][::-1], 20, **dict(DUNKEL, farbe='#050607', dichte=.2))
        n = 14
        for k in range(n):                      # Geländer, zur Korbseite offen
            a, b = k / n * 6.283 + 1.9, (k + 1) / n * 6.283 + 1.9; m = math.degrees((a + b) / 2) % 360
            if 60 < m < 120:
                continue
            p, q = [(2.2 * math.cos(w), y, 2.2 * math.sin(w)) for w in (a, b)]; schlauch([p, (p[0], y + 1.05, p[2])], .022, 7, **DUNKEL); schlauch([(p[0], y + 1.05, p[2]), (q[0], y + 1.05, q[2])], .028, 8, **ORANGE); schlauch([(p[0], y + .55, p[2]), (q[0], y + .55, q[2])], .014, 6, **STAHL); block((p[0] + q[0]) / 2, (p[2] + q[2]) / 2, .95, .3 if abs(p[2] - q[2]) < abs(p[0] - q[0]) else .95, 1.1)
        with beweglich('korb'):                 # Förderkorb
            for a in range(8):
                w = a * math.pi / 4 + .39; schlauch([(1.15 * math.cos(w), y, 1.15 * math.sin(w)), (1.15 * math.cos(w), y + 2.2, 1.15 * math.sin(w))], .025, 7, **GELB)
            for h in (.02, .55, 1.1, 2.2):
                w = np.linspace(2.0, 7.4, 22) if h in (.55, 1.1) else np.linspace(0, 6.283, 25); schlauch([(1.15 * math.cos(q), y + h, 1.15 * math.sin(q)) for q in w], .028, 7, **GELB)
            with lage(verschiebe(0, y + .03, 0), drehe('y', 45)):
                gitterrost(1.6, 1.6)
            dreh([(0, y + 2.25), (.25, y + 2.25), (.2, y + 2.4), (0, y + 2.4)], 12, 40, **DUNKEL)
        schlauch([(0, y + 2.4, 0), (0, 13, 0)], .022, 6, **STAHL); schlauch([(0, 13, 0), (0, 23.5, 0)], .022, 6, **STAHL)
        with lage(verschiebe(0, 23.8, 0), drehe('x', 90)):
            dreh([(.5, -.1), (.42, 0), (.5, .1), (0, .1)], 20, 40, **STAHL)
    # Winde und Pult
    with lage(verschiebe(x + 2.75, y, z + 2.9), drehe('y', -90)):
        with lage(verschiebe(0, .62, 0), drehe('z', 90)):
            dreh([(0, -.55), (.42, -.55), (.42, -.48), (.26, -.46), (.26, .46), (.42, .48), (.42, .55), (0, .55)], 22, 30, **STAHL)
            for k in range(11):
                dreh([(.26, -.42 + k * .078), (.30, -.385 + k * .078), (.26, -.35 + k * .078)], 18, 60, **EISEN)
        for s in (-1, 1):
            kasten((s * .66, .4, 0), (.12, .8, .7), .03, **GELB)
        kasten((.95, .5, 0), (.5, .6, .5), .05, **ORANGE); block(.1, 0, 1.9, .9, 1.1)
    with lage(verschiebe(x - 2.5, y, z + 3.4), drehe('y', 12)):
        kasten((0, .5, 0), (.5, 1.0, .35), .03, **GRAU)
        with lage(verschiebe(0, 1.05, .0), drehe('x', -28)):
            kasten((0, 0, 0), (.7, .08, .45), .02, **DUNKEL)
            with lage(drehe('x', -90)):
                bildschirm('befund', 0, .05, .5, .25, .04, .02)
        kasten((.22, 1.2, .12), (.03, .3, .03), .008, **STAHL); block(0, 0, .6, .45, 1.1)
    # sechs Helme, ordentlich am Rand aufgereiht, sechs Paar Stiefel davor
    for k in range(6):
        with lage(verschiebe(x - 3.4, y + .19, z - 2.0 + k * .62), drehe('y', 90)):
            helm([HELL, ORANGE, HELL, GELB, HELL, ORANGE][k])
        for s in (-.09, .09):
            with lage(verschiebe(x - 2.85, y, z - 2.0 + k * .62 + s)):
                kasten((.04, .05, 0), (.28, .09, .11), .03, **DUNKEL); kasten((-.06, .18, 0), (.12, .24, .11), .03, **dict(STOFF, farbe='#39424a'))
    block(x - 3.4, z - .45, .5, 3.7, .5)
    for a, p, r in ((200, (x + 1.7, z - 1.0), 2.6), (100, (x - 1.3, z - 1.3), 2.2), (300, (x + .6, z + 1.9), 1.7), (30, (x + 1.9, z + .3), 2.0), (250, (x - .4, z - 1.9), 2.4)):
        with lage(verschiebe(p[0], y + .01, p[1]), drehe('x', -90)):
            for k in range(3):
                w = math.radians(a + k * 30); ranke((0, 0, .02), (math.cos(w), math.sin(w), 0), r, .055, 1)
    for k, hh in ((1, 9.), (2, 14.), (3, 6.5), (0, 11.)):       # klettert an den Beinen hoch
        a = e(k, 0); pk = [a + (e(k, hh) - a) * t + [.17 * math.cos(t * 19 + k), 0, .17 * math.sin(t * 19 + k)] for t in np.linspace(0, 1, 30)]; schlauch(pk, [.07 * (1 - t) + .015 for t in np.linspace(0, 1, 30)], 6, 1, **HARZ)
    for k, w in ((0, 0), (1, 0)):               # Flutlichter
        p = e(k, 8.2)
        with lage(verschiebe(p[0], p[1] - .35, p[2] + .2), drehe('x', 40)):
            kasten((0, 0, 0), (.9, .5, .25), .04, **DUNKEL); kasten((0, 0, .13), (.78, .38, .02), .01, **LICHT('#ffe2b4', 30, 1))
        nt.lampen.append(dict(art='SPOT', ort=tuple(p + [0, -.4, .5]), ziel=(x + (1.5 if k == 0 else -1.5), 0, z + 9), energy=3200, spot_size=1.5, spot_blend=.6, shadow_soft_size=.25, color=(1, .80, .55), grp=1))
    nt.lampen.append(dict(art='POINT', ort=(x, 5.2, z), ziel=(x, 0, z), energy=420, shadow_soft_size=.3, color=(1, .74, .45), grp=1)); kasten((x, 5.55, z), (.5, .12, .5), .03, **DUNKEL); kasten((x, 5.48, z), (.4, .03, .4), .008, **LICHT('#ffd9a0', 16, 1))
    kasten((x, y + 3.6, z + 3.05), (3.6, .95, .08), .02, **DUNKEL); kleber('nyx1', x, y + 3.6, 3.4, .85, z + 3.05 + .0405) if False else None
    with lage(verschiebe(x, y + 3.6, z + 3.09)):
        kasten((0, 0, .02), (3.5, .88, .03), .01, 'h', **ORANGE); kleber('nyx1', 0, 0, 3.4, .84, .0355)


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
    kleber('nyx1', 0, 1.2, 1.4, .35, -2.0605 + 0) if False else None
    block(0, .1, 2.8, 5.0, 2.4)


def mast(x, z, h=5.2, an=True):
    y = float(GELAENDE(x, z))
    with lage(verschiebe(x, y, z)):
        schlauch([(0, -.4, 0), (0, h, 0)], .07, 10, **dict(EISEN)); kasten((0, .1, 0), (.5, .4, .5), .04, **GRAU); kasten((0, h - .3, 0), (1.3, .08, .08), .01, **EISEN)
        for s in (-1, 1):
            dreh([(.0, h - .26), (.05, h - .26), (.05, h - .12), (0, h - .1)], 8, **DUNKEL) if s < 0 else None
        with lage(verschiebe(0, h - .1, 0)):
            pass
        block(0, 0, .5, .5, 4)
        if an:
            with lage(verschiebe(.0, h - .02, 0)):
                kasten((0, -.45, .35), (.5, .14, .5), .04, **DUNKEL); kasten((0, -.53, .35), (.4, .02, .4), .006, **LICHT('#ffd9a0', 18, 1))
            nt.lampen.append(dict(art='SPOT', ort=(x, y + h - .62, z + .35), ziel=(x, 0, z + .36), energy=700, spot_size=2.3, spot_blend=.7, shadow_soft_size=.15, color=(1, .74, .45), grp=1))
    return np.array([x, y + h - .25, z])


def leitung(a, b, d=.9, r=.018):
    a, b = np.array(a, float), np.array(b, float); schlauch([a + (b - a) * t - [0, d * 4 * t * (1 - t), 0] for t in np.linspace(0, 1, 13)], r, 6, 1, **GUMMI)


def hof():
    for i, (x0, x1, z0, z1) in enumerate(STEGE):       # Blechstege
        R = random.Random(i); nx, nz = max(1, round((x1 - x0) / 2.1)), max(1, round((z1 - z0) / 2.1)); a, b = (x1 - x0) / nx, (z1 - z0) / nz
        for p in range(nx):
            for q in range(nz):
                x, z = x0 + (p + .5) * a, z0 + (q + .5) * b
                if any(f[0] < x < f[1] and f[2] < z < f[3] for f in STEGE[:i]):
                    continue
                with lage(verschiebe(x, .06 + R.uniform(-.015, .015), z), drehe('x', R.uniform(-1, 1)), drehe('z', R.uniform(-1, 1))):
                    kasten((0, 0, 0), (a - .05, .07, b - .05), .012, 'u', **dict(PLATTE, farbe=R.choice(['#6d7476', '#7b8285', '#5f6668']))); [schraube_(u * (a / 2 - .12), v * (b / 2 - .12)) for u in (-1, 1) for v in (-1, 1)]
        BODEN.append([x0, x1, z0, z1, .09, .09])
    m = [mast(-9.6, -7.6), mast(-10.2, 13.6), mast(8.2, 14.0), mast(12.4, -8.0), mast(4.8, 23.5)]
    g = np.array([15.2, 3.2, .4])
    for a, b in ((g, m[3]), (g, m[2]), (m[3], (TURM[0] + 2.6, 8.4, TURM[1] + 2.6)), (m[3], m[0]), (m[0], (-10.4, 3.2, -13)), (m[2], m[1]), (m[1], (-11.6, 3.3, 8.6)), (m[2], (11.4, 3.3, 13.2)), (m[2], m[4])):
        leitung(a, b, .7); leitung(np.array(a) + [.3, 0, 0], np.array(b) + [.3, 0, 0], .85, .012)
    # Treibstofftank
    x, z = 20.8, 6.6; y = float(GELAENDE(x, z))
    with lage(verschiebe(x, y, z), drehe('y', 8)):
        with lage(verschiebe(0, 1.15, 0), drehe('x', 90)):
            dreh([(0, -2.1), (.6, -2.0), (.85, -1.7), (.85, 1.7), (.6, 2.0), (0, 2.1)], 24, 40, **dict(HELL, farbe='#a34a22')); [dreh([(.855, h), (.875, h), (.875, h + .1), (.855, h + .1)], 24, **EISEN) for h in (-1.2, 1.1)]
        for s in (-1.2, 1.2):
            kasten((0, .3, s), (1.5, .7, .25), .03, **DUNKEL)
        with lage(wandrahmen(-.87, 0, '-x')):
            kleber('treibstoff', 0, 1.2, 1.4, .5, .004)
        schlauch([(-.4, .4, -1.9), (-1.2, .06, -2.6), (-2.6, .05, -3.0), (-3.4, .3, -3.2)], .05, 8, 4, **GUMMI); block(0, 0, 1.9, 4.3, 2.1)
    # Bohrgestänge, Fässer, Kisten
    with lage(auf(GELAENDE, 6.6, -14.6), drehe('y', 78)):
        for a, b in [(i, 0) for i in range(6)] + [(i + .5, 1) for i in range(5)] + [(i + 1, 2) for i in range(3)]:
            schlauch([(-2.4, .14 + b * .2, (a - 2.5) * .24), (2.4, .14 + b * .2, (a - 2.5) * .24)], .10, 10, enden=True, **EISEN)
        for x in (-1.6, 1.6):
            for s in (-1, 1):
                kasten((x, .4, s * .8), (.1, .9, .1), .01, **GELB)
        block(0, 0, 5.0, 1.8, .8)
    R = random.Random(9)
    for x, z, st in ((13.2, -9.0, ORANGE), (13.9, -9.3, BLAU), (13.5, -8.4, BLAU), (-10.0, 10.4, ORANGE), (-10.6, 10.9, GRAU), (18.8, -1.2, BLAU), (19.4, -.8, ORANGE), (9.0, 21.0, GRAU)):
        with lage(auf(GELAENDE, x, z, -.04), drehe('z', R.uniform(-4, 4))):
            tonne(st)
        block(x, z, .6, .6, .9)
    for x, z, w, art, st in ((-3.4, 4.2, 20, 1, OLIV), (5.6, 5.6, -30, 1, GRAU), (3.2, -5.4, 70, 2, None), (-3.0, -5.8, 10, 0, None), (-19.6, 11.8, 30, 1, None), (20.4, -13.4, 0, 2, None), (-8.0, 23.6, -15, 1, ORANGE), (18.6, 23.0, 40, 1, OLIV)):
        with lage(auf(GELAENDE, x, z, -.06), drehe('y', w)):
            stapel(art, st)
    with lage(auf(GELAENDE, 21.2, -6.6 - 3), drehe('y', 8)):
        container(5.8, stil=dict(BLAU, farbe='#4c6b6e'), schild='nyx1')
    with lage(auf(GELAENDE, -20.6, -3.2), drehe('y', -6)):
        container(5.8, stil=ROSTROT, schild='nyx1', offen=True)
    # Schüssel, vom Hof abgewandt zum Himmel
    x, z = -20.4, 17.6; y = float(GELAENDE(x, z))
    with lage(verschiebe(x, y, z), drehe('y', 40)):
        kasten((0, .3, 0), (1.4, .7, 1.4), .06, **GRAU); schlauch([(0, .5, 0), (0, 2.3, 0)], .14, 12, **STAHL)
        with lage(verschiebe(0, 2.6, .1), drehe('x', 48)):
            dreh([(0, 0), (.6, .08), (1.2, .33), (1.7, .72), (1.72, .74), (1.2, .30), (.6, .04), (0, -.04)], 30, 40, **HELL); schlauch([(0, 0, 0), (0, 1.1, 0)], .02, 6, **STAHL); kasten((0, 1.15, 0), (.18, .25, .18), .03, **ORANGE)
        block(0, 0, 1.5, 1.5, 2.2)


def schraube_(x, z):
    with lage(verschiebe(x, .036, z), drehe('x', -90)):
        schraube(0, 0, 0, .02)


STEINE = [(7.6, 7.0, 1.3), (-1.6, -.6, 1.1), (4.2, 1.6, 1.5), (-20.5, 4.2, 1.6), (22.6, 14.5, 1.8), (21.8, -17.6, 1.6), (-6.2, -23.6, 1.8), (7.8, -24.0, 1.7), (-22.5, -14.6, 1.9), (-15.0, 23.2, 1.7), (12.0, 25.0, 1.5), (-3.6, 25.6, 1.2), (24, 2.0, 1.4), (-18.8, -23, 1.5)]


def aufbauen():
    BODEN.clear(); R = random.Random(3)
    wohnmodul(); labor_(); werkstatt(); falk(); generator(); bohrturm()
    with lage(auf(GELAENDE, -1.6, 19.6, -.05), drehe('y', 118)):
        raupe()
    hof()
    for i, (x, z, r) in enumerate(STEINE):
        brocken(x, z, (r, r * R.uniform(.7, 1.)), GELAENDE, R.uniform(.95, 1.35), 4 if r > 1.7 else 3, saat=i + 90)
        for _ in range(2):
            a, d = R.uniform(0, 6.28), r * R.uniform(1.0, 1.5); brocken(x + math.cos(a) * d, z + math.sin(a) * d, r * R.uniform(.14, .32), GELAENDE, 1., 2, saat=R.random(), dichte=.5)
    basalt(-23.0, 8.6, 4.0, 5.0, lambda u, v: 4.8 - 3.2 * (u + 1) / 2, GELAENDE, 0, saat=5); basalt(3.6, -26.4, 5.0, 3.0, lambda u, v: 4.4 - 3.0 * (v + 1) / 2, GELAENDE, 0, saat=8)
    felswand(RAND, 6.2, GELAENDE, .34, 1.0, lambda P: stufe(.4, .8, fbm(P / [6., 9., 6.], 3, 61)) * .95, zu=True, saat=32, schritt=.6)
    for x, z, w in ((5.6, 24.6, 200), (-5.6, 21.6, 160), (18.6, 9.4, 90)):
        wegmarke(x, z, GELAENDE, w)
    GELAENDE.bauen(); LICHTER.extend(nt.lampen); orte()


def INNEN(p):
    m = np.zeros(len(p), bool)
    for x0, x1, z0, z1, y0, y1 in nt.innen:
        m |= (p[:, 0] > x0) & (p[:, 0] < x1) & (p[:, 2] > z0) & (p[:, 2] < z1) & (p[:, 1] > y0) & (p[:, 1] < y1)
    return m


BODEN = []
PUNKTE = {}


def orte():
    p = lambda x, z, h=1.1: [x, round(float(max(GELAENDE(x, z), 0)) + h, 2), z]
    PUNKTE.update(start=p(2.6, 24.0, 0), blick=5, generator=p(14.9, 3.4, 1.2), wohnmodul=p(-14.2, 1.0, 1.2), labor=p(-11.6, -16.4, 1.2), werkstatt=p(12.0, -17.6, 1.2), schall=p(12.4, -14.3, 1.0), bohrturm=p(-2.2, -15.7, 1.4), falk=p(10.2, 16.9, 1.3), heizung=p(14.9, 18.9, 1.2), logbuch1=p(13.2, 15.0, 1.2), logbuch2=p(12.6, 13.6, 1.8), logbuch3=p(-15.6, -3.0, 1.3),
                  raupe=p(-4.0, 18.0, 1.3), ausgang=p(1.6, 17.6, 1.2), korb=[TURM[0], 1.5, TURM[1] + 2.5], ofen=p(14.4, 18.2, 1.0), brut1=p(21.0, 11.4, .1), brut2=p(-20.4, 14.0, .1), brut3=p(-20.6, -9.6, .1), brut4=p(22.4, -3.4, .1),
                  abgas=[17.35, 4.9, 4.3], dampf=[-17.0, 3.6, -3.2], waerme=[[14.9, 3.2], [-14.5, 2.5], [-12.4, -17], [13, -15], [13.8, 17]], dach=[i[:4] for i in nt.innen][:6], fest=[[a, b, c, d, 'platte'] for a, b, c, d in STEGE + FELD],
                  wege=[[-4, 7], [3, 7], [7, 2], [6, -6], [-3, -7.5], [-5, 0], [16, 9.4], [21, 0], [20, -8.6], [6, 17], [-9.5, 17], [-20, 10], [-19, -8]])


GRENZEN = [-26, 26, -27, 27.5]
SPIEGEL = [[-27, 0, -28], [27, 9, 28]]; SONDE = [2, 3.2, 3]; LEITLICHT = [float(v) for v in SONNE * .6 + [0, .4, 0]]; DUNST = [.115, .125, .145, .012]; BELICHTUNG = 2.0; WEITE = 90; SCHNEE = .62
HIMMEL = [(-1, (.02, .025, .03)), (0, (.27, .27, .29)), (.12, (.22, .24, .29)), (.45, (.13, .17, .24)), (1, (.08, .12, .19))]
LICHTER = [dict(art='SUN', ort=tuple(SONNE * 50), ziel=(0, 0, 0), energy=5.2, angle=.05, color=(1, .66, .40))]
