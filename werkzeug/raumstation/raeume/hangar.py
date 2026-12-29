"""Hangar 1: die gelandete Lumen vor dem offenen Tor, dahinter Nyx IV. An der linken Wand wächst der Chor."""
import math
import random
import numpy as np
import geo
from geo import *
from bauteile import *

random.seed(51)
HB, LZ, HOCH = 13.5, 19.5, 11.5
FELDER = [-18 + 3 * k for k in range(13)]
DUNKELWAND = dict(DUNKEL, farbe='#1c2024', dichte=.3)
TB, TH = 8.6, 8.2                       # Tor: halbe Breite, Höhe
SX_, SZ_, SY_ = 3.0, -5.0, 2.45           # Ursprung der Lumen (Schiffsmitte)
LAMPEN = [(-8.5, 12, 1), (0, 13, 1), (8.8, 9.5, 1), (-8, 3.5, 0), (-3.4, 4.5, 1), (9.4, -1.5, 1), (-8.6, -6, 1), (-3.6, -11.5, 0), (9.2, -12, 1)]


def huelle():
    lang = 0
    for s, n in ((-1, '+x'), (1, '-x')):
        for i, z in enumerate(FELDER):
            with lage(wandrahmen(s * HB, z, n)):
                flaeche((-1.5, -.1, 0), (1.5, -.1, 0), (1.5, HOCH, 0), (-1.5, HOCH, 0), **DUNKELWAND)
                hallenwand(i + 2 * (s > 0), HOCH - .3)
                fuelle(s, i)
        for i, z in enumerate([-19.3, *[f + 1.5 for f in FELDER[:-1]], 19.3]):
            with lage(wandrahmen(s * HB, z, n)):
                hallenstuetze(HOCH, 1 if (s, i) in ((-1, 2), (-1, 6), (1, 4), (1, 8), (1, 11)) else 0, .55)
                block(0, .25, .5, .9, 12)
        block(s * (HB + .3), 0, .8, 2 * LZ + 6, 12)
    for z in FELDER:
        for x in (-6.75, 6.75):
            with lage(verschiebe(x, HOCH, z), drehe('x', 90)):
                wellwand(13.5, 3, .1, .75, y=-1.5, **dict(GRAU, farbe='#39424a', dichte=.32))
    for z in np.arange(-18, 19, 3.):            # Fachwerkträger
        for x in (-6.7, 6.7):
            with lage(verschiebe(x, HOCH - .35, z + 1.5 if z < 18 else 19.1)):
                ibalken(13.3, .3, .3, dichte=.35)
            with lage(verschiebe(x, HOCH - 1.45, z + 1.5 if z < 18 else 19.1)):
                ibalken(13.3, .22, .24, dichte=.35)
        for k in range(17):
            x = -13 + k * 1.625
            schlauch([(x, HOCH - 1.45, z + (1.5 if z < 18 else 1.1)), (x + .8, HOCH - .4, z + (1.5 if z < 18 else 1.1)), ], .05, 6, **dict(DUNKEL, dichte=.35))
    for x, r, st in ((-11.2, .5, STAHL), (11.4, .36, GRAU), (10.6, .12, ORANGE), (-12.3, .1, KUPFER), (10.2, .08, KUPFER)):
        for a in (LZ, 0):
            schlauch([(x, HOCH - 2.1, a), (x, HOCH - 2.1, a - LZ)], r, 18 if r > .3 else 8, **dict(st, dichte=.5))
        for z in np.arange(-18.7, 19.4, 1.5):
            with lage(verschiebe(x, HOCH - 2.1, z), drehe('x', 90)):
                dreh([(r, -.04), (r + .04, -.04), (r + .04, .04), (r, .04)], 18 if r > .3 else 8, **dict(EISEN, dichte=.4))
    for x, z, an in LAMPEN:
        with lage(verschiebe(x, HOCH - 1.5, z), ):
            hallenlampe(32 if an else 0, 0, 1.0)


def fuelle(s, i):
    if s < 0:
        art = {0: feld_glatt, 1: feld_server, 2: feld_rohre, 3: feld_glatt, 4: feld_tanks, 5: feld_offen, 6: feld_glatt, 7: feld_glatt, 8: feld_rohre, 9: feld_glatt, 10: feld_offen, 11: feld_glatt, 12: feld_spinde}[i]
        art()
    elif i in (2, 3, 9):
        kasten((0, 1.45, .02), (2.56, 2.8, .04), .01, 'h', **DUNKEL); regal(voll=.65)
    else:
        {0: feld_tanks, 1: feld_glatt, 4: feld_server, 5: feld_rohre, 6: feld_glatt, 7: feld_spinde, 8: feld_glatt, 10: feld_glatt, 11: feld_tanks, 12: feld_glatt}[i]()


