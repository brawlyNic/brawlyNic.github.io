"""Gärten: Gewächshaus unter einem Glasgewölbe. In der Mitte steht der Ursprung, ein Baum, den das Geflecht übernommen hat."""
import math
import random
import numpy as np
import geo
from geo import *
from bauteile import *
from pflanzen import *

random.seed(33)
HB, LZ, WAND, HOCH = 11., 13.5, 3.6, 9.4
FELDER = [-12, -9, -6, -3, 0, 3, 6, 9, 12]
DUNKELWAND = dict(DUNKEL, farbe='#1c2024', dichte=.4)
MAGENTA = '#ff4fc0'
SONNE = (.30, -.86, .42)
GRUENWEISS = dict(HELL, farbe='#a9b3aa')


def bogen(t, r=0.):
    """Punkt im Gewölbe, t von 0 (rechts) bis 1 (links), r nach innen"""
    a = math.pi * t; return (HB - r) * math.cos(a), WAND + (HOCH - WAND - r) * math.sin(a)


def gewoelbe():
    N = 10
    for z in [-13.3, *[f + 1.5 for f in FELDER[:-1]], 13.3]:
        with lage(verschiebe(0, 0, z - .13)):
            for i in range(N):
                a, b = i / N, (i + 1) / N; prisma([bogen(a), bogen(b), bogen(b, .3), bogen(a, .3)], .26, .02, hinten=True, **dict(GRUENWEISS, dichte=.7))
            for i in range(1, N, 2):
                x, y = bogen(i / N, .3); w = math.degrees(math.atan2(y - WAND, x)) - 90
                with lage(verschiebe(x, y, .13), drehe('z', w)):
                    kasten((0, .02, 0), (.42, .1, .36), .02, **DUNKEL)
    for i in range(1, N):                       # Längsträger
        x, y = bogen(i / N, .1)
        for z in FELDER:
            with lage(verschiebe(x, y, z), drehe('z', math.degrees(math.atan2(y - WAND, x)))):
                kasten((0, 0, 0), (.14, .1 if i % 5 else .2, 2.76), .012, 'vh', **dict(GRUENWEISS, dichte=.5))
    for i in range(N):                          # Sprossen in der Mitte der Felder
        (x0, y0), (x1, y1) = bogen((i + .02) / N, .05), bogen((i + .98) / N, .05)
        for z in FELDER:
            schlauch([(x0, y0, z), (x1, y1, z)], .022, 5, **dict(GRAU, dichte=.4))
    # geschlossene Felder: Notpaneele, wo Glas fehlt
    for i, z in ((2, 6), (7, -3), (7, -6), (1, -12), (8, 9)):
        (x0, y0), (x1, y1) = bogen((i + .05) / N, -.02), bogen((i + .95) / N, -.02)
        flaeche((x0, y0, z + 1.4), (x0, y0, z - 1.4), (x1, y1, z - 1.4), (x1, y1, z + 1.4), **dict(GRAU, dichte=.5))
    # Bewässerung unter dem Dach
    for x, y in ((-3.4, 7.55), (3.4, 7.55)):
        for a in (LZ, 0):
            schlauch([(x, y, a), (x, y, a - LZ)], .06, 8, **dict(KUPFER, dichte=.5))
        for z in np.arange(-12, 13, 3):
            schlauch([(x, y, z), (x, y - .3, z)], .02, 6, **STAHL)
            with lage(verschiebe(x, y - .36, z)):
                dreh([(0, 0), (.06, 0), (.02, .07), (0, .07)], 10, 40, **STAHL)


