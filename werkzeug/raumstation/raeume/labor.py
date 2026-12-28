"""Krankenstation: kalter Behandlungsraum mit zwei Betten, Kühlraum für Proben und die Funkkammer mit der verbogenen Tür."""
import math
import random
import numpy as np
import geo
from geo import *
from bauteile import *

random.seed(212)
H = 3.0
MINT = dict(kind='lack', farbe='#8fa9a0', rau=.5)
WEISSL = dict(kind='lack', farbe='#c4cbc8', rau=.42)
KACHEL = dict(PLATTE, farbe='#8d9a99')
KALT = '#cfe8ff'
FROST = dict(kind='lack', farbe='#aebfc8', rau=.35)


def T(f, *a, **k):
    return lambda: f(*a, **k)


def feld_klinik(oben=None, em=1.1):
    """Klinikwand: Polsterschutz, Handlauf, große Kacheln"""
    kasten((0, .1, .05), (2.58, .2, .12), .02, 'h', **DUNKEL)
    for s in (-1, 1):
        kasten((s * .65, .6, .04), (1.26, .78, .08), .016, 'h', **MINT)
    kasten((0, 1.02, .05), (2.58, .05, .08), .01, 'h', **DUNKEL); schlauch([(-1.25, 1.02, .15), (1.25, 1.02, .15)], .028, 10, **STAHL)
    for x in (-1.0, 0, 1.0):
        kasten((x, 1.02, .1), (.05, .06, .1), .008, 'h', **STAHL)
    for i in range(3):
        for j in range(3):
            kasten((-.86 + i * .86, 1.36 + j * .58, .03), (.85, .57, .05), .01, 'h', **dict(WEISSL, farbe=tuple(v * f for v, f in zip(hexfarbe('#c4cbc8'), [random.uniform(.86, 1.04)] * 3))))
    if oben:
        bildschirm(oben, 0, 1.95, 1.3, .65, .06, .05, em=em); kasten((0, 1.95, .055), (1.44, .8, .03), .012, 'h', **DUNKEL)


def leuchtkasten():
    """Röntgenbilder am Lichtkasten"""
    feld_klinik(); kasten((0, 1.92, .09), (2.2, .92, .08), .015, 'h', **DUNKEL)
    for i, n in enumerate(('roentgen1', 'roentgen2', 'roentgen3')):
        schirm(n, -.7 + i * .7, 1.92, .64, .8, .135, 1.5, '#a9d4ff')
    block(0, .1, 2.4, .2)


def vitrine():
    """Glasschrank mit Medikamenten"""
    kasten((0, .48, .24), (2.5, .94, .48), .02, 'h', **WEISSL)
    for i in range(4):
        kasten((-.93 + i * .62, .5, .485), (.58, .8, .02), .008, 'h', **MINT); kasten((-.93 + i * .62 + .2, .5, .505), (.03, .2, .02), .005, 'h', **STAHL)
    kasten((0, .97, .25), (2.56, .05, .52), .01, 'h', **STAHL); kasten((0, 1.92, .02), (2.5, 1.8, .03), .008, 'h', **dict(HELL, farbe='#7e8b8e'))
    for s in (-1.24, -.41, .42, 1.24):
        kasten((s, 1.92, .16), (.04, 1.84, .3), .008, 'h', **WEISSL)
    for y in (1.02, 1.42, 1.86, 2.3, 2.82):
        kasten((0, y, .16), (2.5, .03, .28), .006, 'h', **WEISSL)
    kasten((0, 2.79, .2), (2.3, .015, .05), .004, **LICHT(KALT, 13))
    R = random.Random(6)
    for y in (1.035, 1.435, 1.875, 2.315):
        x = -1.15
        while x < 1.1:
            if R.random() < .74 and min(abs(x - s) for s in (-.41, .42)) > .07:
                r, h = R.uniform(.022, .045), R.uniform(.08, .22)
                with lage(verschiebe(x, y, R.uniform(.1, .22))):
                    dreh([(r, 0), (r, h * .75), (r * .5, h * .85), (r * .5, h), (0, h)], 9, 40, **dict(HELL, farbe=R.choice(['#7a3f1c', '#c9c4b4', '#4f7f78', '#a9b4b8', '#8a2f22'])))
            x += R.uniform(.08, .15)
    block(0, .2, 2.6, .5)


def waschbecken():
    feld_klinik(); kasten((0, .86, .32), (2.4, .07, .62), .02, 'h', **STAHL); kasten((0, .5, .28), (2.3, .66, .5), .02, 'h', **WEISSL)
    for x in (-.55, .55):
        kasten((x, .9, .32), (.7, .012, .42), .03, **BLANK); kasten((x, .905, .32), (.56, .012, .3), .02, **DUNKEL); schlauch([(x, .9, .08), (x, 1.2, .08), (x, 1.24, .18), (x, 1.18, .28)], .016, 8, 3, **BLANK)
    kasten((0, 1.98, .06), (2.0, .8, .03), .01, 'h', kind='metall', farbe='#8fa2aa', rau=.06, met=1.); kleber('kratzer', .3, 1.95, .7, .7, .077, 40)
    kasten((0, 2.46, .1), (1.8, .06, .08), .01, 'h', **DUNKEL); kasten((0, 2.42, .11), (1.7, .02, .05), .004, 'h', **LICHT(KALT, 12)); kleber('blut', .55, .7, .9, .9, .532, 95, .9, True); kleber('blut', .5, 1.55, .8, .8, .078, 0, .8, True); block(0, .3, 2.6, .64)


