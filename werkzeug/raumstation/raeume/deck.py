"""Raum 1: verlassenes Beobachtungsdeck. Baut die komplette Geometrie mit geo.py auf."""
import math
import random
import numpy as np
import geo
from geo import *
from bauteile import *

random.seed(7)
HB, LZ, HOCH = 5.5, 9.0, 4.4            # halbe Breite, halbe Länge, Höhe
SX, SY = 4.1, 2.9                       # Decke flach bis x=SX, Wand senkrecht bis y=SY
PODEST = .45

def wand(seite, z):
    return rahmen((seite * HB, 0, z), (0, 0, seite), (0, 1, 0), (-seite, 0, 0))


def schraege(seite, z):
    l = math.hypot(HB - SX, HOCH - SY); a, b = (HB - SX) / l, (HOCH - SY) / l
    return rahmen((seite * HB, SY, z), (0, 0, seite), (-seite * a, b, 0), (-seite * b, -a, 0))


SL = math.hypot(HB - SX, HOCH - SY)


# ------------------------------------------------------------------ Hülle
def huelle():
    l, r, v, h = -HB, HB, LZ + .4, -LZ - .4
    D = dict(DUNKEL, farbe='#1c2024', dichte=.45)
    for s in (-1, 1):
        for z in np.arange(-7.5, 9, 3):
            if (s, z) == (1, 4.5):
                continue        # Türöffnung
            with lage(wand(s, z)):
                flaeche((-1.5, -.7, 0), (1.5, -.7, 0), (1.5, SY, 0), (-1.5, SY, 0), **D)
            with lage(schraege(s, z)):
                flaeche((-1.5, 0, 0), (1.5, 0, 0), (1.5, SL, 0), (-1.5, SL, 0), **D)
        with lage(schraege(1, 4.5)):
            if s == 1:
                flaeche((-1.5, 0, 0), (1.5, 0, 0), (1.5, SL, 0), (-1.5, SL, 0), **D)
    flaeche((-SX, HOCH, h), (SX, HOCH, h), (SX, HOCH, v), (-SX, HOCH, v), **D)
    # Rippen
    aus = [(HB, -.1), (HB, SY), (SX, HOCH), (-SX, HOCH), (-HB, SY), (-HB, -.1)]
    t = .34
    inn = [(-HB + t + .16, -.1), (-HB + t, .55), (-HB + t, SY - .14), (-SX + .12, HOCH - t), (SX - .12, HOCH - t), (HB - t, SY - .14), (HB - t, .55), (HB - t - .16, -.1)]
    for z in (-6, -3, 0, 3, 6):
        breit = .4
        rippe(aus, inn, z - breit / 2, breit, .025)
        rippe_details(z, t)
    # Halbrippen an den Stirnseiten
    rippe(aus, inn, LZ - .3, .5, .02)
    rippe(aus, inn, -LZ - .2, .45, .025)


def rippe(a, i, z, tiefe, fase):
    """Rahmen aus fünf verschraubten Abschnitten (spart Platz in der Lightmap)"""
    with lage(verschiebe(0, 0, z)):
        for teil in ([a[0], a[1], i[5], i[6], i[7]], [a[1], a[2], i[4], i[5]], [a[2], a[3], i[3], i[4]],
                     [a[3], a[4], i[2], i[3]], [a[4], a[5], i[0], i[1], i[2]]):
            prisma(teil, tiefe, fase, hinten=True, **GRAU)


AN = {(-1, 3): 1, (1, 0): .8, (-1, -6): .8, (1, 6): 1}


def rippe_details(z, t):
    for s in (-1, 1):
        with lage(wand(s, z)):
            # Lichtleiste in einer Fassung
            kasten((0, 1.75, t + .015), (.15, 1.7, .03), .01, 'h', **DUNKEL)
            an = AN.get((s, z), 0)
            if an:
                kasten((0, 1.75, t + .033), (.045, 1.56, .02), .008, 'h', **LICHT(WEISS, 20 * an))
            else:
                kasten((0, 1.75, t + .033), (.045, 1.56, .02), .008, 'h', kind='lack', farbe='#7d888c', rau=.25)
            for y in (.8, 2.7):
                kasten((0, y, t + .02), (.3, .06, .04), .01, 'h', **ORANGE)
                schraube(-.11, y, t + .04); schraube(.11, y, t + .04)
            kasten((0, .3, t + .06), (.44, .34, .09), .02, 'h', **DUNKEL)
            for y in (.2, .4):
                for x in (-.16, .16):
                    schraube(x, y, t + .105, .018)
            for x in (-.2, .2):                 # seitliche Verschraubung
                for y in np.arange(.75, 2.8, .4):
                    with lage(verschiebe(x, y, t * .5), drehe('y', 90 if x > 0 else -90)):
                        schraube(0, 0, 0, .016)
        with lage(schraege(s, z)):
            kasten((0, 1.02, t + .0), (.5, .5, .1), .02, 'h', **DUNKEL)
            rechteck_schrauben(0, 1.02, .5, .5, t + .05, .07, .018)
    # Träger-Mittelstück
    kasten((0, HOCH - t - .04, z), (2.7, .12, .5), .02, 'o', **DUNKEL)


