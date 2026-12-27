"""Raum 1: verlassenes Beobachtungsdeck. Baut die komplette Geometrie mit geo.py auf."""
import math
import random
import numpy as np
import geo
from geo import *

random.seed(7)
HB, LZ, HOCH = 5.5, 9.0, 4.4            # halbe Breite, halbe Länge, Höhe
SX, SY = 4.1, 2.9                       # Decke flach bis x=SX, Wand senkrecht bis y=SY
PODEST = .45

# Farben und Oberflächen
HELL = dict(kind='lack', farbe='#b3b6b0', rau=.52)
GRAU = dict(kind='lack', farbe='#6d777c', rau=.5)
DUNKEL = dict(kind='lack', farbe='#30363b', rau=.55)
ORANGE = dict(kind='lack', farbe='#c8591b', rau=.5)
STAHL = dict(kind='metall', farbe='#7f868b', rau=.42, met=1.)
BLANK = dict(kind='metall', farbe='#a7adb0', rau=.28, met=1.)
EISEN = dict(kind='metall', farbe='#3a4046', rau=.5, met=1.)
KUPFER = dict(kind='metall', farbe='#a8663c', rau=.38, met=1.)
PLATTE = dict(kind='boden', farbe='#7b8285', rau=.5, met=.0)
GUMMI = dict(kind='weich', farbe='#17191b', rau=.72)
POLSTER = dict(kind='weich', farbe='#3a3330', rau=.8)
HARZ = dict(kind='weich', farbe='#1d1016', rau=.16)
def LICHT(farbe, em, grp=0): return dict(kind='lack', farbe=farbe, rau=.4, em=em, grp=grp, dichte=.3)

WEISS, BERNSTEIN, ROT, CYAN = '#dff0ff', '#ff9a3c', '#ff2a18', '#54e0ff'

aufkleber = []