def waende():
    for s, n in ((-1, '+x'), (1, '-x')):
        for i, z in enumerate(FELDER):
            with lage(wandrahmen(s * HB, z, n)):
                u = 2.9 if (s, i) == PUMPENHAUS else -.1
                flaeche((-1.5, u, 0), (1.5, u, 0), (1.5, WAND, 0), (-1.5, WAND, 0), **DUNKELWAND)
                kasten((0, WAND - .3, .08), (2.6, .5, .16), .02, 'h', **GRUENWEISS); lamellen(0, WAND - .3, 2.2, .26, 4, .16)
                art = {(-1, 2): 'ventil1', (1, 4): 'ventil2', (-1, 7): 'ventil3'}.get((s, i))
                if art:
                    ventil(art)
                    for x in (-.95, .95):
                        paneel(x, 1.6, .6, 2.9, .02, .07, **GRUENWEISS)
                elif (s, i) == (1, 7): kuehlfach()
                elif (s, i) == PUMPENHAUS: pumpenhaus()
                elif (s, i) == (1, 1): feld_rohre()
                elif (s, i) == (-1, 5): feld_lautsprecher()
                else: pflanzregal(i + (s > 0))
        for i, z in enumerate([-13.3, *[f + 1.5 for f in FELDER[:-1]], 13.3]):
            with lage(wandrahmen(s * HB, z, n)):
                hallenstuetze(WAND, 1 if (s, i) in ((-1, 6), (1, 2), (1, 8)) else 0, .36)
                block(0, .2, .5, .6, 9)
        z = FELDER[PUMPENHAUS[1]] if s == PUMPENHAUS[0] else None
        if z is None:
            block(s * (HB + .3), 0, .8, 2 * LZ + 6, 9)
        else:                                   # Lücke für das Pumpenhaus
            block(s * (HB + .3), (z + 1.4 + LZ + 3) / 2, .8, LZ + 3 - z - 1.4, 9); block(s * (HB + .3), (z - 1.4 - LZ - 3) / 2, .8, z - 1.4 + LZ + 3, 9)
    for z, n, tn in ((LZ, '-z', 'eingang'), (-LZ, '+z', 'ausgang')):
        with lage(wandrahmen(0, z, n)):
            wand_mit_loch(-HB, HB, WAND + .3, -1.3, 1.3, 2.8, **DUNKELWAND)
            tuer(tn, 2.4, 2.75, schild='labor' if tn == 'ausgang' else 'frachtb')
            for s in (-1, 1):
                for j, x in enumerate((3.3, 6.3, 9.3)):
                    with lage(verschiebe(s * x, 0, 0)):
                        (feld_konsole if (s, j, tn) == (1, 1, 'eingang') else feld_wandschirm if (s, j, tn) == (-1, 0, 'ausgang') else pflanzregal if j == 1 else feld_glatt)()
                        kasten((0, WAND - .3, .08), (2.6, .5, .16), .02, 'h', **GRUENWEISS)
                for x in (4.8, 7.8, 10.8):
                    with lage(verschiebe(s * x, 0, 0)):
                        hallenstuetze(WAND, 0, .36)
                block(s * (1.62 + (HB - 1.62) / 2), .05, HB - 1.62, .5, 9)
            # Giebel: Fachwerk mit Glas
            for i in range(10):
                p, q = bogen(i / 10), bogen((i + 1) / 10); f = -1 if n == '-z' else 1
                for a, b in ((p, (p[0] * .5, WAND + .1)),) if i else ():
                    schlauch([(a[0] * f, a[1], .05), (b[0] * f, b[1], .05)], .05, 6, **dict(GRUENWEISS, dichte=.5))
            for x in np.arange(-9, 9.1, 3):
                h = WAND + (HOCH - WAND) * math.sqrt(1 - (x / HB) ** 2); kasten((x, (WAND + h) / 2, .06), (.14, h - WAND, .16), .015, 'h', **GRUENWEISS)
            for y in (5.4, 7.4):
                b = HB * math.sqrt(1 - ((y - WAND) / (HOCH - WAND)) ** 2); kasten((0, y, .06), (2 * b, .12, .12), .012, 'h', **dict(GRUENWEISS, dichte=.7))
            kasten((0, WAND + .12, .15), (2 * HB - .3, .3, .34), .03, 'h', **GRAU)


PUMPENHAUS = (-1, 0)


def pumpenhaus():
    """Umwälzpumpe des Nyx-Kreises: dicke Rohre, Motor, Schaltkasten"""
    P = dict(kind='lack', farbe='#5a7280', rau=.5); R = dict(ORANGE, farbe='#b32a16')
    nebenraum(3.0, 3.0, 2.9, 2.6, 1.2, 2.2, schild=('pumpenhaus', 4), front=GRUENWEISS, innen=dict(GRAU, farbe='#5f6d68'), licht='#dff2e4', em=10, lampe=(-.3, 0))
    with lage(verschiebe(.35, 0, -2.45)):
        kasten((0, .1, 0), (2.0, .2, .9), .03, 'u', **DUNKEL)
        with lage(verschiebe(-.35, .62, 0), drehe('z', 90)):                    # Motor mit Kühlrippen
            dreh([(0, -.5), (.26, -.48), (.32, -.4), (.32, .4), (.26, .46), (0, .46)], 26, 40, **P)
            for y in np.arange(-.36, .4, .08):
                dreh([(.32, y), (.36, y), (.36, y + .03), (.32, y + .03)], 26, 30, **P)
        with lage(verschiebe(.55, .66, 0), drehe('z', 90)):                     # Pumpengehäuse
            dreh([(0, -.2), (.3, -.2), (.42, -.12), (.42, .12), (.3, .2), (0, .2)], 28, 40, **EISEN)
            for a in range(0, 360, 45):
                with lage(drehe('y', a), verschiebe(.36, -.16, 0), drehe('x', 90)):
                    schraube(0, 0, 0, .022)
        kasten((.1, .3, 0), (.3, .3, .5), .03, **EISEN)
        schlauch([(.55, 1.0, -.05), (.55, 1.7, -.05), (.55, 2.6, -.05)], .13, 16, **P); schlauch([(.78, .6, .0), (1.0, .55, .1), (1.05, .3, .3), (1.05, .0, .35)], .12, 14, 4, **P)
        for y in (1.15, 1.9):
            with lage(verschiebe(.55, y, -.05)):
                dreh([(.13, -.05), (.19, -.05), (.19, .05), (.13, .05)], 16, **EISEN)
        with lage(verschiebe(.55, 1.52, .1), drehe('x', 90)):
            dreh([(.09, 0), (.09, .04), (.075, .04), (.075, .025), (0, .025)], 18, **EISEN)
        with lage(verschiebe(.55, 1.52, .1)):
            kleber('mano', 0, 0, .15, .15, .0265)
        block(0, 0, 2.1, .95, 1.2)
    with lage(wandrahmen(-1.5, -1.35, '+x')):                                   # Schaltkasten mit Hebel
        kasten((0, 1.4, .1), (.9, 1.2, .2), .02, 'h', **GRUENWEISS); kasten((0, 1.55, .205), (.7, .7, .02), .01, 'h', **DUNKEL)
        bildschirm('wasser', 0, 1.7, .56, .28, .215, .03, em=1.4)
        for k in range(4):
            kasten((-.21 + k * .14, 1.34, .22), (.08, .08, .03), .01, 'h', **([LICHT(ROT, 4), LICHT(BERNSTEIN, 3), HELL, HELL][k]))
        kleber('warnung', 0, 1.0, .4, .2, .2025)
        for x in (-.3, 0, .3):
            schlauch([(x, 2.0, .1), (x, 2.6, .1)], .022, 8, **EISEN)
        block(0, .1, .9, .24)
    with lage(verschiebe(-.95, 0, -2.75)):
        tonne(dict(GRAU, farbe='#5a7280')); block(0, 0, .6, .6, .88)
    with lage(verschiebe(.3, .004, -1.2), drehe('x', -90)):
        kleber('russ', 0, 0, 1.3, 1.1, .003, 20, .8)


