"""Quartiere, Ring A: enger Wohngang mit Schlafkapseln, kleiner Messe, Schlafsaal und Kajas Kabine."""
import math
import random
import numpy as np
import geo
from geo import *
from bauteile import *

random.seed(77)
H = 2.95
F = 2.6
BODEN_ = dict(PLATTE, farbe='#6a665f')


def teppich(x0, x1, z0, z1, stil):
    flaeche((x0, .012, z1), (x1, .012, z1), (x1, .012, z0), (x0, .012, z0), **dict(stil, dichte=1))
    for a, b, c, d in ((x0, z0, x1, z0), (x0, z1, x1, z1), (x0, z0, x0, z1), (x1, z0, x1, z1)):
        schlauch([(a, .012, b), (c, .012, d)], .014, 5, **dict(stil, farbe='#2a2522'))


def T(f, *a, **k):
    return lambda: f(*a, **k)


def aushang():
    feld_glatt(); kasten((0, 2.2, .1), (2.0, .95, .03), .01, 'h', **HOLZ)
    for n, x, y, b, h, w in (('notiz1', -.7, 2.3, .34, .42, 4), ('notiz2', -.25, 2.15, .34, .42, -6), ('dienst', .3, 2.22, .56, .7, 1), ('notiz3', .78, 2.35, .3, .37, 7), ('kind', .78, 1.93, .36, .27, -4)):
        kleber(n, x, y, b, h, .1165, w)


def fensterfeld():
    """Großes Bullauge am Westende des Quergangs, Öffnung Radius .95"""
    b = 3.2; n = 24; r = .95; my = 1.65; a = [i * 2 * math.pi / n for i in range(n)]
    k = [(r * math.cos(w), my + r * math.sin(w)) for w in a]
    def rand(w):
        c, s = math.cos(w), math.sin(w); t = min(b / 2 / max(abs(c), 1e-6), ((H - my) if s > 0 else my) / max(abs(s), 1e-6)); return (c * t, my + s * t)
    ecken = [(-b / 2, 0), (b / 2, 0), (b / 2, H), (-b / 2, H)]
    for i in range(n):
        j = (i + 1) % n; p, q = rand(a[i]), rand(a[i] + 2 * math.pi / n); zw = [e for e in ecken if min(abs(p[0] - e[0]) + abs(q[1] - e[1]), abs(p[1] - e[1]) + abs(q[0] - e[0])) < 1e-6 and p != e and q != e]
        prisma([k[i], p, *zw, q, k[j]], .08, .0, seiten=False, **dict(CREME, dichte=.7))
    with lage(verschiebe(0, my, 0), drehe('x', 90)):
        dreh([(r, -.5), (r, .12), (r + .04, .16), (r + .16, .16), (r + .2, .12), (r + .2, .06)][::-1], 40, 30, **GRAU)
    for i in range(0, 24, 3):
        w = i * math.pi / 12; schraube((r + .1) * math.cos(w), my + (r + .1) * math.sin(w), .16, .026)
    kasten((0, .28, .22), (2.7, .5, .34), .03, 'h', **HOLZ); kasten((0, .56, .24), (2.7, .1, .4), .04, 'h', **SENF)       # Sitzbank
    with lage(verschiebe(.95, .6, .22), drehe('y', 12)):
        kissen(.44, .3, dict(STOFF, farbe='#6b3a34'))
    block(0, 0, 3.2, .9, 9)


def messe():
    x0, x1, z0, z1 = 1.6, 6.8, 7.2, 12.4
    bodenplatten(x0, x1, z0, z1, 1.3, farbe=dict(PLATTE, farbe='#7a7468'))
    decke(x0, x1, z0, z1, H, 1.3, {(0, 0): 0}, CREME, WARM, 0)
    reihe(x1, z1, '-z', [kueche, T(feld_holz, True, 'poster', 1)], H)
    reihe(x1, z0, '-x', [T(feld_holz, False, None, 0), aushang], H)
    reihe(x0, z0, '+z', [getraenke, T(feld_holz, True, None, 1)], H)
    # Tresen zum Gang im hinteren Feld
    with lage(verschiebe(x0, 0, 8.5)):
        kasten((0, .5, 0), (.24, 1.0, 2.3), .02, **HOLZ); kasten((0, 1.03, 0), (.46, .06, 2.5), .02, **DUNKEL); kasten((0, 2.72, 0), (.3, .46, 2.6), .02, **CREME); kasten((0, 2.48, 0), (.05, .02, 2.2), .004, **LICHT(WARM, 10))
        block(0, 0, .5, 2.5, 1.05)
        for z, w in ((-.8, 0), (-.35, 20), (.6, 70)):
            with lage(verschiebe(.02, 1.06, z), drehe('y', w)):
                becher(liegt=z > .5)
    for a, b, w, um in ((4.9, 9.1, 6, 1),):
        with lage(verschiebe(a, 0, b), drehe('y', w)):
            tisch(um)
    for x, z in ((4.4, 9.05), (5.4, 9.15)):
        haengelampe(x, z, 1.2, x > 5)
    teppich(3.2, 6.6, 8.0, 10.6, dict(STOFF, farbe='#5a3630'))


def becher(liegt=False, f=None):
    with lage(verschiebe(0, .04 if liegt else 0, 0), *([drehe('z', 90)] if liegt else [])):
        dreh([(.028, 0), (.036, .01), (.036, .09), (.031, .09), (.03, .02), (0, .02)], 12, 40, **dict(HELL, farbe=f or random.choice(['#c9c4b4', '#a34a22', '#4a6470'])))


