"""Frachtraum B: hohe Halle mit Containergassen, Brückenkran, Hochregalen und zugestelltem Tor zu den Gärten."""
import math
import random
import numpy as np
import geo
from geo import *
from bauteile import *

random.seed(21)
HB, LZ, HOCH = 9., 13.5, 8.
FELDER = [-12, -9, -6, -3, 0, 3, 6, 9, 12]
TONNE = dict(ORANGE, farbe='#a4551f')
DUNKELWAND = dict(DUNKEL, farbe='#1c2024', dichte=.4)
LAMPEN = [(-3.0, 9.5, 1), (4.4, 9.0, 0), (-2.6, 3.4, 0), (2.2, -1.4, 1), (-5.2, -3.4, 1), (0, -8.6, 2), (6.4, -8.8, 0)]     # x, z, 0 aus / 1 an / 2 flackert


def huelle():
    for s, n in ((-1, '+x'), (1, '-x')):
        for i, z in enumerate(FELDER):
            with lage(wandrahmen(s * HB, z, n)):
                u = 2.9 if (s, i) == BUERO else -.1
                flaeche((-1.5, u, 0), (1.5, u, 0), (1.5, HOCH, 0), (-1.5, HOCH, 0), **DUNKELWAND)
                hallenwand(i + (s > 0), HOCH - .3)
                buero() if (s, i) == BUERO else fuelle(s, i)
        for i, z in enumerate([-13.3, *[f + 1.5 for f in FELDER[:-1]], 13.3]):
            with lage(wandrahmen(s * HB, z, n)):
                hallenstuetze(HOCH, {(-1, 1): .8, (-1, 5): 1, (1, 3): 1, (1, 7): .8}.get((s, i), 0))
                block(0, .2, .5, .7, 9)
        if s < 0:
            block(s * (HB + .3), 0, .8, 2 * LZ + 6, 9)
        else:                                   # Lücke für das Büro
            z = FELDER[BUERO[1]]; block(HB + .3, (z - 1.4 - LZ - 3) / 2, .8, z - 1.4 + LZ + 3, 9); block(HB + .3, (z + 1.4 + LZ + 3) / 2, .8, LZ + 3 - z - 1.4, 9)
    # Decke: Trapezblech, Träger, Kanäle
    for k in range(9):
        with lage(verschiebe(0, HOCH, FELDER[k]), drehe('x', 90)):
            wellwand(18, 3, .08, .5, y=-1.5, **dict(GRAU, farbe='#3b444a', dichte=.45))
    for z in np.arange(-12, 13, 3.):
        with lage(verschiebe(0, HOCH - .45, z + 1.5 if z < 12 else 13.1)):
            ibalken(17.6, .6, .34)
    for x, r, st in ((-6.9, .38, STAHL), (7.3, .26, GRAU), (6.7, .09, ORANGE), (-7.6, .07, KUPFER)):
        y = HOCH - 1.1 if r > .3 else HOCH - .95
        for a in (LZ, 0):
            schlauch([(x, y, a), (x, y, a - LZ)], r, 18 if r > .2 else 8, **dict(st, dichte=.6))
        for z in np.arange(-12.7, 13.4, 1.5):
            with lage(verschiebe(x, y, z), drehe('x', 90)):
                dreh([(r, -.035), (r + .03, -.035), (r + .03, .035), (r, .035)], 18 if r > .2 else 8, **dict(EISEN, dichte=.5))
    for k in range(5):
        x0 = -5.9 + k * .08; p = [(x0 + random.uniform(-.03, .03), HOCH - .9 - (0 if j % 2 else random.uniform(.12, .3)), z) for j, z in enumerate(np.arange(-13.5, 13.6, 1.5))]
        r = random.uniform(.02, .032); st = dict(GUMMI, dichte=.6, farbe=random.choice(['#17191b', '#17191b', '#5e2a16', '#23343c']))
        schlauch(p[:10], r, 5, 3, **st); schlauch(p[9:], r, 5, 3, **st)
    for x, z, an in LAMPEN:
        with lage(verschiebe(x, HOCH - .75, z)):
            hallenlampe({0: 0, 1: 30, 2: 30}[an], 1 if an == 2 else 0, 1.0, schief=9 if an == 2 else 0)