def bett(leer=True):
    """Klinikbett, Kopfende bei -z an der Wand"""
    R_ = dict(WEISSL)
    for x in (-.4, .4):
        for z in (.25, 1.95):
            with lage(verschiebe(x, .07, z), drehe('z', 90)):
                dreh([(0, -.02), (.07, -.02), (.07, .02), (0, .02)], 12, 30, **GUMMI)
            schlauch([(x, .12, z), (x, .42, z)], .02, 8, **STAHL)
    kasten((0, .44, 1.1), (.92, .08, 2.06), .02, **R_); kasten((0, .56, 1.45), (.86, .16, 1.4), .05, 'u', **dict(MINT, kind='weich', rau=.7))
    with lage(verschiebe(0, .5, .74), drehe('x', 34)):
        kasten((0, .06, -.37), (.86, .16, .74), .05, **dict(MINT, kind='weich', rau=.7))
        with lage(verschiebe(0, .15, -.5)):
            kissen(.6, .34, dict(kind='weich', farbe='#c9cfcf', rau=.9))
    for z in (.04, 2.16):
        kasten((0, .66, z), (.9, .5, .05), .03, **MINT)
    for s in (-1, 1):
        schlauch([(s * .47, .5, .95), (s * .47, .82, 1.0), (s * .47, .82, 1.75), (s * .47, .5, 1.8)], .016, 8, **BLANK); schlauch([(s * .47, .66, .97), (s * .47, .66, 1.78)], .012, 6, **BLANK)
    with lage(verschiebe(.02, .64, 1.5), drehe('y', 4)):
        decke_stoff(1.0, 1.2, dict(kind='weich', farbe='#a9b5b8', rau=.92), 3 if leer else 12, .05)
    block(0, 1.1, 1.0, 2.2, 1)


def tropf(x, z):
    with lage(verschiebe(x, 0, z)):
        for a in range(0, 360, 72):
            with lage(drehe('y', a)):
                schlauch([(0, .1, 0), (.26, .05, 0)], .012, 6, **STAHL)
        schlauch([(0, .08, 0), (0, 2.0, 0)], .013, 8, **BLANK); schlauch([(-.14, 1.98, 0), (0, 2.02, 0), (.14, 1.98, 0)], .008, 6, **BLANK)
        kasten((.14, 1.82, 0), (.13, .24, .04), .02, **dict(kind='lack', farbe='#b7a45a', rau=.15)); schlauch([(.14, 1.7, 0), (.13, 1.3, .06), (.22, .9, .02), (.1, .75, .3)], .005, 5, 4, **HELL)
        block(0, 0, .3, .3, 1.8)


def vorhangschiene():
    for a, b in (((-5.1, 2.7, 1.3), (-2.7, 2.7, 1.3)), ((-2.7, 2.7, 1.3), (-2.7, 2.7, 3.9)), ((-2.7, 2.7, 3.9), (-5.1, 2.7, 3.9))):
        schlauch([a, b], .016, 8, **BLANK)
    for x, z in ((-2.7, 1.3), (-2.7, 3.9)):
        schlauch([(x, 2.7, z), (x, H, z)], .012, 6, **BLANK)
    V = dict(kind='weich', farbe='#7f9f98', rau=.85, dichte=.6)
    def stoff(p):
        for k in range(len(p) - 1):
            (x0, z0), (x1, z1) = p[k], p[k + 1]; q = [(x0, .35, z0), (x1, .35, z1), (x1, 2.66, z1), (x0, 2.66, z0)]; flaeche(*q, **V); flaeche(*q[::-1], **V)
    stoff([(-5.0 + k * .07, 1.3 + .055 * math.sin(k * 1.9)) for k in range(20)]); stoff([(-2.7 + .055 * math.sin(k * 1.9), 3.88 - k * .05) for k in range(14)])