def kleber(name, x, y, b, h, z=0., dreh_=0, staerke=1.):
    """Aufkleber/Schmutz auf der xy-Ebene des aktuellen Koordinatensystems"""
    c, s = math.cos(math.radians(dreh_)), math.sin(math.radians(dreh_))
    e = [(x + c * i * b / 2 - s * j * h / 2, y + s * i * b / 2 + c * j * h / 2, z) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    aufkleber.append(dict(name=name, pos=welt(e), n=geo._stapel[-1][:3, 2].copy(), s=staerke))


def schirm(name, x, y, b, h, z=0., em=1.1, farbe='#39a8c4', grp=0):
    flaeche((x - b / 2, y - h / 2, z), (x + b / 2, y - h / 2, z), (x + b / 2, y + h / 2, z), (x - b / 2, y + h / 2, z),
            farbe=farbe, em=em, grp=grp, dichte=.2)
    karten[-1]['schirm'] = name


def bildschirm(name, x, y, b, h, z=0., t=.05, **k):
    """Bildschirm mit Rahmen, steht um t aus der Fläche heraus"""
    kasten((x, y, z + t / 2), (b + .07, h + .07, t), .012, 'h', **DUNKEL)
    kasten((x, y - h / 2 - .017, z + t), (b + .02, .012, .012), .003, 'h', **EISEN)
    schirm(name, x, y, b, h, z + t + .002, **k)


def rechteck_schrauben(x, y, b, h, z, rand=.05, r=.013):
    for i in (-1, 1):
        for j in (-1, 1):
            schraube(x + i * (b / 2 - rand), y + j * (h / 2 - rand), z, r)


def paneel(x, y, b, h, z=0., t=.05, fase=.014, schrauben=True, einzug=0, **stil):
    kasten((x, y, z + t / 2), (b, h, t), fase, 'h', **{**HELL, **stil})
    if schrauben:
        rechteck_schrauben(x, y, b, h, z + t)
    if einzug:      # aufgesetztes zweites Feld
        kasten((x, y, z + t + .008), (b - einzug * 2, h - einzug * 2, .016), .007, 'h', **{**HELL, **stil})


def lamellen(x, y, b, h, n, z=0., **stil):
    """Lüftungsgitter"""
    s = {**EISEN, **stil}
    kasten((x, y + h / 2, z + .02), (b + .06, .03, .04), .006, 'h', **s)
    kasten((x, y - h / 2, z + .02), (b + .06, .03, .04), .006, 'h', **s)
    for i in (-1, 1):
        kasten((x + i * b / 2, y, z + .02), (.03, h, .04), .006, 'h', **s)
    for k in range(n):
        with lage(verschiebe(x, y - h / 2 + (k + .5) * h / n, z + .018), drehe('x', 35)):
            kasten((0, 0, 0), (b, h / n * 1.05, .006), .002, dichte=.6, **s)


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


def leuchte(grp, em=20):
    kasten((0, 0, .06), (.95, 2.0, .12), .02, **HELL)
    for x in (-.24, .24):
        kasten((x, 0, .125), (.34, 1.8, .03), .01, 'h', **DUNKEL)
        if em:
            kasten((x, 0, .145), (.26, 1.7, .02), .006, 'h', **LICHT(WEISS, em, grp))
        else:
            kasten((x, 0, .145), (.26, 1.7, .02), .006, 'h', kind='lack', farbe='#8b979b', rau=.2)
        for y in np.linspace(-.8, .8, 9):
            kasten((x, y, .165), (.3, .012, .03), .002, 'h', **dict(EISEN, dichte=.4))


# ------------------------------------------------------------------ Wandfelder
def sockel():
    with lage(verschiebe(-1.29, 0, 0), drehe('y', 90)):
        prisma([(-.34, 0), (0, 0), (0, .5), (-.12, .5), (-.34, .16)], 2.58, .008, seiten=True, **DUNKEL)
    kasten((0, .515, .075), (2.58, .03, .15), .006, 'h', **ORANGE)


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


def feld_glatt(gross=None, name=None):
    sockel()
    paneel(-.66, 1.06, 1.24, 1.02, .02, .08, einzug=.13)
    paneel(.66, 1.06, 1.24, 1.02, .02, .08, einzug=.13)
    kasten((0, 1.66, .05), (2.58, .1, .06), .012, 'h', **DUNKEL)
    for k, r in enumerate((.02, .013)):
        schlauch([(-1.29, 1.64 + k * .045, .1), (1.29, 1.64 + k * .045, .1)], r, 8, **(STAHL if k else KUPFER))
    paneel(0, 2.27, 2.56, 1.06, .02, .08, **HELL)
    kasten((0, 2.27, .105), (2.2, .72, .016), .007, 'h', **HELL)
    if gross:
        kleber(gross, -.45, 2.3, 1.1, .55, .1145)
    if name:
        kleber(name, .62, 2.12, .8, .2, .1145)


def feld_spinde():
    sockel()
    kasten((0, 1.62, .06), (2.56, 2.2, .1), .01, 'h', **DUNKEL)
    b = .62
    for i in range(4):
        x = -.96 + i * .64
        kasten((x, 1.62, .1), (b, 2.12, .02), .004, 'h', **EISEN)
        if i == 2:          # offen, Tür hängt schief
            for y in (1.2, 2.1):
                kasten((x, y, .24), (.56, .02, .24), .004, **GRAU)
            for s in (-1, 1):
                kasten((x + s * .3, 1.62, .24), (.02, 2.12, .26), .004, 'h', **GRAU)
            kasten((x, .57, .24), (b, .02, .26), .004, **GRAU); kasten((x, 2.67, .24), (b, .02, .26), .004, **GRAU)
            with lage(verschiebe(x + .31, 1.62, .37), drehe('y', -112), drehe('z', -2.5)):
                spindtuer(-.31)
            schlauch([(x - .1, 2.05, .28), (x - .12, 1.7, .3), (x - .1, 1.45, .26)], [.05, .09, .1], 8, 4, enden=True, **dict(ORANGE, kind='weich', rau=.85))
            with lage(verschiebe(x + .1, 1.24, .26)):
                dreh([(0, 0), (.07, 0), (.075, .02), (.075, .2), (.05, .24), (0, .24)], 12, **HELL)
        else:
            kasten((x, 1.62, .22), (b, 2.12, .24), .008, 'h', **GRAU)
            with lage(verschiebe(x, 1.62, .345)):
                spindtuer(0)
    kleber('ziffern', -.96, 2.42, .3, .1, .3805); kleber('klein1', -.32, 2.4, .3, .075, .3805); kleber('klein3', .96, 2.4, .3, .075, .3805)
    kasten((0, 2.74, .16), (2.3, .05, .2), .01, 'h', **DUNKEL); kasten((0, 2.71, .2), (2.1, .015, .06), .003, 'h', **LICHT(BERNSTEIN, 16))
    block(0, .19, 2.6, .4)


def spindtuer(x):
    kasten((x, 0, .015), (.6, 2.08, .035), .01, **HELL)
    kasten((x, -.5, .035), (.44, .8, .012), .005, 'h', **HELL)
    for k in range(5):
        kasten((x, .55 + k * .045, .036), (.34, .016, .012), .003, 'h', **DUNKEL)
    kasten((x + .22, .02, .05), (.03, .22, .035), .008, **ORANGE)


def feld_server():
    sockel()
    for i in range(3):
        x = -.86 + i * .86
        kasten((x, 1.6, .12), (.84, 2.16, .24), .01, 'h', **dict(DUNKEL, farbe='#22272b'))
        for s in (-1, 1):
            kasten((x + s * .39, 1.6, .26), (.05, 2.12, .05), .01, 'h', **GRAU)
        for k in range(11):
            y = .68 + k * .188
            if (i, k) in ((1, 5), (1, 6), (2, 2)):
                continue
            raus = .12 if (i, k) == (0, 4) else 0
            kasten((x, y, .25 + raus / 2), (.7, .17, .04 + raus), .006, 'h', **(DUNKEL if (i + k) % 3 else EISEN))
            vorn = .27 + raus
            for j in range(6):
                if random.random() < .75:
                    f = random.choice([CYAN, CYAN, '#7dffb0', BERNSTEIN, ROT])
                    kasten((x - .27 + j * .045, y + .04, vorn + .003), (.022, .01, .008), 0, 'h', **LICHT(f, 5 if random.random() < .5 else .3))
            for j in range(9):
                kasten((x + .05 + j * .028, y - .01, vorn + .002), (.012, .1, .006), 0, 'h', **dict(EISEN, dichte=.3))
            kasten((x - .2, y - .035, vorn + .012), (.16, .014, .018), .004, 'h', **STAHL)
    for (a, b, d) in ((-.05, .1, .5), (.08, -.1, .72), (.15, .3, .9)):
        schlauch([(a, 1.68, .2), (a + .05, 1.6, .38), (b, 1.68 - d, .36), (b + .1, .2, .42), (b + .3, .03, .7), (b + .8, .02, .62 + a)], .013, 6, 5,
                 **dict(GUMMI, farbe=random.choice(['#17191b', '#7a3416', '#24505c'])))
    block(0, .15, 2.6, .32)


def feld_konsole():
    sockel()
    kasten((0, 2.1, .05), (2.5, 1.36, .06), .012, 'h', **DUNKEL)
    bildschirm('alarm', -.0, 2.18, 1.7, .85, .08, em=1.3, farbe='#c23318')
    for s in (-1, 1):
        paneel(s * 1.09, 2.18, .34, 1.1, .08, .04, **GRAU)
        for k in range(4):
            kasten((s * 1.09, 1.86 + k * .13, .13), (.18, .05, .025), .006, 'h', **(ORANGE if k == 1 else DUNKEL))
    # Pult
    with lage(verschiebe(-1.2, 0, 0), drehe('y', 90)):
        prisma([(-.7, .86), (-.7, .96), (0, 1.3), (0, .5), (-.3, .5), (-.42, .82)], 2.4, .012, hinten=True, **HELL)
    with lage(verschiebe(0, .97, .69), drehe('x', -64)):
        kasten((0, .36, .004), (2.24, .58, .03), .01, 'h', **DUNKEL)
        tastenfeld(-.72, .36, 8, 5)
        bildschirm('welle', .02, .36, .62, .31, .02, .02, em=.9)
        tastenfeld(.76, .36, 8, 5)
    block(0, .35, 2.6, .8)


def tastenfeld(x, y, n, m, d=.075):
    for i in range(n):
        for j in range(m):
            w = random.random()
            st = dict(GRAU) if w < .62 else dict(ORANGE) if w < .7 else LICHT(random.choice([CYAN, BERNSTEIN, WEISS]), 2.2) if w < .82 else dict(HELL)
            st['dichte'] = .45
            kasten((x + (i - (n - 1) / 2) * d, y + (j - (m - 1) / 2) * d, .028), (d * .74, d * .62, .02), .005, 'h', **st)


def feld_rohre():
    sockel()
    paneel(0, 1.65, 2.56, 2.2, .01, .03, schrauben=False, **dict(GRAU, farbe='#4d575d'))
    for x, r, st in ((-.95, .13, HELL), (-.6, .09, STAHL), (-.36, .05, KUPFER), (-.22, .05, KUPFER), (1.0, .09, STAHL)):
        schlauch([(x, .45, .2), (x, SY - .1, .2)], r, 14, **st)
        for y in (.9, 1.75, 2.55):
            with lage(verschiebe(x, y, .2)):
                dreh([(r, -.035), (r + .025, -.035), (r + .025, .035), (r, .035)], 14, **EISEN)
            kasten((x, y, .08), (.06, .05, .12), .006, 'h', **EISEN)
    # Bogen mit gebrochenem Ende (hier tritt Dampf aus)
    schlauch([(.95, 2.3, .2), (.6, 2.3, .22), (.35, 2.26, .24), (.28, 2.0, .26), (.28, 1.72, .26)], .07, 12, 5, **STAHL)
    with lage(verschiebe(.28, 1.7, .26)):
        dreh([(.07, 0), (.1, 0), (.1, .06), (.07, .06)], 14, **EISEN)
    schlauch([(.32, .5, .24), (.3, 1.1, .24), (.28, 1.38, .3)], .07, 12, 4, **STAHL)
    # Ventilrad
    with lage(verschiebe(-.95, 1.35, .33), drehe('x', 90)):
        dreh([(.05, -.02), (.05, .1), (.03, .12), (0, .12)], 12, **EISEN)
        schlauch([(.17 * math.cos(a), .09, .17 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 25)], .017, 8, **dict(ORANGE, farbe='#b32a16'))
        for a in (0, 120, 240):
            with lage(drehe('y', a)):
                kasten((.09, .09, 0), (.17, .016, .022), .004, **dict(ORANGE, farbe='#b32a16'))
    with lage(verschiebe(.72, 1.3, .06)):       # Manometer
        kasten((0, 0, .05), (.36, .5, .1), .015, 'h', **HELL)
        for y in (.1, -.1):
            with lage(verschiebe(0, y, .1), drehe('x', 90)):
                dreh([(.085, 0), (.085, .03), (.07, .03), (.07, .02), (0, .02)], 18, **EISEN)
        kleber('mano', 0, .1, .14, .14, .1215); kleber('mano', 0, -.1, .14, .14, .1215)
    kleber('warnung', .28, 2.62, .5, .25, .0425)
    block(0, .15, 2.6, .36)


def feld_offen():
    """Verkleidung fehlt, Technik liegt offen"""
    sockel()
    paneel(-.66, 1.06, 1.24, 1.02, .02, .08, einzug=.13)
    kasten((0, 1.66, .05), (2.58, .1, .06), .012, 'h', **DUNKEL)
    for x in (.1, .7, 1.25):
        kasten((x, 1.6, .05), (.05, 2.2, .1), .006, 'h', **EISEN)
    for y in (.8, 1.25, 2.1, 2.6):
        kasten((.0 if y > 2 else .66, y, .04), (2.5 if y > 2 else 1.2, .04, .06), .006, 'h', **EISEN)
    for k in range(9):
        y = 1.8 + k * .09
        schlauch([(-1.28, y, .05), (-.6, y + random.uniform(-.06, .06), .08), (.3, y + random.uniform(-.06, .06), .05), (1.28, y, .06)], random.choice([.012, .018, .024]), 6, 4,
                 **dict(GUMMI, farbe=random.choice(['#17191b', '#7a3416', '#24505c', '#8a7430', '#17191b'])))
    for k in range(5):
        x = .3 + k * .17
        schlauch([(x, 1.55, .05), (x + .03, 1.2, .16 + k * .02), (x - .08, .85, .3), (x + .1, .62, .22 + k * .05)], .012, 6, 4, enden=True,
                 **dict(GUMMI, farbe=random.choice(['#17191b', '#7a3416', '#24505c', '#8a7430'])))
    kasten((.95, 1.05, .07), (.4, .3, .1), .01, 'h', **STAHL)
    for j in range(4):
        kasten((.83 + j * .08, 1.08, .125), (.03, .03, .01), 0, 'h', **LICHT(BERNSTEIN if j != 2 else ROT, 5))
    kleber('kratzer', -.66, 1.06, .8, .8, .1175, 60)
    # abgefallene Paneele am Boden
    with lage(verschiebe(.5, .0, .75), drehe('y', 12), drehe('x', -62), verschiebe(0, .53, 0)):
        kasten((0, 0, 0), (1.24, 1.02, .07), .014, **HELL); kasten((0, 0, .042), (.98, .76, .016), .007, 'h', **HELL)
        kleber('kratzer', 0, 0, .8, .8, .053, 40)
    block(.5, .55, 1.3, .9)


def feld_tanks():
    sockel()
    paneel(0, 1.65, 2.56, 2.2, .01, .03, schrauben=False, **dict(GRAU, farbe='#4d575d'))
    for i in range(4):
        x = -.93 + i * .62
        with lage(verschiebe(x, .06, .33)):
            f = dict(HELL) if i != 2 else dict(ORANGE)
            dreh([(0, 0), (.2, 0), (.23, .05), (.23, 1.35), (.2, 1.5), (.12, 1.6), (.06, 1.63), (.06, 1.7), (0, 1.7)], 24, 50, **f)
            dreh([(.235, .42), (.245, .42), (.245, .5), (.235, .5)], 24, **EISEN)
            dreh([(.235, 1.15), (.245, 1.15), (.245, 1.23), (.235, 1.23)], 24, **EISEN)
            schlauch([(0, 1.68, 0), (0, 1.9, .02), (.0, 2.1, -.15), (0, 2.25, -.27)], .022, 8, 4, **GUMMI)
            kasten((0, 1.72, .03), (.12, .05, .08), .008, **STAHL)
        kleber('o2', x, 1.02, .2, .2, .5625)
        kasten((x, 2.33, .08), (.3, .22, .12), .012, 'h', **DUNKEL)
        kasten((x, 2.36, .145), (.18, .05, .012), .003, 'h', **LICHT(ROT if i in (0, 3) else '#7dffb0', 3))
    kasten((0, .78, .42), (2.5, .05, .03), .008, **ORANGE); kasten((0, .06, .33), (2.56, .12, .56), .015, 'uh', **DUNKEL)
    kleber('sauerstoff', 0, 2.63, .9, .15, .0425)
    block(0, .3, 2.6, .64)


def feld_wandschirm():
    sockel()
    paneel(-.66, 1.06, 1.24, 1.02, .02, .08, einzug=.13); paneel(.66, 1.06, 1.24, 1.02, .02, .08, einzug=.13)
    kasten((0, 2.2, .05), (2.56, 1.16, .08), .012, 'h', **DUNKEL)
    bildschirm('rumpf', -.62, 2.2, 1.0, .5, .09, em=1.0); bildschirm('leben', .62, 2.2, 1.0, .5, .09, em=1.1, farbe='#d08434')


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


def feld_kisten():
    feld_glatt()
    kasten((0, 2.86, .2), (2.3, .05, .2), .01, 'h', **DUNKEL); kasten((0, 2.83, .24), (2.1, .015, .06), .003, 'h', **LICHT(BERNSTEIN, 16))
    for x, y, z, w, s in ((-.62, 0, .72, 4, 1.), (.52, 0, .66, -7, 1.), (-.5, .72, .66, -11, .92)):
        with lage(verschiebe(x, y, z), drehe('y', w)):
            kiste(1.05 * s, .7 * s, .7 * s)
    with lage(verschiebe(1.0, 0, 1.55), drehe('y', 33)):
        kiste(.7, .45, .5, ORANGE)
        block(0, 0, .74, .54)
    block(0, .55, 2.4, .85)


def kiste(b, h, t, stil=None):
    s = stil or GRAU
    with lage(verschiebe(0, h / 2, 0)):
        kasten((0, 0, 0), (b * .97, h * .95, t * .96), .02, 'u', **s)
        for i in (-1, 1):
            for j in (-1, 1):
                kasten((i * (b / 2 - .05), 0, j * (t / 2 - .05)), (.1, h, .1), .015, **DUNKEL)
        for y in (-1, 1):
            for j in (-1, 1):
                kasten((0, y * (h / 2 - .035), j * (t / 2 - .02)), (b - .18, .05, .035), .008, **DUNKEL)
        for j in (0, 180):
            with lage(drehe('y', j)):
                kasten((0, .02, t / 2), (b * .5, h * .42, .02), .008, 'h', **HELL)
                for x in (-1, 1):
                    kasten((x * b * .36, h * .2, t / 2 + .005), (.07, .13, .04), .008, 'h', **STAHL)
                kleber('fracht', 0, .02, b * .42, b * .21, t / 2 + .0125)
        kasten((0, h / 2 - .015, 0), (b * .7, .03, t * .6), .01, 'u', **DUNKEL)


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


def stuhl():
    with lage():
        dreh([(.0, .0), (.34, .0), (.34, .03), (.1, .07), (.05, .09), (.05, .42), (0, .42)], 20, 30, **EISEN)
        kasten((0, .47, .02), (.5, .09, .5), .035, **DUNKEL); kasten((0, .53, .03), (.44, .08, .46), .035, **POLSTER)
        with lage(verschiebe(0, .5, -.24), drehe('x', -12)):
            kasten((0, .42, -.04), (.46, .82, .07), .03, **DUNKEL); kasten((0, .32, .02), (.38, .5, .09), .035, **POLSTER)
            kasten((0, .73, .02), (.28, .18, .09), .035, **POLSTER); kasten((0, .42, -.08), (.2, .6, .03), .01, **ORANGE)
        for s in (-1, 1):
            kasten((s * .29, .7, .02), (.07, .04, .36), .015, **POLSTER); kasten((s * .29, .58, -.08), (.035, .24, .06), .01, **EISEN)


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
PUNKTE = dict(start=[.0, 6.9], dampf=[-HB + .26, 1.68, -1.5 - .28], warnlicht=[0, 3.68, LZ - .55], holo=[0, 1.5, 0], funken=[-.35, HOCH - .5, 5.3])