BUERO = (1, 7)                          # Wandfeld, hinter dem Wilks Büro liegt


def buero():
    """Wilks Verschlag: Schreibtisch, Aktenschrank, Frachtlisten und eine Pritsche für die letzten Nächte"""
    nebenraum(3.0, 3.2, 3.0, 2.6, 1.2, 2.2, schild=('buero', 4), front=GRAU, innen=dict(GRAU, farbe='#7f8a86'), licht=WARM, em=10, lampe=(.2, .2))
    with lage(wandrahmen(1.6, -1.7, '-x')):
        tisch_schmal(1.9, .75, .77, dict(kind='lack', farbe='#6d5a42', rau=.7))
        with lage(verschiebe(-.3, .79, .28), drehe('y', 8)):
            kasten((0, .015, 0), (.3, .03, .2), .008, **DUNKEL); kasten((0, .16, -.03), (.05, .28, .04), .01, **EISEN)
            with lage(verschiebe(0, .42, 0), drehe('x', -8)):
                bildschirm('liste', 0, 0, .72, .36, 0, .04, em=1.4)
        with lage(verschiebe(.55, .79, .34), drehe('y', -20), drehe('x', -90)):
            kasten((0, 0, 0), (.24, .32, .02), .004, 'h', **ORANGE); kasten((0, -.01, .012), (.21, .28, .006), .002, 'h', **dict(kind='weich', farbe='#c4bfae', rau=.9))
        with lage(verschiebe(.2, .79, .5)):
            dreh([(.034, 0), (.04, .01), (.04, .1), (.035, .1), (.034, .02), (0, .02)], 12, 40, **dict(HELL, farbe='#a34a22'))
        kasten((0, 1.75, .03), (1.8, .8, .03), .01, 'h', **dict(kind='weich', farbe='#684a33', rau=.7))
        for k, (x, y, w) in enumerate(((-.6, 1.8, 3), (-.25, 1.7, -4), (.12, 1.82, 2), (.5, 1.72, -2))):
            with lage(verschiebe(x, y, .05), drehe('z', w)):
                kasten((0, 0, 0), (.26, .36, .006), .001, 'h', **dict(kind='weich', farbe='#c4bfae' if k % 2 else '#b9b08e', rau=.9)); kleber('klein%d' % (k % 3 + 1), 0, .1, .22, .055, .0045)
    with lage(verschiebe(.75, 0, -1.6), drehe('y', 118)):
        stuhl(); block(0, 0, .5, .5, .9)
    with lage(verschiebe(0, 0, -3.2)):                          # Pritsche aus Paletten
        with lage(verschiebe(-.55, 0, 0)):
            bett_schmal(1.9, '#59604a', -1)
        kleber('bitte', -.6, 1.5, .8, .24, .004, -3)
    with lage(wandrahmen(-1.6, -1.05, '+x')):                   # Aktenschränke
        for x in (-.33, .33):
            kasten((x, .7, .26), (.62, 1.4, .5), .015, 'h', **dict(kind='lack', farbe='#59604a', rau=.55))
            for k in range(4):
                kasten((x, .22 + k * .33, .515), (.56, .3, .02), .008, 'h', **dict(kind='lack', farbe='#646c54', rau=.5)); kasten((x, .26 + k * .33, .535), (.18, .025, .03), .006, 'h', **STAHL)
        with lage(verschiebe(0, 1.4, .26), drehe('y', 7)):
            kiste(.5, .28, .36, ORANGE)
        block(0, .26, 1.3, .54, 1.4)