def optisch():
    """OP-Tisch in der Raummitte unter der großen Lampe"""
    with lage(verschiebe(0, 0, .6), drehe('y', 78)):
        kasten((0, .06, 0), (1.0, .12, .6), .03, 'u', **DUNKEL); kasten((0, .45, 0), (.34, .7, .3), .04, **WEISSL); kasten((0, .82, 0), (2.0, .07, .62), .02, **BLANK); kasten((0, .9, 0), (1.94, .1, .58), .035, 'u', **dict(GUMMI, farbe='#20292b'))
        for x in (-.7, .1, .6):
            for s in (-1, 1):
                schlauch([(x, .94, s * .3), (x + .05, .8, s * .4), (x + .02, .62, s * .36)], .022, 6, 4, enden=True, **dict(POLSTER, farbe='#5a4a34'))
        with lage(verschiebe(.1, .955, 0), drehe('x', -90)):
            harzfleck(0, 0, .3, 9, 3, .5); harzknolle(-.2, .05, .2, .6); harzknolle(.24, -.08, .13, .6)
        R = random.Random(8)                    # Stränge laufen über die Kante bis zum Boden
        for k in range(12):
            s = -1 if k % 2 else 1; x = -.75 + k * .125 + R.uniform(-.05, .05); u = R.uniform(.02, .5)
            schlauch([(x * .5, .985, s * .1), (x * .85, .975, s * .27), (x, .9, s * .36), (x + R.uniform(-.06, .06), (.9 + u) / 2, s * .345), (x + R.uniform(-.1, .1), u, s * R.uniform(.33, .37))], [.034, .03, .026, .017, .005], 7, 4, **HARZ)
        block(0, 0, 2.0, .8, 1.1)
    # Lampe: Arm und zwei Teller
    schlauch([(0, H, .3), (0, 2.75, .3), (.5, 2.68, .4), (.3, 2.45, .6)], .035, 10, 4, **WEISSL)
    with lage(verschiebe(.25, 2.3, .62), drehe('x', 10), drehe('z', 8)):
        dreh([(.0, .0), (.42, 0), (.46, .03), (.44, .1), (.2, .17), (0, .18)], 30, 60, **WEISSL)
        for a in range(6):
            with lage(verschiebe(.28 * math.cos(a * 1.047), -.004, .28 * math.sin(a * 1.047)), drehe('x', 180)):
                dreh([(.09, 0), (.08, .012), (0, .014)], 12, 50, **LICHT('#e9f4ff', 24))
        with lage(drehe('x', 180)):
            dreh([(.1, 0), (.09, .012), (0, .014)], 14, 50, **LICHT('#e9f4ff', 24))
    schlauch([(0, 2.85, .3), (-.6, 2.7, .1), (-.75, 2.5, -.2)], .028, 9, 4, **WEISSL)
    with lage(verschiebe(-.75, 2.42, -.2), drehe('z', -24)):
        dreh([(0, 0), (.26, 0), (.29, .03), (.26, .09), (0, .12)], 24, 60, **WEISSL); dreh([(0, -.004), (.2, -.004)][::-1], 18, **dict(HELL, rau=.15))
    with lage(verschiebe(1.45, 0, .2), drehe('y', -20)):       # Instrumentenwagen
        for y in (.3, .86):
            kasten((0, y, 0), (.7, .03, .46), .012, **BLANK)
        for x in (-.32, .32):
            for z in (-.2, .2):
                schlauch([(x, .04, z), (x, .95, z)], .012, 6, **STAHL)
        for k in range(8):
            with lage(verschiebe(-.27 + k * .07, .88, random.uniform(-.05, .05)), drehe('y', random.uniform(-14, 14))):
                kasten((0, .004, 0), (.012, .008, random.uniform(.14, .24)), .002, **BLANK)
        kasten((.2, .92, -.1), (.16, .09, .16), .02, **dict(HELL)); block(0, 0, .74, .5, 1)


def analyse():
    """Analysegerät: Insel mit Probenkammer und Schirm"""
    with lage(verschiebe(2.5, 0, -3.3)):
        kasten((0, .45, 0), (2.0, .9, .8), .03, 'u', **WEISSL); kasten((0, .1, 0), (2.04, .2, .84), .02, 'u', **DUNKEL); kasten((0, .92, 0), (2.1, .05, .9), .015, **STAHL)
        kasten((-.5, 1.28, -.05), (.86, .7, .62), .06, 'u', **MINT); kasten((-.5, 1.3, .265), (.56, .42, .02), .03, 'h', **DUNKEL)
        with lage(verschiebe(-.5, 1.12, .28), drehe('x', 90)):
            dreh([(.12, -.02), (.16, -.02), (.16, .05), (.12, .05), (.12, -.02)], 24, 30, **BLANK)
        schirm('befund', -.5, 1.42, .44, .2, .279, 1.3, '#39a8c4'); kasten((-.5, 1.12, .275), (.18, .18, .01), .004, 'h', **LICHT('#7dffb0', 6))
        with lage(verschiebe(.5, .945, -.12), drehe('y', -14)):
            kasten((0, .02, 0), (.3, .03, .2), .01, **DUNKEL); kasten((0, .16, -.02), (.05, .26, .04), .01, **EISEN)
            with lage(verschiebe(0, .42, 0), drehe('x', -8)):
                bildschirm('probe', 0, 0, .7, .35, 0, .04, em=1.4)
        with lage(verschiebe(.5, .95, .24)):
            kasten((0, .01, 0), (.5, .02, .16), .006, **DUNKEL); [kasten((-.2 + i * .05, .024, -.04 + j * .04), (.04, .012, .03), .003, 'u', **HELL) for i in range(9) for j in range(3)]
        for k in range(3):
            with lage(verschiebe(.06, .945, -.25 + k * .13)):
                dreh([(.03, 0), (.03, .14), (.02, .16), (0, .16)], 10, 40, **dict(HELL, farbe='#4f7f78'))
        block(0, 0, 2.1, .9, 1.5)
    with lage(verschiebe(2.7, 0, -2.3), drehe('y', 200)):
        stuhl(); block(0, 0, .5, .5, .9)