def rueckseite():
    with lage(wandrahmen(0, LZ, '-z')):
        wand_mit_loch(-HB, HB, HOCH, -1.3, 1.3, 2.8, **DUNKELWAND); tuer('eingang', 2.4, 2.75, licht=WEISS)
        for s in (-1, 1):
            for j, x in enumerate((3.5, 6.5, 9.5, 12.2)):
                with lage(verschiebe(s * x, 0, 0)):
                    if j < 3:
                        [feld_glatt, feld_kisten if s > 0 else feld_glatt, feld_rohre][j]()
                    hallenwand(j + (s > 0), HOCH - .3)
            for x in (2.0, 5.0, 8.0, 11.0, 13.2):
                with lage(verschiebe(s * x, 3.3 if x < 3 else 0, 0)):
                    hallenstuetze(HOCH - (3.3 if x < 3 else 0), 0, .5)
            block(s * (1.62 + (HB - 1.62) / 2), .1, HB - 1.62, .6, 12)
        paneel(0, 7.2, 3.4, 7.4 - .2, .02, .1, einzug=.3, **GRAU); kleber('hangar1', 0, 7.0, 3.1, .78, .14)


def tor():
    """Offenes Hangartor nach -z, im Spiel schließt es ein Kraftfeld"""
    with lage(wandrahmen(0, -LZ, '+z')):
        wand_mit_loch(-HB, HB, HOCH, -TB, TB, TH, **DUNKELWAND)
        loch = [(-TB, 0), (-TB, TH - 1.8), (-TB + 1.8, TH), (0, TH), (TB - 1.8, TH), (TB, TH - 1.8), (TB, 0)]
        aus = [(-TB - .9, 0), (-TB - .9, TH - 1.4), (-TB + 1.4, TH + .9), (0, TH + .9), (TB - 1.4, TH + .9), (TB + .9, TH - 1.4), (TB + .9, 0)]
        with lage(verschiebe(0, 0, -.9)):
            for i in range(6):
                prisma([loch[i], loch[i + 1], aus[i + 1], aus[i]], 1.6, .05, hinten=True, **dict(GRAU, dichte=.4))
                a, b = np.array(loch[i]), np.array(loch[i + 1]); m = np.array([0, 3.])
                e = [tuple(p + (m - p) * .025) for p in (a, b)]; prisma([loch[i], loch[i + 1], e[1], e[0]], 1.66, .012, **dict(GELB, dichte=.4))
        for i in range(6):                      # Leuchtband innen am Rahmen
            a, b = np.array(loch[i]), np.array(loch[i + 1]); l = np.linalg.norm(b - a); w = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
            m = (a + b) / 2; n = np.array([-(b - a)[1], (b - a)[0]]) / l; m = m + n * .45
            with lage(verschiebe(m[0], m[1], .72), drehe('z', w)):
                kasten((0, 0, 0), (l - .6, .14, .06), .015, 'h', **DUNKEL); kasten((0, 0, .035), (l - .8, .05, .02), .006, 'h', **LICHT(CYAN, 7))
                for q in np.arange(-l / 2 + .6, l / 2 - .3, .9):
                    kasten((q, -.24, 0), (.3, .14, .1), .02, 'h', **ORANGE)
        for s in (-1, 1):
            for x, b in ((11.0, 2.6),):
                for y, h in ((1.5, 2.8), (4.4, 2.8), (7.3, 2.8)):
                    paneel(s * (x + .55), y, b, h, .02, .1, einzug=.2, **(HELL if y < 5 else GRAU))
            kleber('streifen', s * (TB + .45), 1.6, 3.0, .5, .705, 90)
            for y in (.9, 3.4, 5.9):
                kasten((s * (TB + .45), y, .74), (.7, .5, .12), .03, 'h', **DUNKEL); rechteck_schrauben(s * (TB + .45), y, .7, .5, .8, .09, .03)
            block(s * (TB + (HB - TB) / 2), .1, HB - TB, .7, 12)
        for x in (-4.4, 0, 4.4):
            paneel(x, 10.1, 4.2, 1.7, .02, .1, einzug=.2, **GRAU)
        kasten((0, .06, .1), (2 * TB, .12, 1.4), .03, 'u', **GELB); block(0, .2, 2 * TB, 1.0, 9, 'kraftfeld')
        for a in (-HB, 0):
            flaeche((a, -.1, -.1), (a + HB, -.1, -.1), (a + HB, -.1, -3), (a, -.1, -3), **dict(DUNKEL, dichte=.2))
        for s in (-1, 1):
            kasten((s * (TB + .7), TH + 1.6, .35), (.3, .2, .3), .03, **DUNKEL)
            with lage(verschiebe(s * (TB + .7), TH + 1.5, .35), drehe('x', 180)):
                dreh([(.12, 0), (.12, .16), (.08, .22), (0, .24)], 14, 50, **LICHT(ROT, 10, 2))


