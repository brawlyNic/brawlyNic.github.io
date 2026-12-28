"""Wartungsschacht zwischen den Wänden: enge, hohe Gänge auf einem Raster, zwei Rundwege, zwei Lüfter, drei Gitter mit Blick in andere Räume."""
import math
import random
import numpy as np
import geo
from geo import *
from bauteile import *

random.seed(213)
C, H = 1.9, 3.3                         # Rastermaß, Höhe
KARTE = '''
..#......
..#......
..#####..
..#...#..
###...#..
..#...#..
..#####..
..#...#..
..#...#..
.##...#..
.##...###
....###.#
......#.#
......###
........#
........#
........#
........#'''.split()
ZELLEN = {(i, j) for j, z in enumerate(KARTE) for i, c in enumerate(z) if c == '#'}
LAGER = {(1, 9), (2, 9), (1, 10), (2, 10)}
HOCH = {(2, 0): 6.2, (6, 6): 7.2, (1, 9): 6.4, (8, 10): 7.2}          # offene Schächte nach oben
ORT = lambda i, j: ((i - 4) * C, (8.5 - j) * C)
SEITEN = {'l': (-1, 0, '+x'), 'r': (1, 0, '-x'), 'v': (0, -1, '-z'), 'h': (0, 1, '+z')}
GANG = dict(DUNKEL, farbe='#23282b', dichte=.7)
FOLIE = dict(kind='weich', farbe='#8b8f8c', rau=.38)
OCKER = dict(kind='weich', farbe='#85704a', rau=.85)
WARMLICHT, KALTLICHT = '#ffb566', '#cfe6ff'


# ------------------------------------------------------------------ Wandfelder: die Rückseiten der bewohnten Räume
def staender():
    for x in (-.46, .46):
        kasten((x, H / 2, .05), (.05, H, .1), .008, 'ouh', **STAHL); kasten((x, H / 2, .1), (.12, H, .012), .004, 'ouh', **dict(GRAU, dichte=.7))
    for y in (.16, 1.72, 2.72):
        kasten((0, y, .045), (C, .07, .07), .01, 'hrl', **EISEN)


def feld_daemmung(art=0):
    """Gesteppte Dämmmatten zwischen Ständern"""
    staender(); f = OCKER if art else FOLIE
    for x, b in ((-.72, .44), (0, .84), (.72, .44)):
        for y, h in ((.94, 1.44), (2.22, .9)):
            if random.random() < .12:
                continue
            kasten((x, y, .035), (b, h, .07), .034, 'h', **f)
            for q in (-.25, .25):
                kasten((x, y + q * h, .07), (b - .05, .018, .012), .005, 'h', **dict(DUNKEL, dichte=.5))
    kasten((0, 3.02, .04), (C, .5, .05), .012, 'hrl', **GRAU)
    if random.random() < .5:
        kleber('klein%d' % random.randint(1, 3), 0, 2.25, .5, .125, .072, random.uniform(-2, 2))


def feld_steigrohre():
    for x, r, st in ((-.6, .13, GRAU), (-.28, .07, KUPFER), (-.1, .07, KUPFER), (.22, .1, STAHL), (.62, .15, dict(HELL, farbe='#8f948c'))):
        schlauch([(x, 0, .02 + r * .6), (x, H, .02 + r * .6)], r, 14, **dict(st, dichte=.8))
        for y in (.5, 1.55, 2.6):
            with lage(verschiebe(x, y + (x * 13 % .3), .02 + r * .6)):
                dreh([(r, -.03), (r + .022, -.03), (r + .022, .03), (r, .03)], 14, **EISEN)
    kasten((0, 1.9, .03), (C, .1, .06), .01, 'hrl', **EISEN)
    kleber('warnung', .0, 2.9, .4, .2, .004)


def feld_quer():
    """Dicke Leitungen quer, dazwischen Kabelbündel"""
    kasten((0, 1.2, .02), (C, 1.0, .04), .012, 'hrl', **GRAU)
    for y, r, st in ((2.55, .15, dict(GRAU, farbe='#5a7280')), (2.16, .08, STAHL), (.42, .12, dict(ORANGE, farbe='#8c4a26'))):
        schlauch([(-C / 2, y, .05), (0, y, .05), (C / 2, y, .05)], r, 14, **dict(st, dichte=.8))
        with lage(verschiebe(.3, y, .05), drehe('z', 90)):
            dreh([(r, -.045), (r + .035, -.045), (r + .035, .045), (r, .045)], 14, 30, **EISEN)
    for k in range(7):
        y = 1.0 + k * .075
        schlauch([(-C / 2, y, .07), (-.3, y + random.uniform(-.03, .03), .085), (.3, y + random.uniform(-.04, .04), .075), (C / 2, y, .07)], random.choice([.012, .018, .023]), 6, 3, **dict(GUMMI, farbe=random.choice(['#17191b', '#7a3416', '#24505c', '#8a7430'])))
    for x in (-.55, .6):
        kasten((x, 1.23, .1), (.06, .66, .02), .006, 'h', **STAHL)