def feld_lautsprecher():
    """Eddas Lautsprecher für die Beete: Trichter an der Säule, Kassettenfach in Griffhöhe"""
    feld_glatt()
    kasten((0, 1.45, .17), (.66, .8, .18), .025, 'h', **GRUENWEISS); kasten((0, 1.6, .265), (.5, .26, .02), .008, 'h', **DUNKEL)
    for s in (-1, 1):                           # Kassettenspulen
        with lage(verschiebe(s * .1, 1.6, .275), drehe('x', 90)):
            dreh([(0, 0), (.05, 0), (.05, .012), (.02, .016), (0, .016)], 16, 40, **HELL)
    for k in range(4):
        kasten((-.18 + k * .12, 1.33, .27), (.09, .06, .03), .008, 'h', **([LICHT('#7dffb0', 3), HELL, HELL, ORANGE][k]))
    kleber('giesslied', 0, 1.19, .4, .1, .2615)
    schlauch([(0, 1.85, .16), (0, 2.5, .18), (0, 2.62, .3)], .03, 10, 3, **STAHL)
    for s in (-1, 1):
        with lage(verschiebe(s * .22, 2.6, .34), drehe('y', s * 34), drehe('x', 78)):
            dreh([(.05, -.12), (.06, .02), (.1, .16), (.2, .3), (.26, .34), (.265, .34), (.21, .29), (.11, .14), (.03, .0)], 24, 60, **dict(GRUENWEISS)); dreh([(0, -.2), (.09, -.2), (.09, -.08), (.05, -.06)], 18, 40, **DUNKEL)
    schlauch([(-.24, 2.6, .3), (.24, 2.6, .3)], .022, 8, **STAHL)


def feld_wandschirm():
    sockel(); paneel(-.66, 1.06, 1.24, 1.02, .02, .08, einzug=.13); paneel(.66, 1.06, 1.24, 1.02, .02, .08, einzug=.13)
    kasten((0, 2.2, .05), (2.56, 1.16, .08), .012, 'h', **DUNKEL)
    bildschirm('wasser', -.62, 2.2, 1.0, .5, .09, em=1.1); bildschirm('leben', .62, 2.2, 1.0, .5, .09, em=1.1, farbe='#d08434')


def pflanzregal(k=0):
    """Wandregal mit drei Etagen Anzucht unter Pflanzenlicht"""
    kasten((0, 1.5, .02), (2.58, 2.95, .04), .01, 'h', **GRUENWEISS)
    for x in (-1.24, 1.24):
        kasten((x, 1.45, .28), (.05, 2.9, .5), .01, 'h', **GRAU)
    for e, y in enumerate((.25, 1.15, 2.05)):
        kasten((0, y, .3), (2.42, .07, .5), .01, 'h', **HELL); kasten((0, y + .1, .54), (2.42, .16, .025), .006, **GRUENWEISS)
        kasten((0, y + .11, .3), (2.38, .02, .44), 0, 'udhrlv', kind='weich', farbe='#241b14', rau=.95)
        kasten((0, y + .8, .3), (2.3, .04, .2), .008, **DUNKEL)
        an = (k + e) % 4 != 3
        kasten((0, y + .775, .3), (2.2, .02, .06), .005, **(LICHT(MAGENTA if (k + e) % 3 else '#ffe2f4', 7, 1 if (k, e) == (4, 1) else 0) if an else dict(kind='lack', farbe='#8b979b', rau=.2)))
        n = 6
        for i in range(n):
            if random.random() < .12:
                continue
            with lage(verschiebe(-1.0 + i * .4 + random.uniform(-.04, .04), y + .12, .3 + random.uniform(-.05, .05))):
                [lambda: salat(.21, '#6f9a45'), lambda: salat(.2, '#7a4a62'), lambda: farn(.34, 7), lambda: gras(.34, 9)][(k * 2 + e) % 4]()
    kleber('klein1', -.9, .29, .3, .075, .5555)
    block(0, .28, 2.6, .58, 2.9)