def boden():
    bodenplatten(-HB, HB, -LZ, LZ, 1.95, farbe=dict(PLATTE, farbe='#5f666a'))
    with lage(drehe('x', -90)):
        kleber('lande', SX_, -SZ_, 8.4, 8.4, .005, 0, .75, True)
        for s in (-1, 1):
            for k in range(5):
                kleber('streifen', SX_ + s * 5.2, 14.5 - k * 5.2, 4.9, .22, .006, 90, .85, True)
        for x, y in ((-2.2, -12.8), (-2.2, -15.6)):
            kleber('pfeil', x, y, 1.6, 1.6, .005, 0, .7, True)
        for x, y, b, w in ((SX_, -3.5, 5.5, 10), (SX_ - 1.5, -5.5, 4.2, 80), (-8, 5, 4, 200), (8, -12, 4, 140), (-6, -9, 4.5, 30)):
            kleber('russ', x, y, b, b * .9, .007, w, .8, True)
        for x, y, w in ((-4, -4, 20), (6.8, 6, -70), (-5, 10, 100)):
            kleber('kratzer', x, y, 2.4, 2.4, .0065, w, .9, True)
        kleber('blut', -6.4, -6.4, 2.2, 2.2, .008, 120, .95, True); kleber('blut', 7.6, -3.2, 1.8, 1.8, .008, 10, .9, True)
    schutt(110, (-12, 12, -17, 18), .1, lambda x, z: abs(x - SX_) > 3 or abs(z - SZ_) > 9)


