"""Gemeinsame Bauteile aller Räume: Farben, Aufkleber, Paneele, Wandfelder (2,6 m breit), Kisten, Türen, Harz."""
import math
import random
import numpy as np
import geo
from geo import *

FELDHOCH = 2.9                           # Oberkante der Wandfelder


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
    aufkleber.append(dict(name=name, pos=welt(e), n=geo._stapel[-1][:3, 2].copy(), s=staerke, an=geo._an[-1]))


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


def sockel():
    with lage(verschiebe(-1.29, 0, 0), drehe('y', 90)):
        prisma([(-.34, 0), (0, 0), (0, .5), (-.12, .5), (-.34, .16)], 2.58, .008, seiten=True, **DUNKEL)
    kasten((0, .515, .075), (2.58, .03, .15), .006, 'h', **ORANGE)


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
        schlauch([(x, .45, .2), (x, FELDHOCH - .1, .2)], r, 14, **st)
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


def stuhl():
    with lage():
        dreh([(.0, .0), (.34, .0), (.34, .03), (.1, .07), (.05, .09), (.05, .42), (0, .42)], 20, 30, **EISEN)
        kasten((0, .47, .02), (.5, .09, .5), .035, **DUNKEL); kasten((0, .53, .03), (.44, .08, .46), .035, **POLSTER)
        with lage(verschiebe(0, .5, -.24), drehe('x', -12)):
            kasten((0, .42, -.04), (.46, .82, .07), .03, **DUNKEL); kasten((0, .32, .02), (.38, .5, .09), .035, **POLSTER)
            kasten((0, .73, .02), (.28, .18, .09), .035, **POLSTER); kasten((0, .42, -.08), (.2, .6, .03), .01, **ORANGE)
        for s in (-1, 1):
            kasten((s * .29, .7, .02), (.07, .04, .36), .015, **POLSTER); kasten((s * .29, .58, -.08), (.035, .24, .06), .01, **EISEN)


def tuer(name, b=2.4, h=2.75, tiefe=2.6, schild=None, farbe=None, krallen=False, licht=ROT, blatt=None):
    """Schleusentür im Koordinatensystem der Wand (xy = Wand, z zeigt in den Raum, y = 0 am Boden).
    Zwei Blätter fahren zur Seite, dahinter liegt eine Kammer bis z = -tiefe. Die Wand braucht dafür eine Öffnung von b x h."""
    gelb = farbe or dict(ORANGE, farbe='#b8862a'); m = geo._stapel[-1]; f = .42
    oben = [(-b / 2, 0), (-b / 2, h - .5), (-b / 2 + .5, h), (b / 2 - .5, h), (b / 2, h - .5), (b / 2, 0)]
    aussen = [(b / 2 + f, 0), (b / 2 + f, h - .3), (b / 2 - .3, h + f), (-b / 2 + .3, h + f), (-b / 2 - f, h - .3), (-b / 2 - f, 0)]
    with lage(verschiebe(0, 0, -.3)):
        for i in range(5):                      # Rahmen aus fünf Stücken
            prisma([oben[i], oben[i + 1], aussen[4 - i], aussen[5 - i]], .52, .025, **GRAU)
        innen = [(x * .965, y if y == 0 else y - .045) for x, y in oben]
        for i in range(5):
            prisma([oben[i], oben[i + 1], innen[i + 1], innen[i]], .56, .008, **gelb)
    for s in (-1, 1):
        for k in range(4):
            schraube(s * (b / 2 + f / 2), .45 + k * .55, .22, .026)
        kasten((s * (b / 2 + f / 2), .2, .25), (f * .9, .34, .08), .02, 'h', **DUNKEL)
        kasten((s * (b / 2 + .07), 1.45, .235), (.035, 1.3, .03), .008, 'h', **LICHT(BERNSTEIN, 5))
    kasten((0, h + .21, .235), (b * .62, .26, .05), .014, 'h', **DUNKEL)
    if schild:
        kleber(schild, 0, h + .215, b * .56, b * .56 * .16 if schild == 'schleuse' else b * .14, .2615)
    blaetter = []
    for s in (-1, 1):
        n = f'{name}_{"l" if s < 0 else "r"}'; blaetter.append(n)
        with beweglich(n, (s * (b / 2 - .06), 0, 0)):
            with lage(verschiebe(0, 0, -.12)):
                prisma([(s * .01, .01), (s * (b / 2 + .02), .01), (s * (b / 2 + .02), h - .5), (s * (b / 2 - .5), h + .01), (s * .01, h + .01)], .1, .014, hinten=True, **(blatt or HELL))
            with lage(verschiebe(0, 0, -.02)):
                x = b / 2
                prisma([(s * .12, .42), (s * (x - .16), .42), (s * (x - .16), 1.2), (s * .42, 1.2), (s * .42, 1.5), (s * .12, 1.5)], .045, .013, **GRAU)
                prisma([(s * .12, 1.68), (s * .56, 1.68), (s * .56, 1.36), (s * (x - .16), 1.36), (s * (x - .16), h - .62), (s * (x - .58), h - .2), (s * .12, h - .2)], .045, .013, **GRAU)
                kasten((s * .1, 1.59, .04), (.14, .42, .08), .014, 'h', **DUNKEL)
                kasten((s * .03, h / 2, .01), (.045, h - .1, .03), .008, 'h', **DUNKEL)
                kleber('streifen', s * (x / 2), .22, x - .1, .16, .0015)
                if krallen and s > 0:
                    kleber('krallen', x * .55, 1.75, .85, .85, .0465, 195); kleber('krallen', x * .5, .85, .7, .7, .0465, 20)
    # Kammer dahinter
    kb = b / 2 + .5; D = dict(DUNKEL, farbe='#23282c')
    with lage(verschiebe(0, 0, -.3)):
        t = tiefe - .3
        flaeche((-kb, 0, 0), (kb, 0, 0), (kb, 0, -t), (-kb, 0, -t), **dict(PLATTE, dichte=.6))
        flaeche((kb, h + .15, 0), (-kb, h + .15, 0), (-kb, h + .15, -t), (kb, h + .15, -t), **dict(D, dichte=.4))
        flaeche((-kb, 0, -t), (kb, 0, -t), (kb, h + .15, -t), (-kb, h + .15, -t), **dict(D, dichte=.6))
        flaeche((-kb, 0, 0), (-kb, 0, -t), (-kb, h + .15, -t), (-kb, h + .15, 0), **dict(D, dichte=.6))
        flaeche((kb, 0, -t), (kb, 0, 0), (kb, h + .15, 0), (kb, h + .15, -t), **dict(D, dichte=.6))
        for z in (-.55, -t + .35):
            for s in (-1, 1):
                kasten((s * (kb - .12), (h + .15) / 2, z), (.24, h + .15, .24), .02, 'ou', **GRAU)
        with lage(verschiebe(0, 0, -t)):
            for s in (-1, 1):
                paneel(s * kb / 2, .72, kb - .3, 1.1, 0, .05, **GRAU); paneel(s * kb / 2, 1.95, kb - .3, 1.1, 0, .05, **GRAU)
        kasten((0, h + .1, -t / 2), (.9, .08, .22), .015, **DUNKEL); kasten((0, h + .055, -t / 2), (.8, .02, .12), .005, **LICHT(licht, 14))
    # Hindernisse: Pfosten, Kammerwände, Blätter
    for s in (-1, 1):
        block(s * (b / 2 + f / 2), 0, f, .6, 9); block(s * (kb + .15), -tiefe / 2, .3, tiefe, 9)
    block(0, -tiefe - .1, 2 * kb, .2, 9)
    block(0, -.07, b, .14, 9)
    p = welt([(0, 0, 0)])[0]; r = m[:3, :3] @ [0, 0, -1.]
    geo.tueren[name] = dict(ort=[round(float(v), 3) for v in p], raus=[round(float(r[0]), 4), round(float(r[2]), 4)], blaetter=blaetter, kaesten=[len(kollision) - 1],
                            breite=b, tiefe=tiefe, lampe=[round(float(v), 3) for v in welt([(0, h + .42, .24)])[0]])


