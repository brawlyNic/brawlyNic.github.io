"""Trainingsraum auf dem Bergungsschiff Lumen: hier beginnt das Spiel und hier wird die Steuerung erklärt.

z läuft von +12 (Start) bis -12 (Schleuse). Vorn die Trainingsfläche mit Laufbahn um die Mittelinsel, hinter der Theke
Schießbahn (links) und Wurfgrube (rechts). Lampen der Schießbahn sind Lichtgruppe 1, das Terminal schaltet sie ein.
"""
import math
import random
import numpy as np
import geo
import bauteile
from geo import *
from bauteile import *

HB, LZ, HOCH, SX, SY = 6.2, 12.0, 4.4, 4.8, 2.9
SL = math.hypot(HB - SX, HOCH - SY)
THEKE = -1.2                                    # Vorderkante der Schießbahn
GRUBE = (1.75, 5.35, -9.6, -4.6, -.95)          # x0, x1, z0, z1, Tiefe
GELB = dict(ORANGE, farbe='#b8862a')
WEICH = dict(kind='weich', farbe='#2a3136', rau=.9)


def wand(seite, z):
    return rahmen((seite * HB, 0, z), (0, 0, seite), (0, 1, 0), (-seite, 0, 0))


def schraege(seite, z):
    a, b = (HB - SX) / SL, (HOCH - SY) / SL
    return rahmen((seite * HB, SY, z), (0, 0, seite), (-seite * a, b, 0), (-seite * b, -a, 0))


# ------------------------------------------------------------------ Hülle
def rippe(a, i, z, tiefe, fase):
    """Rahmen aus fünf verschraubten Abschnitten (spart Platz in der Lightmap)"""
    with lage(verschiebe(0, 0, z)):
        for teil in ([a[0], a[1], i[5], i[6], i[7]], [a[1], a[2], i[4], i[5]], [a[2], a[3], i[3], i[4]],
                     [a[3], a[4], i[2], i[3]], [a[4], a[5], i[0], i[1], i[2]]):
            prisma(teil, tiefe, fase, hinten=True, **GRAU)


def huelle():
    D = dict(DUNKEL, farbe='#1c2024', dichte=.4)
    for s in (-1, 1):
        for z in np.arange(-10.5, 12, 3):
            if (s, z) != (1, 7.5):              # dort sitzt der Leitstand
                with lage(wand(s, z)):
                    flaeche((-1.5, -1.2, 0), (1.5, -1.2, 0), (1.5, SY, 0), (-1.5, SY, 0), **D)
            with lage(schraege(s, z)):
                flaeche((-1.5, 0, 0), (1.5, 0, 0), (1.5, SL, 0), (-1.5, SL, 0), **D)
    for a, b in ((-LZ - .3, 0), (0, LZ + .3)):
        flaeche((-SX, HOCH, a), (SX, HOCH, a), (SX, HOCH, b), (-SX, HOCH, b), **D)
    t = .34
    aus = [(HB, -.1), (HB, SY), (SX, HOCH), (-SX, HOCH), (-HB, SY), (-HB, -.1)]
    inn = [(-HB + t + .16, -.1), (-HB + t, .55), (-HB + t, SY - .14), (-SX + .12, HOCH - t), (SX - .12, HOCH - t), (HB - t, SY - .14), (HB - t, .55), (HB - t - .16, -.1)]
    for z in np.arange(-9, 10, 3):
        rippe(aus, inn, z - .2, .4, .025)
        for s in (-1, 1):
            with lage(wand(s, z)):
                kasten((0, 1.75, t + .015), (.15, 1.7, .03), .01, 'h', **DUNKEL)
                f, em = (WEISS, 18) if z > THEKE else (CYAN, 4)
                kasten((0, 1.75, t + .033), (.045, 1.56, .02), .008, 'h', **LICHT(f, em))
                for y in (.8, 2.7):
                    kasten((0, y, t + .02), (.3, .06, .04), .01, 'h', **ORANGE)
                    schraube(-.11, y, t + .04); schraube(.11, y, t + .04)
                kasten((0, .3, t + .06), (.44, .34, .09), .02, 'h', **DUNKEL)
                for y in (.2, .4):
                    for x in (-.16, .16):
                        schraube(x, y, t + .105, .018)
            with lage(schraege(s, z)):
                kasten((0, 1.02, t), (.5, .5, .1), .02, 'h', **DUNKEL)
                rechteck_schrauben(0, 1.02, .5, .5, t + .05, .07, .018)
        kasten((0, HOCH - t - .04, z), (3.2, .12, .5), .02, 'o', **GRAU)
        for s in (-1, 1):
            block(s * HB, z, .9, .46)
    rippe(aus, inn, LZ - .3, .5, .02); rippe(aus, inn, -LZ - .2, .45, .025)