def fuelle(s, i):
    """Unterer Teil der Wandfelder"""
    if s < 0:
        if i in (1, 2, 3):
            kasten((0, 1.45, .02), (2.56, 2.8, .04), .01, 'h', **DUNKEL); regal()
        elif i == 0: feld_rohre()
        elif i == 4: feld_offen()
        elif i in (5, 6):
            kasten((0, 1.45, .02), (2.56, 2.8, .04), .01, 'h', **DUNKEL); regal(voll=.55)
        elif i == 7: feld_server()
        else: feld_spinde()
    else:
        if i == 0: feld_tanks()
        elif i == 1: feld_glatt('b3')
        elif i == 3: feld_kisten()
        elif i == 4: feld_rohre()
        elif i == 6: feld_glatt('b2')
        elif i == 7: feld_konsole()
        elif i == 8: feld_wandschirm()
        else: feld_glatt()


def feld_wandschirm():
    sockel(); paneel(-.66, 1.06, 1.24, 1.02, .02, .08, einzug=.13); paneel(.66, 1.06, 1.24, 1.02, .02, .08, einzug=.13)
    kasten((0, 2.2, .05), (2.56, 1.16, .08), .012, 'h', **DUNKEL)
    bildschirm('liste', -.62, 2.2, 1.0, .5, .09, em=1.1); bildschirm('rumpf', .62, 2.2, 1.0, .5, .09, em=1.0)


def stirn():
    for z, n, tn, b, h in ((LZ, '-z', 'eingang', 2.4, 2.75), (-LZ, '+z', 'ausgang', 3.6, 3.4)):
        with lage(wandrahmen(0, z, n)):
            wand_mit_loch(-HB, HB, HOCH, -b / 2 - .1, b / 2 + .1, h + .05, **DUNKELWAND)
            tuer(tn, b, h, schild='gaerten' if tn == 'ausgang' else None, krallen=tn == 'ausgang')
            for s in (-1, 1):
                for j, x in enumerate((4.0, 7.0)):
                    with lage(verschiebe(s * x, 0, 0)):
                        [feld_glatt, feld_tanks, feld_glatt, feld_glatt][j + (s > 0) * 2](*(['b1'] if j == 0 and s < 0 and n == '-z' else []))
                        hallenwand(j + (s > 0), HOCH - .3)
                for x in (2.25 if b < 3 else 2.5, 5.5, 8.7):
                    if x < 3:
                        continue
                    with lage(verschiebe(s * x, 0, 0)):
                        hallenstuetze(HOCH, .8 if (s, x) == (1, 5.5) else 0)
                block(s * (b / 2 + .42 + (HB - b / 2 - .42) / 2), .05, HB - b / 2 - .42, .5, 9)
            yo = h + .85
            paneel(-1.25, yo + (HOCH - .3 - yo) / 2, 2.4, HOCH - .4 - yo, .02, .1, einzug=.2, **GRAU); paneel(1.25, yo + (HOCH - .3 - yo) / 2, 2.4, HOCH - .4 - yo, .02, .1, einzug=.2, **GRAU)
            if n == '-z':
                kleber('frachtb', 0, 5.6, 4.2, 1.05, .1385)
            for s in (-1, 1):
                kasten((s * (b / 2 + .85), 3.3, .3), (.2, .16, .3), .03, **DUNKEL)
                with lage(verschiebe(s * (b / 2 + .85), 3.22, .3), drehe('x', 180)):
                    dreh([(.07, 0), (.07, .1), (.05, .14), (0, .15)], 12, 50, **LICHT(BERNSTEIN if n == '-z' else ROT, 9))