_harz = random.Random(3)


def ranke(p, richt, laenge, r, tiefe=0, stil=HARZ):
    """Harzstrang auf der xy-Ebene (z zeigt weg von der Fläche), verzweigt sich"""
    rnd = _harz; pkt = [np.array(p, float)]; ri = [r]; d = np.array(richt, float); n = 9
    for k in range(n):
        d = d + np.array([rnd.gauss(0, .3), rnd.gauss(0, .3), 0]); d /= np.linalg.norm(d)
        q = pkt[-1] + d * laenge / n
        q[2] = max(.03, .13 * (1 - k / n) + rnd.uniform(-.02, .05)); pkt.append(q)
        ri.append(r * (1 - (k + 1) / n) ** .7 * rnd.uniform(.75, 1.3) + .006)
        if tiefe < 2 and rnd.random() < .45:
            w = rnd.choice([-1, 1]) * rnd.uniform(.5, 1.1); c, s = math.cos(w), math.sin(w)
            ranke(q, (d[0] * c - d[1] * s, d[0] * s + d[1] * c, 0), laenge * .55, ri[-1] * .7, tiefe + 1, stil)
    schlauch(pkt, ri, 7, 2, **stil)


def harzknolle(x, y, r, glut=.22):
    """Brutknolle, die aus der xy-Ebene wächst; glut: Leuchtkraft der Haut"""
    with lage(verschiebe(x, y, 0), drehe('x', 90)):
        dreh([(r * 1.35, -.08), (r * 1.15, .0), (r * .95, r * .35), (r * .6, r * .62), (r * .25, r * .74), (0, r * .76)], 14, 80, **HARZ)
        dreh([(r * .74, r * .5), (r * .6, r * .78), (r * .32, r * .98), (0, r * 1.05)], 14, 80, **dict(HARZ, farbe='#8a3510', em=glut, rau=.1))


def harzfleck(x, y, gross, zahl=9, knollen=3, glut=.22):
    """Verwachsener Fleck aus Strängen und Knollen auf der xy-Ebene"""
    rnd = _harz
    for k in range(zahl):
        w = (k + rnd.uniform(-.35, .35)) / zahl * 2 * math.pi
        ranke((x + math.cos(w) * .08, y + math.sin(w) * .08, .1), (math.cos(w), math.sin(w), 0), gross * rnd.uniform(.6, 1.1), .05 + .02 * gross)
    for k in range(knollen):
        w = rnd.uniform(0, 6.28); d = gross * rnd.uniform(.05, .32); harzknolle(x + math.cos(w) * d, y + math.sin(w) * d, rnd.uniform(.09, .2) * min(1.5, gross ** .5), glut)