def teller():
    dreh([(0, 0), (.08, 0), (.13, .02), (.128, .025), (.075, .008), (0, .008)], 18, 50, **dict(HELL, farbe='#cfcabc'))


def haengelampe(x, z, tief, grp=0):
    schlauch([(x, H, z), (x, H - tief + .3, z)], .008, 5, **GUMMI)
    with lage(verschiebe(x, H - tief, z)):
        dreh([(.24, 0), (.23, .06), (.12, .22), (.04, .28), (0, .28)], 20, 60, **dict(SENF, kind='lack')); dreh([(0, .02), (.2, .02), (.225, .03)][::-1], 20, 60, **LICHT(WARM, 16, 1 if grp else 0))


def tisch(um=None):
    kasten((0, .74, 0), (1.7, .05, .8), .015, **HOLZ); kasten((0, .37, 0), (.12, .7, .5), .02, **DUNKEL); kasten((0, .03, 0), (.9, .05, .6), .015, 'u', **DUNKEL); block(0, 0, 1.7, .8, .8)
    for s in (-1, 1):
        if um and s > 0:
            with lage(verschiebe(.3, .23, 1.0), drehe('y', 24), drehe('x', 88)):
                bank()
            with lage(verschiebe(.3, 0, 1.0), drehe('y', 24)):
                block(0, .24, 1.55, .55, .5)
        else:
            with lage(verschiebe(0, 0, s * .72)):
                bank()
            block(0, s * .72, 1.6, .34, .5)
    for x, z in ((-.55, -.2), (.1, .22), (.6, -.18)):
        with lage(verschiebe(x, .767, z)):
            teller()
        with lage(verschiebe(x + .17, .767, z + .06)):
            becher(x > .5 and um)
    with lage(verschiebe(-.2, .78, -.02), drehe('y', 30)):
        kasten((0, .01, 0), (.14, .012, .2), .003, **EISEN)


def bank():
    kasten((0, .44, 0), (1.5, .07, .32), .025, **SENF)
    for x in (-.55, .55):
        kasten((x, .2, 0), (.06, .42, .26), .01, **DUNKEL)


def kueche():
    kasten((0, .45, .3), (2.58, .86, .6), .02, 'h', **CREME); kasten((0, .91, .32), (2.6, .05, .66), .012, 'h', **EISEN)
    for i in range(4):
        kasten((-.96 + i * .64, .45, .605), (.6, .74, .02), .008, 'h', **(CREME if i != 2 else HOLZ)); kasten((-.96 + i * .64, .74, .62), (.24, .02, .025), .005, 'h', **STAHL)
    kasten((0, 1.45, .03), (2.58, 1.0, .06), .01, 'h', **dict(HELL, farbe='#9aa39d'))
    for i in range(13):
        kasten((-1.2 + i * .2, 1.45, .062), (.008, 1.0, .006), 0, 'h', **dict(GRAU, dichte=.3))
    kasten((0, 2.36, .19), (2.58, .7, .36), .02, 'h', **HOLZ)
    for i in (-1, 0, 1):
        kasten((i * .86, 2.36, .375), (.82, .64, .02), .008, 'h', **CREME)
    kasten((0, 1.98, .22), (2.3, .02, .06), .005, **LICHT(WARM, 13))
    kasten((-.75, 1.16, .3), (.42, .44, .36), .03, **DUNKEL); kasten((-.75, 1.22, .485), (.3, .2, .01), .006, 'h', kind='lack', farbe='#0b0f12', rau=.08); kasten((-.6, 1.02, .485), (.04, .03, .012), .004, 'h', **LICHT(ROT, 5))
    schlauch([(.5, .93, .12), (.5, 1.24, .12), (.5, 1.28, .2), (.5, 1.24, .3)], .016, 8, 3, **BLANK); kasten((.5, .935, .32), (.55, .012, .4), .02, **BLANK); kasten((.5, .94, .32), (.46, .012, .32), .01, **DUNKEL)
    for x, z in ((0.02, .28), (.1, .4), (1.0, .3)):
        with lage(verschiebe(x, .935, z)):
            becher()
    kleber('blut', .95, .55, .8, .8, .617, 200, .8, True); block(0, .3, 2.6, .66, 9)


def getraenke():
    feld_holz(False, None, 1)
    with lage(verschiebe(-.55, 0, .42)):
        kasten((0, 1.0, 0), (1.0, 1.96, .72), .035, 'u', **dict(ORANGE, farbe='#8c3d1c')); kasten((-.12, 1.25, .37), (.62, 1.2, .02), .015, 'h', **LICHT('#ffd9a0', 1.6, 1))
        for y in range(4):
            kasten((-.12, .78 + y * .29, .39), (.62, .015, .05), .003, 'h', **DUNKEL)
            for x in range(5):
                if (x * 3 + y) % 7:
                    with lage(verschiebe(-.36 + x * .12, .79 + y * .29, .4)):
                        dreh([(.032, 0), (.036, .01), (.036, .14), (.03, .16), (0, .16)], 10, 50, **dict(HELL, farbe=['#a8461a', '#4a6470', '#c9c4b4', '#6f7a3a'][(x + y) % 4]))
        kasten((.35, 1.3, .37), (.2, .5, .03), .01, 'h', **DUNKEL); tasten = [(0, 0), (1, 0), (0, 1), (1, 1), (0, 2), (1, 2)]
        for i, j in tasten:
            kasten((.31 + i * .08, 1.2 + j * .1, .39), (.05, .05, .015), .004, 'h', **LICHT(BERNSTEIN, 1.5))
        kasten((-.12, .4, .37), (.6, .2, .02), .01, 'h', **DUNKEL); block(0, 0, 1.0, .8, 2)