def lumen():
    """Fahrwerk, Rampe und Halteklammern. Das Schiff selbst kommt im Spiel dazu, hier wirft ein Ersatzkörper seinen Schatten"""
    V = dict(farbe='#a9a69c', dichte=.02, versteckt=True)
    with lage(verschiebe(SX_, SY_, SZ_)):
        kasten((0, .05, -2.0), (3.3, 2.5, 12), .3, **V); kasten((0, -.2, -9.0), (2.2, 2.0, 2.2), .3, **V); kasten((0, .65, 5.6), (2.9, 1.2, 3.2), .3, **V); kasten((0, 1.7, -5.4), (1.9, .7, 2.6), .2, **V)
        for s in (-1, 1):
            kasten((s * 2.5, .5, 6.4), (1.75, 1.75, 6.2), .4, **V); kasten((s * 2.05, -.35, -.25), (1.1, 1.2, 6), .3, **V)
    for s in (-1, 1):
        for z, x, oben, aus in ((SZ_ - 5.1, .74, 1.36, .30), (SZ_ + 4.45, 1.62, .55, .42)):      # Federbeine: Bug und Triebwerksträger
            x = SX_ + s * x; o = SY_ - oben; f = x + s * aus; m = lambda t: (x + (f - x) * t, o + (.34 - o) * t, z)
            schlauch([m(0), m(.58)], .13, 14, **STAHL); schlauch([m(.5), m(1)], .075, 12, **BLANK)
            for t in (.04, .56):
                kasten(m(t), (.34, .1, .34), .03, **DUNKEL)
            schlauch([(x, o, z + .75), m(.55)], .05, 8, **EISEN); schlauch([(x, o, z - .75), m(.55)], .05, 8, **EISEN)
            for q in (-.13, .13):               # Schere am Kolben
                schlauch([(m(.6)[0] + q, m(.6)[1], z + .1), ((m(.6)[0] + m(.95)[0]) / 2 + q, (m(.6)[1] + m(.95)[1]) / 2, z + .34), (m(.95)[0] + q, m(.95)[1], z + .1)], .022, 6, **STAHL)
            schlauch([(x + s * .12, o, z + .1), (m(.4)[0] + s * .16, m(.4)[1], z + .12), (f + s * .1, .36, z + .1)], .018, 6, 5, **GUMMI)
            with lage(verschiebe(f, .27, z), drehe('z', 90)):
                dreh([(0, -.2), (.1, -.2), (.1, .2), (0, .2)], 16, 30, **EISEN)
            kasten((f, .15, z), (.66, .13, .9), .045, **DUNKEL); kasten((f, .045, z), (.78, .09, 1.06), .025, 'u', **EISEN)
            for q in (-.36, .36):
                kasten((f, .235, z + q), (.5, .05, .08), .015, **ORANGE)
            block(f, z, .72, 1.0, 1.4)
    # Rampe zwischen den Gondeln
    a = math.degrees(math.atan2(SY_ - 1.25, 3.4)); L = math.hypot(SY_ - 1.25, 3.4)
    with lage(verschiebe(SX_, 0, SZ_ + 7.4), drehe('x', a)):
        kasten((0, .04, -L / 2), (1.5, .08, L), .015, **dict(PLATTE, farbe='#6b7072'))
        for s in (-1, 1):
            kasten((s * .76, .08, -L / 2), (.08, .16, L), .02, **ORANGE); kasten((s * .69, .09, -L / 2), (.02, .025, L - .3), .004, **LICHT(WEISS, 6))
        for k in range(9):
            kasten((0, .095, -.25 - k * .4), (1.28, .02, .05), .004, 'u', **EISEN)
    block(SX_, SZ_ + 4.62, 1.6, 4.15, 1.2)
    kasten((SX_, SY_ - 1.3, SZ_ + 3.3), (1.3, .12, 1.4), .02, **dict(HELL)); kasten((SX_, SY_ - 1.37, SZ_ + 3.4), (.9, .02, .5), .004, **LICHT(WEISS, 14))
    # Halteklammern links und rechts, im Spiel klappen sie auf
    for i, (s, z) in enumerate(((-1, -.4), (1, -5.2))):
        with lage(verschiebe(SX_ + s * 3.7, 0, SZ_ + z), drehe('y', 90 if s < 0 else -90)):
            kasten((0, .22, 0), (1.5, .44, 1.2), .06, 'u', **DUNKEL); kasten((0, .5, -.1), (1.1, .2, .8), .04, **GELB); kleber('streifen', 0, .2, 1.4, .18, .6015)
            for q in (-.42, .42):
                with lage(verschiebe(q, .55, -.1), drehe('z', 90)):
                    dreh([(0, -.12), (.2, -.12), (.2, .12), (0, .12)], 16, 30, **STAHL)
            with beweglich(f'klammer{i + 1}', punkt=(0, .55, -.1)):
                for q in (-.42, .42):
                    prisma([(q - .09, .4), (q + .09, .4), (q + .09, .95), (q - .09, .95)], .16, .02, hinten=True, **GELB)
                    schlauch([(q, .55, -.1), (q, 1.25, .15), (q, 1.85, .75)], [.12, .11, .09], 10, 3, **GELB)
                kasten((0, 1.88, .82), (1.25, .3, .26), .05, **DUNKEL); kasten((0, 1.88, .98), (1.1, .2, .08), .02, **GUMMI)
            kasten((.0, .5, .36), (.34, .3, .1), .02, **DUNKEL); kasten((0, .53, .415), (.2, .1, .015), .004, 'h', **LICHT(ROT, 5))
            kasten((.62, .75, .3), (.06, .5, .06), .012, **ORANGE)
            block(0, 0, 1.5, 1.2, 1.9)


def tankanlage():
    with lage(verschiebe(-4.4, 0, 1.6), drehe('y', 62)):
        kasten((0, .12, 0), (2.4, .24, 1.3), .03, 'u', **DUNKEL)
        with lage(verschiebe(-.35, .92, -.1), drehe('z', 90)):
            dreh([(.05, -.95), (.4, -.85), (.56, -.6), (.56, .6), (.4, .85), (.05, .95)], 24, 60, **HELL)
            for y in (-.45, .45):
                dreh([(.565, y - .05), (.585, y - .05), (.585, y + .05), (.565, y + .05)], 24, 30, **EISEN)
        kasten((.95, .75, 0), (.42, 1.02, .8), .04, **ORANGE)
        for z in (-.2, .2):
            with lage(verschiebe(.95, 1.27, z)):
                dreh([(.09, 0), (.09, .12), (.13, .12), (.13, .17), (0, .17)], 14, 30, **STAHL)
        with lage(verschiebe(.95, 1.02, .41)):
            bildschirm('pumpe', 0, 0, .34, .17, 0, .04, em=1.3, farbe='#d08434')
        for k in range(3):
            kasten((.83 + k * .12, .72, .41), (.07, .07, .03), .01, 'h', **([LICHT(ROT, 4), LICHT(BERNSTEIN, 3), dict(HELL)][k]))
        kleber('streifen', 0, .12, 2.2, .16, .6515)
        block(0, 0, 2.4, 1.3, 1.6)
    # Schlauch zur Lumen
    schlauch([(-3.9, .55, .95), (-3.5, .2, .2), (-2.9, .06, -1.2), (-1.4, .06, -2.6), (-.2, .06, -2.4), (.5, .5, -2.9), (1.0, 1.5, -3.4)], .085, 12, 6, **dict(GUMMI, farbe='#22201c')); block(.72, -3.12, .75, .8, 1.5)
    for x, y, z in ((-2.9, .06, -1.2), (-1.4, .06, -2.6)):
        with lage(verschiebe(x, y, z), drehe('y', 45), drehe('x', 90)):
            dreh([(.085, -.06), (.115, -.06), (.115, .06), (.085, .06)], 14, 30, **STAHL)