def feld_sicherung():
    """Verteilerkasten, eine Klappe offen"""
    staender(); kasten((0, 1.35, .09), (1.1, 1.3, .16), .02, 'h', **dict(HELL, farbe='#8f958f'))
    kasten((-.27, 1.35, .175), (.5, 1.2, .02), .012, 'h', **GRAU); kasten((-.06, 1.35, .19), (.03, .16, .02), .006, 'h', **EISEN)
    kasten((.28, 1.35, .165), (.5, 1.2, .02), .004, 'h', **DUNKEL)
    for y in range(6):
        for x in range(5):
            kasten((.1 + x * .09, .92 + y * .17, .185), (.065, .1, .03), .006, 'h', **(LICHT(BERNSTEIN, 4) if (x * 3 + y * 5) % 11 == 0 else ORANGE if (x + y * 2) % 9 == 0 else EISEN))
    for k in range(5):
        x = -.4 + k * .2; schlauch([(x, 2.0, .1), (x + .04, 2.35, .1 + k * .01), (x - .06, 2.7, .08), (x, H, .06)], .022, 7, 3, **dict(GUMMI, farbe=['#17191b', '#7a3416', '#17191b', '#24505c', '#17191b'][k]))
    kleber('gefahr_', -.27, 1.6, .26, .26, .186)


def feld_blech():
    wellwand(C, H, .05, .19, **dict(GRAU, farbe='#4c565b', dichte=.7)); kasten((0, .14, .05), (C, .26, .06), .012, 'hrl', **DUNKEL); kasten((0, 2.3, .06), (C, .1, .05), .01, 'hrl', **STAHL)


def feld_flach():
    kasten((0, .95, .02), (C - .02, 1.6, .03), .012, 'h', **dict(GRAU, farbe='#5b666b')); kasten((0, 2.5, .02), (C - .02, 1.4, .03), .012, 'h', **dict(GRAU, farbe='#545e63')); rechteck_schrauben(0, .95, C - .1, 1.6, .035); rechteck_schrauben(0, 2.5, C - .1, 1.4, .035)


FELDER = [feld_daemmung, feld_steigrohre, feld_quer, lambda: feld_daemmung(1), feld_sicherung, feld_quer, feld_daemmung, feld_blech]


# ------------------------------------------------------------------ Blicke in andere Räume
def einblick(n, inhalt, glut):
    """Lüftungsgitter in Augenhöhe mit Blende davor. raum.beweglich['klappe<n>'] fährt nach oben auf"""
    b, u, o, t = 1.36, 1.02, 1.98, 2.3; D = dict(GRAU, farbe='#5b666b')
    flaeche((-C / 2, -.5, 0), (C / 2, -.5, 0), (C / 2, u, 0), (-C / 2, u, 0), **GANG); flaeche((-C / 2, o, 0), (C / 2, o, 0), (C / 2, H, 0), (-C / 2, H, 0), **GANG)
    for s in (-1, 1):
        x0, x1 = sorted((s * b / 2, s * C / 2)); flaeche((x0, u, 0), (x1, u, 0), (x1, o, 0), (x0, o, 0), **GANG); kasten((s * (b / 2 + .05), 1.95, .05), (.09, 1.95, .1), .012, 'h', **STAHL)
        kasten((s * b / 2, (u + o) / 2, -.06), (.05, o - u, .16), .01, **EISEN)
    kasten((0, .55, .025), (C - .04, .84, .04), .014, 'h', **D); kasten((0, u - .02, .05), (b + .2, .07, .12), .014, 'h', **STAHL); kasten((0, 2.98, .03), (C - .04, .34, .05), .014, 'h', **D); kasten((0, o + .02, -.06), (b + .1, .05, .16), .01, **EISEN)
    for k in range(9):
        with lage(verschiebe(0, u + .06 + k * .105, -.05), drehe('x', 18)):
            kasten((0, 0, 0), (b, .012, .05), .003, **EISEN)
    for x in (-.34, 0, .34):
        kasten((x, (u + o) / 2, -.09), (.014, o - u, .014), .002, **EISEN)
    with beweglich(f'klappe{n}', (0, .9, 0)):
        kasten((0, (u + o) / 2, .055), (b, o - u, .025), .008, **ORANGE)
        for y in (-.28, 0, .28):
            kasten((0, (u + o) / 2 + y, .072), (b - .16, .1, .014), .006, 'h', **dict(ORANGE, farbe='#a8461a'))
        kasten((0, u + .1, .1), (.42, .035, .05), .01, **EISEN)
    kleber('streifen', 0, .86, C - .1, .1, .047)
    with lage(verschiebe(0, 0, -.14)):          # die Kammer dahinter
        w, h = 1.25, 2.5; inhalt(w, h, t)
    return


def kammer(w, h, t, wand, boden):
    flaeche((-w, 0, 0), (w, 0, 0), (w, 0, -t), (-w, 0, -t), **boden); flaeche((-w, h, -t), (w, h, -t), (w, h, 0), (-w, h, 0), **wand); flaeche((-w, 0, -t), (w, 0, -t), (w, h, -t), (-w, h, -t), **wand)
    flaeche((-w, 0, 0), (-w, 0, -t), (-w, h, -t), (-w, h, 0), **wand); flaeche((w, 0, -t), (w, 0, 0), (w, h, 0), (w, h, -t), **wand)