def boden():
    bodenplatten(-HB, HB, -LZ, LZ, 1.5, aus=lambda x, z: abs(x - .75) < .8 and -7.6 < z < 9.2 and False)
    with lage(drehe('x', -90)):
        for x in (-3.55, 3.45):
            for y in (-10.4, -5.6, -.8, 4.0, 8.8):
                kleber('streifen', x, y, 4.6, .14, .005, 90, .8)
        kleber('pfeil', 0, -10.2, 1.3, 1.3, .005, 0, .8); kleber('pfeil', -.6, 6.6, 1.3, 1.3, .005, 0, .7)
        for n, x, y in (('b1', -5.2, -9.8), ('b2', 6.3, -6.9), ('b3', 6.1, 5.2)):
            kleber(n, x, y, 1.5, 1.5, .005, 0, .7)
        for x, y, b, w in ((1.4, -4.6, 3.2, 10), (-6, 3.6, 3, 80), (4, 8.8, 3.4, 200), (-2.5, -11, 2.8, 140), (2, 11, 3, 30)):
            kleber('russ', x, y, b, b * .9, .006, w, .7)
        for x, y, w in ((2.2, 6.2, 20), (-1.8, 3.6, -70)):
            kleber('kratzer', x, y, 1.8, 1.8, .0055, w)
        kleber('blut', 5.0, 2.05, 1.9, 1.9, .0065, 170, .95, True); kleber('blut', -2.3, 9.0, 1.4, 1.4, .0065, 40, .9, True)


def frachtgut():
    P = [  # x, z, Drehung, Ebene, Farbe, Schild, Nummer
        (-4.9, 8.1, 2, 0, BLAU, 'nyx', 'nr12'), (-5.0, 7.7, -3, 1, ROSTROT, None, 'nr12'), (5.2, 7.2, 180, 0, OLIV, None, 'nr12'), (5.1, 7.0, 181, 1, HELL, 'nyx', None),
        (.3, 3.9, 84, 0, ROSTROT, None, None, 1.25, 4.5), (-5.1, .6, 1, 0, HELL, None, None), (-1.9, -3.4, 88, 0, BLAU, 'nyx', 'nr12'), (-1.6, -3.5, 95, 1, OLIV, None, None),
        (7.0, -7.1, 0, 0, BLAU, None, 'nr12')]
    for x, z, w, e, f, sch, nr, *hoch in P:
        with lage(verschiebe(x, e * 2.5, z), drehe('y', w)):
            container(h=hoch[0] if hoch else 2.5, l=hoch[1] if hoch else 5.8, stil=f, schild=sch, nummer=nr, sperren_=not e)
    # Offener Container: hier kommt der Jäger heraus
    with lage(verschiebe(5.3, 0, .3), drehe('y', -14)):
        container(h=2.75, stil=ROSTROT, offen=True, schild='nyx', fluegel='container')
        with lage(verschiebe(0, .13, 0)):
            with lage(drehe('x', -90)):
                kleber('blut', .1, -.6, 1.7, 1.7, .003, 80, 1, True)
                harzfleck(0, 1.4, 1.2, 10, 5, .5)
        with lage(wandrahmen(0, -2.8, '+z')):
            harzfleck(-.1, 1.2, 1.1, 11, 6, .5)
        with lage(wandrahmen(1.09, -1, '-x')):
            harzfleck(0, 1.4, 1.1, 8, 2, .4)
        with lage(verschiebe(0, 2.66, -1.2)):
            kasten((0, 0, 0), (.16, .03, 1.1), .01, **LICHT(ROT, 32))
    # Container vor dem Tor, hebt der Kran weg
    with beweglich('sperre', (0, 3.05, 0)):     # höher stößt der Haken an die Laufkatze
        with lage(verschiebe(0, 0, -11.15), drehe('y', 90)):
            container(stil=dict(ORANGE, farbe='#a14f1f'), schild='gefahr', nummer='nr12', sperren_=False)
        for x in (-2.75, 2.75):
            for z in (-1.05, 1.05):
                schlauch([(x, 2.5, -11.15 + z), (x * .16, 3.75, -11.15 + z * .16)], .016, 6, **STAHL)
        haken(-11.15)
    block(0, -11.15, 5.8, 2.4, 2.5, 'sperre')
    with lage(verschiebe(.35, 1.27, 3.9), drehe('y', 84)):      # Ladung auf dem halbhohen Container
        with lage(verschiebe(-.1, 0, 1.3), drehe('y', 8)):
            kiste(1.2, .7, .8, OLIV)
        with lage(verschiebe(.2, 0, -.6), drehe('y', -14)):
            kiste(.9, .5, .7, GRAU)
        with lage(verschiebe(.1, 0, -1.7)):
            tonne(BLAU)
    for x, z, w, a, st in ((-1.9, 10.6, 12, 0, None), (2.3, 9.3, -18, 1, OLIV), (-3.6, 12.3, 5, 2, None), (3.2, -6.0, 30, 0, TONNE), (-6.1, -6.6, 6, 1, None), (-4.6, -6.9, -12, 2, None),
                           (-6.4, -10.6, 85, 1, HELL), (3.4, -3.4, 40, 1, None), (-2.3, .9, 25, 0, None)):
        with lage(verschiebe(x, 0, z), drehe('y', w)):
            stapel(a, st)
    with lage(verschiebe(1.9, 0, .9), drehe('y', 118)):
        stapler()
    for x, z, w, s in ((-3.4, -9.3, 50, .75), (3.25, 11.9, 12, .85)):
        with lage(verschiebe(x, 0, z), drehe('y', w)):
            kiste(.95 * s, .7 * s, .7 * s, random.choice([GRAU, OLIV, ORANGE])); block(0, 0, .95 * s, .7 * s, .7 * s)
    for x, z in ((-7.4, 11.1), (-6.8, 11.5), (7.6, 9.9), (-3.3, -8.3)):
        with lage(verschiebe(x, 0, z)):
            tonne(random.choice([TONNE, BLAU])); block(0, 0, .55, .55, .9)
    with lage(verschiebe(-1.0, .3, 6.9), drehe('y', 40), drehe('x', 90)):
        with lage(verschiebe(0, -.44, 0)):
            tonne(TONNE)
    block(-1.0, 6.9, .9, .8, .6)