def saal():
    x0, x1, z0, z1 = 8.0, 12.2, -11.6, -3.8
    bodenplatten(x0, x1, z0, z1, 1.3, farbe=BODEN_); decke(x0, x1, z0, z1, H, 1.3, {(1, 0): 1, (1, 4): 0}, CREME, WARM, 7)
    reihe(x1, z0, '-x', [('l', T(feld_kojen, 5, (.7, 0), (True, False))), ('l', T(feld_kojen, 8, (0, 0), (True, True))), ('l', T(feld_kojen, 11, (.35, 1), (False, True)))], H)
    reihe(x1 - .8, z1, '-z', [feld_spinde], H); reihe(x0 + .8, z0, '+z', [('l', T(feld_schott, 'schott2'))], H)
    for x, z, n in ((x0 + .4, z1, '-z'), (x1 - .4, z1, '-z'), (x0 + .4, z0, '+z'), (x1 - .4, z0, '+z')):
        with lage(wandrahmen(x, z, n)):
            kasten((0, H / 2, .1), (.8, H, .24), .02, 'houl', **CREME); block(0, 0, .8, .5, 9)
    teppich(8.8, 10.9, -10.4, -5.0, dict(STOFF, farbe='#37464c'))
    for x, z, w, st in ((9.0, -7.0, 14, OLIV), (8.55, -8.3, -5, None)):
        with lage(verschiebe(x, 0, z), drehe('y', w)):
            kiste(.8, .45, .5, st); block(0, 0, .8, .5, .5)
    with lage(verschiebe(10.3, 0, -9.3), drehe('y', 50)):
        decke_stoff(1.5, .9, SENF, 5, .06)
    with lage(verschiebe(9.6, .02, -6.0), drehe('y', -20)):
        kissen()


def vorhang(z, seite):
    """Zugezogener Stoff am Rand einer Öffnung zum Schlafsaal"""
    p = [(z + seite * (1.22 - k * .045), .06 * math.sin(k * 1.7)) for k in range(12)]
    for k in range(11):
        (a, i), (b, j) = p[k], p[k + 1]; q = [(8.0 + i, .06, a), (8.0 + j, .06, b), (8.0 + j, 2.45, b), (8.0 + i, 2.45, a)]
        flaeche(*q, **dict(SENF, dichte=.6)); flaeche(*q[::-1], **dict(SENF, dichte=.6))