# ------------------------------------------------------------------ Boden
def boden():
    flaeche((-HB, -.09, LZ), (-1.1, -.09, LZ), (-1.1, -.09, -LZ), (-HB, -.09, -LZ), **dict(DUNKEL, farbe='#101214', dichte=.3))
    flaeche((1.1, -.09, LZ), (HB, -.09, LZ), (HB, -.09, -LZ), (1.1, -.09, -LZ), **dict(DUNKEL, farbe='#101214', dichte=.3))
    # Schacht unter dem Gitter
    D = dict(EISEN, farbe='#2b3034', met=.6, dichte=.5)
    flaeche((-1.1, -.6, LZ), (1.1, -.6, LZ), (1.1, -.6, -4), (-1.1, -.6, -4), **D)
    flaeche((-1.1, -.6, -4), (-1.1, 0, -4), (-1.1, 0, LZ), (-1.1, -.6, LZ), **D)
    flaeche((1.1, -.6, LZ), (1.1, 0, LZ), (1.1, 0, -4), (1.1, -.6, -4), **D)
    for x, r, st in ((-.75, .1, STAHL), (-.42, .055, KUPFER), (-.25, .055, KUPFER), (.35, .14, ORANGE), (.72, .06, STAHL)):
        schlauch([(x, -.42, LZ), (x, -.42, -4)], r, 10, **dict(st, dichte=.6))
        for z in np.arange(-3.2, 9, 1.6):
            with lage(verschiebe(x, -.42, z), drehe('x', 90)):
                dreh([(r + .02, -.04), (r + .02, .04)], 10, **dict(EISEN, dichte=.4))
    for z in (-2.7, 3.3, 5.1, 6.9):
        for s in (-1, 1):
            kasten((s * 1.07, -.2, z), (.03, .06, 1.0), .006, **LICHT(BERNSTEIN, 5))
    # Gitterrost aus echten Stäben
    G = dict(EISEN, farbe='#4b5257', rau=.42, dichte=.45)
    for z0, z1 in ((1.75, 3.4), (3.4, 5.05), (5.05, 6.7), (6.7, 8.62), (-3.68, -1.75)):
        L = z1 - z0 - .02; m = (z0 + z1) / 2
        for s in (-1, 1):
            kasten((s * 1.06, -.02, m), (.07, .05, L), .008, **G)
            kasten((0, -.02, m + s * (L / 2 - .025)), (2.05, .05, .05), .008, **G)
        for x in np.linspace(-1.02, 1.02, 13)[1:-1]:
            kasten((x, -.018, m), (.012, .04, L - .1), .003, 'u', **G)
        n = int(L / .075)
        for k in range(1, n):
            kasten((0, -.006, z0 + k * L / n), (2.06, .014, .012), .003, 'u', **G)
    for s in (-1, 1):       # Kantenschiene
        kasten((s * 1.14, -.01, 2.0), (.09, .07, 13.3), .012, 'u', **dict(ORANGE, farbe='#b8862a'))
    # Bodenplatten
    zs = np.arange(-3.7, 8.9, 1.0)
    for s in (-1, 1):
        for i, z in enumerate(zs[:-1]):
            for j, (x0, x1) in enumerate(((1.19, 2.6), (2.6, 4.1), (4.1, 5.5))):
                y = random.uniform(-.004, .003); f = random.uniform(.86, 1.1)
                c = [v * f for v in hexfarbe(PLATTE['farbe'])]
                if (s, i, j) in ((1, 8, 0), (-1, 3, 1)):
                    c = [v * .62 for v in c]
                m = (s * (x0 + x1) / 2, -.03 + y, z + .5)
                kasten(m, (x1 - x0 - .014, .06, .986), .009, 'u', **dict(PLATTE, farbe=tuple(c)))
                with lage(verschiebe(m[0], y, m[2]), drehe('x', -90)):
                    for a in (-1, 1):
                        for b in (-1, 1):
                            schraube(a * ((x1 - x0) / 2 - .07), b * .42, -.004, .016)
    for s in (-1, 1):       # schmaler Streifen vor dem Podest
        for x0, x1 in ((2.45, 4.1), (4.1, 5.5)):
            kasten((s * (x0 + x1) / 2, -.03, -4.11), (x1 - x0 - .014, .06, .806), .009, 'u', **PLATTE)
    # Podest mit Stufen
    P = dict(PLATTE, farbe='#70787c')
    for i, (y, z) in enumerate(((.15, -3.7), (.30, -4.1))):
        kasten((0, y - .04, z - .22), (4.8, .08, .46), .012, 'u', **P)
        kasten((0, y - .09, z - .04), (4.7, .1, .02), .004, 'uh', **DUNKEL)
        kasten((0, y - .022, z - .012), (4.8, .034, .03), .006, 'h', **dict(ORANGE, farbe='#b8862a'))
        kasten((0, y - .085, z - .026), (4.3, .014, .01), .003, 'h', **LICHT(BERNSTEIN, 6))
    kasten((0, PODEST - .022, -4.512), (4.8, .034, .03), .006, 'h', **dict(ORANGE, farbe='#b8862a'))
    kasten((0, PODEST - .09, -4.53), (4.7, .1, .02), .004, 'uh', **DUNKEL)
    for s in (-1, 1):
        kasten((s * 3.95, PODEST / 2, -4.53), (3.1, PODEST, .08), .012, 'uh', **GRAU)
        kasten((s * 2.42, .16, -4.1), (.05, .33, .84), .01, 'u', **DUNKEL)
        for x in np.arange(2.8, 5.3, .8):
            kasten((s * x, .2, -4.48), (.6, .2, .03), .01, 'h', **DUNKEL)
    zs = np.linspace(-4.5, -9, 5)
    for i in range(4):
        for j in range(7):
            x = -HB + (j + .5) * 11 / 7; f = random.uniform(.88, 1.1)
            kasten((x, PODEST - .03, (zs[i] + zs[i + 1]) / 2), (11 / 7 - .014, .06, 1.125 - .014), .009, 'u',
                   **dict(P, farbe=tuple(v * f for v in hexfarbe(P['farbe']))))
    gelaender()