def blick_klinik(w, h, t):
    """Untersuchungszimmer: Liege mit Gurten, Tropf, Blut, eine Lampe brennt noch"""
    W = dict(kind='lack', farbe='#a9bab3', rau=.35, dichte=.7); kammer(w, h, t, W, dict(PLATTE, farbe='#7f8c88', dichte=.7))
    for y in (.9, 1.5):
        kasten((0, y, -t + .02), (2 * w, .03, .02), .004, 'h', **STAHL)
    with lage(verschiebe(-.1, 0, -1.35), drehe('y', 86)):
        kasten((0, .62, 0), (.78, .1, 1.9), .03, **dict(kind='weich', farbe='#5f7d80', rau=.6)); kasten((0, .3, 0), (.5, .5, .9), .03, **HELL); kasten((0, .74, .72), (.6, .12, .36), .05, **dict(kind='weich', farbe='#b9bdb4', rau=.9))
        for z in (-.35, .3):                    # Gurte, zerrissen
            schlauch([(-.42, .5, z), (-.4, .7, z), (-.12, .72, z + .05), (.05, .7, z + .14)], [.03, .03, .025, .008], 6, 3, **dict(GUMMI, farbe='#5a3b22')); schlauch([(.42, .55, z), (.44, .36, z + .05), (.4, .2, z)], [.03, .025, .01], 6, 3, **dict(GUMMI, farbe='#5a3b22'))
    schlauch([(.75, 0, -1.9), (.75, 1.9, -1.9)], .014, 8, **BLANK); kasten((.75, 1.78, -1.85), (.16, .26, .05), .02, **dict(kind='weich', farbe='#c8b27c', rau=.3)); schlauch([(.75, 1.66, -1.85), (.6, 1.2, -1.7), (.35, .8, -1.45)], .006, 5, 4, **GUMMI)
    schlauch([(-.1, h, -1.3), (-.1, 1.95, -1.3)], .02, 8, **STAHL)
    with lage(verschiebe(-.1, 1.88, -1.3)):
        dreh([(.26, 0), (.24, .06), (.05, .12), (0, .12)], 22, 60, **HELL); dreh([(0, .01), (.22, .01)], 22, **LICHT(KALTLICHT, 14))
    kleber('blut', .2, .9, 1.0, 1.0, -t + .032, 30)
    with lage(drehe('x', -90)):
        kleber('blut', .2, .75, .9, .9, .002, 200)


def blick_befehl(w, h, t):
    """Schmaler Blick in den Befehlsstand: ein Pult läuft noch, der Sessel davor ist leer"""
    kammer(w, h, t, dict(DUNKEL, farbe='#1d2529', dichte=.7), dict(PLATTE, farbe='#4b5458', dichte=.7))
    for x, n, y in ((-.62, 'welle', 1.62), (.62, 'alarm', 1.62), (0, 'karte', 1.62)):
        bildschirm(n, x, y, .56, .3, -t + .04, .05, em=1.8, farbe='#c23318' if n == 'alarm' else '#39a8c4')
    with lage(verschiebe(0, 0, -t + .1)):
        kasten((0, .85, .3), (2.2, .08, .55), .02, **HELL); kasten((0, .42, .2), (2.1, .8, .3), .02, **DUNKEL); tastenfeld(0, 1.18, 9, 2, .08)
    with lage(verschiebe(.12, 0, -1.15), drehe('y', 205)):
        stuhl()
    kasten((0, 2.3, -t + .06), (2.2, .04, .05), .008, **LICHT(ROT, 6))
    with lage(verschiebe(-.7, .0, -.7), drehe('y', 30)):
        helm()


def blick_bett(w, h, t):
    """Eddas Versteck: Matratze, Decken, Lichterkette, Strichliste"""
    W = dict(GRAU, farbe='#5a564c', dichte=.7); kammer(w, h, t, W, dict(PLATTE, farbe='#5d5648', dichte=.7))
    with lage(verschiebe(-.05, .08, -1.5), drehe('y', 90)):
        kasten((0, .06, 0), (.95, .16, 2.0), .06, **dict(kind='weich', farbe='#8d877a', rau=.9))
        with lage(verschiebe(0, .16, .72)):
            kissen(.6, .38, dict(STOFF, farbe='#7a5a3a'))
        with lage(verschiebe(.05, .15, -.2), drehe('y', 84)):
            decke_stoff(1.4, .95, SENF, 17, .09)
        with lage(verschiebe(-.1, .2, -.5), drehe('y', 70)):
            decke_stoff(.9, .9, STOFF, 4, .08)
    q = [(-1.2 + k * .2, 1.98 - .12 * math.sin(k / 12 * math.pi * 3) ** 2, -t + .06) for k in range(13)]
    schlauch(q, .005, 5, 2, **GUMMI)
    for x, y, z in q:
        kasten((x, y - .03, z + .005), (.026, .04, .026), .008, **LICHT(WARMLICHT, 16))
    kleber('striche', -.35, 1.35, 1.1, .55, -t + .004, -1)
    with lage(verschiebe(.85, 0, -.75), drehe('y', 20)):
        kiste(.5, .42, .42, HOLZ)
        with lage(verschiebe(0, .42, 0)):
            dreh([(.05, 0), (.055, .02), (.055, .12), (.05, .13), (0, .13)], 14, 40, **STAHL); dreh([(0, .131), (.045, .131)][::-1], 14, **LICHT(WARMLICHT, 20))
    for k, (x, z) in enumerate(((-.9, -.5), (-.75, -.62), (-1.0, -.72), (.45, -.55))):
        with lage(verschiebe(x, .05 if k == 3 else 0, z), *([drehe('z', 90)] if k == 3 else [])):
            dreh([(.045, 0), (.05, .006), (.05, .12), (.045, .126), (0, .12)], 14, 40, **dict(STAHL, farbe='#9a8a62'))