def haken(z):
    kasten((0, 3.78, z), (.6, .14, .5), .03, **DUNKEL); kasten((0, 3.95, z), (.3, .24, .24), .04, **GELB)
    kleber('streifen', 0, 3.95, .28, .1, z + .1215)


def kran():
    y = 6.35
    for s in (-1, 1):
        with lage(verschiebe(s * 8.1, y, 0), drehe('y', 90)):
            for k in range(3):
                with lage(verschiebe((k - 1) * 9, 0, 0)):
                    ibalken(8.98, .42, .26, **GELB)
        for z in np.arange(-12, 12.1, 3):
            kasten((s * 8.45, y - .2, z + (1.5 if z < 12 else 1)), (.7, .24, .3), .02, **DUNKEL)
        kasten((s * 8.1, y + .4, -11.15), (.36, .36, 2.6), .04, **DUNKEL)
        for z in (-12.2, -10.1):
            with lage(verschiebe(s * 8.1, y + .3, z), drehe('z', 90)):
                dreh([(0, -.08), (.16, -.08), (.16, .08), (0, .08)], 16, 30, **STAHL)
    for z in (-11.85, -10.45):
        kasten((0, y + .62, z), (16.4, .62, .3), .025, **GELB)
        kleber('last', 0, y + .62, 2.6, .5, z + .1515) if z > -11 else None
        for x in (-5.5, 5.5):
            kleber('streifen', x, y + .62, 3.6, .3, z + .1515)
    kasten((0, y + 1.05, -11.15), (1.5, .3, 1.9), .04, **DUNKEL); kasten((.35, y + 1.0, -11.15), (.7, .45, .9), .05, **ORANGE)
    for x in (-.12, .12):
        for z in (-.1, .1):
            schlauch([(x, y + .9, -11.15 + z), (x, 4.0, -11.15 + z)], .014, 6, **STAHL)