def kuehlfach():
    """Probenschrank, hier liegt der erste Hinweis auf das Eis"""
    kasten((0, 1.35, .3), (2.5, 2.6, .56), .03, 'h', **HELL)
    for x in (-.62, .62):
        kasten((x, 1.45, .59), (1.1, 1.9, .04), .015, 'h', **GRAU); kasten((x, 1.6, .615), (.86, 1.35, .02), .008, 'h', **dict(kind='lack', farbe='#0c1a20', rau=.08))
        for k in range(4):
            kasten((x, 1.08 + k * .32, .628), (.8, .012, .01), .002, 'h', **LICHT(CYAN, 2.5))
            for q in range(5):
                with lage(verschiebe(x - .3 + q * .15, 1.09 + k * .32, .66)):
                    dreh([(0, 0), (.03, 0), (.03, .12), (.022, .14), (0, .14)], 10, 30, **random.choice([HELL, dict(HARZ, farbe='#241019'), STAHL]))
        kasten((x * .18, 1.5, .64), (.035, .5, .05), .01, **STAHL)
    kasten((0, 2.5, .6), (1.7, .22, .03), .01, 'h', **DUNKEL); kleber('nyx', -.35, 2.5, .4, .2, .6155); kleber('gefahr', .5, 2.5, .2, .2, .6155)
    kleber('klein3', .62, .6, .3, .075, .5805); kasten((0, .22, .62), (2.3, .2, .03), .01, 'h', **DUNKEL)
    block(0, .32, 2.6, .7, 2.6)


def beet(x, z, b, t, h=.55, w=0):
    """Hochbeet; liefert die Höhe der Erde, Pflanzen danach in 'with lage(verschiebe(x, 0, z))' setzen"""
    with lage(verschiebe(x, 0, z), drehe('y', w)):
        for s in (-1, 1):
            kasten((s * (b / 2 - .06), h / 2, 0), (.12, h, t), .02, 'u', **GRUENWEISS); kasten((0, h / 2, s * (t / 2 - .06)), (b - .24, h, .12), .02, 'url', **GRUENWEISS)
            kasten((s * (b / 2 - .05), h + .02, 0), (.18, .05, t + .06), .014, **dict(GRAU)); kasten((0, h + .02, s * (t / 2 - .05)), (b - .26, .05, .18), .014, 'rl', **dict(GRAU))
            kasten((s * (b / 2 + .004), .09, 0), (.012, .035, t - .3), .003, **LICHT(BERNSTEIN if (x + z) % 2 < 1 else CYAN, 3.0))
            for q in np.arange(-t / 2 + .5, t / 2 - .3, .9):
                kasten((s * (b / 2 + .008), h * .55, q + .2), (.02, .2, .6), .008, **dict(GRAU, farbe='#7f8a86'))
        f = erde(b - .24, t - .24, .2, h0=h - .1)
        for s in (-1, 1):                       # Tropfschläuche
            schlauch([(s * b * .22, h + .06, -t / 2 + .1), (s * b * .22 + .05, h + .1, 0), (s * b * .22, h + .06, t / 2 - .1)], .014, 5, 4, **GUMMI)
        block(0, 0, b, t, h)
    return f


def setze(x, z, f, px, pz, was, *a, **k):
    with lage(verschiebe(x + px, f(px, pz) - .02, z + pz)):
        was(*a, **k)


def pflanzlampe(x, z, l=3.0, y=3.1, grp=0, em=10, w=0):
    """Hängende Leiste mit Pflanzenlicht"""
    with lage(verschiebe(x, y, z), drehe('y', w)):
        kasten((0, .04, 0), (.34, .07, l), .015, **DUNKEL)
        for s in (-.09, .09):
            kasten((s, -.003, 0), (.05, .02, l - .2), .006, 'o', **(LICHT(MAGENTA if s < 0 else '#ff9fe0', em, grp) if em else dict(kind='lack', farbe='#8b979b', rau=.2)))
        for q in (-l / 2 + .3, l / 2 - .3):
            schlauch([(0, .07, q), (0, 7.4 - y, q)], .008, 4, **EISEN)