def decke():
    for i, z in enumerate(np.arange(10.5, -11, -3)):
        for s in (-1, 1):
            for x, b in ((1.95, 1.2), (3.65, 2.05)):
                with lage(verschiebe(s * x, HOCH, z), drehe('x', 90)):
                    paneel(0, 0, b, 2.5, 0, .06, **dict(GRAU, farbe='#a3aaac'))
                    if x > 3:
                        lamellen(0, 0, 1.2, 1.0, 9, .06)
        with lage(verschiebe(0, HOCH, z), drehe('x', 90)):
            for s in (-1, 1):
                kasten((s * 1.05, 0, .13), (.35, 2.55, .26), .03, 'h', **DUNKEL)
                kasten((0, s * 1.15, .1), (1.75, .25, .2), .02, 'h', **DUNKEL)
        with lage(verschiebe(0, HOCH - .06, z), drehe('x', 90)):
            leuchte(0 if z > THEKE else 1, 27 if z > THEKE else 22)
    for s in (-1, 1):
        for a, b in ((LZ, 0), (0, -LZ)):
            schlauch([(s * 2.75, HOCH - .5, a), (s * 2.75, HOCH - .5, b)], .15, 14, **dict(HELL, farbe='#a3a8a5'))
            schlauch([(s * 2.46, HOCH - .42, a), (s * 2.46, HOCH - .42, b)], .045, 8, **ORANGE)
            schlauch([(s * 2.34, HOCH - .36, a), (s * 2.34, HOCH - .36, b)], .03, 8, **KUPFER)
            for k in range(4):                  # Kabel, hier noch ordentlich verlegt
                schlauch([(s * (3.1 + k * .06), HOCH - .37, a), (s * (3.1 + k * .06), HOCH - .37, b)], .02, 5, **GUMMI)
        for z in np.arange(-11, 12, 1.5):
            with lage(verschiebe(s * 2.75, HOCH - .5, z), drehe('x', 90)):
                dreh([(.15, -.03), (.175, -.03), (.175, .03), (.15, .03)], 14, **dict(EISEN, dichte=.5))


# ------------------------------------------------------------------ Boden
def platte(x0, x1, z0, z1, y=0., farbe=None, schrauben=True):
    f = random.uniform(.92, 1.08); c = tuple(v * f for v in hexfarbe(farbe or '#868d8f'))
    h = random.uniform(-.003, .002)
    kasten(((x0 + x1) / 2, y - .03 + h, (z0 + z1) / 2), (x1 - x0 - .014, .06, z1 - z0 - .014), .009, 'u', **dict(PLATTE, farbe=c))
    if schrauben:
        with lage(verschiebe((x0 + x1) / 2, y + h, (z0 + z1) / 2), drehe('x', -90)):
            for a in (-1, 1):
                for b in (-1, 1):
                    schraube(a * ((x1 - x0) / 2 - .08), b * ((z1 - z0) / 2 - .08), -.004, .016)


def boden():
    U = dict(DUNKEL, farbe='#101214', dichte=.25)
    x0, x1, z0, z1, t = GRUBE
    for a, b, c, d in ((-HB, HB, z1, LZ), (-HB, x0, -LZ, z1), (x1, HB, -LZ, z1), (x0, x1, -LZ, z0)):
        flaeche((a, -.09, d), (b, -.09, d), (b, -.09, c), (a, -.09, c), **U)
    # Trainingsfläche mit dunkler Laufbahn rund um die Mittelinsel
    xs = (-6.2, -4.65, -3.1, -1.55, 0, 1.55, 3.1, 4.65, 6.2)
    for i in range(8):
        for z in np.arange(THEKE, 12, 1.65):
            m = (xs[i] + xs[i + 1]) / 2, z + .825
            bahn = 1.7 < max(abs(m[0]), abs(m[1] - 4.6) * .82) < 4.0
            platte(xs[i], xs[i + 1], z, min(z + 1.65, 12), farbe='#69737a' if bahn else '#a5aba9')
    # Schießbahn
    for z in np.arange(-12, THEKE - .5, 1.8):
        e = min(z + 1.8, THEKE)
        platte(-1.05, 1.05, z, e, farbe='#8d9493')
        for a, b in ((-6.2, -4.5), (-4.5, -2.8), (-2.8, -1.17)):
            platte(a, b, z, e, farbe='#4c555b')
    for a, b in ((x1, 6.2), (1.17, x0)):
        for z in np.arange(z0, z1 - .1, 1.25):
            platte(a, b, z, z + 1.25, farbe='#4c555b', schrauben=False)
    for a, b in ((1.17, 2.85), (2.85, 4.5), (4.5, 6.2)):
        platte(a, b, z1, (z1 + THEKE) / 2, farbe='#4c555b'); platte(a, b, (z1 + THEKE) / 2, THEKE, farbe='#4c555b'); platte(a, b, -12, z0, farbe='#4c555b')
    for s in (-1, 1):                           # Lichtlinien am Mittelgang
        kasten((s * 1.11, -.015, (THEKE - 12) / 2), (.1, .05, 10.7), .008, 'u', **DUNKEL)
        for z in np.arange(-11.4, THEKE - .2, .9):
            kasten((s * 1.11, .012, z), (.03, .008, .6), .002, 'u', **LICHT(CYAN, 4))
    grube()