def kuehlkreis():
    """Kühlkreis 2 der Lumen, seit dem Andocken undicht: Rohrschleife unter dem Rumpf, daneben der Wagen mit dem Flicken"""
    FROST = dict(kind='lack', farbe='#aebfc8', rau=.35); Q = dict(kind='metall', farbe='#7a9aa6', rau=.35, met=1.); z = -8.2
    schlauch([(1.8, 1.55, z - .55), (1.15, 1.5, z - .55), (.92, 1.12, z - .45), (.9, 1.05, z - .2), (.9, 1.05, z + .2), (.92, 1.12, z + .45), (1.15, 1.5, z + .55), (1.8, 1.55, z + .55)], .075, 14, 5, **Q)
    for a in (-.36, .36):
        with lage(verschiebe(.905, 1.08, z + a), drehe('x', 90)):
            dreh([(.075, -.04), (.115, -.04), (.115, .04), (.075, .04)], 16, 30, **EISEN)
    R = random.Random(2)                        # Reif und aufgerissenes Blech am Leck
    for k in range(16):
        a = R.uniform(0, 6.28); kasten((.9 + .075 * math.cos(a), 1.05 + .075 * math.sin(a), z + R.gauss(0, .12)), (R.uniform(.02, .06),) * 3, .012, **FROST)
    for k in range(6):
        a = k * 1.05; schlauch([(.9 + .07 * math.cos(a), 1.05 + .07 * math.sin(a), z + .05), (.9 + .11 * math.cos(a), 1.05 + .11 * math.sin(a), z - .01), (.9 + .16 * math.cos(a), 1.05 + .16 * math.sin(a), z - .03)], [.014, .011, .002], 5, 2, **Q)
    for a in (-.55, .55):
        kasten((1.75, 1.5, z + a), (.3, .34, .34), .04, **DUNKEL)
    with lage(drehe('x', -90)):
        kleber('russ', .9, -z, 1.8, 1.6, .0075, 40, .8, True)
    block(1.35, z, 1.15, 1.45, 1.7)
    with lage(verschiebe(.35, 0, z - 1.35), drehe('y', 70)):      # Werkzeugwagen
        kasten((0, .5, 0), (.9, .7, .55), .02, **ORANGE); kasten((0, .87, 0), (.96, .04, .6), .012, **DUNKEL)
        for k in range(3):
            kasten((0, .3 + k * .22, .28), (.8, .19, .02), .008, 'h', **GRAU); kasten((0, .34 + k * .22, .3), (.3, .025, .03), .006, 'h', **STAHL)
        for x in (-.36, .36):
            for q in (-.2, .2):
                with lage(verschiebe(x, .08, q), drehe('z', 90)):
                    dreh([(0, -.025), (.08, -.025), (.08, .025), (0, .025)], 14, 30, **GUMMI)
        with lage(verschiebe(-.2, .89, -.12), drehe('y', 6)):
            kasten((0, .16, 0), (.05, .3, .05), .01, **EISEN)
            with lage(verschiebe(0, .4, .03), drehe('x', -10)):
                bildschirm('kuehl', 0, 0, .56, .28, 0, .04, em=1.5, farbe='#c23318'); kasten((0, 0, -.02), (.46, .2, .04), .012, **DUNKEL)
        schlauch([(.32, .9, .1), (.4, .95, 0), (.3, .93, -.14), (.18, .92, 0), (.3, .95, .1)], .014, 6, 5, **GUMMI)
        block(0, 0, .96, .6, .95)
    a, b = (.48, .96, z - 1.18), (.9, 1.05, z)                    # Flicken: liegt auf dem Wagen, wandert im Spiel ans Rohr
    with beweglich('flicken', tuple(q - p for p, q in zip(a, b)), punkt=a):
        with lage(verschiebe(*a), drehe('x', 90)):
            dreh([(.082, -.17), (.125, -.17), (.125, .17), (.082, .17)], 18, 30, **dict(ORANGE, farbe='#b8862a')); dreh([(.082, .17), (.082, -.17)], 18, 30, **EISEN)
            for y in (-.11, .11):
                dreh([(.125, y - .02), (.14, y - .02), (.14, y + .02), (.125, y + .02)], 18, 30, **STAHL); kasten((.15, y, 0), (.05, .05, .07), .01, **EISEN)