def gelaender():
    for s in (-1, 1):
        xs = (2.48, 3.4, 4.3, 5.1)
        for x in xs:
            with lage(verschiebe(s * x, PODEST, -4.72)):
                kasten((0, .5, 0), (.05, 1.0, .07), .01, 'u', **DUNKEL)
                kasten((0, .015, 0), (.16, .03, .16), .008, 'u', **EISEN)
        schlauch([(s * 2.44, PODEST + 1.03, -4.72), (s * 5.16, PODEST + 1.03, -4.72)], .032, 12, enden=True, **ORANGE)
        for y in (.35, .68):
            schlauch([(s * 2.48, PODEST + y, -4.72), (s * 5.16, PODEST + y, -4.72)], .014, 8, **STAHL)
        block(s * 3.95, -4.68, 3.1, .3)


# ------------------------------------------------------------------ Decke
def decke():
    for i, z in enumerate((7.5, 4.5, 1.5, -1.5, -4.5, -7.5)):
        for s in (-1, 1):
            for x, b in ((1.95, 1.2), (3.3, 1.35)):
                if (s, i, x) == (1, 2, 1.95):
                    continue            # fehlt, liegt unten
                with lage(verschiebe(s * x, HOCH, z), drehe('x', 90)):
                    paneel(0, 0, b, 2.5, 0, .06, **dict(GRAU, farbe='#59636a'))
        # Leuchtenkasten
        with lage(verschiebe(0, HOCH, z), drehe('x', 90)):
            for s in (-1, 1):
                kasten((s * 1.05, 0, .13), (.35, 2.55, .26), .03, 'h', **DUNKEL)
                kasten((0, s * 1.15, .1), (1.75, .25, .2), .02, 'h', **DUNKEL)
        if i == 1:
            with lage(verschiebe(-.05, HOCH - .62, z + .05), drehe('z', 13), drehe('x', 14), drehe('x', 90)):
                leuchte(1)
            for x, y, d in ((-.35, .8, .5), (-.3, -.8, .75), (.35, .75, .3)):
                schlauch([(x, HOCH, z + y), (x + .05, HOCH - d * .6, z + y * .95), (x - .02, HOCH - .5 - x * .25, z + y * .9)], .012, 6, 4, **GUMMI)
        else:
            with lage(verschiebe(0, HOCH - .06, z), drehe('x', 90)):
                leuchte(0, {0: 15, 2: 5, 4: 11}.get(i, 0))
    # Rohre und Kabeltrassen längs
    for s in (-1, 1):
        schlauch([(s * 2.75, HOCH - .5, LZ), (s * 2.75, HOCH - .5, -LZ)], .19, 16, **STAHL)
        for z in np.arange(-8, 9, 1.0):
            with lage(verschiebe(s * 2.75, HOCH - .5, z), drehe('x', 90)):
                dreh([(.19, -.03), (.215, -.03), (.215, .03), (.19, .03)], 16, **dict(EISEN, dichte=.5))
        schlauch([(s * 2.42, HOCH - .42, LZ), (s * 2.42, HOCH - .42, -LZ)], .05, 8, **ORANGE)
        schlauch([(s * 2.3, HOCH - .36, LZ), (s * 2.3, HOCH - .36, -LZ)], .032, 8, **KUPFER)
        for k in range(5):
            x0 = 3.25 + k * .07; p = []
            for z in np.arange(-9, 9.1, 1.5):
                p.append((s * (x0 + random.uniform(-.02, .02)), HOCH - .36 - (.0 if abs(z / 3 - round(z / 3)) < .1 else random.uniform(.08, .2)), z))
            schlauch(p, random.uniform(.016, .028), 5, 3, **dict(GUMMI, farbe=random.choice(['#17191b', '#17191b', '#5e2a16', '#23343c'])))
    # Lose hängende Kabel
    for (x, z, l, f) in ((1.5, 1.3, 1.5, '#17191b'), (1.65, 1.1, 1.1, '#6b2f18'), (1.8, 1.7, 1.75, '#17191b'), (2.0, .9, .8, '#24404a'), (-1.6, -1.2, 1.0, '#17191b')):
        schlauch([(x, HOCH, z), (x + .06, HOCH - l * .4, z + .05), (x - .05, HOCH - l * .8, z - .04), (x + .08, HOCH - l, z + .1)], .014, 6, 5, enden=True, **dict(GUMMI, farbe=f))