def grube():
    x0, x1, z0, z1, t = GRUBE; b, l = x1 - x0, z1 - z0; mx, mz = (x0 + x1) / 2, (z0 + z1) / 2
    B = dict(EISEN, farbe='#454c51', met=.5, rau=.6)
    for i in range(3):
        for j in range(4):
            kasten((x0 + (i + .5) * b / 3, t - .03, z0 + (j + .5) * l / 4), (b / 3 - .015, .06, l / 4 - .015), .01, 'u', **B)
    for m, n in ((rahmen((mx, t, z0), (1, 0, 0), (0, 1, 0), (0, 0, 1)), b), (rahmen((mx, t, z1), (-1, 0, 0), (0, 1, 0), (0, 0, -1)), b),
                 (rahmen((x0, t, mz), (0, 0, -1), (0, 1, 0), (1, 0, 0)), l), (rahmen((x1, t, mz), (0, 0, 1), (0, 1, 0), (-1, 0, 0)), l)):
        with lage(m):
            flaeche((-n / 2, 0, 0), (n / 2, 0, 0), (n / 2, -t, 0), (-n / 2, -t, 0), **dict(B, dichte=.6))
            k = round(n / 1.2)
            for i in range(k):
                paneel(-n / 2 + (i + .5) * n / k, -t / 2 - .06, n / k - .05, -t - .26, 0, .05, **dict(GRAU, farbe='#555e63'))
            kasten((0, -t - .06, .02), (n - .1, .025, .03), .005, 'h', **LICHT(BERNSTEIN, 9))
            kleber('russ', -.4, .4, 1.5, .9, .0545, 20, .8)
    for s, m, g in ((0, (mx, z0), (b + .24, .12)), (0, (mx, z1), (b + .24, .12)), (1, (x0, mz), (.12, l)), (1, (x1, mz), (.12, l))):
        kasten((m[0], .012, m[1]), (g[0], .06, g[1]), .012, 'u', **GELB)
    with lage(drehe('x', -90)):
        kleber('russ', mx, -mz, 3.0, 3.0, t + .005, 30, .9); kleber('russ', mx + .7, -mz + 1.2, 2, 2, t + .006, 130, .8)
        kleber('kratzer', mx - .5, -mz - .8, 1.6, 1.6, t + .007, 40)
    # Zwei zerbeulte Kisten als Wurfziele
    with lage(verschiebe(mx + 1.0, t, mz + 1.5), drehe('y', 24)):
        kiste(.9, .6, .6)
    block(mx, mz, b, l, 0.)


# ------------------------------------------------------------------ Wandfelder
def feld_spinde_zu():
    sockel()
    kasten((0, 1.62, .06), (2.56, 2.2, .1), .01, 'h', **DUNKEL)
    for i in range(4):
        x = -.96 + i * .64
        kasten((x, 1.62, .22), (.62, 2.12, .24), .008, 'h', **GRAU)
        with lage(verschiebe(x, 1.62, .345)):
            spindtuer(0)
        kleber('nummer%d' % (i + 1), x, 2.42, .16, .16, .3805)
    kasten((0, 2.74, .16), (2.3, .05, .2), .01, 'h', **DUNKEL); kasten((0, 2.71, .2), (2.1, .015, .06), .003, 'h', **LICHT(BERNSTEIN, 14))
    block(0, .19, 2.6, .4)


def helm():
    dreh([(.13, -.16), (.155, -.15), (.17, -.05), (.175, .03), (.155, .11), (.1, .17), (0, .19)], 24, 60, **HELL)
    dreh([(.135, -.17), (.165, -.17), (.165, -.14), (.15, -.14)], 24, **ORANGE)
    with lage(verschiebe(0, 0, .035)):
        dreh([(.12, -.08), (.165, -.04), (.166, .03), (.12, .08)], 20, 80, kind='lack', farbe='#0b0f12', rau=.06)