def beete():
    U = random.uniform
    def streu(n, b, t, rand=.25):
        for _ in range(n):
            yield U(-b / 2 + rand, b / 2 - rand), U(-t / 2 + rand, t / 2 - rand)
    # Tomaten in Reihen
    f = beet(-5.4, 9.2, 3.4, 3.8)
    for i in range(4):
        for j in range(5):
            if (i, j) != (2, 1):
                setze(-5.4, 9.2, f, -1.2 + i * .8, -1.4 + j * .7, tomate, U(1.3, 1.9))
    for p in streu(12, 3.4, 3.8): setze(-5.4, 9.2, f, *p, gras, .25, 8)
    pflanzlampe(-6.0, 9.2); pflanzlampe(-4.8, 9.2, em=0)
    # Farndschungel mit Baum
    f = beet(5.4, 8.8, 3.4, 4.2)
    for p in streu(13, 3.4, 4.2): setze(5.4, 8.8, f, *p, farn, U(.7, 1.15))
    for p in streu(7, 3.4, 4.2): setze(5.4, 8.8, f, *p, grossblatt, U(.8, 1.3), 7)
    setze(5.4, 8.8, f, .3, -.4, baum, 5.2, 2.1, 620); nest(5.0, 6.6, 180)
    # Blumen und Salat
    f = beet(-5.4, 3.3, 3.4, 4.0)
    for p in streu(16, 3.4, 4.0): setze(-5.4, 3.3, f, *p, blume, U(.45, .85), .15, random.choice(['#d8d3e2', '#cfa9c4', '#e3dccb']))
    for p in streu(9, 3.4, 4.0): setze(-5.4, 3.3, f, *p, farn, U(.4, .7), 8, '#5d8a44')
    for p in streu(9, 3.4, 4.0): setze(-5.4, 3.3, f, *p, gras, .5, 14)
    f = beet(5.6, 2.8, 3.0, 4.0)
    for i in range(5):
        for j in range(7):
            if random.random() < .9:
                setze(5.6, 2.8, f, -1.1 + i * .55, -1.55 + j * .52, salat, U(.2, .28), random.choice(['#7da04a', '#6b8f3f', '#80506a']))
    pflanzlampe(5.6, 2.8, grp=1)
    # Dunkle Seite: befallene Beete
    f = beet(-5.5, -3.6, 3.2, 4.4)
    for p in streu(8, 3.2, 4.4): setze(-5.5, -3.6, f, *p, grossblatt, U(.9, 1.5), 8, '#33562f')
    for p in streu(9, 3.2, 4.4): setze(-5.5, -3.6, f, *p, farn, U(.5, 1.0), 9, '#48693a')
    setze(-5.5, -3.6, f, -.4, .6, baum, 4.6, 1.8, 420, '#46682f'); nest(-3.85, -3.2, 90)
    f = beet(5.5, -4.2, 3.2, 4.2)
    for p in streu(18, 3.2, 4.2): setze(5.5, -4.2, f, *p, blume, U(.5, 1.0), .19, '#7c1f2c', .32, 4)
    for p in streu(7, 3.2, 4.2): setze(5.5, -4.2, f, *p, farn, U(.5, .9), 9, '#4a3340')
    nest(3.85, -4.6, -90)
    f = beet(-5.3, -9.6, 3.2, 3.2)
    for p in streu(9, 3.2, 3.2): setze(-5.3, -9.6, f, *p, farn, U(.7, 1.1), 11, '#4b6b35')
    setze(-5.3, -9.6, f, .2, .1, baum, 4.0, 1.6, 380)
    f = beet(5.3, -9.8, 3.2, 3.0)
    for p in streu(10, 3.2, 3.0): setze(5.3, -9.8, f, *p, grossblatt, U(.8, 1.4), 8)
    for p in streu(8, 3.2, 3.0): setze(5.3, -9.8, f, *p, gras, .7, 18)
    # Beet vor dem Eingang bricht den Blick
    f = beet(0, 7.6, 2.8, 1.8)
    for p in streu(6, 2.8, 1.8): setze(0, 7.6, f, *p, farn, U(.55, .85))
    for p in streu(5, 2.8, 1.8): setze(0, 7.6, f, *p, blume, U(.5, .8), .16)
    for p in streu(6, 2.8, 1.8): setze(0, 7.6, f, *p, gras, .5, 14)
    for q in ((-5.4, 9.2, 3.4, 3.8, 7), (5.4, 8.8, 3.4, 4.2, 9), (-5.4, 3.3, 3.4, 4.0, 8), (5.6, 2.8, 3.0, 4.0, 4), (-5.5, -3.6, 3.2, 4.4, 11), (5.5, -4.2, 3.2, 4.2, 7), (-5.3, -9.6, 3.2, 3.2, 8), (5.3, -9.8, 3.2, 3.0, 8), (0, 7.6, 2.8, 1.8, 7)):
        saum(*q)
    pflanzlampe(-5.5, -3.6, em=0); pflanzlampe(5.5, -4.2, grp=1); pflanzlampe(-5.3, -9.6, 2.4); pflanzlampe(5.3, -9.8, 2.4, em=0)