def generator():
    """Notgenerator auf Rollen, halb aus der Wand gezogen"""
    feld_klinik()
    with lage(verschiebe(.1, 0, .62)):
        kasten((0, .1, 0), (1.7, .12, .8), .02, **DUNKEL); kasten((.35, .55, 0), (.9, .75, .7), .04, **dict(ORANGE, farbe='#a8461a')); lamellen(.35, .55, .7, .5, 7, .352)
        with lage(verschiebe(-.42, .55, 0), drehe('z', 90)):
            dreh([(0, -.38), (.24, -.36), (.3, -.28), (.3, .3), (0, .34)], 22, 40, **EISEN)
            for y in np.arange(-.24, .28, .07):
                dreh([(.3, y), (.335, y), (.335, y + .025), (.3, y + .025)], 22, 30, **STAHL)
        for x in (-.8, .8):
            schlauch([(x, .1, -.36), (x, 1.12, -.36), (x, 1.12, .36), (x, .1, .36)], .024, 8, **GELB)
        schlauch([(-.8, 1.12, 0), (.8, 1.12, 0)], .024, 8, **GELB); kasten((.35, 1.0, .1), (.5, .16, .34), .02, **DUNKEL)
        with lage(verschiebe(.35, 1.02, .28)):
            kasten((-.1, 0, .0), (.12, .06, .02), .004, 'h', **LICHT(ROT, 5)); kasten((.08, 0, .01), (.1, .1, .04), .01, 'h', **HELL)
        schlauch([(-.7, .9, .1), (-.78, 1.5, -.1), (-.8, 2.5, -.4), (-.8, 3.0, -.42)], .05, 10, 4, **STAHL); schlauch([(.7, .3, .3), (1.0, .05, .5), (1.3, .03, .1), (1.6, .03, .7)], .025, 7, 4, **GUMMI)
        kleber('warnung', .35, .3, .4, .2, .3525); block(0, 0, 1.8, .95, 1.2)


def kuehlraum():
    x0, x1, z0, z1 = 5.2, 9.1, -1.3, 3.9; mx, mz = (x0 + x1) / 2, (z0 + z1) / 2
    bodenplatten(x0, x1, z0, z1, 1.3, farbe=dict(PLATTE, farbe='#7f9099')); decke(x0, x1, z0, z1, H, 1.3, {(1, 1): 0}, FROST, '#a8dcff', 8)
    for a, b, n, l in ((x1, mz, '-x', z1 - z0), (mx, z1, '-z', x1 - x0), (mx, z0, '+z', x1 - x0)):
        with lage(wandrahmen(a, b, n)):
            flaeche((-l / 2, 0, 0), (l / 2, 0, 0), (l / 2, H, 0), (-l / 2, H, 0), **FROST); block(0, -.2, l, .5, 9)
    # Schubfächer hinten, zwei stehen offen
    with lage(wandrahmen(x1, mz, '-x')):
        for i in range(5):
            for j in range(3):
                x, y = -2.05 + i * 1.02, .55 + j * .86; auf = {(3, 0): .75, (1, 1): .3}.get((i, j), 0)
                kasten((x, y, .04), (1.0, .84, .08), .012, 'h', **WEISSL)
                if auf:
                    kasten((x, y, .085), (.82, .66, .012), .004, 'h', **dict(DUNKEL, farbe='#0a0d10')); kasten((x, y - .24, .1 + auf / 2), (.78, .05, auf), .012, 'h', **BLANK)
                with lage(verschiebe(x, y, .1 + auf)):
                    kasten((0, 0, 0), (.84, .68, .05), .02, **FROST); kasten((0, .14, .04), (.4, .035, .05), .01, 'h', **BLANK); kasten((-.3, -.22, .03), (.06, .03, .012), .004, 'h', **LICHT(CYAN if (i + j) % 4 else ROT, 5))
                if auf:
                    block(x, .1 + auf / 2, .9, auf + .1, .8)
        block(0, .05, 5.2, .3)
    # Probenregal mit leuchtenden Zylindern
    for sz, z, n in ((0, z1, '-z'), (1, z0, '+z')):
        with lage(wandrahmen(mx, z, n)):
            for y in (.35, 1.1, 1.85, 2.6):
                kasten((0, y, .22), (3.0, .04, .42), .01, 'h', **BLANK)
            for x in (-1.48, 0, 1.48):
                kasten((x, 1.4, .22), (.04, 2.6, .42), .008, 'h', **STAHL)
            for j, y in enumerate((.37, 1.12, 1.87)):
                for k in range(8):
                    if (k * 5 + j * 3 + sz) % 6 == 0 or k == 4 and sz:
                        continue
                    x = -1.28 + k * .36; glut = (k + j * 2 + sz) % 4 == 0
                    with lage(verschiebe(x, y, .24)):
                        dreh([(.1, 0), (.1, .05), (.085, .06)], 16, 30, **DUNKEL); dreh([(.082, .06), (.082, .42)], 16, 30, **(LICHT('#c4521a', .5) if glut else LICHT('#2f7f9c', .4))); dreh([(.09, .42), (.1, .43), (.1, .5), (0, .52)], 16, 30, **STAHL)
            block(0, .2, 3.1, .5)
    # Streifenvorhang
    for k in range(13):
        z = -1.2 + k * .2
        if k in (5, 6, 10):
            continue
        o = random.uniform(-.05, .05); q = [(x0 + o + .03 * (k % 2), .08, z + .19), (x0 + o * 1.5 + .03 * (k % 2), .08, z), (x0 + .03 * (k % 2), 2.5, z), (x0 + .03 * (k % 2), 2.5, z + .19)]
        V = dict(kind='lack', farbe='#8fb2c2', rau=.2, dichte=.6); flaeche(*q, **V); flaeche(*q[::-1], **V)
    schlauch([(5.8, H - .1, -1.0), (5.8, H - .1, 3.6)], .08, 12, **FROST); schlauch([(8.6, H - .14, -1.0), (8.6, H - .14, 3.6)], .06, 10, **KUPFER)