def torblatt():
    """Außentor: drei Blätter hinter dem Kraftfeld, fahren ineinander nach oben. Es klemmt knapp 2 m über dem Boden"""
    b = 2 * TB + 1.4
    for i in range(3):
        u = 1.9 + i * 2.15; z = -LZ - 1.15 - i * .3
        with beweglich(f'tor{i + 1}', (0, 6.45 - i * 2.15, 0)):
            with lage(verschiebe(0, u, z)):
                kasten((0, 1.1, 0), (b, 2.2, .1), .012, 'h', **dict(GRAU, farbe='#59646a', dichte=.5)); kasten((0, .1, .07), (b, .2, .08), .015, 'h', **dict(DUNKEL, dichte=.5)); kasten((0, 2.08, .07), (b, .16, .08), .015, 'h', **dict(DUNKEL, dichte=.5))
                for k in range(8):
                    x = -b / 2 + (k + .5) * b / 8; paneel(x, 1.1, b / 8 - .22, 1.55, .05, .07, .02, einzug=.18, **dict(HELL if i == 1 else GRAU, dichte=.5))
                if i == 0:
                    for k in range(4):
                        kleber('streifen', -b / 2 + (k + .5) * b / 4, .1, b / 4 - .1, .16, .1115)
                    for s in (-1, 1):
                        kasten((s * 4.6, .1, .13), (.5, .08, .03), .008, 'h', **LICHT(ROT, 6))
                if i == 1:
                    kleber('hangar1', 0, 1.1, 1.9, .47, .1385)


def torpult():
    """Säule rechts am Tor mit Handhebel. Im Spiel zieht raum.tor(k) den Hebel mit"""
    with lage(verschiebe(9.55, 0, -16.9)):
        kasten((0, .06, 0), (.9, .12, .8), .02, 'u', **DUNKEL); kasten((0, .62, -.05), (.62, 1.1, .5), .03, **GELB); kleber('streifen', 0, .28, .58, .12, .2015)
        with lage(verschiebe(0, 1.42, -.1), drehe('x', -14)):
            bildschirm('torbild', 0, 0, .8, .4, 0, .06, em=1.5, farbe='#d08434'); kasten((0, 0, -.03), (.7, .32, .06), .015, **DUNKEL)
        kasten((0, .84, .21), (.4, .42, .04), .01, 'h', **DUNKEL)
        with lage(verschiebe(.0, .78, .24)), beweglich('torhebel', punkt=(0, 0, 0)):
            schlauch([(-.12, 0, 0), (-.12, .14, .12), (-.12, .22, .2)], .016, 8, 2, **BLANK); schlauch([(.12, 0, 0), (.12, .14, .12), (.12, .22, .2)], .016, 8, 2, **BLANK); schlauch([(-.17, .23, .21), (.17, .23, .21)], .026, 10, enden=True, **dict(ORANGE, farbe='#b32a16'))
        block(0, 0, .9, .8, 1.6)


def funkpult():
    """Leitstand mit Scheibe an der rechten Wand"""
    with lage(verschiebe(9.6, 0, 3.0), drehe('y', -90)):
        kasten((0, .06, 0), (4.0, .12, 2.6), .03, 'u', **DUNKEL)
        with lage(verschiebe(-1.7, .1, .55), drehe('y', 90)):
            prisma([(-.4, .8), (-.4, .9), (.05, 1.02), (.3, 1.18), (.4, 1.14), (.34, .0), (-.02, 0), (.02, .72)], 3.4, .014, hinten=True, **HELL)
        with lage(verschiebe(0, 1.0, .72), drehe('x', -75)):
            kasten((0, 0, 0), (3.2, .4, .02), .006, 'h', **DUNKEL); tastenfeld(-1.0, 0, 10, 4); tastenfeld(1.0, 0, 10, 4); kasten((0, 0, .02), (.4, .3, .03), .01, 'h', **EISEN)
        for x, n, f in ((-.95, 'rumpf', '#39a8c4'), (0, 'funk', '#c23318'), (.95, 'leben', '#d08434')):
            with lage(verschiebe(x, 1.52, .28), drehe('x', -10)):
                bildschirm(n, 0, 0, .84, .42, 0, .05, em=1.3, farbe=f); kasten((0, 0, -.02), (.7, .34, .05), .015, **DUNKEL); kasten((0, -.3, -.02), (.12, .26, .05), .01, **EISEN)
        for x in (-1.95, 1.95):
            kasten((x, 1.35, -.9), (.1, 2.5, .1), .015, **GRAU)
        kasten((0, 2.6, -.9), (4.0, .12, .14), .02, **GRAU); kasten((0, .55, -.9), (3.8, .9, .08), .02, **GRAU); kasten((0, 2.52, -.84), (3.4, .02, .05), .005, **LICHT(WEISS, 12))
        schlauch([(1.6, 2.65, -.9), (1.6, 4.6, -.9)], .03, 8, **STAHL)
        with lage(verschiebe(1.6, 4.4, -.9), drehe('x', 70)):
            dreh([(.02, 0), (.3, .08), (.5, .24), (.51, .24), (.31, .06), (.02, -.03)], 24, 60, **HELL)
        block(0, -.05, 4.0, 2.0, 2.6)