def saum(x, z, b, t, zahl, h=.6):
    """Bewuchs, der über den Beetrand hängt, und Moos auf der Erde"""
    U = random.uniform
    for _ in range(zahl):
        s = random.choice((-1, 1))
        if random.random() < b / (b + t):
            px, pz, w = U(-b / 2 + .2, b / 2 - .2), s * (t / 2 - .16), 90 * s
        else:
            px, pz, w = s * (b / 2 - .16), U(-t / 2 + .2, t / 2 - .2), 0 if s > 0 else 180
        a = math.radians(w); c, q = math.cos(a), math.sin(a)
        ranke_blatt([(x + px, h, z + pz), (x + px + c * .24, h + .06, z + pz + q * .24), (x + px + c * .3 + U(-.1, .1), h - U(.15, .5), z + pz + q * .3)], 26, r=.007)
    for _ in range(int(b * t * 7)):
        with lage(verschiebe(x + U(-b / 2 + .2, b / 2 - .2), h - .03, z + U(-t / 2 + .2, t / 2 - .2))):
            gras(U(.12, .24), 5, random.choice(['#5b7a35', '#6d8440', '#46602e']))


NESTER = []


def nest(x, z, w):
    """Brutnest am Beetrand mit Wärmelampe daneben. w: Richtung, in die es wächst"""
    NESTER.append((x, z))
    with lage(verschiebe(x, .02, z), drehe('y', w), drehe('x', -90)):
        harzfleck(0, 0, 1.0, 9, 0)
        for px, py, r in ((0, .1, .3), (.32, -.05, .2), (-.3, .0, .22), (.1, -.28, .16), (-.16, .36, .18)):
            harzknolle(px, py, r, .5)
    with lage(verschiebe(x, 0, z), drehe('y', w)):
        with lage(verschiebe(.75, 0, .75), drehe('y', 45)):
            waermelampe()
    block(x, z, .7, .7, .4)


def ursprung():
    """Becken in der Mitte mit dem übernommenen Baum"""
    dreh([(3.1, 0), (3.1, .42), (3.06, .46), (2.72, .46), (2.68, .42), (2.68, .02)], 40, 50, **GRUENWEISS)
    dreh([(3.11, .1), (3.125, .1), (3.125, .135), (3.11, .135)], 40, 20, **LICHT(CYAN, 3))
    dreh([(2.7, .03), (0, .03)][::1], 40, 20, **dict(DUNKEL, farbe='#0d1416', dichte=.5))
    f = lambda x, z: .3
    with lage(verschiebe(0, .1, 0)):            # Insel
        dreh([(1.55, 0), (1.35, .28), (.9, .5), (0, .62)], 24, 80, kind='weich', farbe='#241c17', rau=.9)
    for k in range(12):
        a = k * 137.5; x, z = 1.05 * math.cos(math.radians(a)), 1.05 * math.sin(math.radians(a))
        with lage(verschiebe(x, .42, z)):
            (farn(random.uniform(.5, .9), 9, '#4d6a3a') if k % 3 else blume(.7, .2, '#8a2130', .4, 4))
    rnd2 = random.Random(5)
    for k in range(7):                          # verdrehte Stämme aus Holz und Geflecht
        a = k / 7 * 2 * math.pi; p = []; r = []
        for i in range(9):
            t = i / 8; w = a + t * 2.6; q = .5 * (1 - t) ** 1.3 + .16 + .05 * math.sin(i * 2 + k); p.append((q * math.cos(w), .3 + t * 4.6, q * math.sin(w))); r.append(.2 * (1 - t) + .08)
        schlauch(p, r, 9, 3, **(HARZ if k % 2 else HOLZ))
    kronen = []
    for k in range(11):                         # Äste
        a = k * 2.399; l = rnd2.uniform(2.6, 4.6); y0 = rnd2.uniform(3.4, 4.9); y1 = y0 + rnd2.uniform(.2, 1.9); c, s = math.cos(a), math.sin(a)
        p = [(c * .2, y0, s * .2), (c * l * .4, y0 + (y1 - y0) * .7, s * l * .4 + .2), (c * l * .75, y1, s * l * .75), (c * l, y1 - .25, s * l + .15)]
        schlauch(p, [.13, .09, .055, .02], 8, 4, **(HARZ if k % 3 == 0 else HOLZ)); kronen += [(p[2], .9), (p[3], .7), (p[1], .6)]
        for q in range(2):                      # hängende Fäden
            t = rnd2.uniform(.4, .95); o = np.array(p[1]) * (1 - t) + np.array(p[3]) * t; schlauch([o, o - [0, rnd2.uniform(.5, 1.6), 0]], [.018, .006], 5, 2, enden=True, **HARZ)
    for _ in range(3300):
        m, r = rnd2.choice(kronen); d = np.array([rnd2.gauss(0, 1), rnd2.gauss(0, .55), rnd2.gauss(0, 1)]); d *= r * rnd2.random() ** .4 / np.linalg.norm(d); l = rnd2.uniform(.2, .38)
        rot = rnd2.random() < .22
        blatt(np.array(m) + d, rnd2.uniform(0, 360), rnd2.uniform(-35, 30), l, l * .5, BREIT, streuen('#6d2a2c' if rot else '#4a6d33', .2), 1.1, 2, .3, kipp=rnd2.uniform(-40, 40))
    with lage(verschiebe(0, 2.1, .42)):         # Brutknollen am Stamm
        for x, y, r in ((0, 0, .34), (-.28, .42, .24), (.26, .5, .2), (.05, .85, .18), (-.32, -.35, .18)):
            harzknolle(x, y, r, .6)
    for k in range(10):                         # Wurzeln aus Geflecht greifen über den Beckenrand
        a = k / 10 * 2 * math.pi + .2; c, s = math.cos(a), math.sin(a); e = rnd2.uniform(3.6, 4.5)
        schlauch([(c * .5, .7, s * .5), (c * 1.6, .55, s * 1.6), (c * 2.7, .62, s * 2.7), (c * 3.15, .42, s * 3.2), (c * 3.3, .06, s * 3.35), (c * e, .02, s * e + .3)], [.12, .1, .075, .07, .055, .015], 7, 4, **HARZ)
    for w in (0, 30, 60):
        with lage(drehe('y', w)):
            block(0, 0, 6.05, 1.65, .5); block(0, 0, 1.65, 6.05, .5)