def kabine():
    """Kajas Kabine: x 1 bis 4,8, z -10,6 bis -6,4"""
    x0, x1, z0, z1 = .9, 4.55, -10.6, -6.4
    bodenplatten(x0, x1, z0, z1, 1.25, farbe=dict(PLATTE, farbe='#77695a')); decke(x0, x1, z0, z1, H, 1.25, (), CREME)
    I = dict(CREME, dichte=.8)
    for a, b, n, l in ((x0, (z0 + z1) / 2, '+x', z1 - z0), ((x0 + x1) / 2, z1, '-z', x1 - x0), ((x0 + x1) / 2, z0, '+z', x1 - x0)):
        with lage(wandrahmen(a, b, n)):
            if n == '+x':                   # Loch für den Lüftungsschacht über dem Bett
                m, u, o = b + 7.75, 2.24, 2.66
                for q in ((-l / 2, l / 2, 0, u), (-l / 2, l / 2, o, H), (-l / 2, m - .43, u, o), (m + .43, l / 2, u, o)):
                    flaeche((q[0], q[2], 0), (q[1], q[2], 0), (q[1], q[3], 0), (q[0], q[3], 0), **I)
            else:
                flaeche((-l / 2, 0, 0), (l / 2, 0, 0), (l / 2, H, 0), (-l / 2, H, 0), **I)
            kasten((0, .1, .03), (l, .2, .06), .01, 'h', **DUNKEL); kasten((0, 1.12, .03), (l, .06, .06), .01, 'h', **HOLZ)
            block(0, -.2, l, .5, 9)
    with lage(wandrahmen(x1, -9.8, '-x')):                 # Wand zum Gang neben der Tür
        flaeche((-.9, 0, 0), (1.45, 0, 0), (1.45, H, 0), (-.9, H, 0), **I)
    with lage(wandrahmen(x1, -6.7, '-x')):
        flaeche((-.4, 0, 0), (.4, 0, 0), (.4, H, 0), (-.4, H, 0), **I)
    with lage(wandrahmen(x1, -7.7, '-x')):
        flaeche((-.72, 2.2, 0), (.72, 2.2, 0), (.72, H, 0), (-.72, H, 0), **I)
    # Bett unter dem Lüftungsgitter
    with lage(verschiebe(x0 + .52, 0, -7.75)):
        kasten((0, .22, 0), (.98, .42, 2.2), .03, 'u', **HOLZ); kasten((0, .5, 0), (.94, .18, 2.14), .06, 'u', **dict(kind='weich', farbe='#a39d8f', rau=.9))
        for z in (-.55, .55):
            kasten((.5, .22, z), (.02, .28, .9), .008, **CREME); kasten((.515, .3, z), (.02, .03, .2), .005, **STAHL)
        with lage(verschiebe(.0, .59, .78), drehe('y', 8), drehe('x', -8)):
            kissen(.62, .4)
        with lage(verschiebe(.05, .59, -.25), drehe('y', 90)):
            decke_stoff(1.55, .98, SENF, 9, .08)
        block(0, 0, 1.0, 2.2, .7)
    with lage(wandrahmen(x0, -7.75, '+x')):
        u, o, t, D = 2.24, 2.66, 1.4, dict(EISEN, dichte=.6)      # Schacht mit Gitter, hinter dem es atmet
        flaeche((-.43, u, 0), (.43, u, 0), (.43, u, -t), (-.43, u, -t), **D); flaeche((.43, o, 0), (-.43, o, 0), (-.43, o, -t), (.43, o, -t), **D); flaeche((-.43, u, -t), (.43, u, -t), (.43, o, -t), (-.43, o, -t), **dict(D, farbe='#050607'))
        flaeche((-.43, u, 0), (-.43, u, -t), (-.43, o, -t), (-.43, o, 0), **D); flaeche((.43, u, -t), (.43, u, 0), (.43, o, 0), (.43, o, -t), **D)
        for q in ((0, u - .03, .98, .06), (0, o + .03, .98, .06), (-.46, 2.45, .06, .42), (.46, 2.45, .06, .42)):
            kasten((q[0], q[1], .02), (q[2], q[3], .05), .01, 'h', **GRAU)
        for k in range(6):
            kasten((0, u + .035 + k * .07, .015), (.86, .012, .03), .003, **EISEN)
        kleber('kratzer', 0, 2.42, .8, .5, .1, 20)
        for n, x, y, b, h, w in (('foto', -.25, 1.62, .5, .38, -3), ('kind', .42, 1.7, .36, .27, 5), ('notiz2', .84, 1.6, .22, .27, -4)):
            kleber(n, x, y, b, h, .004, w)
        q = [(-1.0 + k * .14, 2.02 - .1 * math.sin(k / 14 * math.pi * 2) ** 2, .035) for k in range(15)]    # Lichterkette
        schlauch(q, .004, 5, 2, **GUMMI)
        for k, p in enumerate(q):
            kasten((p[0], p[1] - .025, .035), (.022, .035, .022), .006, **LICHT(['#ffb45c', '#ffd9a0', '#ff8a4a'][k % 3], 13))
    # Schreibtisch mit Rekorder, Teller und Lampe
    with lage(wandrahmen(2.35, z0, '+z')):
        kasten((0, .74, .32), (1.9, .05, .64), .012, **HOLZ)
        for x in (-.9, .9):
            kasten((x, .36, .32), (.05, .72, .58), .01, **DUNKEL)
        kasten((.62, .5, .33), (.5, .42, .56), .015, **CREME); kasten((.62, .56, .615), (.2, .02, .03), .005, **STAHL)
        with lage(verschiebe(.05, .767, .36), drehe('y', -14)):       # Rekorder
            kasten((0, .035, 0), (.26, .07, .16), .012, **ORANGE); kasten((-.05, .072, -.01), (.12, .012, .09), .004, **DUNKEL); kasten((.08, .075, .02), (.05, .012, .07), .003, **STAHL); kasten((.09, .076, -.05), (.018, .012, .018), .004, **LICHT(ROT, 14, 1))
            for k in range(3):
                kasten((-.09 + k * .04, .074, .06), (.03, .015, .02), .003, **HELL)
            for s in (-.03, .03):
                with lage(verschiebe(-.05 + s, .078, -.01)):
                    dreh([(0, 0), (.02, 0), (.02, .005), (0, .005)], 12, **HELL)
        with lage(verschiebe(-.52, .767, .34)):
            teller(); kasten((.02, .025, 0), (.09, .03, .06), .012, **dict(kind='weich', farbe='#5a4326', rau=.9))
        with lage(verschiebe(-.3, .767, .2)):
            becher(f='#a34a22')
        schlauch([(.75, .767, .14), (.78, 1.1, .1), (.6, 1.3, .22)], .012, 8, 4, **STAHL)
        with lage(verschiebe(.58, 1.28, .24), drehe('z', 30), drehe('x', 14)):
            dreh([(.1, -.08), (.05, .04), (.03, .07), (0, .07)], 16, 60, **dict(ORANGE)); dreh([(0, -.06), (.085, -.06)][::-1], 16, **LICHT(WARM, 34))
        kasten((0, 1.98, .16), (1.7, .035, .28), .008, **HOLZ)
        for k in range(11):
            h_ = random.uniform(.17, .26); kasten((-.75 + k * .062, 2.0 + h_ / 2, .15), (.045, h_, .18), .004, **dict(kind='weich', farbe=random.choice(['#6b2f28', '#2f4a57', '#a08a55', '#3c4a36', '#c4bba6', '#5a3f58']), rau=.8))
        kleber('poster', -.45, 1.5, .62, .47, .004, -1); kleber('notiz3', .2, 1.55, .2, .25, .004, 5); kleber('notiz1', .46, 1.62, .2, .25, .004, -7)
        with lage(verschiebe(.62, 2.0, .15)):           # Topfpflanze, vertrocknet
            dreh([(.05, 0), (.07, .12), (.06, .12), (0, .1)], 14, 40, **dict(ORANGE, farbe='#8c4a2a'))
            for k in range(9):
                a = k * .7; schlauch([(0, .1, 0), (.05 * math.cos(a), .22, .05 * math.sin(a)), (.15 * math.cos(a), .2 + .04 * math.sin(k * 3), .13 * math.sin(a))], [.005, .006, .001], 5, 3, **dict(kind='weich', farbe='#5a4a22', rau=.9))
        block(0, .32, 1.9, .66, .8)
    with lage(verschiebe(2.5, 0, -9.55), drehe('y', 160)):
        stuhl(); block(0, 0, .5, .5, .9)
    with lage(wandrahmen(3.4, z1, '-z')):                  # Kleiderhaken
        kasten((0, 1.8, .03), (1.0, .1, .05), .01, 'h', **HOLZ)
        for x in (-.35, 0, .35):
            schlauch([(x, 1.8, .05), (x, 1.78, .12), (x, 1.83, .14)], .008, 6, 2, **STAHL)
        schlauch([(-.35, 1.78, .13), (-.38, 1.4, .15), (-.36, .95, .13)], [.06, .15, .17], 10, 5, enden=True, **dict(ORANGE, kind='weich', rau=.85)); schlauch([(.35, 1.78, .12), (.34, 1.4, .13), (.36, 1.05, .12)], [.05, .12, .13], 10, 5, enden=True, **STOFF)
    teppich(1.9, 3.9, -9.0, -7.1, dict(STOFF, farbe='#6b3a34'))