# ------------------------------------------------------------------ Lüfter
def lochwand(b, h, r, my, tief, **stil):
    """Platte auf der xy-Ebene mit rundem Loch"""
    n = 28; a = [i * 2 * math.pi / n for i in range(n)]; k = [(r * math.cos(w), my + r * math.sin(w)) for w in a]

    def rand(w):
        c, s = math.cos(w), math.sin(w); t = min(b / 2 / max(abs(c), 1e-6), ((h - my) if s > 0 else my) / max(abs(s), 1e-6)); return (c * t, my + s * t)
    ecken = [(-b / 2, 0), (b / 2, 0), (b / 2, h), (-b / 2, h)]
    for i in range(n):
        p, q = rand(a[i]), rand(a[i] + 2 * math.pi / n); w0, w1 = a[i], a[i] + 2 * math.pi / n
        zw = [e for e in ecken if w0 + 1e-6 < math.atan2(e[1] - my, e[0]) % (2 * math.pi) < w1 - 1e-6]
        prisma([k[i], p, *zw, q, k[(i + 1) % n]], tief, .0, hinten=True, seiten=False, **stil)


def luefter(n):
    """Lüfterwand quer zum Gang. Das Rad dreht sich um seine Achse (luefter<n>_rad), der ganze Einsatz schwenkt um die linke Kante auf (luefter<n>)"""
    r, my = .93, 1.03; R_ = r - .035
    with lage(verschiebe(0, 0, -.06)):
        lochwand(C, H, r, my, .12, **dict(GRAU, farbe='#59646a'))
    with lage(verschiebe(0, my, 0), drehe('x', 90)):
        dreh([(r, -.2), (r, .2), (r + .05, .2), (r + .05, .06)], 40, 30, **EISEN); dreh([(r + .05, -.06), (r + .05, -.2), (r, -.2)], 40, 30, **EISEN)
    for s in (-1, 1):
        kleber('streifen', 0, 2.24, C - .3, .14, .061); schraube(s * .82, 2.5, .06, .03); schraube(s * .82, 3.0, .06, .03)
    kasten((0, 2.72, .09), (1.0, .3, .06), .015, 'h', **DUNKEL); kleber('luefter', 0, 2.72, .9, .225, .1205)
    for s in (-1, 1):                           # Trittblech, damit niemand am Rand hängen bleibt
        kasten((0, .05, s * .3), (1.0, .1, .5), .02, 'u', **EISEN)
    with lage(verschiebe(-R_, my, 0)), beweglich(f'luefter{n}', punkt=(0, 0, 0)):
        with lage(verschiebe(R_, 0, 0)):
            with lage(drehe('x', 90)):
                dreh([(R_ - .05, -.07), (R_, -.07), (R_, .07), (R_ - .05, .07), (R_ - .05, -.07)], 40, 30, **ORANGE)
            for w in (90, 210, 330):
                with lage(verschiebe(0, 0, -.12), drehe('z', w)):
                    kasten((R_ / 2, 0, 0), (R_ - .03, .05, .03), .008, **EISEN)
            with lage(verschiebe(0, 0, -.12), drehe('x', 90)):
                dreh([(0, -.08), (.13, -.08), (.15, -.05), (.15, .05), (0, .05)], 20, 30, **DUNKEL)
        for y in (-.35, .35):
            kasten((.01, y, 0), (.1, .16, .2), .02, **EISEN)
    with lage(verschiebe(0, my, 0)), beweglich(f'luefter{n}_rad', punkt=(0, 0, 0)):
        with lage(drehe('x', 90)):
            dreh([(0, -.07), (.13, -.07), (.13, .06), (.09, .12), (0, .13)], 20, 40, **STAHL)
        for w in range(0, 360, 60):
            with lage(drehe('z', w), verschiebe(.1, 0, 0), drehe('x', 32)):
                prisma([(0, -.07), (.35, -.13), (.72, -.17), (.735, .05), (.7, .15), (.3, .12), (0, .07)], .014, .005, hinten=True, **dict(EISEN, farbe='#565d60'))
    for s in (-1, 1):
        block(s * .85, 0, .3, .4, 9)
    block(0, 0, 1.4, .34, 9, name=f'luefter{n}')
    block(-.72, -1.0, .28, 1.6, 2, name=f'luefter{n}_auf')