# ------------------------------------------------------------------ Wandfelder
def schraeg_standard(art):
    if art == 0:
        paneel(-.65, .95, 1.24, 1.5, .02, .07, einzug=.16)
        paneel(.65, .95, 1.24, 1.5, .02, .07, einzug=.16)
        kleber('klein2', -.65, .32, .3, .075, .092)
    elif art == 1:
        paneel(0, 1.4, 2.54, .62, .02, .07)
        paneel(-.9, .6, .74, .9, .02, .07)
        paneel(.9, .6, .74, .9, .02, .07)
        kasten((0, .6, .02), (1.0, .9, .04), .01, 'h', **DUNKEL)
        lamellen(0, .6, .9, .8, 9, .04)
    else:
        paneel(0, .5, 2.54, .7, .02, .07, einzug=.12, **GRAU)
        paneel(-.65, 1.3, 1.24, .8, .02, .07)
        paneel(.65, 1.3, 1.24, .8, .02, .07)


def seitentuer():
    """Halb offene Schiebetür, dahinter ein dunkler Gang mit rotem Notlicht"""
    D = dict(DUNKEL, farbe='#23282c')
    # Rahmen
    for s in (-1, 1):
        kasten((s * 1.13, 1.45, .06), (.36, 2.9, .24), .02, 'h', **GRAU)
        kasten((s * .97, 1.25, .1), (.06, 2.5, .22), .012, 'h', **dict(ORANGE, farbe='#b8862a'))
    kasten((0, 2.7, .06), (2.58, .42, .24), .02, 'h', **GRAU)
    kasten((0, 2.52, .1), (2.0, .06, .22), .012, 'h', **dict(ORANGE, farbe='#b8862a'))
    kleber('sektor', 0, 2.72, 1.0, .25, .1825)
    kasten((0, 2.61, .18), (.5, .035, .02), .006, 'h', **LICHT(ROT, 9))
    # Türblätter
    for s, x in ((-1, -.79), (1, .74)):
        with lage(verschiebe(x, 1.24, -.12), drehe('z', 1.6 if s > 0 else 0)):
            kasten((0, 0, 0), (.92, 2.5, .12), .015, **HELL)
            kasten((0, .55, .065), (.7, .9, .02), .008, 'h', **GRAU); kasten((0, -.6, .065), (.7, .9, .02), .008, 'h', **GRAU)
            kasten((-s * .43, 0, .03), (.05, 2.5, .1), .008, **DUNKEL)
            kleber('streifen', 0, -.03, .86, .11, .0625)
            if s > 0:
                kleber('krallen', -.05, .2, .85, .85, .0765, 15); kleber('krallen', .05, -.55, .7, .7, .0765, -160)
    # Gang dahinter
    with lage(verschiebe(0, 0, -.2)):
        flaeche((-1.5, 0, 0), (1.5, 0, 0), (1.5, 0, -4), (-1.5, 0, -4), **dict(PLATTE, dichte=.5))
        flaeche((1.5, 2.9, 0), (-1.5, 2.9, 0), (-1.5, 2.9, -4), (1.5, 2.9, -4), **dict(D, dichte=.3))
        flaeche((-1.5, 0, -4), (1.5, 0, -4), (1.5, 2.9, -4), (-1.5, 2.9, -4), **dict(D, dichte=.5))
        flaeche((-1.5, 0, 0), (-1.5, 0, -4), (-1.5, 2.9, -4), (-1.5, 2.9, 0), **dict(D, dichte=.5))
        flaeche((1.5, 0, -4), (1.5, 0, 0), (1.5, 2.9, 0), (1.5, 2.9, -4), **dict(D, dichte=.5))
        for z in (-1.2, -2.6):
            for s in (-1, 1):
                kasten((s * 1.35, 1.45, z), (.3, 2.9, .3), .02, **GRAU)
            kasten((0, 2.75, z), (3, .3, .3), .02, **GRAU)
        kasten((.5, 2.55, -1.9), (.14, .1, .5), .02, **LICHT(ROT, 26))
        kasten((-.7, 1.4, -3.95), (.9, 2.2, .08), .02, 'h', **GRAU)
        with lage(verschiebe(.5, .3, -2.4), drehe('y', 25), drehe('z', 12)):
            kiste(.7, .6, .6)
    block(0, -.1, 3, .5)


def feld_harz():
    feld_glatt('c07')