def gut():
    for x, z, w, f, nr, sch, e in ((-10.2, -13.6, 4, BLAU, 'treibstoff', None, 0), (9.6, 13.2, 92, ROSTROT, None, 'nyx', 0), (9.2, 13.3, 88, OLIV, None, None, 1), (10.4, -9.2, 2, HELL, None, 'nyx', 0)):
        with lage(verschiebe(x, 2.5 * e, z), drehe('y', w)):
            container(stil=f, nummer=nr, schild=sch, sperren_=not e)
    T = dict(ORANGE, farbe='#a4551f')
    for x, z, w, a, st in ((-3.0, 8.4, 20, 1, None), (6.0, 11.2, -12, 0, T), (8.0, -14.2, 30, 2, None), (-8.9, 15.8, 5, 1, OLIV), (6.7, 7.6, 15, 0, BLAU), (-10.6, -8.0, 0, 0, T), (-5.2, -13.6, 40, 1, HELL)):
        with lage(verschiebe(x, 0, z), drehe('y', w)):
            stapel(a, st)
    with lage(verschiebe(-6.6, 0, -2.6), drehe('y', 35)):
        stapler()
    for x, z, w in ((4.4, 14.8, 20), (-5.0, 13.2, -30), (8.4, -5.6, 60), (-9.6, -4.6, 10)):
        with lage(verschiebe(x, 0, z), drehe('y', w)):
            kiste(.95, .6, .65, random.choice([GRAU, OLIV, ORANGE])); block(0, 0, .95, .65, .6)
    # Wartungsgerüst neben der Lumen
    with lage(verschiebe(SX_ + 5.0, 0, SZ_ + 1.6)):
        for x in (-.6, .6):
            for z in (-1.1, 1.1):
                schlauch([(x, .1, z), (x, 2.5, z)], .035, 8, **GELB)
        with lage(verschiebe(0, 2.1, 0)):
            gitterrost(1.3, 2.3)
        for y in np.arange(.4, 2.1, .3):
            schlauch([(-.6, y, 1.1), (.6, y, 1.1)], .016, 6, **STAHL)
        gelaender_an((.6, 2.1, -1.1), (.6, 2.1, 1.1), .9); gelaender_an((-.6, 2.1, -1.1), (.6, 2.1, -1.1), .9)
        schlauch([(-.6, .2, -1.1), (-.6, 2.0, 1.1)], .016, 6, **STAHL); schlauch([(.6, .2, 1.1), (.6, 2.0, -1.1)], .016, 6, **STAHL)
        block(0, 0, 1.4, 2.4, 2.4)