def funkkammer():
    """Hier hat sich Kaja eingeschlossen"""
    x0, x1, z0, z1 = -9.1, -5.35, -6.5, -1.3; mx, mz = (x0 + x1) / 2, (z0 + z1) / 2; I = dict(DUNKEL, farbe='#3a4348', dichte=.7)
    bodenplatten(x0, -5.2, z0, z1, 1.3, farbe=dict(PLATTE, farbe='#59605f')); decke(x0, -5.2, z0, z1, H, 1.3, (), GRAU)
    reihe(x0, z1, '+x', [feld_server, feld_offen], H)
    with lage(wandrahmen(mx, z0, '+z')):
        flaeche((-1.9, 0, 0), (1.9, 0, 0), (1.9, H, 0), (-1.9, H, 0), **I); block(0, -.2, 3.9, .5, 9)
        # Funktisch
        kasten((0, .76, .38), (2.6, .06, .76), .015, **STAHL)
        for x in (-1.2, 0, 1.2):
            kasten((x, .37, .36), (.06, .74, .66), .01, **DUNKEL)
        kasten((0, 1.32, .16), (2.4, 1.0, .3), .025, 'h', **dict(GRAU, farbe='#4d575d'))
        bildschirm('sendung', -.55, 1.45, .84, .42, .32, .03, em=1.5, farbe='#d08434'); bildschirm('welle', .5, 1.55, .5, .25, .32, .03, em=1.1)
        for k in range(4):
            with lage(verschiebe(.3 + k * .17, 1.24, .32), drehe('x', 90)):
                dreh([(0, 0), (.045, 0), (.05, .015), (.035, .04), (0, .04)], 14, 40, **(ORANGE if k == 1 else DUNKEL))
        tastenfeld(-.62, 1.02, 9, 3, .07); kasten((1.0, 1.5, .32), (.2, .5, .02), .008, 'h', **DUNKEL)
        for k in range(8):
            kasten((1.0, 1.3 + k * .055, .335), (.13, .025, .01), .002, 'h', **LICHT(ROT if k > 5 else BERNSTEIN if k > 3 else '#7dffb0', 4))
        schlauch([(-.15, .8, .5), (-.1, .98, .46), (-.08, 1.05, .56)], .009, 6, 4, **EISEN); kasten((-.08, 1.06, .59), (.05, .05, .09), .02, **DUNKEL)       # Mikrofon
        with lage(verschiebe(.75, .8, .5)):
            dreh([(.03, 0), (.036, .01), (.036, .09), (.031, .09), (.03, .02), (0, .02)], 12, 40, **dict(HELL, farbe='#a34a22'))
        kleber('fotok', -1.5, 1.6, .36, .27, .004, -4); block(0, .4, 2.7, .85, 1.2)
    with lage(wandrahmen(mx, z1, '-z')):
        flaeche((-1.9, 0, 0), (1.9, 0, 0), (1.9, H, 0), (-1.9, H, 0), **I); block(0, -.2, 3.9, .5, 9); kasten((-.4, 1.6, .06), (2.2, 2.0, .06), .014, 'h', **GRAU); kleber('strich', -.4, 1.6, 1.5, 1.1, .092)
    with lage(verschiebe(-6.4, 0, -5.55), drehe('y', 130)):
        with lage(verschiebe(0, .3, 0), drehe('z', 86)):
            stuhl()
        block(-.45, 0, 1.25, .75, .6)
    # Unter dem Tuch
    with lage(verschiebe(-7.75, 0, -2.75), drehe('y', 90)):
        kasten((0, .22, 0), (.8, .06, 2.0), .02, **dict(MINT, kind='weich'))
        for z in (-.8, .8):
            kasten((0, .1, z), (.7, .2, .06), .012, **STAHL)
        with lage(verschiebe(0, .25, 0)):
            tuch()
        with lage(verschiebe(.18, .47, -.18), drehe('x', -78), drehe('z', 12)):
            kasten((0, 0, 0), (.2, .11, .008), .002, **HELL); kleber('namensschild', 0, 0, .19, .095, .0055)
        block(0, 0, .9, 2.0, .6)
    schlauch([(-5.9, H, -3.6), (-5.95, 2.4, -3.62), (-5.9, 2.2, -3.6)], .012, 6, **GUMMI)
    with lage(verschiebe(-5.9, 2.1, -3.6), drehe('x', 180)):
        dreh([(.05, 0), (.055, .06), (.04, .12), (0, .13)], 12, 60, **LICHT(WARM, 18, 1))