# ------------------------------------------------------------------ Stirnwände
def rueckwand():
    with lage(rahmen((0, 0, LZ), (-1, 0, 0), (0, 1, 0), (0, 0, -1))):
        flaeche((-HB, -.1, 0), (HB, -.1, 0), (HB, HOCH, 0), (-HB, HOCH, 0), **dict(DUNKEL, dichte=.5))
        # Schott
        loch = [(-1.75, 0), (-1.75, 2.35), (-1.15, 3.1), (1.15, 3.1), (1.75, 2.35), (1.75, 0)]
        rand = [(2.35, 0), (2.35, 2.6), (1.4, 3.75), (-1.4, 3.75), (-2.35, 2.6), (-2.35, 0)]
        prisma(loch + rand, .55, .03, **GRAU)
        kl = [(x * .93, y - .06 if y else 0) for x, y in loch]; gr = [(x * 1.0, y) for x, y in loch]
        prisma(kl + gr[::-1], .6, .01, **dict(ORANGE, farbe='#b8862a'))
        for s in (-1, 1):
            blatt = [(s * .02, 0), (s * 1.75, 0), (s * 1.75, 2.35), (s * 1.15, 3.1), (s * .02, 3.1)]
            with lage(verschiebe(0, 0, .1)):
                prisma(blatt, .1, .015, **HELL)
            with lage(verschiebe(0, 0, .2)):
                prisma([(s * .14, .5), (s * 1.5, .5), (s * 1.5, 1.35), (s * .55, 1.35), (s * .55, 1.75), (s * .14, 1.75)], .05, .015, **GRAU)
                prisma([(s * .14, 1.95), (s * .72, 1.95), (s * .72, 1.55), (s * 1.5, 1.55), (s * 1.5, 2.2), (s * 1.0, 2.85), (s * .14, 2.85)], .05, .015, **GRAU)
                kasten((s * .16, 1.85, .05), (.22, .5, .1), .015, 'h', **DUNKEL)
            kleber('streifen', s * .86, .25, 1.6, .22, .2025)
            for k in range(5):
                schraube(s * 2.05, .4 + k * .5, .55, .03)
            kasten((s * 2.05, .22, .58), (.5, .42, .08), .02, 'h', **DUNKEL)
        kleber('krallen', .75, 1.9, 1.15, 1.15, .2545, 200); kleber('krallen', -.55, 1.1, .8, .8, .2545, 30)
        kasten((0, 1.85, .26), (.2, .06, .12), .01, **LICHT(ROT, 5))
        kasten((0, 3.42, .57), (1.9, .3, .04), .015, 'h', **DUNKEL)
        kleber('schleuse', 0, 3.42, 1.7, .21, .5925)
        # Tastenfeld neben dem Schott
        with lage(verschiebe(2.05, 1.45, .55)):
            kasten((0, 0, .03), (.3, .46, .06), .015, 'h', **DUNKEL); schirm('gesperrt', 0, .1, .24, .12, .062, 1.4, '#c23318')
            for i in range(3):
                for j in range(3):
                    kasten(((i - 1) * .07, -.04 - j * .055, .062), (.05, .036, .015), .004, 'h', **dict(HELL, dichte=.5))
        # Seitliche Verkleidung
        for s in (-1, 1):
            for y, h in ((.62, 1.16), (1.95, 1.4)):
                paneel(s * 3.7, y, 2.6, h, .02, .1, einzug=.16)
            paneel(s * 3.3, 3.3, 1.7, 1.15, .02, .1, **GRAU)
        lamellen(3.7, .62, 1.6, .6, 7, .13)
        kasten((3.7, 1.98, .135), (1.9, 1.06, .05), .014, 'h', **DUNKEL); bildschirm('kragen', 3.7, 2.0, 1.6, .8, .15, .05, em=1.3, farbe='#9fc4d0')       # Blick auf den gerissenen Kragen
        kleber('erebos', -3.62, 1.98, 1.9, .95, .1385)
        # Warnleuchte (dreht sich im Spiel)
        with lage(verschiebe(0, 3.82, .45), drehe('x', 0)):
            kasten((0, .02, .1), (.34, .06, .3), .015, **DUNKEL)
            with lage(verschiebe(0, -.01, .1), drehe('x', 180)):
                dreh([(.1, 0), (.1, .1), (.07, .15), (0, .16)], 16, 60, **LICHT(ROT, 6, 2))
    block(0, LZ, 11, 1.1)


def fensterwand():
    z0 = -LZ
    with lage(verschiebe(0, 0, z0 - .35)):
        aussen = [(-HB, 0), (HB, 0), (HB, SY), (SX, HOCH), (-SX, HOCH), (-HB, SY)]
        loch = [(-4.5, 1.05), (-4.75, 1.3), (-4.75, 2.75), (-3.75, 3.95), (3.75, 3.95), (4.75, 2.75), (4.75, 1.3), (4.5, 1.05)]
        # Ring aus zwei Hälften
        links = [(0, 0), (0, 1.05)] + loch[:4] + [(0, 3.95), (0, HOCH), (-SX, HOCH), (-HB, SY), (-HB, 0)]
        prisma(links, .45, .03, **GRAU)
        prisma([(-x, y) for x, y in links], .45, .03, **GRAU)
        inn = [(x * .965, 1.05 + (y - 1.05) * .95 + .06) for x, y in loch]
        for i in range(8):
            j = (i + 1) % 8
            prisma([loch[i], loch[j], inn[j], inn[i]], .5, .015, **DUNKEL)
        # Streben
        for x in (-2.85, -.98, .98, 2.85):
            oben = 3.95
            kasten((x, 2.5, .2), (.2, 2.9, .4), .035, **GRAU)
            kasten((x, 2.5, .43), (.09, 2.8, .07), .015, **DUNKEL)
            for y in (1.35, 3.65):
                kasten((x, y, .44), (.26, .2, .08), .015, **ORANGE)
                schraube(x - .07, y, .48, .016); schraube(x + .07, y, .48, .016)
        # Fensterbank
        kasten((0, 1.0, .6), (9.4, .1, .4), .02, 'h', **HELL)
        for i in range(6):
            x = -4 + i * 1.6
            lamellen(x, .72, 1.2, .3, 4, .45)
    block(0, -LZ, 11, 1.0)