def feld_anzuege():
    """Nische mit drei Einsatzanzügen"""
    sockel()
    paneel(0, 1.65, 2.56, 2.2, .01, .03, schrauben=False, **dict(GRAU, farbe='#3c454b'))
    A = dict(kind='weich', farbe='#b9b6aa', rau=.85); O = dict(kind='weich', farbe='#b5551f', rau=.85)
    for i in range(3):
        x = -.84 + i * .84
        for s in (-1, 1):
            kasten((x + s * .39, 1.65, .24), (.05, 2.16, .42), .012, 'h', **DUNKEL)
        kasten((x, 2.66, .4), (.6, .03, .06), .006, **LICHT(WEISS, 13))
        kasten((x, .62, .26), (.7, .06, .44), .012, 'h', **EISEN)
        with lage(verschiebe(x, 0, .25)):
            schlauch([(0, 1.2, 0), (0, 1.32, .01), (0, 1.55, .02), (0, 1.78, .01), (0, 1.94, 0), (0, 2.02, 0)], [.17, .185, .2, .215, .16, .09], 16, 3, enden=True, **A)
            for s in (-1, 1):
                schlauch([(s * .19, 1.88, 0), (s * .27, 1.72, .02), (s * .285, 1.45, .05), (s * .26, 1.16, .1)], [.085, .085, .07, .06], 12, 4, enden=True, **(O if i == 1 else A))
                schlauch([(s * .26, 1.17, .1), (s * .255, 1.05, .12)], [.062, .05], 10, enden=True, **GUMMI)
                schlauch([(s * .09, 1.24, 0), (s * .1, 1.0, .02), (s * .1, .78, .0)], [.105, .09, .075], 12, 4, enden=True, **A)
                kasten((s * .1, .7, .04), (.14, .12, .27), .04, **GUMMI)
            with lage(verschiebe(0, 2.05, 0)):
                dreh([(.13, 0), (.15, .0), (.15, .045), (.13, .045)], 18, **ORANGE)
            with lage(verschiebe(0, 2.27, .02)):
                helm()
            kasten((0, 1.62, .2), (.24, .2, .07), .02, **DUNKEL); kasten((-.06, 1.65, .238), (.05, .02, .008), .002, 'h', **LICHT('#7dffb0', 4))
            for y in (1.27, 1.45):
                kasten((0, y, .19), (.3, .035, .04), .01, **ORANGE)
        kleber('nummer%d' % (i + 1), x, 2.79, .1, .1, .0425)
    block(0, .22, 2.6, .5)


def feld_schirmwand():
    sockel()
    paneel(-.66, 1.06, 1.24, 1.02, .02, .08, einzug=.13); paneel(.66, 1.06, 1.24, 1.02, .02, .08, einzug=.13)
    kasten((0, 2.2, .05), (2.56, 1.16, .08), .012, 'h', **DUNKEL)
    bildschirm('anflug', -.62, 2.2, 1.0, .5, .09, em=1.1); bildschirm('auftrag', .62, 2.2, 1.0, .5, .09, em=1.1)


def feld_glatt(gross=None, name=None):
    bauteile.feld_glatt()
    if gross:
        kleber(gross, -.35, 2.28, 1.4, .7, .1145)
    if name:
        kleber(name, 0, 2.28, 1.9, .475, .1145)