def tuch():
    """Laken über einer liegenden Gestalt, Kopf bei -z"""
    n, m = 22, 44; b, t = 1.16, 2.16
    def hoehe(x, z):
        k = .19 * math.exp(-((x / .11) ** 2 + ((z + .78) / .13) ** 2)); r = .2 * math.exp(-((x / .2) ** 4)) * (1 / (1 + math.exp((abs(z + .22) - .42) * 14)))
        bein = .13 * max(math.exp(-(((x - .1) / .085) ** 2)), math.exp(-(((x + .1) / .085) ** 2))) * (1 / (1 + math.exp((abs(z - .48) - .4) * 14))); f = .19 * max(math.exp(-(((x - .1) / .06) ** 2)), math.exp(-(((x + .1) / .06) ** 2))) * math.exp(-(((z - .87) / .07) ** 2))
        rand = max(0, (abs(x) - .4) / .18); return max(k, r, bein, f, .02) + .008 * math.sin(x * 40 + z * 13) + .006 * math.sin(z * 31 - x * 17) - .2 * min(1, rand) ** 1.4
    P = np.array([[((i / n - .5) * b * (1 - .1 * max(0, abs(i / n - .5) - .36) / .14), hoehe((i / n - .5) * b, (j / m - .5) * t), (j / m - .5) * t) for j in range(m + 1)] for i in range(n + 1)])
    dx, dz = np.gradient(P, axis=0), np.gradient(P, axis=1); N = np.cross(dz, dx); N /= np.linalg.norm(N, axis=2, keepdims=True); pos = []; nrm = []; st = []
    for i in range(n):
        for j in range(m):
            e = [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]; pos += geo._quad(*[P[a] for a in e]); nrm += geo._quad(*[N[a] for a in e]); st += geo._quad(*[(a[0] / n * b, a[1] / m * t) for a in e])
    geo._karte(np.array(pos), np.array(nrm), np.array(st), [0] * len(pos), dict(kind='weich', farbe='#b4babb', rau=.9, dichte=1.3))


def verbogene_tuer():
    """Eingedrückte Schiebetür zur Funkkammer: Öffnung 1,5 m, das Blatt klemmt schief"""
    b, h = 1.5, 2.2
    for s in (-1, 1):
        w = 1.3 - b / 2; x = s * (b / 2 + w / 2)
        for z, t in ((-.13, .2),):
            kasten((x, H / 2, z), (w, H, .24), .02, 'ou', **WEISSL)
        kasten((x, .6, .01), (w - .04, .9, .06), .014, 'h', **MINT); kasten((s * (b / 2 + .04), h / 2, -.08), (.12, h, .34), .02, **GRAU); block(x, -.1, w, .4, 9)
    kasten((0, (H + h) / 2 + .02, -.13), (b, H - h, .24), .02, **WEISSL); kasten((0, h + .04, -.08), (b + .2, .12, .34), .02, **GRAU); kasten((0, h + .04, .1), (.5, .05, .02), .006, 'h', **LICHT(ROT, 7, 1))
    # Blatt: nach innen gewölbt, aus der Schiene gesprungen
    n, m = 8, 14; P = np.array([[(-.42 + .96 * i / n, .02 + 2.1 * j / m, -.32 * math.exp(-(((i / n - .5) / .32) ** 2 + ((j / m - .55) / .2) ** 2)) + .02 * math.sin(i * 2.3 + j)) for j in range(m + 1)] for i in range(n + 1)])
    dx, dy = np.gradient(P, axis=0), np.gradient(P, axis=1); N = np.cross(dx, dy); N /= np.linalg.norm(N, axis=2, keepdims=True)
    with lage(verschiebe(-.62, .0, -.3), drehe('y', 62), drehe('z', 5)):
        for v in (1, -1):
            pos = []; nrm = []; st = []
            for i in range(n):
                for j in range(m):
                    e = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)][::v]; o = np.array([0, 0, .025 * v]); pos += geo._quad(*[P[a] + o for a in e]); nrm += geo._quad(*[N[a] * v for a in e]); st += geo._quad(*[(a[0] / n * .96, a[1] / m * 2.1) for a in e])
            geo._karte(np.array(pos), np.array(nrm), np.array(st), [0] * len(pos), HELL)
        kleber('krallen', .05, 1.15, .8, .8, .05, 170, 1, True)
    block(-.8, -.6, .3, .8, 2)