def kabine_wilk():
    """Tomasz Wilk, Fracht: aufgeräumt bis auf die Barrikade, die nichts genützt hat"""
    nebenraum(2.6, 2.5, 3.0, 2.5, schild='tuer1', front=CREME, innen=CREME, boden=dict(PLATTE, farbe='#77695a'), licht=WARM, em=7, grp=1)
    with lage(verschiebe(0, 0, -3.2)):
        with lage(verschiebe(-.2, 0, 0)):
            bett_schmal(2.0, '#6b4a34')
        kleber('poster', -.35, 1.6, .7, .53, .004, 2); kleber('notiz2', .5, 1.55, .24, .3, .004, -5)
        kasten((0, 2.0, .16), (2.2, .04, .3), .008, **HOLZ)
        R = random.Random(5)
        for k in range(9):
            h = R.uniform(.12, .25); kasten((-.9 + k * .13, 2.02 + h / 2, .15), (R.uniform(.05, .1), h, .18), .006, **R.choice([ORANGE, GRAU, CREME, dict(kind='weich', farbe='#2f4a57', rau=.8)]))
    with lage(wandrahmen_lokal(1.25, -1.35, '-x')):
        tisch_schmal(1.3, .55, .76, HOLZ)
        with lage(verschiebe(-.2, .785, .26), drehe('y', 12)):          # Funkgerät
            kasten((0, .1, 0), (.36, .2, .2), .02, **dict(kind='lack', farbe='#59604a', rau=.55)); kasten((-.08, .12, .102), (.14, .1, .01), .004, 'h', **DUNKEL); kasten((.09, .14, .105), (.06, .03, .012), .004, 'h', **LICHT(ROT, 5)); schlauch([(.14, .2, -.05), (.17, .55, -.07)], .005, 5, **EISEN)
        with lage(verschiebe(.3, .785, .3)):
            becher(f='#59604a')
        kleber('dienst', 0, 1.6, .44, .55, .004, 1)
        kasten((0, 2.0, .07), (.9, .04, .06), .008, 'h', **DUNKEL); kasten((0, 1.975, .08), (.8, .012, .04), .003, 'h', **LICHT(WARM, 10))
    with lage(verschiebe(-.85, 0, -1.1), drehe('y', 100)):
        kiste(.8, .55, .5, ORANGE); block(0, 0, .8, .5, .55)
    with lage(verschiebe(-.88, .55, -1.1), drehe('y', 84)):
        kiste(.6, .4, .42, GRAU)


def kabine_brandt():
    """Lena Brandt, Gärten: Töpfe auf jedem freien Fleck, alles vertrocknet"""
    nebenraum(2.6, 2.5, 3.0, 2.5, schild='tuer2', front=CREME, innen=CREME, boden=dict(PLATTE, farbe='#6f7360'), licht=WARM, em=9)
    with lage(verschiebe(0, 0, -3.2)):
        with lage(verschiebe(-.2, 0, 0)):
            bett_schmal(2.0, '#5d6f4a')
        kleber('kind', .55, 1.55, .36, .27, .004, 4); kleber('foto', -.4, 1.5, .5, .38, .004, -3)
        kasten((0, 2.0, .16), (2.2, .04, .3), .008, **HOLZ)
        for k in range(6):
            with lage(verschiebe(-.95 + k * .38, 2.02, .16)):
                topf(k)
    with lage(wandrahmen_lokal(1.25, -1.35, '-x')):
        tisch_schmal(1.4, .55, .76, HOLZ)
        for k, (x, z) in enumerate(((-.5, .2), (-.28, .36), (.5, .24))):
            with lage(verschiebe(x, .785, z)):
                topf(k + 7)
        with lage(verschiebe(.08, .79, .3), drehe('y', -12), drehe('x', -90)):
            kasten((0, 0, 0), (.22, .3, .008), .002, 'h', **dict(kind='weich', farbe='#b8b2a0', rau=.9)); kleber('notiz3', 0, 0, .2, .26, .0045)
        kasten((0, 1.5, .1), (1.3, .03, .2), .008, **HOLZ); kasten((0, 1.47, .12), (1.2, .02, .05), .004, **LICHT('#ff9ad4', 7))
        for k in range(4):
            with lage(verschiebe(-.45 + k * .3, 1.515, .1)):
                topf(k + 11)
    with lage(verschiebe(-.95, 0, -1.0)):                       # Gießkanne und Säcke mit Erde
        for y, w in ((.1, 6), (.29, -10)):
            with lage(verschiebe(0, y, 0), drehe('y', w)):
                kasten((0, 0, 0), (.5, .19, .8), .08, **dict(kind='weich', farbe='#4a4030', rau=.95))
        block(0, 0, .55, .85, .5)