def feld_leitstand():
    """Fenster zum hell erleuchteten Raum der Trainingsleitung"""
    sockel()
    paneel(-.66, .86, 1.24, .6, .02, .08); paneel(.66, .86, 1.24, .6, .02, .08)
    loch = [(-1.15, 1.35), (-1.15, 2.35), (-.95, 2.6), (.95, 2.6), (1.15, 2.35), (1.15, 1.35)]
    for s in (-1, 1):
        prisma([(0, 1.2), (0, 1.35), (s * 1.15, 1.35), (s * 1.15, 2.35), (s * .95, 2.6), (0, 2.6), (0, 2.88), (s * 1.3, 2.88), (s * 1.3, 1.2)], .16, .02, **GRAU)
    inn = [(x * .97, 1.37 + (y - 1.35) * .96) for x, y in loch]
    for i in range(6):
        j = (i + 1) % 6; prisma([loch[i], loch[j], inn[j], inn[i]], .19, .01, **ORANGE)
    kasten((0, 2.74, .17), (1.3, .17, .03), .008, 'h', **DUNKEL); kleber('leitstand', 0, 2.74, 1.1, .1375, .1865)
    D = dict(GRAU, farbe='#6b757a', dichte=.5)
    with lage(verschiebe(0, 0, -.05)):
        flaeche((-1.5, .4, 0), (1.5, .4, 0), (1.5, .4, -2.4), (-1.5, .4, -2.4), **D)
        flaeche((1.5, 2.9, 0), (-1.5, 2.9, 0), (-1.5, 2.9, -2.4), (1.5, 2.9, -2.4), **D)
        flaeche((-1.5, .4, -2.4), (1.5, .4, -2.4), (1.5, 2.9, -2.4), (-1.5, 2.9, -2.4), **D)
        flaeche((-1.5, .4, 0), (-1.5, .4, -2.4), (-1.5, 2.9, -2.4), (-1.5, 2.9, 0), **D)
        flaeche((1.5, .4, -2.4), (1.5, .4, 0), (1.5, 2.9, 0), (1.5, 2.9, -2.4), **D)
        kasten((0, 2.84, -1.1), (1.8, .08, .3), .02, 'o', **LICHT('#ffe2c0', 9))
        with lage(verschiebe(0, 0, -2.4)):
            bildschirm('auftrag', -.62, 2.0, 1.1, .55, .02, em=1.1); bildschirm('anflug', .62, 2.0, 1.1, .55, .02, em=1.1)
            for y in (.9, 1.35):
                kasten((0, y, .12), (2.6, .04, .24), .008, **HELL)
            for x, b, st in ((-1, .3, ORANGE), (-.55, .4, GRAU), (.2, .5, HELL), (.85, .3, DUNKEL)):
                kasten((x, 1.03, .13), (b, .22, .18), .015, **st)
        kasten((0, 1.12, -.5), (2.8, .06, .7), .015, **HELL)
        with lage(verschiebe(0, 1.15, -.5), drehe('x', -90)):
            tastenfeld(-.6, .0, 9, 4, .07)
        with lage(verschiebe(.5, 1.15, -.55), drehe('y', 200)):
            kasten((0, .22, 0), (.6, .36, .04), .012, **DUNKEL); kasten((0, .03, 0), (.2, .06, .14), .01, **EISEN)
        with lage(verschiebe(-.35, .4, -1.3), drehe('y', 25)):
            stuhl()
    terminal()


def terminal():
    """Pult vor dem Bordrechner: schaltet die Schießbahn ein"""
    kasten((0, .04, .62), (.9, .08, .5), .02, 'u', **DUNKEL)
    with lage(verschiebe(-.38, 0, .42), drehe('y', 90)):
        prisma([(-.36, .08), (-.4, .92), (-.02, 1.16), (0, 1.1), (-.06, .08)], .76, .014, hinten=True, **HELL)
    kasten((0, .55, .815), (.5, .5, .02), .008, 'h', **GRAU); kasten((0, .84, .825), (.62, .02, .02), .004, 'h', **LICHT(CYAN, 7))
    with lage(verschiebe(0, 1.045, .635), drehe('x', -57.7)):
        kasten((0, 0, .005), (.68, .4, .03), .01, 'h', **DUNKEL)
        flaeche((-.29, -.15, .024), (.29, -.15, .024), (.29, .15, .024), (-.29, .15, .024), farbe='#39a8c4', em=1.1, dichte=.2)
    with lage(verschiebe(0, 1.045, .635), drehe('x', -57.7), verschiebe(0, 0, .027)):
        PUNKTE['terminalbild'] = np.round(geo._stapel[-1].T.ravel(), 4).tolist()      # Lage der Bildfläche, das Bild malt das Spiel
    block(0, .6, .95, .6)


def feld_schall(k):
    """Schallschluckende Wand der Schießbahn: Rippen aus Schaumstoff"""
    sockel()
    kasten((0, 1.68, .04), (2.56, 2.26, .06), .01, 'h', **DUNKEL)
    for i in range(3):
        for j in range(2):
            x, y = (i - 1) * .85, 1.13 + j * 1.1
            with lage(verschiebe(x, y, .07)):
                kasten((0, 0, .015), (.81, 1.06, .03), .01, 'h', **EISEN)
                for q in range(6):
                    if (i + j + k) % 2:
                        with lage(verschiebe(-.4 + (q + .5) * .8 / 6 - .06, -.49, .03), verschiebe(0, 0, 0), drehe('x', -90)):
                            prisma([(0, 0), (.12, 0), (.06, -.1)], .98, 0, **WEICH)
                    else:
                        with lage(verschiebe(-.38, -.49 + q * .98 / 6 + .02, .03), drehe('y', 90)):
                            prisma([(0, 0), (0, .12), (-.1, .06)], .76, 0, **WEICH)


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