def haupt():
    bodenplatten(-5.2, 5.2, -6.5, 6.5, 1.3, farbe=KACHEL)
    decke(-5.2, 5.2, -6.5, 6.5, H, 1.3, {(1, 7): 0, (6, 2): 0, (6, 7): 1, (1, 2): 1, (3, 9): 0, (4, 0): 0}, WEISSL, KALT, 15)
    reihe(5.2, -6.5, '-x', [vitrine, waschbecken, None, None, feld_tanks], H)
    reihe(-5.2, 6.5, '+x', [feld_spinde, T(feld_klinik, 'leben'), feld_klinik, ('l', verbogene_tuer), T(feld_klinik, 'rauschen')], H)
    # Fenster zum Kühlraum
    with lage(wandrahmen(5.2, 2.6, '-x')):
        for z in (-.12,):
            kasten((0, .5, z), (2.6, 1.0, .24), .02, **WEISSL); kasten((0, 2.72, z), (2.6, .56, .24), .02, **WEISSL); kasten((0, 1.02, z), (2.6, .06, .34), .015, **STAHL)
            for x in (-1.24, 0, 1.24):
                kasten((x, 1.75, z), (.1, 1.5, .24), .02, **GRAU)
        kasten((0, .55, .02), (2.4, .7, .05), .014, 'h', **MINT); kleber('kuehlraum', 0, 2.72, 1.6, .4, .0015); block(0, -.12, 2.6, .4, 9)
    with lage(wandrahmen(5.2, 0, '-x')):
        kasten((0, 2.74, -.12), (2.6, .52, .24), .02, **WEISSL)
        for s in (-1, 1):
            kasten((s * 1.25, H / 2, -.12), (.14, H, .3), .02, **GRAU)
        kasten((0, 2.52, .02), (1.0, .05, .03), .008, 'h', **LICHT(CYAN, 7))
    for z, n, name, links, rechts in ((6.5, '-z', 'eingang', generator, None), (-6.5, '+z', 'ausgang', leuchtkasten, None)):
        with lage(wandrahmen(0, z, n)):
            wand_mit_loch(-5.2, 5.2, H, -1.2, 1.2, 2.62, **DUNKEL); tuer(name, 2.2, 2.55, schild=None, krallen=name == 'eingang', licht=KALT if name == 'eingang' else BERNSTEIN)
            for s, f in ((-1, links), (1, T(feld_klinik, 'alarm') if name == 'eingang' else T(feld_klinik, 'gesperrt'))):
                with lage(verschiebe(s * 3.42, 0, 0)):
                    f()
                for x in (1.95, 4.9):
                    with lage(verschiebe(s * x, 0, 0)):
                        rippe(H, .2, LICHT(KALT, 6) if x < 3 else None)
                block(s * (1.55 + 3.65 / 2), -.1, 3.65, .5, 9)
            if name == 'ausgang':             # Handhebel der Schleuse
                kasten((1.62, 1.3, .3), (.24, .62, .1), .02, 'h', **dict(GELB))
                with lage(verschiebe(1.62, 1.42, .36)), beweglich('hebel', punkt=(0, 0, 0)):
                    schlauch([(0, 0, 0), (0, .06, .12), (0, .3, .2)], .02, 8, 3, **STAHL); kasten((0, .34, .21), (.2, .05, .05), .02, **ORANGE)
    for z in (2.9, .1):
        with lage(wandrahmen(-5.08, z, '+x')):
            bett(z > 1)
    tropf(-4.7, 1.62); tropf(-4.75, -.85); vorhangschiene(); optisch(); analyse()