HELME = [(3.55, 1.75, 2.0, 200), (-3.3, 1.55, 2.5, 150), (-3.6, 1.9, -1.9, 60), (2.4, 1.6, -3.7, 320)]


def helme():
    for i, (x, y, z, w) in enumerate(HELME):
        with lage(verschiebe(x, y, z)), beweglich(f'helm{i + 1}', punkt=(-.1 * np.sign(x), 5.0 - y, -.3 * np.sign(z))):     # Drehpunkt am Ast
            schlauch([(0, .18, 0), (.03, .8, .02), (-.1 * np.sign(x), 5.0 - y, -.3 * np.sign(z))], [.03, .014, .02], 6, 4, **HARZ)
            for a in (20, 140, 260):
                schlauch([(0, .24, 0), (.13 * math.cos(a), .16, .13 * math.sin(a)), (.18 * math.cos(a), .02, .18 * math.sin(a))], .012, 5, 3, **HARZ)
            with lage(drehe('y', w), drehe('x', 16)):
                helm(kaputt=i != 3)


def boden():
    bodenplatten(-HB, HB, -LZ, LZ, 1.5, farbe=dict(PLATTE, farbe='#6f7a76'))
    with lage(drehe('x', -90)):
        for x, y, b, w in ((2.4, 5.4, 2.6, 10), (-2.6, -6.5, 3, 80), (8.4, 0, 2.6, 200), (-8.4, -7, 2.4, 140), (0, 10.4, 2.8, 30)):
            kleber('russ', x, y, b, b * .9, .006, w, .6, True)
        for x, y, b, w in ((-1.4, 11.5, 1.2, 10), (3.2, -6.6, 1.7, 100), (-8.4, 4.4, 1.3, 220)):
            kleber('erdspur', x, y, b * 1.4, b * 1.4, .0065, w, .9, True)
        kleber('blut', 7.6, -6.6, 1.7, 1.7, .007, 200, .9, True)
        kleber('pfeil', 0, -10.9, 1.1, 1.1, .005, 180, .6, True)
    for z in (5.6, -7.2):                       # Entwässerungsrinnen
        for x in np.arange(-9.6, 9.7, 1.6):
            with lage(verschiebe(x, .012, z), drehe('y', 90)):
                gitterrost(.3, 1.56)
    schutt(50, (-9.5, 9.5, -12, 12), .05)


def wildwuchs():
    """Ranken an Wänden und Gewölbe, Gras in Ritzen, Geflecht an der Rückseite"""
    R = random.Random(12); u = R.uniform
    for x, z in ((-9.6, 11.4), (-10.2, 3.0), (9.8, 5.4), (10.2, -7.6), (-9.9, -10.5), (3.4, 11), (-3.4, -4), (-3.4, 6.4), (3.4, -10), (7.5, 0.5)):
        h = 7.4 if abs(x) < 4 else WAND + (HOCH - WAND) * math.sqrt(1 - (x / HB) ** 2) - .3
        for k in range(3):
            l = u(1.4, 3.6); a, b = u(-.5, .5), u(-.7, .7); ranke_blatt([(x + a, h, z + b), (x + a + u(-.2, .2), h - l * .5, z + b + u(-.2, .2)), (x + a + u(-.3, .3), h - l, z + b)], 13)
    for s in (-1, 1):
        for z in (-7.4, -1.4, 7.5):
            p = [(s * 10.55, 0, z)]
            for k in range(6):
                p.append((s * (10.5 - .02 * k), .5 + k * .6, z + u(-.35, .35)))
            ranke_blatt(p, 12)
    for _ in range(34):
        x, z = u(-9.4, 9.4), u(-12, 12)
        if abs(x) > 7.4 or abs(z) > 5.8 and abs(x) < 3:
            with lage(verschiebe(x, 0, z)):
                gras(u(.18, .36), 9)
    with lage(wandrahmen(0, -LZ + .3, '+z')):
        harzfleck(-1.9, 2.6, 1.5, 11, 4); harzfleck(6.5, 2.2, 1.6, 11, 4)
    with lage(wandrahmen(HB - .3, -4.6, '-x')):
        harzfleck(0, 2.7, 1.8, 12, 5)
    with lage(verschiebe(2.0, .02, -7.6), drehe('x', -90)):
        harzfleck(0, 0, 1.4, 10, 3)