# ------------------------------------------------------------------ Mitte
def holotisch():
    for r, y0, y1, st in ((1.72, -.1, .035, DUNKEL),):
        with lage(drehe('y', 22.5)):
            dreh([(r, y0), (r, y1 - .015), (r - .015, y1), (0, y1)], 8, 10, **dict(PLATTE, farbe='#3f464b'))
    kasten((0, -.05, 1.5), (2.06, .1, .5), .01, 'u', **DUNKEL); kasten((0, -.05, -1.5), (2.06, .1, .5), .01, 'u', **DUNKEL)
    with lage(drehe('y', 22.5)):
        dreh([(.62, .03), (.55, .2), (.42, .34), (.42, .56), (.95, .78), (1.12, .8), (1.15, .83), (1.15, .92), (1.12, .95), (.9, .95), (.88, .93), (.88, .88), (0, .88)], 8, 10, **DUNKEL)
        dreh([(1.155, .86), (1.165, .86), (1.165, .885), (1.155, .885)], 8, 10, **LICHT(CYAN, 5))
        dreh([(.86, .9), (.78, .9), (.78, .902), (.86, .902)][::-1], 8, 10, **LICHT(CYAN, 6))
    with lage(verschiebe(0, .885, 0)):
        dreh([(.5, 0), (.5, .03), (.44, .05), (.3, .05), (.3, .03), (0, .03)], 32, 30, **EISEN)
        dreh([(.29, .031), (.29, .036), (0, .036)], 24, 30, **LICHT(CYAN, 5))
    for k in range(8):
        with lage(drehe('y', k * 45)):
            kasten((0, .33, .5), (.17, .62, .2), .02, 'u', **GRAU)
            kasten((0, .36, .604), (.05, .42, .012), .004, 'h', **ORANGE)
            for i in range(3):
                kasten((-.12 + i * .12, .96, 1.0), (.09, .02, .06), .005, 'u', **(LICHT(CYAN, 1.5) if (k + i) % 4 == 0 else GRAU))
            schraube(0, 0, 0)
    schlauch([(-.4, .06, .5), (-.9, .05, .9), (-1.3, .05, 1.0), (-1.9, .03, 1.5), (-2.5, .025, 1.3), (-3.6, .025, 1.7), (-4.9, .03, 1.5)], .025, 8, 6, **GUMMI)
    block(0, 0, 2.2, .95); block(0, 0, .95, 2.2)
    with lage(drehe('y', 45)):
        block(0, 0, 2.2, .95); block(0, 0, .95, 2.2)


def kommandopult():
    with lage(verschiebe(0, PODEST, -7.35)):
        for w, x, z, namen in ((24, -1.98, .37, ('welle', 'log')), (0, 0, 0, ('karte', 'leben')), (-24, 1.98, .37, ('rauschen', 'alarm'))):
            with lage(verschiebe(x, 0, z), drehe('y', w)):
                b = 1.86
                with lage(verschiebe(-b / 2, 0, 0), drehe('y', 90)):
                    prisma([(-.42, .74), (-.42, .82), (.05, .94), (.3, 1.12), (.42, 1.08), (.36, .0), (-.02, 0), (.02, .66)], b, .014, hinten=True, **HELL)
                kasten((0, .3, .0), (b - .3, .3, .05), .015, 'h', **GRAU)
                kasten((0, .06, .03), (b, .12, .08), .01, 'u', **DUNKEL)
                with lage(verschiebe(0, .885, .19), drehe('x', -75.5)):
                    kasten((0, 0, .0), (b - .12, .4, .02), .006, 'h', **DUNKEL)
                    tastenfeld(-.52, -.02, 9, 4, .07); tastenfeld(.52, -.02, 9, 4, .07)
                    kasten((0, 0, .02), (.3, .3, .03), .01, 'h', **EISEN)
                    with lage(drehe('x', 90)):
                        dreh([(.05, .03), (.05, .06), (.03, .08), (0, .08)], 14, 50, **GUMMI)
                for i, n in enumerate(namen):
                    with lage(verschiebe(-.44 + i * .88, 1.3, -.22), drehe('x', -16)):
                        bildschirm(n, 0, 0, .8, .4, 0, .04, em={'alarm': 1.3, 'rauschen': .5}.get(n, 1.1),
                                   farbe={'alarm': '#c23318', 'leben': '#d08434', 'rauschen': '#7a8a90'}.get(n, '#39a8c4'))
                        kasten((0, 0, -.02), (.7, .34, .05), .015, **DUNKEL)
                        kasten((0, -.24, -.02), (.12, .2, .05), .01, **EISEN)
                block(0, .0, b + .1, .95)
    with lage(verschiebe(.25, PODEST, -5.95), drehe('y', 155)):
        stuhl()
        block(0, 0, .6, .6)
    with lage(verschiebe(-4.45, PODEST + .36, -5.4), drehe('y', 12), drehe('z', 88), verschiebe(0, -.55, 0)):
        stuhl()
    with lage(verschiebe(-4.45, PODEST, -5.4), drehe('y', 12)):
        block(0, 0, 1.2, .7)