def spuren():
    with lage(drehe('x', -90)):
        for x, y, b, w, n in ((.5, .3, 2.2, 10, 'blut'), (-2.6, 2.4, 2.0, 140, 'schleif'), (-4.2, 2.9, 1.8, 170, 'schleif'), (2.0, -4.6, 1.5, 80, 'blut'), (-6.9, 3.6, 1.5, 30, 'blut')):
            kleber(n, x, y, b, b, .005, w, .9, True)
        for x, y, b, w in ((-1.5, 4.2, 2, 30), (3.6, 1.0, 2.2, 100), (-3, -4.4, 2, 10)):
            kleber('russ', x, y, b, b, .0045, w, .35, True)
    schutt(50, (-4.6, 4.6, -6, 6), .05); schutt(26, (-8.6, -5.6, -5.6, -1.6), .06)
    for k in range(10):
        with lage(verschiebe(random.uniform(-3, 3), .006, random.uniform(-5.5, 5)), drehe('y', random.uniform(0, 360)), drehe('x', -90)):
            kasten((0, 0, 0), (.2, .28, .004), 0, 'h', **dict(kind='weich', farbe='#aeb3b0', rau=.9)); kleber('blatt', 0, 0, .19, .27, .0028)
    with lage(verschiebe(-4.4, H - .06, -5.6), drehe('x', 90)):
        harzfleck(0, 0, 1.6, 11, 5, .3)
    with lage(wandrahmen(-5.04, -5.4, '+x')):
        harzfleck(.3, 1.9, 1.3, 10, 4)
    with lage(verschiebe(4.3, H - .06, 5.4), drehe('x', 90)):
        harzfleck(0, 0, 1.2, 9, 3, .3)
    with lage(verschiebe(6.6, H - .06, 3.2), drehe('x', 90)):
        harzfleck(0, 0, 1.0, 9, 3, .3)
    # Rollstuhlplatz: umgestürzter Wagen
    with lage(verschiebe(-1.9, .0, -4.2), drehe('y', 34)):
        kiste(.8, .5, .5, MINT); block(0, 0, .8, .5, .5)


def aufbauen():
    haupt(); kuehlraum(); funkkammer(); spuren()


PUNKTE = dict(kuehlraum=[8.3, .75, 2.3], start=[0, 0, 5.0], blick=0, generator=[3.4, 1.0, 5.6], probe1=[.1, 1.1, .6], probe2=[7.1, 1.2, 3.5], probe3=[4.6, 1.0, -2.6], analyse=[2.0, 1.2, -2.9], akte1=[-3.4, 1.8, -6.3], akte2=[-5.0, 1.8, 2.6], akte3=[-7.8, 1.4, -6.1], bett=[-4.2, .9, .1],
              schleuse=[1.62, 1.4, -6.1], ausgang=[0, 1.3, -6.3], brut1=[-3.6, .1, -5.0], brut2=[7.6, .1, 1.2], brut3=[-6.4, .1, -4.6], brut4=[3.9, .1, 3.6], scheibe=[5.32, 1.75, 2.6], frost=[7.2, .4, 1.3], koerper=[-7.75, .4, -2.75], tuer=[-5.2, 1.2, -2.6],
              schaechte=[[-4.4, 2.9, -5.6], [4.3, 2.9, 5.4], [6.6, 2.9, 3.2]], wege=[[0, 4], [-1.7, 1.2], [-1.4, -2.2], [0, -5.2], [4.0, -4.6], [3.6, -.6], [6.6, .4], [2.6, 2.4]])
GRENZEN = [-9.0, 9.0, -9.0, 6.4]
SPIEGEL = [[-5.2, 0, -6.5], [5.2, H, 6.5]]; SONDE = [.6, 1.7, -1.2]; LEITLICHT = [.1, .95, .2]; DUNST = [.040, .055, .066, .013]; BELICHTUNG = 2.0
def feldlampe(i, j, e, g=0): return dict(art='AREA', ort=(-5.2 + (i + .5) * 1.3, H - .12, -6.5 + (j + .5) * 1.3), ziel=(-5.2 + (i + .5) * 1.3, 0, -6.5 + (j + .5) * 1.3 + .001), shape='RECTANGLE', size=.3, size_y=.85, energy=e, grp=g, color=(.76, .9, 1))
LICHTER = [feldlampe(1, 7, 60), feldlampe(6, 2, 75), feldlampe(6, 7, 80, 1), feldlampe(1, 2, 60, 1), feldlampe(3, 9, 55), feldlampe(4, 0, 55),
           dict(art='SPOT', ort=(.25, 2.24, .62), ziel=(.1, 0, .6), spot_size=1.9, spot_blend=.5, shadow_soft_size=.3, energy=420, color=(.9, .96, 1)),
           dict(art='AREA', ort=(7.15, H - .12, 1.3), ziel=(7.15, 0, 1.301), shape='RECTANGLE', size=1.0, size_y=2.2, energy=95, color=(.32, .68, 1)),
           dict(art='POINT', ort=(-5.9, 1.95, -3.6), ziel=(-5.9, 0, -3.59), energy=85, grp=1, color=(1, .62, .32), shadow_soft_size=.06),
           dict(art='AREA', ort=(-7.8, 1.45, -6.0), ziel=(-7.6, .8, -3), shape='RECTANGLE', size=.8, size_y=.4, energy=34, color=(1, .6, .25)),
           dict(art='AREA', ort=(-3.4, 1.92, -6.2), ziel=(-3.0, 1.0, -3), shape='RECTANGLE', size=2, size_y=.8, energy=30, color=(.6, .82, 1))]