# ------------------------------------------------------------------ Hülle
SONDER = {(2, 6, 'l'): lambda: einblick(1, blick_klinik, 0), (6, 5, 'r'): lambda: einblick(2, blick_befehl, 0), (6, 13, 'l'): lambda: einblick(3, blick_bett, 0),
          (6, 8, 'l'): feld_flach, (6, 9, 'l'): feld_flach, (8, 15, 'l'): feld_flach, (8, 16, 'l'): feld_flach, (6, 8, 'r'): feld_flach, (8, 15, 'r'): feld_flach,
          (1, 9, 'l'): feld_flach, (1, 10, 'l'): feld_flach, (6, 3, 'r'): feld_loch, (8, 11, 'r'): feld_loch, (8, 13, 'r'): feld_loch, (6, 7, 'r'): feld_loch}
OFFEN = {(2, 6, 'l'), (6, 5, 'r'), (6, 13, 'l'), (6, 3, 'r'), (8, 11, 'r'), (8, 13, 'r'), (6, 7, 'r')}      # bringen ihre eigene Rückwand mit


def huelle():
    folge = 0
    for i, j in sorted(ZELLEN, key=lambda q: (q[1], q[0])):
        x, z = ORT(i, j)
        for s, (di, dj, n) in SEITEN.items():
            if (i + di, j + dj) in ZELLEN or (i, j, s) == (8, 17, 'h'):
                continue
            with lage(wandrahmen(x + di * C / 2, z - dj * C / 2, n)):
                if (i, j, s) not in OFFEN:
                    flaeche((-C / 2, -.5, 0), (C / 2, -.5, 0), (C / 2, H, 0), (-C / 2, H, 0), **GANG)
                (SONDER.get((i, j, s)) or FELDER[folge % len(FELDER)])(); folge += (i, j, s) not in SONDER
                block(0, -.1, C, .5, 9)
                if (i, j) in HOCH:              # Schacht nach oben
                    flaeche((-C / 2, H, 0), (C / 2, H, 0), (C / 2, HOCH[i, j], 0), (-C / 2, HOCH[i, j], 0), **dict(GANG, dichte=.5))
                    for y in np.arange(H + .1, HOCH[i, j], 1.1):
                        kasten((0, y, .05), (C, .12, .1), .015, 'hrl', **GRAU)
        if (i, j) in HOCH:
            schacht_oben(i, j, x, z)
        else:
            decke_(i, j, x, z)
        boden_(i, j, x, z)
    ecken = {}
    for i, j in ZELLEN:
        for a in (0, 1):
            for b in (0, 1):
                ecken[i + a, j + b] = ecken.get((i + a, j + b), 0) + 1
    for (a, b), n in ecken.items():
        if n < 4:
            with lage(verschiebe((a - 4.5) * C, 0, (9 - b) * C)):
                kasten((0, H / 2 - .2, 0), (.25, H + .4, .25), .025, 'ou', **GRAU); kasten((0, .1, 0), (.31, .22, .31), .03, 'u', **DUNKEL); kasten((0, 1.6, 0), (.262, .09, .262), .012, 'ou', **ORANGE); block(0, 0, .3, .3, 9)
    for i, j in ZELLEN:                          # Querträger zwischen den Feldern
        x, z = ORT(i, j)
        if (i + 1, j) in ZELLEN and not {(i, j), (i + 1, j)} <= LAGER:
            with lage(verschiebe(x + C / 2, H - .17, z), drehe('y', 90)):
                ibalken(C - .2, .26, .2)
        if (i, j + 1) in ZELLEN and not {(i, j), (i, j + 1)} <= LAGER:
            with lage(verschiebe(x, H - .17, z - C / 2)):
                ibalken(C - .2, .26, .2)
    for j in range(-1, 20):                      # alles zwischen den Gängen ist zu
        a = -1
        while a < 10:
            b = a
            while b < 10 and (b, j) not in ZELLEN and not (j > 17 and b == 8):
                b += 1
            if b > a:
                block(((a + b) / 2 - 4.5) * C, (8.5 - j) * C, (b - a) * C, C, 9)
            a = b + 1


def nachbarn(i, j): return ''.join(s for s, (di, dj, _) in SEITEN.items() if (i + di, j + dj) in ZELLEN)


def decke_(i, j, x, z):
    laengs = 'v' in nachbarn(i, j) or 'h' in nachbarn(i, j)
    flaeche((x - C / 2, H, z - C / 2), (x + C / 2, H, z - C / 2), (x + C / 2, H, z + C / 2), (x - C / 2, H, z + C / 2), **dict(GANG, dichte=.5))
    with lage(verschiebe(x, H, z), drehe('y', 0 if laengs else 90)):
        for u, r, st, y in ((-.62, .12, STAHL, .16), (-.36, .05, KUPFER, .1), (.66, .09, dict(GRAU, farbe='#5a7280'), .14)):
            schlauch([(u, -y, -C / 2), (u, -y, 0), (u, -y, C / 2)], r, 12, **dict(st, dichte=.6))
        kasten((.22, -.2, 0), (.42, .02, C), .004, **dict(EISEN, dichte=.5))
        for k in range(5):
            u = .06 + k * .08; schlauch([(u, -.165, -C / 2), (u + random.uniform(-.02, .02), -.16, 0), (u, -.165, C / 2)], random.choice([.016, .022, .028]), 6, 2, **dict(GUMMI, dichte=.4, farbe=random.choice(['#17191b', '#17191b', '#7a3416', '#24505c'])))