def leitstand():
    """Steuerpult des Krans neben dem Tor"""
    with lage(verschiebe(4.45, 0, -8.6), drehe('y', -28)):
        kasten((0, .06, -.1), (1.5, .12, 1.0), .02, 'u', **DUNKEL)
        with lage(verschiebe(-.62, 0, 0), drehe('y', 90)):
            prisma([(-.34, .8), (-.34, .9), (.12, 1.12), (.3, 1.12), (.3, .1), (-.05, .1), (.02, .74)], 1.24, .014, hinten=True, **GELB)
        with lage(verschiebe(0, 1.02, .11), drehe('x', -64.5)):
            kasten((0, 0, 0), (1.1, .4, .02), .006, 'h', **DUNKEL); tastenfeld(-.3, 0, 6, 4)
            for x in (.2, .42):
                with lage(verschiebe(x, 0, .01), drehe('x', 90)):
                    dreh([(.06, 0), (.045, .03), (.014, .04), (.014, .16), (.03, .18), (.03, .22), (0, .235)], 12, 60, **GUMMI)
        with lage(verschiebe(0, 1.47, -.22), drehe('x', -12)):
            bildschirm('kran', 0, 0, .96, .48, 0, .05, em=1.3, farbe='#d08434'); kasten((0, 0, -.02), (.8, .4, .05), .015, **DUNKEL); kasten((0, -.32, -.02), (.14, .26, .05), .01, **EISEN)
        for i in range(3):                      # Steckplätze der Energiezellen
            with lage(verschiebe(-.42 + i * .42, .1, -.72)):
                kasten((0, .3, 0), (.34, .6, .3), .02, 'u', **DUNKEL); dreh([(.12, .58), (.12, .63), (.09, .63), (.09, .56), (0, .56)], 16, 30, **STAHL)
        block(0, -.15, 1.5, 1.1, 1.3)
    schlauch([(4.8, .1, -9.2), (5.6, .03, -10.3), (6.6, .03, -11.0), (7.6, .03, -12.7)], .035, 8, 5, **GUMMI)
    for x, z in ((-7.6, 9.6), (7.35, -10.5), (6.0, -1.6)):      # Halter, in denen die Zellen liegen (die Zellen selbst sind beweglich)
        pass


def laufsteg():
    """Wartungssteg an der rechten Wand, unerreichbar"""
    for z in FELDER[1:-1]:
        with lage(verschiebe(HB - .85, 4.1, z)):
            gitterrost(1.3, 2.98)
        kasten((HB - .75, 3.92, z + 1.5), (1.4, .14, .12), .012, **DUNKEL)
        schlauch([(HB - .2, 3.2, z + 1.5), (HB - 1.35, 3.88, z + 1.5)], .035, 8, **DUNKEL)
    gelaender_an((HB - 1.48, 4.1, -10.4), (HB - 1.48, 4.1, 10.4)); gelaender_an((HB - 1.48, 4.1, 10.4), (HB - .3, 4.1, 10.4)); gelaender_an((HB - 1.48, 4.1, -10.4), (HB - .3, 4.1, -10.4))
    for s in (-1, 1):                           # Leiter
        schlauch([(HB - 1.0 + s * .22, .05, 11.0), (HB - 1.0 + s * .22, 5.1, 11.0)], .024, 8, **GELB)
    for y in np.arange(.3, 5, .3):
        schlauch([(HB - 1.22, y, 11.0), (HB - .78, y, 11.0)], .014, 6, **STAHL)
    block(HB - 1.0, 11.0, .5, .2, 5)