def truemmer():
    # herabgestürzte Deckenplatte
    with lage(verschiebe(2.35, 0, 1.0), drehe('y', 24), drehe('x', -90)):
        with lage(verschiebe(0, 0, .1), drehe('y', 5)):
            kasten((0, 0, 0), (1.2, 2.3, .06), .014, **dict(GRAU, farbe='#59636a')); rechteck_schrauben(0, 0, 1.2, 2.3, .03)
            kleber('kratzer', .1, .4, .9, .9, .0325)
            kasten((0, 0, -.05), (.9, 2.0, .05), .01, **EISEN)
    for _ in range(46):
        x = random.choice([random.gauss(2.3, .8), random.gauss(4.4, .4), random.uniform(-5, 5)]); z = random.gauss(1.0, 1.3) if x > 1 else random.uniform(-3.4, 8)
        if abs(x) < 1.8 or abs(x) > 5:
            continue
        s = random.uniform(.02, .085)
        with lage(verschiebe(x, s * .25, z), drehe('y', random.uniform(0, 360)), drehe('x', random.uniform(-25, 25))):
            kasten((0, 0, 0), (s * random.uniform(.8, 2.6), s * .4, s * random.uniform(.7, 1.6)), s * .06, **random.choice([HELL, EISEN, STAHL, DUNKEL]))
    # Werkzeugkasten, Helm und Tablet als kleine Geschichten
    with lage(verschiebe(-3.75, 0, 5.6), drehe('y', 62)):
        kiste(.55, .28, .26, ORANGE)
    with lage(verschiebe(-2.2, .17, -3.0), drehe('y', 200), drehe('z', 58)):
        dreh([(.13, -.16), (.155, -.15), (.17, -.05), (.175, .03), (.155, .11), (.1, .17), (0, .19)], 24, 60, **HELL)
        dreh([(.135, -.17), (.165, -.17), (.165, -.14), (.15, -.14)], 24, **ORANGE)
        with lage(verschiebe(0, .0, .035)):
            dreh([(.12, -.08), (.165, -.04), (.166, .03), (.12, .08)], 20, 80, kind='lack', farbe='#0b0f12', rau=.06)
    with lage(verschiebe(1.75, .03, 5.2), drehe('y', -28), drehe('x', -86)):
        kasten((0, 0, 0), (.3, .2, .016), .006, **DUNKEL); schirm('log', 0, 0, .26, .13, .0095, .9)
    # Harz der Angreifer: wuchert aus der offenen Tür
    rnd = random.Random(3)
    def ranke(p, richt, laenge, r, tiefe=0):
        pkt = [np.array(p, float)]; ri = [r]; d = np.array(richt, float); n = 9
        for k in range(n):
            d = d + np.array([rnd.gauss(0, .3), rnd.gauss(0, .3), 0]); d /= np.linalg.norm(d)
            q = pkt[-1] + d * laenge / n
            q[2] = max(.03, .13 * (1 - k / n) + rnd.uniform(-.02, .05)); pkt.append(q)
            ri.append(r * (1 - (k + 1) / n) ** .7 * rnd.uniform(.75, 1.3) + .006)
            if tiefe < 2 and rnd.random() < .45:
                w = rnd.choice([-1, 1]) * rnd.uniform(.5, 1.1); c, s = math.cos(w), math.sin(w)
                ranke(q, (d[0] * c - d[1] * s, d[0] * s + d[1] * c, 0), laenge * .55, ri[-1] * .7, tiefe + 1)
        schlauch(pkt, ri, 7, 2, **HARZ)
    with lage(wand(1, 4.5), verschiebe(0, 0, .12)):
        for w in (100, 120, 145, 165, 60, 35, 80):
            ranke((.75, 2.55, .1), (math.cos(math.radians(w)), math.sin(math.radians(w)) * .9, 0), rnd.uniform(1.0, 1.9), .06)
        for w in (-80, -100, -60):
            ranke((1.0, 1.9, .1), (math.cos(math.radians(w)), math.sin(math.radians(w)), 0), rnd.uniform(1.1, 1.7), .055)
        for x, y, r in ((.75, 2.58, .2), (.98, 2.3, .14), (.5, 2.72, .13), (1.08, 1.85, .11), (.2, 2.66, .09)):
            with lage(verschiebe(x, y, .1), drehe('x', 90)):
                dreh([(r * 1.35, -.08), (r * 1.15, .0), (r * .95, r * .35), (r * .6, r * .62), (r * .25, r * .74), (0, r * .76)], 14, 80, **HARZ)
                dreh([(r * .74, r * .5), (r * .6, r * .78), (r * .32, r * .98), (0, r * 1.05)], 14, 80, **dict(HARZ, farbe='#8a3510', em=.22, rau=.1))
    with lage(schraege(1, 4.5), verschiebe(0, 0, .12)):
        for w in (90, 70, 115, 140, 45):
            ranke((.7, .0, .1), (math.cos(math.radians(w)), math.sin(math.radians(w)), 0), rnd.uniform(1.0, 1.9), .055)