def topf(k):
    """Topf mit einer Pflanze, die niemand mehr gießt"""
    R = random.Random(k); r = R.uniform(.05, .07); dreh([(0, 0), (r * .8, 0), (r, r * 1.6), (r * .9, r * 1.6), (r * .8, r * 1.4), (0, r * 1.4)], 12, 40, **dict(ORANGE, farbe=R.choice(['#8c4a2a', '#7a5a3a', '#5f6a5a'])))
    for i in range(7):
        a = i * .9 + R.uniform(-.2, .2); l = R.uniform(.7, 1.3); schlauch([(0, r * 1.4, 0), (.05 * l * math.cos(a), r * 1.4 + .1 * l, .05 * l * math.sin(a)), (.12 * l * math.cos(a), r * 1.4 + R.uniform(-.04, .07), .1 * l * math.sin(a))], [.005, .006, .001], 5, 3, **dict(kind='weich', farbe=R.choice(['#5a4a22', '#4b5426', '#6a4a20']), rau=.9))


KACHELN = dict(kind='lack', farbe='#8fa3a0', rau=.3)


def waschraum():
    """Gemeinsamer Waschraum mit zwei Becken, Dusche und Kabine"""
    nebenraum(2.6, 2.5, 3.1, 2.5, schild=('waschraum', 4), front=CREME, innen=KACHELN, boden=dict(PLATTE, farbe='#76837f'), licht='#d8f0e4', em=9, grp=1)
    with lage(wandrahmen_lokal(-1.25, -1.25, '+x')):
        kasten((0, .86, .24), (1.7, .07, .46), .02, **HELL); kasten((0, .5, .2), (1.6, .66, .36), .02, 'h', **GRAU)
        kasten((0, 1.68, .02), (1.6, .9, .03), .008, 'h', kind='metall', farbe='#8fa2aa', rau=.05, met=1.); kleber('kratzer', .35, 1.7, .6, .6, .037, 30)
        kasten((0, 2.2, .06), (1.5, .05, .08), .01, 'h', **DUNKEL); kasten((0, 2.17, .07), (1.4, .012, .05), .003, 'h', **LICHT('#e4fff2', 12, 1))
        for x in (-.42, .42):
            kasten((x, .9, .25), (.5, .012, .3), .03, **BLANK); kasten((x, .905, .25), (.4, .012, .2), .02, **DUNKEL); schlauch([(x, .9, .06), (x, 1.12, .06), (x, 1.15, .14), (x, 1.1, .2)], .013, 8, 3, **BLANK)
        kleber('blut', .42, .74, .5, .5, .3815, 90, .9, True); block(0, .23, 1.7, .5)
    for z in (-1.75,):                                          # Duschwand
        kasten((.62, 1.05, z), (1.2, 2.0, .05), .012, **HELL); block(.62, z, 1.2, .12, 2)
    with lage(verschiebe(.62, 0, -2.55)):
        kasten((0, .03, 0), (1.15, .06, 1.2), .015, 'u', **KACHELN); kasten((0, .065, 0), (.2, .01, .2), .003, **EISEN)
        schlauch([(.5, 1.0, -.3), (.5, 2.2, -.3), (.2, 2.26, -.3)], .014, 8, 3, **BLANK)
        with lage(verschiebe(.2, 2.24, -.3)):
            dreh([(0, -.05), (.09, -.05), (.09, -.03), (.02, 0), (0, 0)], 16, 40, **BLANK)
        with lage(drehe('x', -90)):
            kleber('russ', 0, 0, .8, .8, .0665, 20, .9)
    with lage(verschiebe(-.7, 0, -2.95)):                       # Toilette
        kasten((0, .2, .1), (.36, .4, .5), .08, 'u', **HELL); kasten((0, .43, .1), (.4, .05, .54), .03, **CREME); kasten((0, .7, -.22), (.42, .5, .16), .03, **HELL); block(0, 0, .44, .8, .8)
    with lage(verschiebe(.55, .004, -.85), drehe('x', -90)):
        kleber('blut', 0, 0, .9, .9, .003, 40, .9)


def wandrahmen_lokal(x, z, nach):
    """Wie wandrahmen, aber im Koordinatensystem eines Nebenraums"""
    return wandrahmen(x, z, nach)


def feld_sperre():
    """Sprachschloss links der Ausgangstür"""
    kasten((0, 1.5, .06), (.44, .8, .1), .02, 'h', **DUNKEL); bildschirm('sprache', 0, 1.68, .36, .18, .11, .03, em=1.6, farbe='#c23318')
    for k in range(5):
        kasten((-.12 + k * .06, 1.32, .115), (.012, .2, .01), .003, 'h', **EISEN)
    kasten((0, 1.18, .12), (.1, .05, .02), .008, 'h', **LICHT(ROT, 6))