def schacht_oben(i, j, x, z):
    h = HOCH[i, j]; flaeche((x - C / 2, h, z - C / 2), (x + C / 2, h, z - C / 2), (x + C / 2, h, z + C / 2), (x - C / 2, h, z + C / 2), **dict(GANG, dichte=.3))
    for s, (di, dj, n) in SEITEN.items():       # Seiten über den Nachbarfeldern
        if (i + di, j + dj) in ZELLEN:
            with lage(wandrahmen(x + di * C / 2, z - dj * C / 2, n)):
                flaeche((-C / 2, H, 0), (C / 2, H, 0), (C / 2, h, 0), (-C / 2, h, 0), **dict(GANG, dichte=.5)); kasten((0, H + .1, .03), (C, .3, .08), .015, 'hrl', **GRAU)
    s = next(q for q in 'lrvh' if q not in nachbarn(i, j)); di, dj, n = SEITEN[s]
    with lage(wandrahmen(x + di * C / 2, z - dj * C / 2, n)):       # Leiter
        for u in (-.24, .24):
            schlauch([(u, 2.35, .26), (u, h - .3, .26)], .022, 8, **ORANGE)
        for y in np.arange(2.5, h - .4, .3):
            schlauch([(-.24, y, .26), (.24, y, .26)], .015, 6, **STAHL)
        for y in np.arange(2.6, h, 1.4):
            for u in (-.24, .24):
                schlauch([(u, y, .0), (u, y, .26)], .014, 6, **EISEN)
    with lage(verschiebe(x, h - .5, z)):
        gitterrost(C - .1, C - .1)
    kasten((x, h - .06, z), (1.2, .04, .5), .01, **LICHT(KALTLICHT, 16))


def boden_(i, j, x, z):
    flaeche((x - C / 2, -.5, z + C / 2), (x + C / 2, -.5, z + C / 2), (x + C / 2, -.5, z - C / 2), (x - C / 2, -.5, z - C / 2), **dict(DUNKEL, farbe='#14181a', dichte=.4))
    if (i, j) in LAGER or (i * 5 + j * 3) % 7 == 0 or (i, j) in ((0, 4), (4, 11), (8, 17)):
        kasten((x, -.03, z), (C - .014, .06, C - .014), .009, 'u', **dict(PLATTE, farbe='#5c6467'))
        with lage(verschiebe(x, 0, z), drehe('x', -90)):
            rechteck_schrauben(0, 0, C, C, -.004, .2, .02)
        return
    with lage(verschiebe(x, 0, z)):
        gitterrost(C - .02, C - .02)
        laengs = 'v' in nachbarn(i, j) or 'h' in nachbarn(i, j)
        with lage(drehe('y', 0 if laengs else 90)):
            for u, r, st in ((-.5, .11, STAHL), (-.2, .05, KUPFER), (.4, .14, dict(ORANGE, farbe='#8c4a26'))):
                schlauch([(u, -.32, -C / 2), (u, -.32, C / 2)], r, 10, **dict(st, dichte=.4))


# ------------------------------------------------------------------ Einrichtung
LAMPEN = {(2, 1): (55, 0), (4, 2): (45, 1), (6, 3): (30, 0), (2, 5): (50, 0), (4, 6): (40, 1), (0, 4): (9, 0), (6, 7): (38, 0), (2, 8): (32, 0), (7, 10): (45, 0), (6, 12): (32, 0), (7, 13): (45, 0), (8, 14): (42, 0), (8, 17): (50, 0)}
KALT = {(6, 3), (6, 7), (8, 14)}


def lampen():
    for (i, j), (e, g) in LAMPEN.items():
        x, z = ORT(i, j); quer = not ('v' in nachbarn(i, j) or 'h' in nachbarn(i, j))
        with lage(verschiebe(x, H - .42, z), drehe('y', 90 if quer else 0)):
            kasten((0, .06, 0), (.16, .08, .74), .02, **DUNKEL); kasten((0, .0, 0), (.1, .06, .64), .02, **LICHT(KALTLICHT if (i, j) in KALT else WARMLICHT, 5 if e < 12 else 15, g))
            for q in (-.24, 0, .24):
                schlauch([(-.085, .05, q), (-.085, -.06, q), (.085, -.06, q), (.085, .05, q)], .006, 5, **STAHL)
            for q in (-.3, .3):
                schlauch([(0, .08, q), (0, .42, q)], .008, 5, **EISEN)