def schraege_leuchtband(em=16, grp=0):
    paneel(0, .5, 2.54, .7, .02, .07, einzug=.12, **GRAU)
    kasten((0, 1.0, .05), (2.5, .14, .06), .012, 'h', **DUNKEL); kasten((0, 1.0, .085), (2.3, .05, .02), .006, 'h', **LICHT(WEISS, em, grp))
    paneel(0, 1.55, 2.54, .8, .02, .07)


# ------------------------------------------------------------------ Theke, Tor, Bildwand
def theke():
    z = THEKE
    for s in (-1, 1):
        with lage(verschiebe(s * 3.45, 0, z)):
            b = 4.5
            with lage(verschiebe(-b / 2, 0, 0), drehe('y', 90)):
                prisma([(-.36, .9), (-.36, .98), (.36, .98), (.36, .9), (.24, .84), (.24, .12), (.18, 0), (-.2, 0), (-.2, .84)], b, .012, hinten=True, **HELL)
            kasten((0, .985, 0), (b - .2, .014, .58), .005, 'u', **WEICH)
            for i in range(3):
                x = (i - 1) * 1.45
                paneel(x, .5, 1.36, .6, .21, .03, **GRAU)
                lamellen(x, .5, .9, .3, 4, .24)
            kasten((0, .87, .31), (b - .2, .02, .02), .004, **LICHT(CYAN, 7))
            for x in (-b / 2 + .1, 0, b / 2 - .1):         # Trennwände zwischen den Plätzen
                if x or s < 0:
                    kasten((x, 1.42, -.1), (.05, .86, .44), .015, 'u', **GRAU); kasten((x, 1.42, .13), (.06, .86, .03), .01, 'u', **ORANGE)
        block(s * 3.7, z, 5.0, .74, 1.0)
    # Platz 1: Pistole, Platz 2: Granaten
    with lage(verschiebe(-2.3, .992, z + .02)):
        kasten((0, .02, 0), (.66, .04, .42), .012, 'u', **DUNKEL); kasten((0, .042, 0), (.56, .01, .32), .003, 'u', **POLSTER)
        with lage(verschiebe(.55, 0, -.05), drehe('y', -12)):
            for k in range(3):
                kasten((k * .06, .06, 0), (.035, .12, .1), .006, 'u', **EISEN)
    with lage(verschiebe(3.3, .992, z)):
        kasten((0, .06, 0), (.95, .12, .44), .015, 'u', **dict(ORANGE)); kasten((0, .121, 0), (.86, .01, .36), .003, 'u', **POLSTER)
        for x in (-.44, .44):
            kasten((x, .08, .225), (.08, .1, .03), .008, 'h', **STAHL)
    for x, n in ((-2.3, 'platz1'), (3.3, 'platz2')):
        with lage(verschiebe(x, .5, z + .3)):
            kasten((0, 0, 0), (.8, .3, .02), .006, 'h', **HELL); kleber(n, 0, 0, .74, .2467, .0135)
    # Tor im Mittelgang
    for s in (-1, 1):
        kasten((s * 1.11, .62, z), (.16, 1.24, .5), .02, 'u', **GRAU)
        kasten((s * 1.11, 1.26, z), (.18, .05, .54), .012, **ORANGE)
        kasten((s * 1.11, .75, z + .255), (.04, .7, .012), .004, 'h', **LICHT(BERNSTEIN, 5))
        block(s * 1.11, z, .2, .5)
    block(0, z, 2.1, .2, name='tor')
    with beweglich('tor', (0, -1.12, 0)):
        kasten((0, .56, z), (2.02, 1.0, .09), .015, **HELL)
        kasten((0, .56, z + .05), (1.7, .7, .015), .006, 'h', **GRAU)
        kleber('streifen', 0, .96, 1.96, .1225, z + .0475); kleber('halt', 0, .56, 1.3, .325, z + .06)
    # Bildwand über der Theke, das Bild malt das Spiel
    y = 3.32
    for s in (-1, 1):
        kasten((s * 1.75, 4.05, z + .1), (.12, .8, .14), .02, **EISEN)
    kasten((0, y, z + .1), (4.5, 1.32, .16), .03, **DUNKEL); kasten((0, y + .69, z + .12), (4.3, .05, .22), .012, **ORANGE)
    flaeche((-2.1, y - .525, z + .184), (2.1, y - .525, z + .184), (2.1, y + .525, z + .184), (-2.1, y + .525, z + .184), farbe='#39a8c4', em=1.0, dichte=.2)
    kasten((0, y - .7, z + .05), (4.0, .04, .1), .01, **LICHT(WEISS, 8))