def gaenge():
    bodenplatten(-1.6, 1.6, 2, 15, 1.6, farbe=BODEN_); bodenplatten(-1.6, 8, -1.2, 2, 1.6, farbe=BODEN_); bodenplatten(4.8, 8, -14.2, -1.2, 1.6, farbe=BODEN_)
    for x0, x1, z0, z1, l in ((-1.6, 1.6, 2, 15, {(0, 1): 0, (1, 4): 0, (0, 8): 1}), (-1.6, 8, -1.2, 2, {(5, 1): 0}), (4.8, 8, -14.2, -1.2, {(1, 2): 0, (0, 9): 0, (1, 6): 1})):
        decke(x0, x1, z0, z1, H, 1.3, l, GRAU, WARM, 11)
    # Leitungen unter der Decke
    for x, r, st in ((-1.38, .09, CREME), (-1.2, .045, KUPFER), (-1.1, .03, KUPFER), (1.38, .06, STAHL)):
        schlauch([(x, H - .16, 15), (x, H - .16, 2 if x > 0 else -1.2)], r, 10, **dict(st, dichte=.6))
    for x, r, st in ((5.02, .09, CREME), (5.2, .045, KUPFER), (7.8, .06, STAHL)):
        schlauch([(x, H - .16, -1.2 if x < 6 else 2), (x, H - .16, -14.2)], r, 10, **dict(st, dichte=.6))
    for z in np.arange(-13, 15, 1.4):
        a = -1.25 if z > -1 else 5.15; kasten((a, H - .14, z), (.46, .24, .05), .01, 'o', **DUNKEL)
    # Gang A
    reihe(-1.6, 15, '+x', [('l', kabine_wilk), ('l', T(feld_kojen, 2, (0, .6))), T(feld_holz, True, None, 0), ('l', T(feld_schott, 'schott1')), ('l', kabine_brandt)], H)
    reihe(1.6, 2, '-x', [T(feld_kabinentuer, 'tuer3', BERNSTEIN, False, 1), ('l', T(feld_kojen, 15, (1, 0), (True, False))), None, None, spind], H)
    with lage(wandrahmen(0, 15, '-z')):
        wand_mit_loch(-1.6, 1.6, H, -.95, .95, 2.35, **DUNKEL); tuer('eingang', 1.9, 2.3, licht=WARM)
    # Quergang
    with lage(wandrahmen(-1.6, .4, '+x')):
        fensterfeld()
    reihe(8, 2, '-z', [T(feld_holz, False, None, 0), aushang], H); reihe(-1.6, -1.2, '+z', [ring, T(feld_holz, True, 'kindgross', 0)], H)
    for x, z, n in ((2.2, 2, '-z'), (4.2, -1.2, '+z')):
        with lage(wandrahmen(x, z, n)):
            kasten((0, H / 2, .06), (1.2, H, .16), .02, 'hou', **HOLZ); kasten((0, 1.7, .15), (.06, 1.8, .02), .008, 'h', **LICHT(WARM, 12)); block(0, 0, 1.2, .4, 9)
    # Gang B
    reihe(4.8, -1.2, '+x', [feld_offen, T(feld_kabinentuer, 'tuer4', ROT, False, 0), ('l', T(feld_kabinentuer, 'kaja', '#7dffb0', True)), T(feld_glatt), ('l', T(feld_schott, 'schott3'))], H)
    reihe(8, -14.2, '-x', [T(feld_kabinentuer, 'tuer5', ROT, False, 1), None, T(feld_holz, True, None, 1), None, ('l', waschraum)], H)
    with lage(wandrahmen(8, .4, '-x')):
        flaeche((-1.6, 0, 0), (1.6, 0, 0), (1.6, H, 0), (-1.6, H, 0), **DUNKEL)
        with lage(verschiebe(-.25, 0, 0)):
            feld_spinde()
        block(0, 0, 3.2, .5, 9)
    for z in (-5.1, -10.3):
        with lage(verschiebe(8, 0, z)):
            kasten((0, H - .2, 0), (.24, .5, 2.6), .02, **CREME)
            for s in (-1, 1):
                kasten((0, H / 2, s * 1.26), (.3, H, .12), .02, **GRAU)
        vorhang(z, 1 if z > -6 else -1)
    with lage(wandrahmen(6.4, -14.2, '+z')):
        wand_mit_loch(-1.6, 1.6, H, -.95, .95, 2.35, **DUNKEL); tuer('ausgang', 1.9, 2.3, licht=BERNSTEIN, krallen=True)
        with lage(verschiebe(-1.36, 0, 0)):
            feld_sperre()
    teppich(-.7, .7, 3.4, 14.2, dict(STOFF, farbe='#5a3630')); teppich(5.7, 7.1, -13.4, -2.4, dict(STOFF, farbe='#5a3630'))


def ring():
    feld_glatt(); kleber('ringa', 0, 2.28, 2.0, .5, .1145); kleber('blut', .7, 1.25, 1.1, 1.1, .1185, 30, .95, True); kleber('krallen', -.55, 1.1, .8, .8, .1185, 160)


def spind():
    feld_spinde(); kleber('kaja', -.96, 2.25, .3, .15, .3815)