def bodenmarken():
    with lage(drehe('x', -90)):         # xy-Ebene = Boden, y zeigt nach -z
        kleber('c07', -2.65, -5.2, 1.5, .75, .004, 0, .8)
        kleber('streifen', 3.3, -6.4, 3.6, .2, .004, 0, .9)
        kleber('streifen', 4.75, -4.5, 2.4, .22, .004, 90, .9)
        for x, y, b, w in ((2.6, 1.4, 2.6, 10), (-3.4, 2.1, 2.2, 80), (3.9, -4.6, 2.6, 200), (-2.4, -7.2, 2.4, 140)):
            kleber('russ', x, y, b, b * .9, .005, w, .75)
        kleber('kratzer', 3.4, -4.4, 1.6, 1.6, .0045, 80); kleber('kratzer', 2.2, -3.2, 1.6, 1.6, .0045, 100)
    with lage(wand(-1, -7.5)):
        kleber('schlieren', .3, 1.9, 1.2, 1.2, .1155, 0, .8)
    with lage(wand(1, 7.5)):
        kleber('schlieren', -.4, 2.3, 1.3, .8, .1155, 0, .8)


SONNE = (.34, -.42, .84)          # Richtung, in die das Sonnenlicht fällt


def aufbauen():
    huelle(); boden(); decke(); rueckwand(); fensterwand(); holotisch(); kommandopult()
    felder = {(-1, 7.5): feld_spinde, (-1, 4.5): feld_server, (-1, 1.5): feld_konsole, (-1, -1.5): feld_rohre,
              (1, 7.5): feld_kisten, (1, 4.5): seitentuer, (1, 1.5): feld_offen, (1, -1.5): feld_tanks}
    for i, ((s, z), f) in enumerate(felder.items()):
        with lage(wand(s, z)):
            f()
        if (s, z) == (1, 1.5):
            with lage(schraege(s, z)):
                paneel(-.65, .95, 1.24, 1.5, .02, .07, einzug=.16)
                for y in (.3, .9, 1.5):
                    kasten((.65, y, .04), (1.2, .05, .06), .008, 'h', **EISEN)
                schlauch([(.4, .1, .06), (.5, .7, .1), (.42, 1.3, .07), (.5, 2, .06)], .05, 10, 4, **STAHL)
        else:
            with lage(schraege(s, z)):
                schraeg_standard((i + (s > 0)) % 3)
    for s in (-1, 1):
        for z in (-4.5, -7.5):
            with lage(schraege(s, z)):
                schraeg_standard(1 if z < -5 else 0)
        with lage(wand(s, -7.5)):
            (feld_glatt if s < 0 else feld_wandschirm)(*(['c07'] if s < 0 else []))
        with lage(wand(s, -4.5)):
            feld_wandschirm() if s < 0 else feld_glatt('c07')
    truemmer(); bodenmarken()
    # Außenwände der Rippen
    for s in (-1, 1):
        for z in (-6, -3, 0, 3, 6):
            block(s * HB, z, .9, .46)
        block(s * (HB + .4), 0, 1.0, 18.4)


# Startplatz und Sonderpunkte fürs Spiel
PUNKTE = dict(schleuse2=[-3.7, 1.6, 8.6], start=[.0, 0, 6.9], dampf=[-HB + .26, 1.68, -1.5 - .28], warnlicht=[0, 3.68, LZ - .55], holo=[0, 1.5, 0], funken=[-.35, HOCH - .5, 5.3],
              schaechte=[[HB - .3, 2.6, 4.5], [-SX, HOCH - .6, 1.5]], wege=[[0, 3.5], [3, 3.2], [3.2, -2.2], [0, -3], [-3, -2.2], [-3, 3.2]])
TUEREN = dict(quartiertuer=dict(ort=[HB, 0, 4.5], raus=[1, 0], blaetter=[], kaesten=[], breite=1.6, tiefe=3))
GRENZEN = [-5.1, 5.1, -8.4, 8.4]
BODEN = [[-5.5, 5.5, -9.4, -4.55, PODEST, PODEST, ''], [-5.5, 5.5, -4.55, -3.7, PODEST, 0, 'z']]
SPIEGEL = [[-5.4, -.02, -9], [5.4, 4.3, 9]]; SONDE = [0, 1.9, 3]; LEITLICHT = [-.12, .62, -.77]
STRAHLEN = dict(achse='z', ebene=-9, bereich=[-8.9, 1.5], richtung=SONNE, farbe=[1, .9, .78], staerke=.03,
                felder=[[-4.6, -2.95, 1.15, 3.85], [-2.75, -1.08, 1.15, 3.85], [-.88, .88, 1.15, 3.85], [1.08, 2.75, 1.15, 3.85], [2.95, 4.6, 1.15, 3.85]])
LICHTER = [dict(art='SUN', ort=(0, 0, 0), ziel=SONNE, energy=19, color=(1, .93, .84), angle=.02),
           dict(art='AREA', ort=(0, 2.6, -9.75), ziel=(0, 2.2, 0), shape='RECTANGLE', size=9.6, size_y=3.2, energy=1500, color=(.42, .68, 1))]