# ------------------------------------------------------------------ Stirnwände und Schleuse
def startwand():
    with lage(rahmen((0, 0, LZ), (-1, 0, 0), (0, 1, 0), (0, 0, -1))):
        flaeche((-HB, -.1, 0), (HB, -.1, 0), (HB, HOCH, 0), (-HB, HOCH, 0), **dict(DUNKEL, dichte=.5))
        for x in (-4.65, -3.35, 3.35, 4.65):
            paneel(x, .7, 1.2, 1.1, .02, .1, einzug=.16); paneel(x, 2.0, 1.2, 1.36, .02, .1, einzug=.16)
        kasten((0, 1.6, .1), (5.0, 3.3, .16), .03, 'h', **GRAU)
        for s in (-1, 1):
            blatt = [(s * .015, 0), (s * 1.0, 0), (s * 1.0, 2.2), (s * .8, 2.45), (s * .015, 2.45)]
            with lage(verschiebe(0, 0, .18)):
                prisma(blatt, .06, .015, **HELL); kasten((s * .5, .75, .06), (.7, .9, .03), .012, 'h', **GRAU)
            kleber('streifen', s * .5, 1.35, .96, .12, .2425)
            kasten((s * 1.12, 1.25, .24), (.12, 2.5, .14), .02, 'h', **GELB)
            kasten((s * 1.75, 1.7, .2), (.8, 1.5, .06), .015, 'h', **DUNKEL)
        kasten((0, 2.58, .24), (2.36, .14, .14), .02, 'h', **GELB)
        kleber('lumen', 0, 2.98, 2.4, .6, .1825)
        bildschirm('auftrag', -1.75, 1.95, .7, .35, .23, em=1.0); bildschirm('anflug', 1.75, 1.95, .7, .35, .23, em=1.0)
    block(0, LZ, 13, .8)


def schleusenwand():
    with lage(verschiebe(0, 0, -LZ)):
        D = dict(DUNKEL, dichte=.5); P = dict(EISEN, farbe='#4a5258', met=.6)
        for s in (-1, 1):
            flaeche(*[(s * a, b, 0) for a, b in ((1.45, -.1), (HB, -.1), (HB, HOCH), (1.45, HOCH))][::s], **D)
            for x in (2.65, 3.85, 5.05):        # Kugelfang links und rechts der Schleuse
                paneel(s * x, .72, 1.14, 1.2, .02, .14, einzug=.1, **P); paneel(s * x, 2.0, 1.14, 1.3, .02, .14, einzug=.1, **P)
            lamellen(s * 3.5, 3.35, 2.4, .8, 9, .05)
            block(s * (1.45 + 2.4), 0, 4.8, .6)
        flaeche((-1.45, 2.8, 0), (1.45, 2.8, 0), (1.45, HOCH, 0), (-1.45, HOCH, 0), **D)
        kasten((0, 3.86, .1), (4.4, .9, .2), .02, 'h', **GRAU)
        tuer('ausgang', 2.9, 2.8, 3.4, schild='ausgang', licht=WEISS)


# ------------------------------------------------------------------ Mittelinsel und Kleinkram
def insel():
    """Ausrüstungsbank, um die die Laufbahn führt"""
    with lage(verschiebe(0, 0, 4.6)):
        kasten((0, .06, 0), (2.7, .12, 3.7), .03, 'u', **DUNKEL)
        for s in (-1, 1):
            kasten((s * 1.36, .05, 0), (.02, .03, 3.5), .004, **LICHT(CYAN, 5)); kasten((0, .05, s * 1.86), (2.5, .03, .02), .004, **LICHT(CYAN, 5))
        for x, z, w, b in ((-.62, 1.15, 0, 1.15), (.66, 1.1, 3, 1.05), (.62, -1.15, -4, 1.1)):
            with lage(verschiebe(x, .12, z), drehe('y', w)):
                kiste(b, .62, .75)
        with lage(verschiebe(-.62, .12, -1.15), drehe('y', 5)):
            kiste(1.0, .4, .7, ORANGE)
        kasten((0, .55, 0), (2.4, .05, .62), .015, **HELL)
        for x in (-1.0, 1.0):
            kasten((x, .32, 0), (.06, .44, .5), .012, **EISEN)
        for x, w in ((-.8, 20), (-.3, -15)):
            with lage(verschiebe(x, .77, 0), drehe('y', w)):
                helm()
        for i in range(3):
            with lage(verschiebe(.35 + i * .27, .575, .02)):
                dreh([(0, 0), (.09, 0), (.1, .02), (.1, .38), (.08, .45), (.03, .48), (.03, .53), (0, .53)], 16, 50, **(ORANGE if i == 1 else HELL))
                dreh([(.103, .1), (.108, .1), (.108, .14), (.103, .14)], 16, **EISEN)
        with lage(verschiebe(.66, .74, 1.1), drehe('y', 25)):
            kasten((0, .014, 0), (.36, .028, .24), .008, **DUNKEL)
            with lage(verschiebe(0, .029, 0), drehe('x', -90)):
                schirm('auftrag', 0, 0, .32, .16, .001, 1.0)
        block(0, 0, 2.8, 3.8)
    with lage(verschiebe(-4.9, 0, 11.0), drehe('y', 8)):
        kiste(1.05, .7, .7); block(0, 0, 1.1, .75)
        with lage(verschiebe(.05, .7, 0), drehe('y', -14)):
            kiste(.7, .4, .5, ORANGE)
    with lage(verschiebe(5.0, 0, 11.0), drehe('y', -6)):
        kiste(1.0, .7, .7); block(0, 0, 1.1, .75)