def einrichtung():
    for x, z, w, a in ((-2.4, 11.6, 10, 2), (8.6, 11.8, -8, 1)):
        with lage(verschiebe(x, 0, z), drehe('y', w)):
            stapel(a, OLIV if a else None)
    with lage(verschiebe(-8.7, 0, -.6), drehe('y', 80)):                   # Arbeitstisch
        kasten((0, .86, 0), (1.8, .05, .8), .012, **STAHL)
        for x in (-.82, .82):
            for z in (-.32, .32):
                kasten((x, .42, z), (.05, .84, .05), .008, 'u', **GRAU)
        kasten((0, .25, 0), (1.6, .03, .6), .008, **GRAU)
        for x, z, h in ((-.6, .1, .3), (-.25, -.15, .24), (.1, .12, .2)):
            with lage(verschiebe(x, .885, z)):
                dreh([(0, 0), (.09, 0), (.12, .17), (.13, .17), (.13, .19), (.105, .19), (.1, .15), (0, .15)], 14, 40, kind='lack', farbe='#8a4a32', rau=.8)
                with lage(verschiebe(0, .15, 0)):
                    farn(h * 1.6, 7)
        with lage(verschiebe(.6, .9, .0), drehe('y', -15), drehe('x', -80)):
            kasten((0, 0, 0), (.34, .22, .018), .006, **DUNKEL); schirm('log', 0, 0, .3, .15, .0105, .9)
        block(0, 0, 1.8, .8, .9)
    with lage(verschiebe(8.9, 0, -.5)):
        kiste(.9, .55, .6, OLIV); block(0, 0, .9, .6, .6)


def aufbauen():
    gewoelbe(); waende(); boden(); beete(); ursprung(); helme(); wildwuchs(); einrichtung()


PUNKTE = dict(tor=[0, 1.4, 13.4], start=[0, 0, 11.7], blick=0, ventil1=[-10.1, 1.27, -6], ventil2=[10.1, 1.27, 0], ventil3=[-10.1, 1.27, 9], beet=[0, 1.6, 3.0], lautsprecher=[-10.5, 1.4, 3.0], pumpenhaus=[-12.4, 1.4, -10.8], proben=[10.2, 1.3, 9], ausgang=[0, 1.4, -13.1],
              nest1=[5.0, .6, 6.6], nest2=[-3.85, .6, -3.2], nest3=[3.85, .6, -4.6], **{f'helm{i + 1}': [x, y, z] for i, (x, y, z, w) in enumerate(HELME)},
              brut1=[8.6, .1, -11.6], brut2=[-8.6, .1, -11.8], brut3=[-8.6, .1, 6.2], brut4=[8.6, .1, 5.6], wasser=[0, .36, 0], dampf=[10.7, 1.68, -9.28],
              schaechte=[[10.4, 2.9, -4.6], [-10.6, 3.3, 3], [6.5, 2.4, -13.0]], wege=[[0, 10.2], [-8.6, 11.4], [-8.6, 5.6], [-8.3, -7.2], [-2.6, -7.4], [0, -11], [8.4, -7.2], [8.4, 5.8], [2.8, 5.7], [-2.6, 5.7]])
GRENZEN = [-14.0, 10.4, -16.2, 13.2]
SPIEGEL = [[-11, 0, -13.5], [11, 8.6, 13.5]]; SONDE = [2.4, 2.2, 5.5]; LEITLICHT = [-.30, .86, -.42]; DUNST = [.045, .075, .078, .016]; BELICHTUNG = 1.9
LICHTER = [dict(art='SUN', ort=(0, 0, 0), ziel=SONNE, energy=15, color=(.86, .94, 1), angle=.03),
           dict(art='AREA', ort=(0, 14, 0), ziel=(0, 0, .01), shape='RECTANGLE', size=26, size_y=32, energy=3300, color=(.38, .68, 1)),
           dict(art='POINT', ort=(-12.7, 2.35, -12.3), ziel=(-12.7, 0, -12.29), energy=80, color=(.85, 1, .9), shadow_soft_size=.12)]
STRAHLEN = dict(achse='y', ebene=7.4, bereich=[7.6, 0], richtung=SONNE, farbe=[.8, .92, 1], staerke=.020,
                felder=[[-3.2, -.2, -8.8, -6.3], [.3, 3.2, -5.6, -3.3], [-3.2, -.2, .4, 2.6], [.3, 3.2, 3.4, 5.6], [-6.2, -3.6, 6.4, 8.7]])