def lager():
    """Eddas erstes Versteck: hier hat sie gezählt und geschrieben"""
    x, z = ORT(1, 9); xw = x - C / 2
    with lage(wandrahmen(xw, z, '+x')):
        kleber('schrift', 0, 1.28, 1.56, .78, .0365, 1)
    with lage(verschiebe(x - .45, 0, z - C - .35), drehe('y', 8)):
        kiste(.8, .5, .55, OLIV); block(0, 0, .8, .55, .5)
        with lage(verschiebe(.12, .5, .02)):
            dreh([(.06, 0), (.065, .02), (.065, .16), (.05, .19), (.05, .2), (0, .2)], 16, 40, **ORANGE); dreh([(0, .201), (.045, .201)][::-1], 14, **LICHT(WARMLICHT, 18))
        with lage(verschiebe(-.2, .5, .05)):
            dreh([(.028, 0), (.036, .01), (.036, .09), (.031, .09), (.03, .02), (0, .02)], 12, 40, **HELL)
    with lage(verschiebe(x + 1.75, 0, z - C - .4), drehe('y', 84)):
        kasten((0, .05, 0), (.7, .08, 1.0), .035, 'u', **dict(kind='weich', farbe='#4a4f45', rau=.9)); block(0, 0, .7, 1.0, .1)
        with lage(verschiebe(.0, .1, .1)):
            decke_stoff(.8, .7, dict(STOFF, farbe='#5a3a30'), 8, .06)
    for k in range(6):
        with lage(verschiebe(x + .2 + k * .11, .05 if k % 3 == 1 else 0, z - C - .72 + .06 * (k % 2)), *([drehe('x', 90)] if k % 3 == 1 else [])):
            dreh([(.045, 0), (.05, .006), (.05, .12), (.045, .126), (0, .12)], 14, 40, **dict(STAHL, farbe=['#9a8a62', '#8a4a32', '#7b8285'][k % 3]))
    with lage(verschiebe(x - .42, 0, z + .5), drehe('y', -12)):
        kiste(.6, .6, .5); block(0, 0, .6, .5, .6)


def nischen():
    x, z = ORT(0, 4)
    with lage(wandrahmen(x - C / 2, z, '+x')):      # Lautsprecher, aus dem Kajas Stimme kommt
        kasten((0, 1.7, .14), (.5, .5, .14), .02, 'h', **DUNKEL); lamellen(0, 1.7, .36, .36, 7, .2); kasten((.18, 1.98, .2), (.03, .03, .02), .006, 'h', **LICHT(ROT, 10, 1))
    with lage(verschiebe(x - .5, 0, z - .45), drehe('y', 15)):
        kiste(.6, .5, .6, GELB); block(0, 0, .6, .6, .5)
    x, z = ORT(4, 11)                               # Nische hinter dem Lüfter: Werkzeugtasche
    with lage(verschiebe(x - .45, 0, z - .1), drehe('y', 74)):
        kasten((0, .17, 0), (.56, .28, .3), .06, 'u', **dict(kind='weich', farbe='#6b4a26', rau=.8)); kasten((0, .3, 0), (.5, .03, .05), .01, **EISEN)
        schlauch([(-.2, .28, .08), (-.17, .45, .06), (.17, .45, .06), (.2, .28, .08)], .014, 7, 4, **GUMMI); kasten((.08, .34, -.03), (.03, .16, .03), .008, **STAHL); kasten((-.1, .33, -.05), (.05, .1, .03), .01, **ORANGE); kasten((0, .16, .152), (.3, .14, .012), .01, 'h', **dict(kind='weich', farbe='#54391c', rau=.8))
        block(0, 0, .56, .34, .4)


def spuren():
    """Eddas Zeichen an den Pfosten und Wänden, Kratzspuren, Harz"""
    for i, j, s, name, b, h, y, w in ((2, 1, 'r', 'pfeil_e', .5, .5, 1.75, -90), (2, 8, 'r', 'pfeil_e', .5, .5, 1.6, -90), (6, 4, 'l', 'still', .6, .6, 1.7, 3), (8, 12, 'l', 'still', .55, .55, 1.65, -4), (8, 14, 'l', 'pfeil_e', .5, .5, 1.7, 90)):
        x, z = ORT(i, j); di, dj, n = SEITEN[s]
        with lage(wandrahmen(x + di * C / 2, z - dj * C / 2, n)):
            kasten((0, y, .115), (b + .1, h + .1, .03), .01, 'h', **dict(HELL, farbe='#7f8783')); kleber(name, 0, y, b, h, .1305, w)
    for i, j, x_, z_, g in ((6, 3, .3, 0, 1.0), (8, 13, .3, .2, 1.1), (6, 7, .3, .1, .9), (7, 13, 0, 0, .8), (8, 11, .4, 0, .9)):
        x, z = ORT(i, j)
        with lage(verschiebe(x + x_, H - .28, z + z_), drehe('x', 90)):
            harzfleck(0, 0, g, 9, 4, .3)
    for i, j in ((6, 4), (4, 6), (7, 10), (8, 13), (2, 3)):
        x, z = ORT(i, j); l = random.uniform(.5, 1.1); schlauch([(x - .4, H - .2, z), (x - .36, H - .2 - l * .5, z + .04), (x - .41, H - .2 - l, z)], [.045, .022, .006], 7, 4, enden=True, **HARZ)
    for (i, j), n in (((2, 3), 5), ((4, 6), 6), ((6, 6), 5), ((7, 10), 6), ((8, 12), 5), ((1, 4), 3)):
        x, z = ORT(i, j); schutt(n, (x - .8, x + .8, z - .8, z + .8), .06)
    x, z = ORT(8, 17)
    with lage(wandrahmen(x, z - C / 2, '+z')):
        wand_mit_loch(-C / 2, C / 2, H, -.75, .75, 2.3, y0=-.5, **DUNKEL); tuer('ausgang', 1.5, 2.25, licht=ROT)
    x, z = ORT(2, 0)                                # Einstieg aus der Krankenstation, hinter Jona zugefallen
    with lage(wandrahmen(x, z + C / 2, '-z')):
        kasten((0, 1.05, .12), (1.3, 1.7, .08), .05, 'h', **ORANGE); kasten((0, 1.05, .165), (1.0, 1.4, .02), .03, 'h', **dict(ORANGE, farbe='#a8461a'))
        with lage(verschiebe(0, 1.05, .2), drehe('x', 90)):
            schlauch([(.2 * math.cos(a), .04, .2 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 25)], .018, 8, **EISEN); dreh([(0, -.02), (.05, -.02), (.05, .05), (0, .06)], 12, **EISEN)
            for a in (0, 60, 120):
                with lage(drehe('y', a)):
                    kasten((0, .04, 0), (.4, .018, .024), .004, **EISEN)