def befall():
    with lage(wandrahmen(-HB + .3, -7.5, '+x')):
        harzfleck(.2, 5.0, 2.0, 12, 5)
    with lage(verschiebe(-4.4, HOCH - .2, -9.4), drehe('x', 90)):
        harzfleck(0, 0, 2.6, 14, 8, .3)
    for x, z, l in ((-4.2, -9.2, 2.2), (-4.7, -9.8, 1.5), (-3.8, -9.9, 2.9), (-4.9, -9.0, 1.1)):
        schlauch([(x, HOCH - .2, z), (x + .1, HOCH - l * .5, z + .08), (x - .05, HOCH - l, z)], [.07, .035, .015], 7, 5, enden=True, **HARZ)
    with lage(wandrahmen(0, -LZ + .24, '+z')):
        harzfleck(-2.2, 3.6, 1.7, 11, 5); harzfleck(2.3, 3.0, 1.2, 8, 3)
    with lage(verschiebe(-6.6, 0, -8.6), drehe('x', -90)):
        harzfleck(0, 0, 1.5, 11, 4)
    schutt(120, (-8, 8, -12, 12))
    with lage(verschiebe(-1.1, 2.18, -2.2)):
        kleber('bitte', 0, 0, .8, .24, .06)


def aufbauen():
    huelle(); stirn(); boden(); frachtgut(); kran(); leitstand(); laufsteg(); befall()


PUNKTE = dict(container=[5.3, .13, .3], start=[0, 0, 11.6], blick=0, zelle1=[-7.0, .6, 9.4], zelle2=[7.4, .6, 1.2], zelle3=[4.9, .5, -.9], kran=[4.2, 1.1, -7.9], granaten=[-6.9, .5, -4.4], container1=[-4.9, 1.1, 5.0], container2=[7.0, 1.1, -4.0], container3=[1.2, 1.1, -3.4], frachtbuch=[8.6, 1.9, 12.0], buero=[10.7, 1.1, 10.3],
              ausgang=[0, 1.4, -13.2], brut1=[-4.3, .1, -8.2], brut2=[5.3, .2, -.2], brut3=[-7.0, .1, 2.6], brut4=[7.2, .1, -11.8], lampe=[0, HOCH - 2.1, -8.6], warnlicht=[2.65, 3.1, -13.1],
              dampf=[-8.7, 1.68, -11.72], schaechte=[[-4.3, 7.2, -9.4], [-8.5, 5.0, -7.5], [8.4, 5.5, 4.5]], wege=[[0, 10], [-2.4, 6], [-2.6, 1.8], [3.1, -2.2], [1.5, -6.6], [-4.4, -8.6], [3.0, 6.4]])
GRENZEN = [-8.7, 12.1, -16.4, 13.3]
SPIEGEL = [[-9, 0, -13.5], [9, 8, 13.5]]; SONDE = [-.6, 2.6, -.9]; LEITLICHT = [.1, .95, .25]; DUNST = [.040, .058, .066, .012]; BELICHTUNG = 2.1
SPOT = dict(art='SPOT', spot_size=1.75, spot_blend=.6, shadow_soft_size=.25, color=(1, .93, .82))
LICHTER = [dict(SPOT, ort=(x, HOCH - 2.0, z), ziel=(x, 0, z + .01), energy=5200, grp=1 if an == 2 else 0) for x, z, an in LAMPEN if an]
# schwaches kühles Streulicht, damit Kran, Träger und Stege oben lesbar bleiben
LICHTER += [dict(art='AREA', ort=(0, 5.9, z), ziel=(0, 9, z + .01), shape='RECTANGLE', size=12, size_y=7, energy=260, color=(.5, .72, 1)) for z in (-8, 0, 8)]
LICHTER += [dict(art='AREA', ort=(0, 7.6, 0), ziel=(0, 0, .01), shape='RECTANGLE', size=15, size_y=24, energy=750, color=(.55, .75, 1))]
LICHTER += [dict(art='POINT', ort=(10.5, 2.4, 9.2), ziel=(10.5, 0, 9.21), energy=95, color=(1, .76, .48), shadow_soft_size=.12)]
STRAHLEN = dict(achse='y', ebene=HOCH - 2.1, bereich=[HOCH - 2.1, .0], richtung=[0, -1, .02], farbe=[1, .93, .82], staerke=.028, felder=[[x - .55, x + .55, z - .55, z + .55] for x, z, an in LAMPEN if an][:5])
