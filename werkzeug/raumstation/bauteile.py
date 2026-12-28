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



def kleber(name, x, y, b, h, z=0., dreh_=0, staerke=1., luecken=False):
    """Aufkleber/Schmutz auf der xy-Ebene des aktuellen Koordinatensystems"""
    c, s = math.cos(math.radians(dreh_)), math.sin(math.radians(dreh_))
    e = [(x + c * i * b / 2 - s * j * h / 2, y + s * i * b / 2 + c * j * h / 2, z) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    aufkleber.append(dict(name=name, pos=welt(e), n=geo._stapel[-1][:3, 2].copy(), s=staerke, an=geo._an[-1], luecken=luecken))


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
    schlauch(pkt, ri, *((5, 1) if tiefe > 1 else (7, 2)), **stil)


def harzknolle(x, y, r, glut=.22):
    """Brutknolle, die aus der xy-Ebene wächst; glut: Leuchtkraft der Haut"""
    with lage(verschiebe(x, y, 0), drehe('x', 90)):
        dreh([(r * 1.35, -.08), (r * 1.15, .0), (r * .95, r * .35), (r * .6, r * .62), (r * .25, r * .74), (0, r * .76)], 14, 80, **HARZ)
        dreh([(r * .74, r * .5), (r * .6, r * .78), (r * .32, r * .98), (0, r * 1.05)], 14, 80, **dict(HARZ, farbe='#9a3a14', em=glut * .28, rau=.12))
        for k in range(6):                      # Adern über der Haut
            a = k * 1.047 + _harz.uniform(-.3, .3); w = _harz.uniform(-.5, .5)
            schlauch([(r * q * math.cos(a + w * t), y_ * r, r * q * math.sin(a + w * t)) for t, (q, y_) in enumerate(((.98, .3), (.8, .52), (.62, .8), (.34, 1.0)))], [r * .09, r * .07, r * .05, r * .02], 5, 2, **HARZ)


def harzfleck(x, y, gross, zahl=9, knollen=3, glut=.22):
    """Verwachsener Fleck aus Strängen und Knollen auf der xy-Ebene"""
    rnd = _harz
    for k in range(zahl):
        w = (k + rnd.uniform(-.35, .35)) / zahl * 2 * math.pi
        ranke((x + math.cos(w) * .08, y + math.sin(w) * .08, .1), (math.cos(w), math.sin(w), 0), gross * rnd.uniform(.6, 1.1), .05 + .02 * gross, 1)
    for k in range(knollen):
        w = rnd.uniform(0, 6.28); d = gross * rnd.uniform(.05, .32); harzknolle(x + math.cos(w) * d, y + math.sin(w) * d, rnd.uniform(.09, .2) * min(1.5, gross ** .5), glut)


# ------------------------------------------------------------------ Hallen, Container, Fracht
def wandrahmen(x, z, nach, y=0.):
    """Koordinatensystem einer Wand: xy = Wandfläche, z zeigt in den Raum. nach: '+x' '-x' '+z' '-z' (Blickrichtung der Wand)"""
    w = {'+x': (1, 0, 0), '-x': (-1, 0, 0), '+z': (0, 0, 1), '-z': (0, 0, -1)}[nach]
    return rahmen((x, y, z), np.cross((0, 1, 0), w), (0, 1, 0), w)


def wand_mit_loch(x0, x1, h, l0, l1, lh, y0=-.1, **stil):
    """Ebene Rückwand auf der xy-Ebene mit Türöffnung von l0 bis l1"""
    for a, b, u, o in ((x0, l0, y0, h), (l1, x1, y0, h), (l0, l1, lh, h)):
        flaeche((a, u, 0), (b, u, 0), (b, o, 0), (a, o, 0), **stil)


def wellwand(b, h, tief=.045, teilung=.26, y=0., **stil):
    """Trapezblech auf der xy-Ebene, unten bei y, mittig um x=0. Eine Karte, spart Platz in der Lightmap"""
    n = max(1, round(b / teilung)); t = b / n; p = [(-b / 2, 0.)]
    for k in range(n):
        x = -b / 2 + k * t
        p += [(x + t * .30, 0.), (x + t * .42, tief), (x + t * .80, tief), (x + t * .92, 0.)]
    p.append((b / 2, 0.)); p = np.array(p); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    pos = []; nrm = []; st = []; wear = []
    for k in range(len(p) - 1):
        (x0, z0), (x1, z1) = p[k], p[k + 1]; m = np.array([-(z1 - z0), 0, x1 - x0]); m /= np.linalg.norm(m); schraeg = abs(z1 - z0) > 1e-6
        pos += geo._quad((x0, y, z0), (x1, y, z1), (x1, y + h, z1), (x0, y + h, z0)); nrm += [m] * 6
        st += geo._quad((l[k], 0), (l[k + 1], 0), (l[k + 1], h), (l[k], h)); wear += [.55 if schraeg else 0] * 6
    geo._karte(pos, nrm, st, wear, stil)


BLAU = dict(kind='lack', farbe='#35586a', rau=.5)
ROSTROT = dict(kind='lack', farbe='#6e3a2e', rau=.6)
OLIV = dict(kind='lack', farbe='#59604a', rau=.55)
GELB = dict(kind='lack', farbe='#b8862a', rau=.5)


def container(l=5.8, b=2.4, h=2.5, stil=None, offen=False, schild=None, sperren_=True, nummer=None, fluegel=None):
    """Frachtcontainer entlang z, Türseite bei +z, Mitte bei x = z = 0. fluegel: Name, dann sind die Türen raum.beweglich[name + '_l'] und '_r'"""
    s = stil or BLAU; s = dict(s, dichte=.85); dunkel = dict(s, farbe=tuple(v * .62 for v in hexfarbe(s['farbe'])))
    for i in (-1, 1):
        for j in (-1, 1):
            kasten((i * (b / 2 - .08), h / 2, j * (l / 2 - .08)), (.16, h, .16), .018, **s)
            for y in (.07, h - .07):
                kasten((i * (b / 2 - .09), y, j * (l / 2 - .09)), (.2, .14, .2), .02, **EISEN)
        for y, d in ((.09, .18), (h - .06, .12)):
            kasten((i * (b / 2 - .05), y, 0), (.1, d, l - .3), .014, **dunkel)
        with lage(wandrahmen(i * (b / 2 - .075), 0, '+x' if i > 0 else '-x')):
            wellwand(l - .3, h - .28, y=.17, **s)
            if schild:
                kleber(schild, -i * (l / 2 - 1.15) * -1, h * .62, 1.5, .75, .055, luecken=True)
        if offen:
            with lage(wandrahmen(i * (b / 2 - .09), 0, '-x' if i > 0 else '+x')):
                wellwand(l - .3, h - .28, y=.17, **dunkel)
    for j, y, d in ((1, .09, .18), (1, h - .06, .12), (-1, .09, .18), (-1, h - .06, .12)):
        kasten((0, y, j * (l / 2 - .05)), (b - .3, d, .1), .014, **dunkel)
    with lage(wandrahmen(0, -l / 2 + .075, '-z')):
        wellwand(b - .3, h - .28, y=.17, **s)
    with lage(verschiebe(0, h - .03, 0), drehe('x', -90)):
        wellwand(b - .2, l - .2, .02, .3, y=-l / 2 + .1, **dict(dunkel, dichte=.45))
    if offen:
        with lage(wandrahmen(0, -l / 2 + .09, '+z')):
            wellwand(b - .3, h - .28, y=.17, **dunkel)
        flaeche((-b / 2 + .1, .13, l / 2 - .02), (b / 2 - .1, .13, l / 2 - .02), (b / 2 - .1, .13, -l / 2 + .1), (-b / 2 + .1, .13, -l / 2 + .1), **dict(PLATTE, farbe='#5d5a55'))
        flaeche((b / 2 - .1, h - .06, l / 2 - .02), (-b / 2 + .1, h - .06, l / 2 - .02), (-b / 2 + .1, h - .06, -l / 2 + .1), (b / 2 - .1, h - .06, -l / 2 + .1), **dict(dunkel, dichte=.5))
    for i in (-1, 1):
        w = {-1: -108, 1: 128}[i] if offen else 0
        with lage(verschiebe(i * (b / 2 - .12), 0, l / 2 - .06)), (beweglich(f"{fluegel}_{'l' if i < 0 else 'r'}") if fluegel else lage()), lage(drehe('y', w), verschiebe(-i * (b / 4 - .06), 0, 0)):
            tb = b / 2 - .13
            kasten((0, h / 2 + .02, 0), (tb, h - .32, .05), .012, **s)
            for y in (.45, 1.15, 1.85) if h > 2 else (.62,):
                kasten((0, y, .032), (tb - .12, .5, .02), .008, 'h', **s)
            for x in (-.22, .22):
                schlauch([(x, .2, .075), (x, h - .18, .075)], .018, 8, **STAHL)
                for y in ((.32, 1.2, h - .32) if h > 2 else (.32, h - .32)):
                    kasten((x, y, .065), (.09, .06, .05), .008, 'h', **EISEN)
                kasten((x + .09, min(1.02, h * .5), .085), (.22, .035, .02), .006, **STAHL)
            if nummer and i > 0 and not offen:
                kleber(nummer, 0, 2.08, tb * .8, tb * .4, .0445)
    if sperren_:
        if offen:
            for i in (-1, 1):
                block(i * (b / 2 - .06), 0, .12, l, h)
            block(0, -l / 2 + .06, b, .12, h); block(-b / 2 - .16, l / 2 + .5, .16, 1.1, h); block(b / 2 + .42, l / 2 + .28, .85, .65, h)
        else:
            block(0, 0, b, l, h)


def tonne(stil=None, r=.29, h=.88):
    s = stil or BLAU
    dreh([(0, 0), (r * .95, 0), (r, .02), (r, h * .32), (r + .014, h * .335), (r, h * .35), (r, h * .65), (r + .014, h * .665), (r, h * .68), (r, h - .02), (r * .95, h), (r * .93, h - .02), (0, h - .02)], 20, 30, **s)
    with lage(verschiebe(r * .5, h - .02, 0)):
        dreh([(.035, 0), (.035, .025), (0, .025)], 8, 20, **EISEN)


def palette(b=1.2, t=1.0):
    H = dict(kind='weich', farbe='#4a4038', rau=.85)
    for k in range(5):
        kasten((0, .125, (k - 2) * (t - .16) / 4), (b, .022, .15), .004, **H)
    for x in (-1, 0, 1):
        kasten((x * (b / 2 - .06), .06, 0), (.1, .1, t), .006, 'u', **H)


def stapel(art=0, stil=None):
    """Palette mit Ladung"""
    palette()
    if art == 0:
        for x, z in ((-.29, -.24), (.29, -.24), (-.29, .24), (.29, .24)):
            with lage(verschiebe(x, .14, z)):
                tonne(stil or random.choice([BLAU, dict(ORANGE, farbe='#a4551f'), GRAU]), .24, .8)
        for y in (.42, .74):
            schlauch([(.55 * math.cos(a) / max(abs(math.cos(a)), abs(math.sin(a)), .78), y, .5 * math.sin(a) / max(abs(math.cos(a)), abs(math.sin(a)), .78)) for a in np.linspace(0, 2 * math.pi, 33)], .008, 4, **dict(GUMMI, farbe='#6d5a22'))
    elif art == 1:
        for k, (w, s) in enumerate(((3, 1), (-6, .92))):
            with lage(verschiebe(0, .14 + k * .62, 0), drehe('y', w)):
                kiste(1.1 * s, .6, .9 * s, stil)
    else:                                       # abgedeckte Last
        P = dict(kind='weich', farbe='#4b5148', rau=.8)
        dreh_ = [(0, 0), (.66, 0), (.64, .5), (.6, .95), (.5, 1.12), (.25, 1.2), (0, 1.22)]
        with lage(verschiebe(0, .13, 0), drehe('y', 45), drehe('x', 0)):
            dreh(dreh_, 4, 60, **P)
        for x in (-.25, .25):
            kasten((x, .78, 0), (.05, 1.32, .02), .003, **dict(GUMMI, farbe='#8a5a1c'))
    block(0, 0, 1.2, 1.0, 1.4)


def regal(l=2.7, faecher=(.12, 1.35, 2.6), h=3.7, t=1.0, voll=.8):
    """Hochregal an der Wand (Wandkoordinaten, steht 0 bis t vor der Wand)"""
    for x in (-l / 2, l / 2):
        for z in (.08, t):
            kasten((x, h / 2, z), (.09, h, .07), .008, 'u', **BLAU)
        for k in range(4):
            y = .3 + k * (h - .6) / 4
            schlauch([(x, y, .08 if k % 2 else t), (x, y + (h - .6) / 4, t if k % 2 else .08)], .014, 6, **STAHL)
        kasten((x, .3, t + .03), (.14, .6, .05), .012, **GELB)
    for y in faecher:
        for z in (.08, t):
            kasten((0, y, z), (l - .08, .12, .05), .008, **ORANGE)
        kasten((0, y + .065, t / 2 + .04), (l - .1, .02, t - .1), .004, **dict(EISEN, dichte=.7))
        x = -l / 2 + .15
        while x < l / 2 - .5:
            b = random.uniform(.45, .95)
            if x + b > l / 2 - .08:
                break
            if random.random() < voll:
                with lage(verschiebe(x + b / 2, y + .075, t / 2 + random.uniform(-.05, .08)), drehe('y', random.uniform(-6, 6))):
                    if random.random() < .25:
                        for q in (-.18, .18):
                            with lage(verschiebe(q, 0, 0)):
                                tonne(random.choice([ORANGE, GRAU, OLIV]), .16, .55)
                    else:
                        kiste(b * .92, random.uniform(.35, .75), .66, random.choice([GRAU, OLIV, HELL, DUNKEL, ORANGE]))
            x += b
    block(0, t / 2, l + .1, t + .1, h)


def hallenlampe(em=30, grp=0, laenge=.6, y=0., schief=0):
    """Hängeleuchte: Schirm mit Gitter, Aufhängung oben bei y=0"""
    schlauch([(-.02, 0, 0), (0, -laenge, 0)], .012, 6, **GUMMI)
    with lage(verschiebe(0, -laenge, 0), drehe('z', schief)):
        dreh([(.1, 0), (.12, .02), (.12, .16), (.05, .2), (0, .2)], 14, 40, **DUNKEL)
        dreh([(.46, -.3), (.47, -.28), (.3, -.06), (.12, .02), (.1, 0)], 24, 60, **ORANGE)
        dreh([(.1, -.02), (.28, -.09), (.44, -.29)][::-1], 24, 60, **HELL)
        st = LICHT(WEISS, em, grp) if em else dict(kind='lack', farbe='#8b979b', rau=.2)
        dreh([(0, -.215), (.2, -.2), (.3, -.15), (.3, -.13)], 18, 60, **st)
        for a in (0, 60, 120):
            with lage(drehe('y', a)):
                kasten((0, -.3, 0), (.9, .012, .012), .002, **EISEN)


def ibalken(l, h=.4, b=.28, **stil):
    """Doppel-T-Träger entlang x"""
    s = {**DUNKEL, 'dichte': .5, **stil}
    kasten((0, h / 2 - .025, 0), (l, .05, b), .008, **s); kasten((0, -h / 2 + .025, 0), (l, .05, b), .008, **s); kasten((0, 0, 0), (l, h - .1, .04), 0, 'ourl', **s)
    for x in np.arange(-l / 2 + .75, l / 2, 1.5):
        for z in (-1, 1):
            kasten((x, 0, z * b * .25), (.03, h - .1, b * .42), .004, 'ou', **s)


def gelaender_an(p, q, h=1.05, **stil):
    """Geländer zwischen zwei Punkten auf dem Boden"""
    p, q = np.array(p, float), np.array(q, float); l = np.linalg.norm(q - p); n = max(1, round(l / 1.2)); s = stil or ORANGE
    for k in range(n + 1):
        a = p + (q - p) * k / n
        schlauch([a, a + [0, h, 0]], .022, 8, **DUNKEL)
    schlauch([p + [0, h, 0], q + [0, h, 0]], .028, 10, enden=True, **s)
    for y in (.35, .7):
        schlauch([p + [0, h * y / 1.05, 0], q + [0, h * y / 1.05, 0]], .012, 6, **STAHL)


def gitterrost(b, t, **stil):
    """Gitterrost mit Rahmen, Oberkante bei y=0, Mitte im Ursprung"""
    G = {**EISEN, 'farbe': '#4b5257', 'rau': .42, 'dichte': .45, **stil}
    for s in (-1, 1):
        kasten((s * (b / 2 - .03), -.03, 0), (.06, .06, t), .008, **G); kasten((0, -.03, s * (t / 2 - .03)), (b - .12, .06, .06), .008, **G)
    for x in np.arange(-b / 2 + .15, b / 2 - .08, .12):
        kasten((x, -.02, 0), (.012, .04, t - .1), 0, 'vhu', **G)
    for z in np.arange(-t / 2 + .2, t / 2 - .08, .24):
        kasten((0, -.012, z), (b - .1, .014, .012), 0, 'rlu', **G)


def stapler():
    """Frachtlader: Fahrerkäfig, Mast und Gabeln, schaut nach +z"""
    G = dict(GELB); dreh_rad = [(.0, -.13), (.24, -.13), (.27, -.1), (.27, .1), (.24, .13), (0, .13)]
    kasten((0, .52, -.25), (1.05, .5, 1.5), .06, **G); kasten((0, .92, -.78), (1.0, .42, .5), .07, **G); kasten((0, .3, -.25), (.8, .2, 1.7), .03, **DUNKEL)
    lam = dict(EISEN)
    for k in range(5):
        kasten((0, .82 + k * .055, -1.035), (.7, .02, .02), .004, 'v', **lam)
    kasten((0, .82, -.25), (.5, .1, .48), .04, **POLSTER)
    with lage(verschiebe(0, .85, -.5), drehe('x', -10)):
        kasten((0, .3, 0), (.46, .56, .1), .04, **POLSTER)
    for i in (-1, 1):
        for z, r in ((.32, 1.), (-.72, .9)):
            with lage(verschiebe(i * .5, .27 * r, z), drehe('z', 90)):
                dreh([(a * r, y) for a, y in dreh_rad], 20, 30, **GUMMI); dreh([(0, -.14), (.12, -.14), (.12, .14), (0, .14)], 12, 30, **STAHL)
        schlauch([(i * .47, .75, .38), (i * .45, 1.5, .28), (i * .42, 2.05, .1), (i * .42, 2.05, -.85), (i * .46, 1.1, -.98)], .03, 8, 4, **DUNKEL)
        kasten((i * .3, 1.2, .68), (.09, 2.2, .12), .012, **DUNKEL)
        kasten((i * .26, .1, 1.25), (.13, .045, 1.05), .01, **STAHL); kasten((i * .26, .4, .77), (.13, .62, .05), .01, **STAHL)
        kasten((i * .4, .98, .47), (.12, .1, .08), .02, **LICHT(WEISS, 9))
    for z in (-.8, -.5, -.2, .08):
        kasten((0, 2.07, z), (.84, .025, .05), .006, **DUNKEL)
    kasten((0, .55, .74), (.95, .1, .05), .01, **DUNKEL); kasten((0, .2, .74), (.95, .1, .05), .01, **DUNKEL); kasten((0, 2.2, .68), (.7, .1, .1), .01, **DUNKEL)
    schlauch([(0, .75, .3), (0, 1.12, .12)], .025, 8, **DUNKEL)
    with lage(verschiebe(0, 1.13, .11), drehe('x', 65)):
        schlauch([(.17 * math.cos(a), 0, .17 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 21)], .016, 6, **GUMMI)
    with lage(verschiebe(0, 2.1, -.3)):
        dreh([(.07, 0), (.07, .1), (.05, .13), (0, .13)], 12, 50, **LICHT(BERNSTEIN, 8))
    kleber('streifen', 0, .47, .95, .1, .5 + .001)
    block(0, 0, 1.15, 2.1, 2.1); block(0, 1.3, .8, .9, .3)


def hallenwand(n, hoch, oben=0):
    """Oberer Teil eines 3 m breiten Hallenfelds ab 2,9 m bis zur Höhe hoch"""
    h = hoch - 3.05; k = max(1, round(h / 2.3)); t = h / k
    d = .7                                  # oben sieht man weniger genau hin
    for j in range(k):
        y = 3.05 + (j + .5) * t; a = (n + j * 2 + oben) % 4
        if a == 0:
            paneel(0, y, 2.5, t - .08, 0, .08, einzug=.2, **dict(GRAU, dichte=d))
        elif a == 1:
            paneel(-.64, y, 1.22, t - .08, 0, .08, einzug=.14, dichte=d); paneel(.64, y, 1.22, t - .08, 0, .08, einzug=.14, dichte=d)
        elif a == 2:
            paneel(0, y + t * .3, 2.5, t * .36, 0, .08, **dict(GRAU, dichte=d)); kasten((0, y - t * .2, .01), (2.5, t * .56, .03), .01, 'h', **DUNKEL); lamellen(0, y - t * .2, 2.1, t * .44, max(5, int(t * 4)), .03)
        else:
            paneel(0, y, 2.5, t - .08, 0, .08, einzug=.16, **dict(HELL, farbe='#8f979a', dichte=d))


def hallenstuetze(hoch, licht=1., t=.42):
    """Wandpfeiler einer Halle (Wandkoordinaten)"""
    kasten((0, hoch / 2, t / 2 - .02), (.42, hoch, t), .03, 'hou', **dict(GRAU, dichte=.8))
    for x in (-.13, .13):
        kasten((x, hoch / 2, t), (.05, hoch - .3, .05), .01, 'h', **DUNKEL)
    kasten((0, .32, t + .02), (.52, .5, .14), .03, 'h', **DUNKEL)
    for y in (.16, .46):
        for x in (-.18, .18):
            schraube(x, y, t + .09, .022)
    for y in (2.95, hoch - 1.4):
        kasten((0, y, t + .01), (.5, .09, .08), .014, 'h', **ORANGE)
        schraube(-.17, y, t + .05, .018); schraube(.17, y, t + .05, .018)
    if licht:
        kasten((0, 1.8, t + .015), (.12, 1.9, .02), .006, 'h', **DUNKEL); kasten((0, 1.8, t + .03), (.05, 1.75, .02), .008, 'h', **LICHT(WEISS, 18 * licht))
    else:
        kasten((0, 1.8, t + .015), (.12, 1.9, .02), .006, 'h', **DUNKEL); kasten((0, 1.8, t + .03), (.05, 1.75, .02), .008, 'h', kind='lack', farbe='#7d888c', rau=.25)


def bodenplatten(x0, x1, z0, z1, mass=1.5, y=0., aus=(), farbe=PLATTE):
    """Verschraubte Bodenplatten. aus: Funktion (x, z) -> True, wo keine liegen"""
    nx, nz = max(1, round((x1 - x0) / mass)), max(1, round((z1 - z0) / mass)); bx, bz = (x1 - x0) / nx, (z1 - z0) / nz
    for i in range(nx):
        for j in range(nz):
            x, z = x0 + (i + .5) * bx, z0 + (j + .5) * bz
            if callable(aus) and aus(x, z):
                continue
            f = random.uniform(.84, 1.1) * (.66 if random.random() < .04 else 1); dy = random.uniform(-.004, .003)
            kasten((x, y - .03 + dy, z), (bx - .014, .06, bz - .014), .009, 'u', **dict(farbe, farbe=tuple(v * f for v in hexfarbe(farbe['farbe']))))
            with lage(verschiebe(x, y + dy, z), drehe('x', -90)):
                for a in (-1, 1):
                    for b in (-1, 1):
                        schraube(a * (bx / 2 - .08), b * (bz / 2 - .08), -.004, .018)


def schutt(zahl, bereich, gross=.085, frei=lambda x, z: True):
    """Kleine Trümmer am Boden. bereich = x0, x1, z0, z1"""
    x0, x1, z0, z1 = bereich
    for _ in range(zahl):
        x, z = random.uniform(x0, x1), random.uniform(z0, z1); s = random.uniform(.02, gross)
        if not frei(x, z):
            continue
        with lage(verschiebe(x, s * .25, z), drehe('y', random.uniform(0, 360)), drehe('x', random.uniform(-25, 25))):
            kasten((0, 0, 0), (s * random.uniform(.8, 2.6), s * .4, s * random.uniform(.7, 1.6)), s * .06, **random.choice([HELL, EISEN, STAHL, DUNKEL]))


# ------------------------------------------------------------------ Bedienbares und Erzählendes
def helm(stil=None, kaputt=False):
    """Raumhelm, Mitte im Ursprung, Visier nach +z"""
    dreh([(.13, -.16), (.155, -.15), (.17, -.05), (.175, .03), (.155, .11), (.1, .17), (0, .19)], 24, 60, **(stil or HELL))
    dreh([(.135, -.17), (.165, -.17), (.165, -.14), (.15, -.14)], 24, **ORANGE)
    with lage(verschiebe(0, 0, .035)):
        dreh([(.12, -.08), (.165, -.04), (.166, .03), (.12, .08)], 20, 80, kind='lack', farbe='#0b0f12', rau=.06)
    for s in (-1, 1):
        kasten((s * .165, .02, -.02), (.04, .09, .09), .012, **DUNKEL)
    if kaputt:
        kleber('kratzer', 0, .02, .2, .2, .2085)


def ventil(name, stil=None):
    """Absperrschieber an der Wand: Rohr von oben nach unten mit Handrad. Das Rad ist raum.beweglich[name]"""
    rot = stil or dict(ORANGE, farbe='#b32a16')
    kasten((0, 1.3, .02), (1.1, 2.3, .05), .012, 'h', **DUNKEL)
    schlauch([(0, 0, .3), (0, 2.6, .3)], .13, 16, **dict(GRAU, farbe='#5a7280'))
    for y in (.35, .92, 1.62, 2.3):
        with lage(verschiebe(0, y, .3)):
            dreh([(.13, -.05), (.19, -.05), (.19, -.005), (.185, 0), (.19, .005), (.19, .05), (.13, .05)], 16, **EISEN)
            for a in range(0, 360, 60):
                with lage(drehe('y', a), verschiebe(.165, .05, 0), drehe('x', -90)):
                    schraube(0, 0, 0, .014)
    kasten((0, 1.27, .3), (.34, .5, .34), .05, **dict(GRAU, farbe='#5a7280'))
    schlauch([(0, 1.27, .45), (0, 1.27, .62)], .04, 12, **STAHL)
    with lage(verschiebe(0, 1.27, .62)), beweglich(name, punkt=(0, 0, 0)):
        with lage(drehe('x', 90)):
            dreh([(0, -.035), (.055, -.035), (.055, .035), (.03, .05), (0, .05)], 14, **EISEN)
            schlauch([(.24 * math.cos(a), .0, .24 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 29)], .021, 8, **rot)
            for a in range(0, 360, 72):
                with lage(drehe('y', a)):
                    kasten((.14, 0, 0), (.2, .02, .03), .005, **rot)
    kleber('warnung', .33, 1.9, .3, .15, .0465)
    block(0, .25, .7, .7, 2.6)


def waermelampe():
    """Heizstrahler auf Stativ, strahlt nach -z"""
    for a in (30, 150, 270):
        with lage(drehe('y', a)):
            schlauch([(0, .55, 0), (.34, .02, 0)], .016, 6, **STAHL)
    schlauch([(0, .4, 0), (0, 1.45, 0)], .022, 8, **STAHL)
    with lage(verschiebe(0, 1.5, 0), drehe('x', -22)):
        kasten((0, 0, 0), (.62, .3, .12), .03, **DUNKEL); kasten((0, 0, .08), (.3, .2, .06), .02, **ORANGE)
        for y in (-.07, .07):
            kasten((0, y, -.065), (.52, .035, .02), .006, **LICHT('#ff6a2a', 3.5))
        for x in np.linspace(-.27, .27, 9):
            kasten((x, 0, -.082), (.008, .27, .008), .002, **EISEN)
    block(0, 0, .5, .5, 1.6)


# ------------------------------------------------------------------ Wohnen, Krankenstation, Reaktor
HOLZ = dict(kind='weich', farbe='#684a33', rau=.55)
CREME = dict(kind='lack', farbe='#c3b8a0', rau=.6)
STOFF = dict(kind='weich', farbe='#5c6a70', rau=.9)
SENF = dict(kind='weich', farbe='#9a6f26', rau=.88)
WARM = '#ffc27a'


def reihe(x, z, nach, felder, h, hinten=DUNKEL, stuetze=True, b=2.6):
    """Wand aus Feldern von b Metern, beginnend an der von vorn gesehen linken Ecke (x, z).
    felder: Funktionen; None lässt eine Öffnung, ('loch', f) baut f ohne Rückwand (Nischen, Türen)"""
    for i, f in enumerate(felder):
        with lage(wandrahmen(x, z, nach), verschiebe((i + .5) * b, 0, 0)):
            if f is not None:
                if isinstance(f, tuple):
                    f[1]()
                else:
                    flaeche((-b / 2, -.05, 0), (b / 2, -.05, 0), (b / 2, h, 0), (-b / 2, h, 0), **dict(hinten, dichte=.5)); f()
                    block(0, -.2, b, .5, 9)
            if stuetze and i:
                with lage(verschiebe(-b / 2, 0, 0)):
                    rippe(h)


def rippe(h, t=.16, licht=None):
    """Schmaler Wandpfosten"""
    kasten((0, h / 2, t / 2), (.16, h, t), .02, 'hou', **GRAU); kasten((0, .22, t / 2 + .01), (.22, .44, t + .02), .02, 'ho', **DUNKEL)
    kasten((0, 1.62, t), (.18, .07, .03), .008, 'h', **ORANGE)
    if licht:
        kasten((0, 1.9, t + .01), (.04, 1.1, .02), .006, 'h', **licht)


def decke(x0, x1, z0, z1, h, mass=1.3, lampen=(), stil=GRAU, licht=WEISS, em=14):
    """Kassettendecke. lampen: Menge von (i, j), dort sitzt ein Leuchtfeld"""
    nx, nz = max(1, round((x1 - x0) / mass)), max(1, round((z1 - z0) / mass)); bx, bz = (x1 - x0) / nx, (z1 - z0) / nz
    with lage(verschiebe(0, h, 0), drehe('x', 90)):         # xy-Ebene, z zeigt nach unten
        for i in range(nx):
            for j in range(nz):
                x, z = x0 + (i + .5) * bx, z0 + (j + .5) * bz
                kasten((x, z, .0), (bx - .02, bz - .02, .05), .012, 'h', **dict(stil, dichte=.6))
                an = lampen.get((i, j)) if isinstance(lampen, dict) else (0 if (i, j) in lampen else None)
                if an is not None:
                    kasten((x, z, .04), (min(.42, bx - .2), bz - .3, .05), .012, 'h', **DUNKEL); kasten((x, z, .07), (min(.3, bx - .3), bz - .42, .02), .006, 'h', **LICHT(licht, em, an))
                elif (i * 7 + j * 3) % 5 == 0:
                    lamellen(x, z, bx * .7, bz * .6, 6, .025)
                else:
                    kasten((x, z, .03), (bx * .72, bz * .72, .014), .006, 'h', **dict(stil, dichte=.6))
        flaeche((x0, z0, -.03), (x1, z0, -.03), (x1, z1, -.03), (x0, z1, -.03), **dict(DUNKEL, dichte=.2))


def kissen(b=.55, t=.36, stil=None):
    kasten((0, .06, 0), (b, .12, t), .05, 'u', **(stil or dict(kind='weich', farbe='#b9b3a4', rau=.9)))


def decke_stoff(b, t, stil, seed=1, dick=.05):
    """Zerwühlte Decke auf der xz-Ebene"""
    R = random.Random(seed); n, m = 14, 10; ph = [R.uniform(0, 6.3) for _ in range(6)]
    y = lambda u, v: dick + .035 * math.sin(u * 9 + ph[0] + 3 * math.sin(v * 4 + ph[1])) + .03 * math.sin(v * 11 + ph[2] + 2 * math.sin(u * 5 + ph[3])) + .015 * math.sin((u + v) * 23 + ph[4])
    kante = lambda u, v: y(u, v) * min(1, 6 * min(u, v, 1 - u, 1 - v) + .02)
    P = np.array([[((i / n - .5) * b + .03 * math.sin(j + ph[5]), kante(i / n, j / m), (j / m - .5) * t + .03 * math.sin(i * .9 + ph[4])) for j in range(m + 1)] for i in range(n + 1)])
    dx, dz = np.gradient(P, axis=0), np.gradient(P, axis=1); N = np.cross(dz, dx); N /= np.linalg.norm(N, axis=2, keepdims=True)
    pos = []; nrm = []; st = []
    for i in range(n):
        for j in range(m):
            e = [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]; pos += geo._quad(*[P[a] for a in e]); nrm += geo._quad(*[N[a] for a in e]); st += geo._quad(*[(a[0] / n * b, a[1] / m * t) for a in e])
    geo._karte(np.array(pos), np.array(nrm), np.array(st), [0] * len(pos), stil)


def koje(y, n, zu=0., an=True):
    """Schlafkapsel in der Wand: Öffnung 2,2 x 1,05 m ab Höhe y, Nische bis z = -.95. zu: Vorhang 0 bis 1"""
    b, h, t = 2.2, 1.05, .95; I = dict(CREME, dichte=.9)
    flaeche((-b / 2, y, 0), (b / 2, y, 0), (b / 2, y, -t), (-b / 2, y, -t), **I); flaeche((b / 2, y + h, 0), (-b / 2, y + h, 0), (-b / 2, y + h, -t), (b / 2, y + h, -t), **I)
    flaeche((-b / 2, y, -t), (b / 2, y, -t), (b / 2, y + h, -t), (-b / 2, y + h, -t), **dict(HOLZ, dichte=.9))
    flaeche((-b / 2, y, 0), (-b / 2, y, -t), (-b / 2, y + h, -t), (-b / 2, y + h, 0), **I); flaeche((b / 2, y, -t), (b / 2, y, 0), (b / 2, y + h, 0), (b / 2, y + h, -t), **I)
    a = [(-b / 2, y + .16), (-b / 2 + .16, y), (b / 2 - .16, y), (b / 2, y + .16), (b / 2, y + h - .16), (b / 2 - .16, y + h), (-b / 2 + .16, y + h), (-b / 2, y + h - .16)]
    g = [(-1.29, y - .06), (-1.0, y - .11), (1.0, y - .11), (1.29, y - .06), (1.29, y + h + .06), (1.0, y + h + .11), (-1.0, y + h + .11), (-1.29, y + h + .06)]
    for i in range(8):
        j = (i + 1) % 8; prisma([a[i], a[j], g[j], g[i]], .1, .02, **(HELL if n % 2 else CREME))
    R = random.Random(n * 7 + 1); f = R.choice([STOFF, SENF, dict(STOFF, farbe='#6b3a34'), dict(STOFF, farbe='#4a5a48')])
    with lage(verschiebe(0, y, -.48)):
        kasten((0, .09, 0), (2.12, .18, .86), .05, 'u', **dict(kind='weich', farbe='#a39d8f', rau=.9))
        s = 1 if n % 3 else -1
        with lage(verschiebe(s * .78, .17, 0), drehe('y', R.uniform(70, 110)), drehe('z', R.uniform(-6, 6))):
            kissen()
        with lage(verschiebe(-s * .32, .18, .02)):
            decke_stoff(1.35, .84, f, n, .07)
        kasten((s * .3, h - .06, -.38), (.9, .05, .08), .012, **DUNKEL); kasten((s * .3, h - .09, -.36), (.8, .02, .05), .005, **(LICHT(WARM, 9) if an else HELL))
        kasten((-s * .5, .72, -.4), (.8, .03, .14), .008, **HOLZ)
        for k in range(R.randint(2, 5)):
            kasten((-s * .5 - .3 + k * .09, .81, -.4), (.05, .15, .11), .004, **dict(kind='weich', farbe=R.choice(['#6b2f28', '#2f4a57', '#a08a55', '#3c4a36', '#c4bba6']), rau=.8))
    if zu > 0:
        w = b * zu; m = 16; p = [(-b / 2 + w * k / m, -.05 + .035 * math.sin(k * 1.9)) for k in range(m + 1)]
        for k in range(m):
            (x0, z0), (x1, z1) = p[k], p[k + 1]; flaeche((x0, y + .04, z0), (x1, y + .04, z1), (x1, y + h - .03, z1), (x0, y + h - .03, z0), **dict(f, dichte=.6))
    kleber('klein%d' % (n % 3 + 1), .95, y + h + .055, .22, .055, .1015)


def feld_kojen(n, zu=(0., 0.), an=(True, True)):
    """Zwei Schlafkapseln übereinander mit Leiter"""
    kasten((0, .16, .04), (2.58, .32, .1), .012, 'h', **DUNKEL); koje(.42, n, zu[0], an[0]); koje(1.68, n + 1, zu[1], an[1])
    kasten((0, 1.575, .05), (2.58, .06, .1), .01, 'h', **DUNKEL); kasten((0, 2.87, .05), (2.58, .1, .1), .01, 'h', **DUNKEL)
    for s in (-.17, .17):
        schlauch([(.72 + s, .3, .2), (.72 + s, 2.6, .2)], .018, 8, **STAHL)
    for y in np.arange(.5, 2.6, .3):
        schlauch([(.55, y, .2), (.89, y, .2)], .014, 6, **STAHL)
    block(0, -.3, 2.6, .8, 9)


def feld_holz(lampe=True, bild=None, n=0):
    """Wohnliche Wand: Polster unten, Holzlamellen oben"""
    kasten((0, .2, .04), (2.58, .4, .1), .012, 'h', **DUNKEL)
    for i in range(3):
        kasten((-.86 + i * .86, .78, .04), (.83, .7, .1), .045, 'h', **dict(SENF if n % 2 == 0 else STOFF))
    kasten((0, 1.2, .07), (2.58, .07, .14), .012, 'h', **HOLZ)
    for i in range(13):
        kasten((-1.2 + i * .2, 1.98, .03), (.15, 1.42, .05), .008, 'h', **dict(HOLZ, farbe=tuple(v * f for v, f in zip(hexfarbe('#684a33'), [random.uniform(.75, 1.1)] * 3))))
    kasten((0, 2.77, .06), (2.58, .1, .12), .012, 'h', **CREME)
    if bild:
        kasten((.0, 1.95, .06), (.98, .76, .04), .008, 'h', **DUNKEL); kleber(bild, 0, 1.95, .9, .68, .081)
    if lampe:
        kasten((-.8, 2.2, .1), (.12, .3, .12), .02, 'h', **DUNKEL); kasten((-.8, 2.38, .13), (.09, .05, .08), .01, **LICHT(WARM, 14)); kasten((-.8, 2.02, .13), (.09, .05, .08), .01, **LICHT(WARM, 14))


def feld_kabinentuer(schild, licht=ROT, offen=False, n=0):
    """Schmale Kabinentür; offen: Loch von 1,3 x 2,15 m, Blatt steckt in der Wand"""
    b, h = 1.3 if offen else 1.0, 2.15
    for s in (-1, 1):
        x = s * (b / 2 + .12 + (1.29 - b / 2 - .12) / 2); w = 1.29 - b / 2 - .12
        kasten((x, .2, .05), (w, .4, .1), .012, 'h', **DUNKEL); kasten((x, 1.3, .04), (w, 1.7, .08), .014, 'h', **CREME); kasten((x, 1.3, .085), (w - .16, 1.4, .014), .006, 'h', **CREME)
    kasten((0, 2.6, .04), (2.58, .5, .08), .014, 'h', **HOLZ)
    for s in (-1, 1):
        kasten((s * (b / 2 + .05), h / 2, .02), (.14, h + .1, .24), .02, **GRAU)
    kasten((0, h + .1, .02), (b + .24, .16, .24), .02, **GRAU)
    kasten((0, h + .1, .145), (.5, .05, .02), .006, 'h', **LICHT(licht, 6))
    kleber(schild, s * (b / 2 + .34), 1.72, .34, .17, .0935)
    kasten((s * (b / 2 + .34), 1.35, .1), (.12, .18, .04), .01, 'h', **DUNKEL); kasten((s * (b / 2 + .34), 1.38, .122), (.07, .05, .01), .003, 'h', **LICHT(licht, 4))
    if offen:
        for q in (-1, 1):
            block(q * (b / 2 + .325), 0, .65, .5, 9)
    else:
        kasten((0, h / 2, -.04), (b, h, .06), .012, 'h', **(CREME if n % 2 else HELL)); kasten((0, 1.55, 0), (.34, .5, .04), .015, 'h', **DUNKEL); kasten((0, 1.55, .022), (.26, .42, .01), .01, 'h', kind='lack', farbe='#0d1216', rau=.08)
        kasten((0, .7, 0), (.8, .8, .03), .012, 'h', **(CREME if n % 2 else HELL)); kasten((-.36, 1.1, .03), (.05, .3, .05), .012, 'h', **ORANGE)


def feld_schott(name):
    """Lüftungsschacht am Boden mit Klappe. raum.beweglich[name] fährt die Klappe um .92 m nach unten zu"""
    b, h = 1.3, .9
    for s in (-1, 1):
        flaeche(*[(s * b / 2, .12, 0), (s * b / 2, .12, -1.3), (s * b / 2, .12 + h, -1.3), (s * b / 2, .12 + h, 0)][::-s], **dict(EISEN, dichte=.6))
    flaeche((-b / 2, .12, 0), (b / 2, .12, 0), (b / 2, .12, -1.3), (-b / 2, .12, -1.3), **dict(EISEN, dichte=.6)); flaeche((b / 2, .12 + h, 0), (-b / 2, .12 + h, 0), (-b / 2, .12 + h, -1.3), (b / 2, .12 + h, -1.3), **dict(EISEN, dichte=.6))
    flaeche((-b / 2, .12, -1.3), (b / 2, .12, -1.3), (b / 2, .12 + h, -1.3), (-b / 2, .12 + h, -1.3), **dict(DUNKEL, farbe='#050607', dichte=.4))
    kasten((0, .05, .06), (2.58, .13, .14), .02, 'h', **DUNKEL)
    for s in (-1, 1):
        kasten((s * (b / 2 + .32), .62, .05), (.64, 1.2, .1), .02, 'h', **GRAU); kasten((s * (b / 2 + .07), 1.05, .13), (.1, 1.95, .08), .015, 'h', **STAHL); kleber('streifen', s * (b / 2 + .4), .62, 1.1, .1, .1015, 90)
    kasten((0, 1.66, .02), (2.58, 1.2, .06), .015, 'h', **HELL); kasten((0, 2.6, .05), (2.58, .6, .1), .015, 'h', **GRAU)
    with beweglich(name, (0, -.92, 0)):
        kasten((0, 1.52, .11), (b + .06, .94, .05), .012, **ORANGE)
        for k in range(5):
            kasten((0, 1.18 + k * .17, .145), (b - .1, .07, .03), .01, 'h', **dict(ORANGE, farbe='#a8461a'))
    with lage(verschiebe(.96, 1.42, .1)), beweglich(name + '_rad', punkt=(0, 0, 0)):
        with lage(drehe('x', 90)):
            dreh([(0, -.02), (.04, -.02), (.04, .1), (0, .12)], 12, 50, **EISEN); schlauch([(.17 * math.cos(a), .09, .17 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 23)], .016, 7, **dict(ORANGE, farbe='#b32a16'))
            for a in (0, 120, 240):
                with lage(drehe('y', a)):
                    kasten((.09, .09, 0), (.16, .016, .024), .004, **dict(ORANGE, farbe='#b32a16'))
    kasten((-.95, 1.9, .06), (.26, .12, .04), .01, 'h', **DUNKEL); kasten((-.95, 1.9, .085), (.2, .05, .01), .004, 'h', **LICHT(ROT, 7, 1))
    block(0, -.2, 2.6, .5, 9)


# ------------------------------------------------------------------ Nebenräume hinter einer Wand
def nebenraum(feld, b, t, h=2.5, tb=1.1, th=2.15, schild=None, front=None, innen=None, boden=None, licht=WEISS, em=12, grp=0, hoch=FELDHOCH, lampe=(0, 0)):
    """Begehbarer Raum hinter einem Wandfeld (Koordinatensystem der Wand). Das Feld ist feld m breit und bringt seine Vorderseite mit offener Schiebetür mit.
    Innen b breit, t tief, von z = -.2 bis -.2 - t. Die Halle darf an dieser Stelle weder Rückwand noch Hindernis haben."""
    f = front or HELL; i = dict(innen or HELL, dichte=.8)
    for s in (-1, 1):
        w = (feld - tb) / 2 - .1; x = s * (tb / 2 + .1 + w / 2)
        kasten((x, hoch / 2, -.06), (w, hoch, .24), .014, 'uh', **DUNKEL)
        kasten((x, .3, .075), (w - .03, .5, .05), .014, 'h', **DUNKEL); kasten((x, 1.42, .07), (w - .03, 1.6, .05), .014, 'h', **f); kasten((x, hoch - .33, .07), (w - .03, .5, .05), .014, 'h', **GRAU)
        kasten((s * (tb / 2 + .05), th / 2, -.06), (.14, th, .36), .02, 'u', **GRAU); kasten((s * (tb / 2 - .012), th / 2, .02), (.03, th, .2), .006, 'u', **dict(ORANGE, farbe='#b8862a'))
        block(s * (tb / 2 + (feld - tb) / 4), -.06, (feld - tb) / 2, .34, 9)
    kasten((0, (th + hoch) / 2 + .05, -.06), (tb + .22, hoch - th - .1, .24), .014, 'h', **DUNKEL); kasten((0, th + .06, -.06), (tb + .24, .13, .36), .02, **GRAU); kasten((0, th + .06, .13), (tb * .6, .04, .02), .006, 'h', **LICHT(licht, 6))
    if schild:
        n, v = schild if isinstance(schild, tuple) else (schild, 2); b_ = min(1.2, .4 * v); kleber(n, 0, (th + hoch) / 2 + .06, b_, b_ / v, .0605)      # Name, Breite zu Höhe
    with lage(verschiebe(-tb / 2 - .02, 0, -.06)):          # Türblatt, fast ganz in der Wand verschwunden
        kasten((.05, th / 2, 0), (.14, th - .02, .06), .012, 'l', **f); kasten((.1, 1.1, 0), (.03, .4, .09), .01, **DUNKEL)
    z0, z1 = -.18, -.2 - t; p = b / 2
    flaeche((-p, .005, z0), (p, .005, z0), (p, .005, z1), (-p, .005, z1), **(boden or PLATTE)); flaeche((-tb / 2, .005, .12), (tb / 2, .005, .12), (tb / 2, .005, z0), (-tb / 2, .005, z0), **dict(EISEN, dichte=.8))
    flaeche((p, h, z0), (-p, h, z0), (-p, h, z1), (p, h, z1), **dict(GRAU, dichte=.6)); flaeche((-p, 0, z1), (p, 0, z1), (p, h, z1), (-p, h, z1), **i)
    flaeche((-p, 0, z0), (-p, 0, z1), (-p, h, z1), (-p, h, z0), **i); flaeche((p, 0, z1), (p, 0, z0), (p, h, z0), (p, h, z1), **i)
    for a, c, u, o in ((-p, -tb / 2 - .1, 0, h), (tb / 2 + .1, p, 0, h), (-tb / 2 - .1, tb / 2 + .1, th + .05, h)):
        if c > a:
            flaeche((c, u, z0), (a, u, z0), (a, o, z0), (c, o, z0), **i)
    for s in (-1, 1):                                       # Sockelleiste und Eckprofile
        kasten((s * (p - .02), .08, (z0 + z1) / 2), (.04, .16, t), .008, **DUNKEL); kasten((s * (p - .04), h / 2, z1 + .04), (.08, h, .08), .012, 'ou', **GRAU)
    kasten((0, .08, z1 + .02), (b, .16, .04), .008, **DUNKEL)
    lx, lz = lampe; m = (z0 + z1) / 2 + lz
    kasten((lx, h - .03, m), (.34, .06, min(1.2, t - .6)), .012, 'o', **DUNKEL); kasten((lx, h - .065, m), (.22, .02, min(1.1, t - .7)), .005, 'o', **LICHT(licht, em, grp))
    for s in (-1, 1):
        block(s * (p + .15), (z0 + z1) / 2, .3, t + .4, 9)
    block(0, z1 - .15, b + .6, .3, 9)
    ort = welt([(lx, h - .1, m)])[0]
    return dict(art='POINT', ort=tuple(float(v) for v in ort), ziel=(float(ort[0]), 0, float(ort[2]) + .01), grp=grp, shadow_soft_size=.12)


def bett_schmal(l=2.0, stoff='#6f7b80', kopf=1):
    """Einfaches Bett, Länge entlang x, Wandseite bei z = 0"""
    kasten((0, .2, .46), (l + .06, .4, .92), .02, 'u', **dict(GRAU, farbe='#5c666a')); kasten((0, .47, .46), (l, .15, .86), .05, 'u', **dict(kind='weich', farbe='#a39d8f', rau=.9))
    kasten((-kopf * .22, .55, .47), (l - .5, .06, .9), .025, 'u', **dict(kind='weich', farbe=stoff, rau=.9))
    with lage(verschiebe(kopf * (l / 2 - .3), .53, .46), drehe('y', 90 + 6 * kopf)):
        kissen(.6, .38)
    block(0, .46, l + .06, .92, .7)


def tisch_schmal(b=1.4, t=.6, h=.76, platte=None):
    """Tischplatte mit Wangen an der Wand (z = 0)"""
    kasten((0, h, t / 2), (b, .045, t), .012, **(platte or STAHL))
    for s in (-1, 1):
        kasten((s * (b / 2 - .04), h / 2 - .02, t / 2), (.05, h - .04, t - .06), .01, 'u', **DUNKEL)
    block(0, t / 2, b, t, h)


def feld_werkbank():
    """Werkbank mit Schraubstock, Lochwand und Arbeitslicht"""
    sockel(); kasten((0, 1.72, .05), (2.5, 1.5, .06), .014, 'h', **dict(GRAU, farbe='#4b565b'))
    kasten((0, .88, .42), (2.5, .07, .8), .014, **dict(kind='lack', farbe='#7a5a36', rau=.7)); kasten((0, .83, .42), (2.4, .05, .72), .01, **DUNKEL)
    for x in (-1.15, 1.15):
        kasten((x, .42, .42), (.08, .82, .7), .012, 'u', **DUNKEL)
    for k in range(3):
        kasten((.62, .22 + k * .22, .42), (.9, .2, .66), .012, **ORANGE); kasten((.62, .25 + k * .22, .765), (.3, .025, .03), .006, 'h', **STAHL)
    for k, x in enumerate((-1.05, -.88, -.72, -.55, -.38)):     # Schraubenschlüssel nach Größe
        l = .42 - k * .05; kasten((x, 1.95 - l / 2, .095), (.03, l, .014), .005, 'h', **BLANK); kasten((x, 1.95, .095), (.07, .07, .018), .012, 'h', **BLANK); kasten((x, 1.95 - l, .095), (.06, .06, .018), .012, 'h', **BLANK)
    for x, w in ((-.1, 8), (.12, -5)):                          # Hämmer
        with lage(verschiebe(x, 1.78, .1), drehe('z', w)):
            schlauch([(0, -.26, 0), (0, .14, 0)], .014, 8, **ORANGE); kasten((0, .16, 0), (.15, .05, .05), .01, **EISEN)
    schlauch([(.62 + .17 * math.cos(a), 1.8 + .17 * math.sin(a), .11 + .012 * a / 3) for a in np.linspace(0, 12.4, 44)], .013, 6, **dict(GUMMI, farbe='#7a2f16'))
    kasten((1.02, 1.8, .11), (.2, .5, .07), .012, 'h', **HELL); kleber('warnung', 1.02, 1.9, .16, .08, .1455)
    with lage(verschiebe(-.85, .915, .6)):                      # Schraubstock
        kasten((0, .04, 0), (.2, .08, .2), .02, 'u', **EISEN); kasten((0, .15, -.06), (.22, .16, .06), .012, **PETROL_); kasten((0, .15, .06), (.22, .16, .05), .012, **PETROL_); schlauch([(0, .12, .02), (0, .12, .24)], .018, 8, enden=True, **BLANK); schlauch([(-.1, .12, .22), (.1, .12, .22)], .008, 6, enden=True, **BLANK)
    with lage(verschiebe(.1, .915, .42), drehe('y', 12)):       # zerlegtes Funkgerät
        kasten((0, .05, 0), (.34, .1, .22), .015, **OLIV_); kasten((.05, .105, .02), (.16, .012, .12), .004, **DUNKEL)
        for k in range(3):
            kasten((-.12, .11, -.06 + k * .05), (.03, .02, .03), .006, **LICHT(ROT if k == 1 else BERNSTEIN, 2.5))
        schlauch([(.17, .05, 0), (.32, .02, .1), (.44, .01, -.02), (.52, .01, .12)], .007, 5, 5, **KUPFER)
    for x, z in ((.6, .3), (.72, .52), (.9, .36)):
        with lage(verschiebe(x, .915, z)):
            dreh([(0, 0), (.045, 0), (.045, .09), (.02, .11), (0, .11)], 12, 40, **STAHL)
    kasten((0, 2.56, .3), (1.9, .05, .16), .012, **DUNKEL); kasten((0, 2.53, .3), (1.8, .015, .1), .004, **LICHT(WARM_, 20))
    for x in (-.8, .8):
        schlauch([(x, 2.58, .08), (x, 2.58, .28)], .012, 6, **EISEN)
    block(0, .4, 2.6, .85, 1.0)


PETROL_ = dict(kind='lack', farbe='#3f5c60', rau=.5); OLIV_ = dict(kind='lack', farbe='#59604a', rau=.55); WARM_ = '#ffd9a0'


def feld_loch(b=1.9, h=3.3):
    """Herausgerissene Verkleidung am Boden, dahinter kriecht es"""
    flaeche((-b / 2, .95, 0), (b / 2, .95, 0), (b / 2, h, 0), (-b / 2, h, 0), **dict(DUNKEL, farbe='#23282b', dichte=.7)); D = dict(DUNKEL, farbe='#0a0c0d', dichte=.4)
    for s in (-1, 1):
        kasten((s * (b / 4 + .28), .47, 0), (b / 2 - .56, .98, .08), .012, 'uh', **GRAU)
        flaeche(*[(s * .56, 0, 0), (s * .56, 0, -1.2), (s * .56, .96, -1.2), (s * .56, .96, 0)][::-s], **D)
    flaeche((-.56, 0, -1.2), (.56, 0, -1.2), (.56, .96, -1.2), (-.56, .96, -1.2), **D); flaeche((-.56, .96, -1.2), (.56, .96, -1.2), (.56, .96, 0), (-.56, .96, 0), **D); flaeche((-.56, 0, 0), (.56, 0, 0), (.56, 0, -1.2), (-.56, 0, -1.2), **D)
    kasten((0, 1.9, .03), (b - .04, 1.7, .05), .014, 'h', **GRAU); kleber('krallen', .1, 1.35, .8, .8, .057, 170)
    with lage(verschiebe(.3, .03, .5), drehe('y', 28), drehe('x', 82)):
        kasten((0, 0, 0), (1.0, .8, .03), .01, **GRAU)
    for k in range(7):                          # umgebogene Kante und Harz
        a = -.5 + k * .165; schlauch([(a, .97, .02), (a + .02, .9, .09), (a - .02, .8 + .06 * (k % 3), .1)], [.03, .018, .004], 6, 2, **HARZ)
    with lage(verschiebe(0, .5, .02)):
        for k in range(4):
            ranke((-.62 + k * .41, .5, .04), (random.uniform(-.6, .6), 1, 0), random.uniform(.45, .8), .04, 1)