def aufbauen():
    huelle(); lampen(); lager(); nischen(); spuren()
    for n, (i, j) in ((1, (6, 8)), (2, (8, 15))):
        x, z = ORT(i, j)
        with lage(wandrahmen(x, z, '+z')):
            luefter(n)


P = lambda i, j, y=.1, dx=0., dz=0.: [round(ORT(i, j)[0] + dx, 2), y, round(ORT(i, j)[1] + dz, 2)]
PUNKTE = dict(start=[ORT(2, 0)[0], 0, ORT(2, 0)[1] + .2], blick=0, lager=P(1, 9, 1.35, -.7), klappe1=P(2, 6, 1.3, -.8), klappe2=P(6, 5, 1.3, .8), klappe3=P(6, 13, 1.3, -.8), luefter1=P(6, 8, 1.2, 0, .2), luefter2=P(8, 15, 1.2, 0, .2),
              nische1=P(0, 4, .9), nische2=P(4, 11, .4, -.3), ausgang=P(8, 17, 1.2, 0, -.7), brut1=P(8, 13), brut2=P(6, 3), brut3=P(8, 11), brut4=P(6, 7), dampf=P(2, 3, 2.2, -.6), schacht=P(6, 6, 6),
              schaechte=[P(6, 3, .4, .55), P(8, 11, .4, .55), P(8, 13, .4, .55), P(6, 7, .4, .55)],
              wege=[[P(i, j)[0], P(i, j)[2]] for i, j in ((2, 1), (2, 2), (4, 2), (6, 2), (6, 4), (6, 6), (4, 6), (2, 6), (2, 4), (2, 8), (6, 7))],
              wege2=[[P(i, j)[0], P(i, j)[2]] for i, j in ((6, 10), (8, 10), (8, 12), (8, 13), (6, 13), (6, 11), (7, 10), (6, 12))])
GRENZEN = [-8.6, 8.6, -20.0, 17.2]
SPIEGEL = [[-8.55, 0, -17.1], [8.55, H, 17.1]]; SONDE = [P(4, 6)[0], 1.7, P(4, 6)[2]]; LEITLICHT = [.2, 1, .2]; DUNST = [.040, .044, .042, .020]; BELICHTUNG = 2.1


def punkt(i, j, y, e, g=0, c=(1, .70, .40), dx=0., dz=0., r=.06):
    x, z = ORT(i, j); return dict(art='POINT', ort=(x + dx, y, z + dz), ziel=(x + dx, 0, z + dz + .01), energy=e * 1.35, grp=g, color=c, shadow_soft_size=r)


KALT_ = (.78, .9, 1)
LICHTER = [punkt(i, j, H - .62, e, g, KALT_ if (i, j) in KALT else (1, .70, .40)) for (i, j), (e, g) in LAMPEN.items()]
LICHTER += [dict(art='AREA', ort=(ORT(i, j)[0], h - .1, ORT(i, j)[1]), ziel=(ORT(i, j)[0], 0, ORT(i, j)[1] + .01), shape='RECTANGLE', size=1.2, size_y=.9, energy=170, color=KALT_) for (i, j), h in HOCH.items()]
LICHTER += [punkt(6, 9, 1.5, 60, 1, KALT_, 0, -.3), punkt(8, 16, 1.5, 60, 1, KALT_, 0, -.3)]                 # Gegenlicht hinter den Lüftern, zerhackt vom Rad
LICHTER += [punkt(1, 6, 1.75, 45, 0, KALT_, -.45), punkt(7, 5, 2.1, 34, 0, (.45, .8, 1), .2), punkt(5, 13, 1.9, 26, 0, (1, .66, .34), -.45), punkt(1, 10, .85, 10, 0, (1, .66, .34), -.3, -.2)]