def kleinkram():
    with lage(drehe('x', -90)):
        for x, y, b, w in ((.4, -1.0, 1.7, 20), (6.6, 3.2, 1.9, 120), (4.4, -9.6, 1.6, 60)):
            kleber('blut', x, y, b, b, .016, w, .9, True)
        for x, y, b, w in ((-.4, -6, 1.8, 30), (6.2, 8, 2, 100), (5.0, -8, 2, 10), (10, 7.5, 2, 70)):
            kleber('russ', x, y, b, b, .0155, w, .45, True)
    schutt(46, (-1.2, 1.2, -1, 14), .06); schutt(46, (5.1, 7.7, -13.5, 1.5), .06); schutt(24, (2.4, 6.2, 7.8, 12), .05)
    for x, z, w, st in ((-1.05, 13.2, 6, OLIV), (1.05, 5.2 - 2.2, -8, None), (5.35, -12.2, 90, ORANGE), (4.0, 1.4, 4, None)):
        with lage(verschiebe(x, 0, z), drehe('y', w)):
            kiste(.7, .42, .46, st); block(0, 0, .7, .46, .45)
    for k in range(9):                          # verstreute Zettel
        x, z = random.choice([(random.uniform(-1.1, 1.1), random.uniform(3, 13)), (random.uniform(5.2, 7.6), random.uniform(-13, 0))])
        with lage(verschiebe(x, .017, z), drehe('y', random.uniform(0, 360)), drehe('x', -90)):
            kasten((0, 0, 0), (.2, .26, .004), 0, 'h', **dict(kind='weich', farbe='#b8b2a0', rau=.9)); kleber('notiz%d' % (k % 3 + 1), 0, 0, .2, .26, .003)
    # Schuhe ordentlich vor einer Tür, als käme gleich jemand zurück
    for s in (-.07, .09):
        with lage(verschiebe(-1.28, 0, 13.45 - 11.7 + 1.9 + s), drehe('y', 90)):
            kasten((0, .05, .02), (.1, .1, .28), .03, 'u', **GUMMI); kasten((0, .12, -.07), (.09, .1, .12), .03, **GUMMI)


def befall():
    with lage(verschiebe(6.6, H - .06, -12.4), drehe('x', 90)):
        harzfleck(0, 0, 1.9, 12, 6, .3)
    with lage(wandrahmen(7.86, -13.2, '-x')):
        harzfleck(0, 1.6, 1.4, 10, 5)
    with lage(verschiebe(11.4, H - .06, -11.0), drehe('x', 90)):
        harzfleck(0, 0, 1.5, 10, 4)
    with lage(wandrahmen(4.94, -13.0, '+x')):
        harzfleck(-.4, .5, 1.1, 9, 3)
    for x, z, l in ((6.4, -12.2, 1.0), (6.8, -12.8, .7), (6.1, -12.9, .5)):
        schlauch([(x, H, z), (x + .05, H - l * .5, z + .05), (x - .03, H - l, z)], [.05, .025, .01], 7, 5, enden=True, **HARZ)


def aufbauen():
    gaenge(); messe(); saal(); kabine(); kleinkram(); befall()


PUNKTE = dict(gitter=[.9, 2.45, -7.75], tisch=[2.35, .77, -10.28], start=[0, 0, 13.4], blick=0, spind=[1.2, 1.3, 13.0], messe=[6.5, 1.8, 11.0], schott1=[-1.3, 1.0, 5.9], schott2=[10.1, 1.0, -11.3], schott3=[5.1, 1.0, -12.9], kabine=[3.4, 1.2, -8.0], rekorder=[2.4, .85, -10.2], sprachschloss=[5.04, 1.5, -14.0], ausgang=[6.4, 1.3, -14.0],
              kabine_wilk=[-3.2, .9, 12.7], kabine_brandt=[-3.2, .9, 2.3], waschraum=[9.4, 1.1, -3.4], brut1=[-1.1, .1, 5.9], brut2=[10.1, .1, -10.9], brut3=[5.4, .1, -12.6], brut4=[6.0, .1, 10.8], rec=[2.3, .85, -10.24], fenster=[-1.6, 1.65, .4],
              schaechte=[[-1.6, .5, 5.9], [10.1, .5, -11.6], [4.8, .5, -12.9]], wege=[[0, 11], [0, 4], [.4, .4], [6.4, .2], [6.4, -4.4], [9.6, -5.2], [9.2, -10.2], [6.4, -10.6], [3, 9.9]])
GRENZEN = [-4.85, 12.1, -16.7, 14.9]
SPIEGEL = [[-1.6, 0, -14.2], [8, H, 15]]; SONDE = [.2, 1.6, 2.6]; LEITLICHT = [.3, .9, .1]; DUNST = [.052, .046, .040, .012]; BELICHTUNG = 2.1
WL = dict(art='AREA', shape='RECTANGLE', color=(1, .74, .46))
def lampe(x, z, e=70, g=0, bx=.3, bz=.9): return dict(WL, ort=(x, H - .14, z), ziel=(x, 0, z + .001), size=bx, size_y=bz, energy=e, grp=g)
def punkt(x, y, z, e, g=0, c=(1, .72, .42)): return dict(art='POINT', ort=(x, y, z), ziel=(x, 0, z + .01), energy=e, grp=g, color=c, shadow_soft_size=.08)
LICHTER = [lampe(-.8, 3.95), lampe(.8, 7.85), lampe(-.8, 13.05, 80, 1), lampe(6.4, .8, 80), lampe(7.2, -10.95, 60), lampe(5.6, -2.5, 60), lampe(7.2, -6.4, 80, 1), lampe(10.1, -10.95, 60, 1), lampe(10.1, -5.7, 50),
           punkt(4.4, 1.62, 9.05, 42), punkt(5.4, 1.62, 9.15, 42, 1), punkt(2.95, 1.05, -10.3, 16), punkt(1.0, 1.95, -7.75, 9, 0, (1, .6, .3)),
           punkt(-3.3, 2.35, 13.7, 60, 1), punkt(-3.3, 2.35, 3.3, 75), punkt(9.75, 2.35, -2.5, 75, 1, (.8, 1, .92)),
           dict(art='AREA', ort=(-1.75, 1.65, .4), ziel=(3, .8, .4), shape='DISK', size=1.8, energy=120, color=(.38, .66, 1))]