def chor():
    """Das Geflecht hat die linke Wand übernommen"""
    with lage(wandrahmen(-HB + .35, 9.0, '+x')):
        for x, y, g, k, w in ((0, 3.4, 4.4, 16, 9), (-2.6, 6.2, 3.6, 13, 6), (2.8, 5.6, 3.8, 13, 6), (.4, 8.2, 3.2, 12, 5), (-3.4, 2.0, 2.6, 10, 4), (3.6, 1.8, 2.6, 10, 4)):
            harzfleck(x, y, g, k, w, .5)
        R = random.Random(4)
        for _ in range(26):                     # dicke Wülste
            x, y = R.gauss(0, 2.4), abs(R.gauss(3.6, 2.4)) + .3; r = R.uniform(.22, .62) * max(.45, 1 - math.hypot(x, y - 4) / 8); harzknolle(x, y, r, .6 if R.random() < .55 else .05)
        for k in range(11):                     # Stränge vom Boden bis zur Decke
            x = -4.6 + k * .92 + R.uniform(-.3, .3); schlauch([(x * 1.25, .0, R.uniform(1.2, 2.2)), (x * 1.05, 1.0, .5), (x * .8, 4.2, .25), (x * .9 + R.uniform(-.5, .5), 7.5, .3), (x * 1.3, 10.4, .9)], [.1, .17, .14, .12, .05], 8, 5, **HARZ)
    with lage(verschiebe(-9.4, HOCH - 1.5, 8.6), drehe('x', 90)):
        harzfleck(0, 0, 4.2, 14, 6, .4)
    for x, z, l in ((-9.8, 8.2, 4.2), (-9.0, 9.4, 3.0), (-8.4, 7.4, 2.2), (-10.4, 10.4, 5.0), (-7.6, 9.0, 1.7), (-9.4, 6.6, 3.4)):
        schlauch([(x, HOCH - 1.5, z), (x + .1, HOCH - 1.5 - l * .5, z + .08), (x - .05, HOCH - 1.5 - l, z)], [.1, .05, .02], 7, 5, enden=True, **HARZ)
    with lage(verschiebe(-9.6, 0, 9.0), drehe('x', -90)):
        harzfleck(0, 0, 3.6, 15, 4); harzfleck(1.6, -3.2, 2.0, 10, 2)
    with lage(wandrahmen(HB - .35, -14, '-x')):
        harzfleck(0, 5, 2.4, 12, 4)
    block(-12.4, 9.0, 1.6, 11.4, 9)


def aufbauen():
    huelle(); rueckseite(); tor(); boden(); lumen(); tankanlage(); funkpult(); gut(); chor(); kuehlkreis(); torblatt(); torpult()


PUNKTE = dict(brutmutter=[-9.4, 0, 9.0], start=[0, 0, 17.6], blick=0, funk=[8.4, 1.2, 3.0], pumpe=[-3.6, 1.0, 2.6], tankschlauch=[-2.9, .3, -1.2], klammer1=[SX_ - 4.4, 1.0, SZ_ - .4], klammer2=[SX_ + 4.4, 1.0, SZ_ - 5.2],
              lumen=[SX_, .6, SZ_ + 7.6], ausgang=[SX_, .6, SZ_ + 7.6], schiff=[SX_, SY_, SZ_], brut1=[-9.4, .1, 9.0], brut2=[-10.8, .1, -10.6], brut3=[11.4, .1, -15.6], brut4=[11.6, .1, 9.6],
              torrahmen=[TB, TH, -LZ], tor=[9.55, 1.1, -16.5], kuehlkreis=[.7, 1.1, -8.2], leck=[.88, 1.05, -8.2], dampf=[-13.2, 1.68, -12.28], schaechte=[[-12.4, 7.5, 9], [12.9, 5, -14], [-12.9, 3.4, -9]],
              wege=[[0, 15], [-5, 5], [-7.6, -5.4], [-3, -14.8], [4, -16.8], [10.4, -13.6], [9.8, -5], [5.2, 5], [6.2, 11]])
GRENZEN = [-12.9, 12.9, -18.6, 19.0]
SPIEGEL = [[-13.5, 0, -19.5], [13.5, 11.5, 19.5]]; SONDE = [-3, 3.2, 1]; LEITLICHT = [0, .75, -.66]; DUNST = [.045, .055, .068, .009]; BELICHTUNG = 2.1
SPOT = dict(art='SPOT', spot_size=1.7, spot_blend=.6, shadow_soft_size=.3, color=(1, .94, .84))
LICHTER = [dict(SPOT, ort=(x, HOCH - 2.8, z), ziel=(x, 0, z + .01), energy=5200) for x, z, an in LAMPEN if an]
LICHTER += [dict(art='AREA', ort=(0, TH / 2, -LZ - .6), ziel=(0, TH / 2 - .4, 0), shape='RECTANGLE', size=2 * TB, size_y=TH, energy=3600, color=(.42, .68, 1)),
            dict(art='AREA', ort=(0, 1.2, -LZ - .5), ziel=(0, 3, 0), shape='RECTANGLE', size=2 * TB, size_y=2.2, energy=26000, color=(1, .42, .12), grp=1),
            dict(art='AREA', ort=(0, HOCH - 1.8, 0), ziel=(0, 0, .01), shape='RECTANGLE', size=22, size_y=34, energy=1300, color=(.55, .75, 1))]
_an = [l for l in LAMPEN if l[2]][:5]
STRAHLEN = dict(achse='y', ebene=HOCH - 2.8, bereich=[HOCH - 2.8, 0], richtung=[0, -1, .02], farbe=[1, .94, .84], staerke=.022, felder=[[x - .7, x + .7, z - .7, z + .7] for x, z, an in _an])