def marken():
    with lage(drehe('x', -90)):         # xy-Ebene = Boden, y zeigt nach -z
        kleber('start', 0, -9.6, 2.2, 2.2, .004)
        for x, w in ((-3.6, 0), (3.6, 180)):
            for z in (6.6, 2.6):
                kleber('pfeil', x, -z, .8, .8, .004, w, .85)
        kleber('streifen', 0, 1.2 - .75, 12, .16, .004)
        for d in (4, 6, 8):
            kleber('meter%d' % d, -3.0, 1.2 + d, 1.2, .4, .004, 0, .9)
            for x in (-5.2, -1.75):
                kleber('strich', x, 1.2 + d, .8, .05, .004, 0, .8)
        for x, z, b, w in ((-3.2, 8.4, 2.0, 20), (3.4, 1.2, 2.2, 70)):
            kleber('kratzer', x, -z, b, b, .0045, w, .5)
        kleber('schuss', -3.4, 10.6, 1.4, 1.4, .0045, 0, .8)
    for s in (-1, 1):
        with lage(verschiebe(s * 3.9, 1.5, -LZ + .15)):
            kleber('schuss', -.3 if s < 0 else .3, 0, 1.6, 1.6, .022, 30 * s)


def aufbauen():
    random.seed(41)
    huelle(); decke(); boden(); startwand(); schleusenwand(); theke(); insel()
    felder = {(-1, 10.5): lambda: feld_glatt('t01'), (-1, 7.5): feld_spinde_zu, (-1, 4.5): feld_anzuege, (-1, 1.5): feld_schirmwand,
              (1, 10.5): feld_schirmwand, (1, 7.5): feld_leitstand, (1, 4.5): lambda: feld_glatt(None, 'lumen'), (1, 1.5): feld_tanks}
    for (s, z), f in felder.items():
        with lage(wand(s, z)):
            f()
    for s in (-1, 1):
        for i, z in enumerate(np.arange(-10.5, 12, 3)):
            with lage(schraege(s, z)):
                schraege_leuchtband(*((16, 0) if z > THEKE else (13, 1))) if i % 2 else schraeg_standard(1 if z > 0 else 2)
        for i, z in enumerate((-1.5, -4.5, -7.5, -10.5)):
            with lage(wand(s, z)):
                feld_schall(i)
        block(s * (HB + .35), 0, 1.0, 25)
    marken()


PUNKTE = dict(start=[0, 0, 9.6], markierung=[-3.6, 0, 7.6], terminal=[HB - .65, 1.1, 7.5], waffe=[-2.3, 1.04, THEKE + .02], schiessstand=[-2.3, 0, THEKE + .95],
              granaten=[3.3, 1.12, THEKE], wurfziel=[3.55, GRUBE[4], -7.1], ausgang=[0, 1, -LZ + .8], tor=[0, 0, THEKE], bildwand=[0, 3.32, THEKE + .187],
              zielplaetze=[[-4.6, 0, -5.2], [-3.0, 0, -7.2], [-1.9, 0, -9.2], [-4.2, 0, -9.4]])
BODEN = [[*GRUBE[:4], GRUBE[4], GRUBE[4], '']]
GRENZEN = [-5.8, 5.8, -15.2, 11.6]
SPIEGEL = [[-6.1, -.02, -12], [6.1, 4.3, 12]]; SONDE = [0, 1.9, 4.6 + 3.2]; LEITLICHT = [0, 1, .1]
DUNST = [.05, .06, .066, .002]; BELICHTUNG = 3.3
