"""Reaktor: heiße Halle um den Reaktorkern, Leitstand hinter Glas, drei Kühlklappen, drei Brennstabgestelle."""
import math
import random
import numpy as np
import geo
from geo import *
from bauteile import *

random.seed(99)
HB, HOCH, B = 10.4, 9.2, 2.6
KX, KZ, GR = 0., -1.3, 3.9              # Kernmitte, halbe Weite der Grube
TIEF = -3.2
PETROL = dict(kind='lack', farbe='#3f5c60', rau=.5)
HITZE = '#ff8a3a'
DUNKELWAND = dict(DUNKEL, farbe='#1c2024', dichte=.35)
GLUT = '#ff6a20'
LEIT = (6.5, 10.4, -3.9, 3.9)           # Leitstand x0 x1 z0 z1


def T(f, *a, **k):
    return lambda: f(*a, **k)


def oben(n):
    """Wand über den Feldern"""
    h = HOCH - 3.05
    for j in range(3):
        y = 3.05 + (j + .5) * h / 3; a = (n + 2 * j) % 4; d = dict(dichte=.6)
        if a == 0:
            paneel(0, y, 2.2, h / 3 - .08, 0, .1, einzug=.2, **dict(PETROL, **d))
        elif a == 1:
            for s in (-1, 1):
                paneel(s * .56, y, 1.08, h / 3 - .08, 0, .08, einzug=.13, **dict(GRAU, **d))
        elif a == 2:
            kasten((0, y, .01), (2.2, h / 3 - .1, .04), .01, 'h', **DUNKEL); lamellen(0, y, 1.8, h / 3 - .35, 8, .03)
        else:
            paneel(0, y, 2.2, h / 3 - .08, 0, .08, einzug=.16, **dict(HELL, farbe='#8f979a', **d))


def feld_kuehlung(n):
    """Kühlklappe: dickes Rohr mit Klappengehäuse und Hebel. raum.beweglich['kuehlung<n>'] kippt um die Querachse"""
    kasten((0, 1.5, .02), (2.5, 2.9, .05), .012, 'h', **DUNKEL); P = dict(PETROL, farbe='#4c7076')
    schlauch([(-.55, 0, .42), (-.55, 1.0, .42), (-.55, 3.4, .42)], .27, 20, **P); schlauch([(.55, 0, .42), (.55, 3.4, .42)], .27, 20, **dict(ORANGE, farbe='#9c4a20'))
    for x in (-.55, .55):
        for y in (.3, 2.45, 3.0):
            with lage(verschiebe(x, y, .42)):
                dreh([(.27, -.07), (.36, -.07), (.36, -.01), (.35, 0), (.36, .01), (.36, .07), (.27, .07)], 20, **EISEN)
                for a in range(0, 360, 45):
                    with lage(drehe('y', a), verschiebe(.315, .07, 0), drehe('x', -90)):
                        schraube(0, 0, 0, .02)
    kasten((0, 1.45, .46), (1.75, .95, .74), .06, 'h', **dict(HELL)); kasten((0, 1.45, .835), (1.5, .72, .03), .02, 'h', **DUNKEL)
    kleber('kreis%d' % n, -.42, 1.45, .56, .56, .8515); kasten((.02, 1.45, .85), (.06, .56, .03), .008, 'h', **EISEN)
    for k in range(5):
        kasten((.36, 1.22 + k * .1, .85), (.3, .05, .015), .004, 'h', **LICHT(ROT if k > 2 else BERNSTEIN, 5 if k < 4 else .6))
    with lage(verschiebe(.72, 1.45, .86)), beweglich(f'kuehlung{n}', punkt=(0, 0, 0)):
        with lage(drehe('z', 90)):
            dreh([(0, -.06), (.07, -.06), (.07, .06), (0, .06)], 14, 30, **STAHL)
        schlauch([(0, 0, 0), (0, .2, .1), (0, .5, .16)], .026, 8, 3, **STAHL); kasten((0, .56, .17), (.3, .07, .07), .03, **dict(ORANGE, farbe='#b32a16'))
    kleber('streifen', 0, 1.115, 1.4, .07, .8515); block(0, .3, 1.9, 1.1, 3)


def gestell(n):
    """Brennstabgestell mit drei Stäben, der mittlere ist raum.beweglich['stab<n>']"""
    kasten((0, .1, 0), (1.5, .2, .8), .03, 'u', **DUNKEL); kasten((0, 1.0, -.3), (1.5, 1.7, .1), .02, **PETROL)
    for y in (.55, 1.5):
        kasten((0, y, -.05), (1.5, .08, .5), .02, **GELB)
    for s in (-1, 1):
        kasten((s * .72, .95, -.05), (.08, 1.6, .5), .02, **GRAU)
    def stab(x):
        with lage(verschiebe(x, .2, 0)):
            dreh([(0, 0), (.09, 0), (.1, .04), (.1, .2), (.075, .24)], 16, 30, **STAHL); dreh([(.075, .24), (.075, 1.0)], 16, 30, **LICHT('#5fe0ff', 5)); dreh([(.075, 1.0), (.1, 1.04), (.1, 1.4), (.05, 1.46), (0, 1.46)], 16, 30, **BLANK)
            for k in range(6):
                with lage(drehe('y', k * 60)):
                    kasten((.085, .62, 0), (.014, .78, .02), .004, **EISEN)
            schlauch([(-.05, 1.45, 0), (-.05, 1.56, 0), (.05, 1.56, 0), (.05, 1.45, 0)], .014, 7, **ORANGE)
    stab(-.45); stab(.45)
    with beweglich(f'stab{n}', (0, 1.6, 0)):
        stab(0)
    kleber('strahlung', 0, 1.72, .3, .3, -.2485); block(0, 0, 1.6, .9, 1.8)


def huelle():
    def seite(x, z, nach, felder):
        for i, f in enumerate(felder):
            with lage(wandrahmen(x, z, nach), verschiebe((i + .5) * B, 0, 0)):
                flaeche((-B / 2, -.05, 0), (B / 2, -.05, 0), (B / 2, HOCH, 0), (-B / 2, HOCH, 0), **DUNKELWAND); block(0, -.2, B, .5, 12)
                if f:
                    f()
                oben(i + 2 * (nach[0] == '+'))
            with lage(wandrahmen(x, z, nach), verschiebe(i * B, 0, 0)):
                if nach != '-x' or i not in (3, 4, 5):      # hinter dem Leitstand keine Pfeiler
                    hallenstuetze(HOCH, .7 if i in (2, 6) else 0, .5)
                    block(0, .25, .5, .7, 12)
    seite(-HB, HB, '+x', [feld_glatt, T(feld_kuehlung, 3), feld_werkbank, feld_offen, feld_server, feld_rohre, T(feld_kuehlung, 1), feld_glatt])
    seite(HB, -HB, '-x', [feld_glatt, feld_tanks, None, None, None, None, feld_rohre, feld_glatt])
    for z, nach, name, li, re in ((HB, '-z', 'eingang', [feld_rohre, feld_glatt], [feld_glatt, feld_tanks]), (-HB, '+z', 'ausgang', [feld_server, feld_glatt], [T(feld_kuehlung, 2), feld_glatt])):
        with lage(wandrahmen(0, z, nach)):
            wand_mit_loch(-HB, HB, HOCH, -1.4, 1.4, 2.8, **DUNKELWAND); tuer(name, 2.4, 2.75, licht=BERNSTEIN, krallen=name == 'ausgang')
            for s, fs in ((-1, li), (1, re)):
                for j, x in enumerate((3.9, 6.5)):
                    with lage(verschiebe(s * x, 0, 0)):
                        fs[j](); oben(j + (s > 0) * 2)
                with lage(verschiebe(s * 9.1, 0, 0)):
                    feld_glatt(); oben(3)
                for x in (2.45, 5.2, 7.8):
                    with lage(verschiebe(s * x, 0, 0)):
                        hallenstuetze(HOCH, 1 if x < 3 else 0, .45)
                block(s * (1.62 + (HB - 1.62) / 2), 0, HB - 1.62, .6, 12)
            paneel(0, 6.0, 4.2, 5.0, .02, .1, einzug=.25, **PETROL)
            if name == 'eingang':
                kleber('reaktor', 0, 6.4, 3.4, .85, .1385)
            kasten((0, 3.42, .2), (2.2, .1, .1), .02, 'h', **LICHT(BERNSTEIN, 9))
    # Decke mit strahlenförmigen Trägern
    for i in range(8):
        with lage(verschiebe(-HB + (i + .5) * B, HOCH, 0), drehe('x', 90)):
            for a in (-HB / 2, HB / 2):
                with lage(verschiebe(0, a, 0)):
                    wellwand(B, HB, .07, .52, y=-HB / 2, **dict(GRAU, farbe='#2f383d', dichte=.3))
    for k in range(12):
        a = k * math.pi / 6 + math.pi / 12; r = min(HB / max(abs(math.cos(a)), 1e-6), (HB + KZ * math.copysign(1, -math.sin(a)) * -1) / max(abs(math.sin(a)), 1e-6)) - .2; l = r - 1.9
        with lage(verschiebe(KX + math.cos(a) * (1.9 + l / 2), HOCH - .4, KZ + math.sin(a) * (1.9 + l / 2)), drehe('y', -math.degrees(a))):
            ibalken(l, .55, .3, dichte=.35)


def kern():
    """Reaktorsäule: das leuchtende Innere kommt im Spiel dazu, hier stehen Ringe, Rippen und Sockel"""
    with lage(verschiebe(KX, 0, KZ)):
        dreh([(0, TIEF), (2.3, TIEF), (2.3, TIEF + .5), (1.9, TIEF + .8), (1.75, -.4), (1.95, -.2), (1.95, .25), (1.6, .45), (1.25, .5), (1.05, .5)], 36, 30, **PETROL)
        dreh([(1.05, 6.2), (1.3, 6.2), (1.65, 6.5), (1.65, 7.1), (1.95, 7.3), (1.95, 8.2), (1.5, HOCH), (0, HOCH)], 36, 30, **PETROL)
        for y, r, d in ((.95, 1.32, .14), (2.35, 1.42, .2), (3.75, 1.42, .2), (5.6, 1.32, .14)):       # Magnetringe
            schlauch([(r * math.cos(a), y, r * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 41)], d, 12, **(KUPFER if d > .15 else STAHL))
            if d > .15:
                for k in range(12):
                    with lage(drehe('y', k * 30 + 15), verschiebe(r, y, 0)):
                        kasten((0, 0, 0), (.5, .5, .16), .04, **DUNKEL); kasten((.25, 0, 0), (.02, .1, .06), .005, **LICHT(CYAN, 6, 1))
        for k in range(6):
            with lage(drehe('y', k * 60)):
                prisma([(1.18, .4), (1.5, .4), (1.62, 1.2), (1.5, 2.0), (1.5, 4.6), (1.62, 5.4), (1.5, 6.3), (1.18, 6.3), (1.18, 5.4), (1.26, 4.6), (1.26, 2.0), (1.18, 1.2)], .2, .025, hinten=True, **HELL)
                kasten((1.56, 1.4, .1), (.04, 1.1, .1), .01, **ORANGE)
        for k in range(8):                      # Leitungen vom Kopf in die Decke und zu den Wänden
            a = k * math.pi / 4 + .39; c, s = math.cos(a), math.sin(a); R = 7.5
            schlauch([(c * 1.8, 7.7, s * 1.8), (c * 2.9, 7.75, s * 2.9), (c * 4.0, 7.3, s * 4.0), (c * 5.6, 7.1, s * 5.6), (c * R, 7.4, s * R), (c * (R + .4), HOCH, s * (R + .4))], .2 if k % 2 else .13, 12, 5, **(dict(PETROL, farbe='#4c7076') if k % 2 else dict(ORANGE, farbe='#9c4a20')))
        block(0, 0, 4, 4, 9)


def grube():
    g = GR; F_ = dict(GRAU, farbe='#4a5459', dichte=.6)
    with lage(verschiebe(KX, 0, KZ)):
        for w in range(4):
            with lage(drehe('y', w * 90), verschiebe(0, 0, -g)):       # Wand schaut nach +z zur Mitte
                flaeche((-g, TIEF, 0), (g, TIEF, 0), (g, -.06, 0), (-g, -.06, 0), **F_)
                for x in np.arange(-3.25, 3.3, 1.3):
                    kasten((x, TIEF / 2 - .05, .05), (1.2, 2.7, .08), .02, 'h', **(PETROL if int(x * 10) % 2 else GRAU))
                    kasten((x, -.55, .1), (.7, .07, .03), .01, 'h', **LICHT(GLUT, 9))
                for y, r in ((-1.2, .16), (-1.7, .1)):
                    schlauch([(-g + .1, y, .3), (g - .1, y, .3)], r, 12, **(STAHL if r > .12 else KUPFER))
                kasten((0, -.02, .1), (2 * g, .1, .32), .02, **GELB)
                gelaender_an((-g, 0, -.12), (0, 0, -.12)); gelaender_an((0, 0, -.12), (g, 0, -.12))
                block(0, -.12, 2 * g + .2, .2, 1.05)
        flaeche((-g, TIEF, g), (g, TIEF, g), (g, TIEF, -g), (-g, TIEF, -g), **dict(DUNKEL, dichte=.3))
        for w in range(4):                      # Stege vom Rand zum Kern
            with lage(drehe('y', w * 90 + 45)):
                kasten((3.2, -.35, 0), (3.6, .16, .3), .02, **GRAU); schlauch([(1.7, -.7, .1), (5.0, -.7, .1)], .1, 10, **KUPFER)


def leitstand():
    """Eddas Leitstand hinter Glas, nicht betretbar"""
    x0, x1, z0, z1 = LEIT; l = z1 - z0; h = 3.4
    with lage(wandrahmen(x0, 0, '-x')):
        for x in (-l / 2 + .1, -l / 6, l / 6, l / 2 - .1):
            kasten((x, h / 2, -.12), (.2, h, .3), .03, **PETROL)
        kasten((0, .45, -.12), (l, .9, .24), .03, **PETROL); kasten((0, .93, -.12), (l, .08, .36), .02, **STAHL); kasten((0, h - .3, -.12), (l, .6, .3), .03, **PETROL)
        kleber('leitstand', 0, h - .3, 1.9, .475, .0325); kleber('streifen', 0, .3, l - .4, .2, .0025)
        for x in (-2.6, 0, 2.6):
            paneel(x, .52, 2.1, .56, 0, .04, **GRAU)
        block(0, -.12, l, .4, 9)
    for z, nach in ((z0, '-z'), (z1, '+z')):      # Seitenwände, außen und innen
        with lage(wandrahmen((x0 + x1) / 2, z, nach)):
            kasten((0, h / 2, -.1), (x1 - x0, h, .2), .02, **PETROL); feld_glatt() if nach == '+z' else feld_offen(); block(0, -.1, x1 - x0, .3, 9)
    kasten(((x0 + x1) / 2, h + .06, 0), (x1 - x0 + .2, .14, l + .3), .03, **GRAU)
    flaeche((x0, .01, z1), (x1, .01, z1), (x1, .01, z0), (x0, .01, z0), **dict(PLATTE, dichte=.6))
    with lage(wandrahmen(x1 - .02, 0, '-x')):
        for x in (-2.6, 2.6):
            with lage(verschiebe(x, 0, 0)):
                feld_server()
        kasten((0, 1.6, .05), (2.5, 2.4, .06), .014, 'h', **GRAU); bildschirm('kernbild', 0, 1.95, 2.0, 1.0, .08, .05, em=1.4, farbe='#d08434')
    with lage(verschiebe(x0 + .75, 0, 0), drehe('y', -90)):
        kasten((0, .78, 0), (5.6, .08, .75), .02, **HELL)
        for x in (-2.6, 0, 2.6):
            kasten((x, .39, 0), (.1, .76, .6), .015, **DUNKEL)
        tastenfeld(-1.6, 0, 1, 1)
        for x, n in ((-1.7, 'alarm'), (1.7, 'welle')):
            with lage(verschiebe(x, 1.08, .1), drehe('y', 180)):
                bildschirm(n, 0, 0, .7, .35, 0, .05, em=1.2, farbe='#c23318' if n == 'alarm' else '#39a8c4'); kasten((0, 0, -.02), (.72, .38, .05), .015, **DUNKEL); kasten((0, -.24, -.02), (.1, .14, .05), .01, **EISEN)
        for k in range(12):
            with lage(verschiebe(random.uniform(-1.0, 1.0), .825, random.uniform(-.2, .2)), drehe('y', random.uniform(-40, 40))):
                kasten((0, 0, 0), (.2, .004, .27), 0, 'u', **dict(kind='weich', farbe='#c4bda8', rau=.9))
    with lage(verschiebe(8.6, 0, -1.4), drehe('y', 60)):
        stuhl()
    with lage(verschiebe(9.0, 0, 2.6), drehe('y', 85)):      # Edda schläft hier
        kasten((0, .06, 0), (.8, .12, 1.9), .04, 'u', **dict(kind='weich', farbe='#7f8a84', rau=.9))
        with lage(verschiebe(0, .1, .3), drehe('y', 90)):
            decke_stoff(1.2, .8, STOFF, 22)
    kasten(((x0 + x1) / 2, h - .08, 0), (.4, .06, 4), .02, **DUNKEL); kasten(((x0 + x1) / 2, h - .115, 0), (.3, .02, 3.8), .005, **LICHT(WARM, 11))


def pult():
    """Steuerpult mit Steckplätzen für die Brennstäbe und dem Steuerstab"""
    with lage(verschiebe(0, 0, 3.75)):
        kasten((0, .06, 0), (3.2, .12, 1.3), .03, 'u', **DUNKEL)
        with lage(verschiebe(-1.5, .12, -.45), drehe('y', 90), ):
            prisma([(-1.0, 0), (0.0, 0), (0, 1.02), (-.3, 1.02), (-1.0, .82)], 3.0, .02, hinten=True, **HELL)
        with lage(verschiebe(0, 1.045, .2), drehe('x', -74)):
            kasten((0, -.02, 0), (2.8, .5, .02), .008, 'h', **DUNKEL); tastenfeld(-1.05, 0, 7, 4); tastenfeld(1.05, 0, 7, 4)
            for k in range(3):                  # Steckplätze
                with lage(verschiebe(-.42 + k * .42, .02, .01), drehe('x', 90)):
                    dreh([(.1, 0), (.15, 0), (.15, .04), (.1, .04), (.1, 0)], 18, 30, **ORANGE); dreh([(0, .002), (.1, .002)], 18, **dict(DUNKEL, farbe='#05080a'))
                kasten((-.42 + k * .42, -.2, .015), (.16, .03, .012), .004, 'h', **LICHT(ROT, 5))
        with lage(verschiebe(0, 1.14, -.3)), beweglich('steuerstab', (0, .55, 0)):
            schlauch([(0, -.5, 0), (0, .32, 0)], .045, 12, **BLANK); schlauch([(-.22, .34, 0), (.22, .34, 0)], .035, 10, enden=True, **dict(ORANGE, farbe='#b32a16'))
            kasten((0, .32, 0), (.13, .13, .13), .02, **DUNKEL)
        with lage(verschiebe(0, 1.14, -.3)):
            dreh([(.05, 0), (.13, 0), (.11, .07), (.05, .07)], 18, 40, **STAHL)
        for s in (-1, 1):
            with lage(verschiebe(s * 1.0, 1.42, -.3), drehe('x', -8)):
                bildschirm('kernbild' if s < 0 else 'rumpf', 0, 0, .84, .42, 0, .05, em=1.3, farbe='#d08434'); kasten((0, 0, -.02), (.7, .34, .05), .015, **DUNKEL); kasten((0, -.28, -.02), (.1, .24, .05), .01, **EISEN)
        block(0, 0, 3.2, 1.4, 1.1)


def turbine():
    """Umwälzpumpe mit Schwungrad, dient als Deckung"""
    with lage(verschiebe(-7.0, 0, -.6)):
        kasten((0, .15, 0), (2.0, .3, 4.6), .04, 'u', **DUNKEL); kleber('streifen', 0, .15, 1.8, .2, 2.3015)
        with lage(verschiebe(0, 1.1, -.2), drehe('x', 90)):
            dreh([(0, -1.7), (.5, -1.7), (.8, -1.5), (.86, -1.2), (.86, .5), (.8, .6)], 30, 40, **PETROL); dreh([(.8, .6), (1.0, .6), (1.0, .82), (.8, .82)], 30, 30, **ORANGE); dreh([(.8, .82), (.6, 1.3), (.35, 1.5), (.35, 1.9), (0, 1.9)], 30, 40, **STAHL)
            for y in np.arange(-1.1, .5, .16):
                dreh([(.86, y), (.93, y), (.93, y + .05), (.86, y + .05)], 30, 30, **EISEN)
        for z in (-1.4, .6):
            kasten((0, .5, z), (1.5, .6, .3), .04, **GRAU)
        schlauch([(0, 1.9, -.9), (0, 2.6, -.9), (-.4, 3.0, -.9), (-3.0, 3.0, -.9)], .2, 14, 4, **dict(ORANGE, farbe='#9c4a20'))
        with lage(verschiebe(.75, 1.4, 1.5), drehe('y', 90)):
            kasten((0, 0, 0), (.7, .5, .2), .03, **HELL); kleber('mano', -.16, .06, .2, .2, .1015); kleber('mano', .16, .06, .2, .2, .1015); kasten((0, -.6, -.05), (.12, .9, .12), .02, **DUNKEL)
        block(0, 0, 2.1, 4.7, 2.1)


def kram():
    bodenplatten(-HB, HB, -HB, HB, 1.3, farbe=dict(PLATTE, farbe='#5d6365'), aus=lambda x, z: abs(x - KX) < GR and abs(z - KZ) < GR or x > LEIT[0] and LEIT[2] < z < LEIT[3])
    for n, x, z, w in ((1, -8.7, 8.6, 135), (2, 8.7, 8.4, 225), (3, 8.6, -8.6, 315)):
        with lage(verschiebe(x, 0, z), drehe('y', w)):
            gestell(n)
    with lage(drehe('x', -90)):
        for s, x, y, l, w in ((0, 0, -GR - KZ - .45, 7.9, 0), (0, 0, GR - KZ + .45, 7.9, 0), (0, -GR - .45, -KZ, 7.9, 90), (0, GR + .45, -KZ, 7.9, 90)):
            kleber('streifen', x, y, l, .22, .005, w, .9, True)
        for x, y, b, w in ((-3, -7, 3, 10), (6, -7, 2.8, 80), (-7, 6, 3, 200), (3, 7, 3, 140), (-7.5, -5.5, 3, 30)):
            kleber('russ', x, y, b, b * .9, .0055, w, .8, True)
        for x, y, b, w in ((2.6, -8.2, 1.8, 10), (-6, 7.2, 2.0, 130)):
            kleber('blut', x, y, b, b, .006, w, .9, True)
    # Große Rohre rund um die Halle
    for y, r, st in ((4.7, .34, dict(ORANGE, farbe='#9c4a20')), (5.6, .22, dict(PETROL, farbe='#4c7076')), (3.95, .1, KUPFER)):
        for s in (-1, 1):
            a = HB - .95 if r > .3 else HB - .75
            schlauch([(s * a, y, -a), (s * a, y, 0)], r, 18 if r > .2 else 10, **dict(st, dichte=.5)); schlauch([(s * a, y, 0), (s * a, y, a)], r, 18 if r > .2 else 10, **dict(st, dichte=.5))
            for q in (-1, 1):
                schlauch([(q * a, y, s * a), (0 if r < .3 else q * 2.4, y, s * a)], r, 18 if r > .2 else 10, **dict(st, dichte=.5))
            for z in np.arange(-9.1, 9.2, 2.6):
                with lage(verschiebe(s * a, y, z), drehe('x', 90)):
                    dreh([(r, -.05), (r + .05, -.05), (r + .05, .05), (r, .05)], 18 if r > .2 else 10, **dict(EISEN, dichte=.5))
    turbine()
    for x, z, w, f in ((-3.6, 8.2, 12, OLIV), (4.6, 7.0, -20, None), (-5.0, -7.6, 34, ORANGE), (4.8, -7.8, 8, None), (5.2, 5.4, 62, PETROL)):
        with lage(verschiebe(x, 0, z), drehe('y', w)):
            kiste(1.05, .85, .7, f); block(0, 0, 1.05, .7, .85)
    for x, z in ((-4.2, 6.9), (-4.7, 7.4), (6.0, 6.0)):
        with lage(verschiebe(x, 0, z)):
            tonne(dict(ORANGE, farbe='#a4551f')); block(0, 0, .6, .6, .88)
    schutt(120, (-9.4, 9.4, -9.4, 9.4), .08, lambda x, z: not (abs(x - KX) < GR + .2 and abs(z - KZ) < GR + .2) and not (x > LEIT[0] - .1 and LEIT[2] - .2 < z < LEIT[3] + .2))


def lampen():
    for x, z in LAMPEN:
        with lage(verschiebe(x, HOCH - .75, z)):
            schlauch([(0, 0, 0), (0, -1.5, 0)], .03, 6, **EISEN)
            with lage(verschiebe(0, -1.35, 0)):
                hallenlampe(26, 0, .5)


def befall():
    with lage(wandrahmen(-HB + .34, -9.1, '+x')):
        harzfleck(0, 3.6, 2.6, 13, 6, .4)
    with lage(wandrahmen(-6.5, -HB + .34, '+z')):
        harzfleck(.4, 4.6, 2.4, 12, 5, .4)
    with lage(verschiebe(-7.6, HOCH - .5, -7.6), drehe('x', 90)):
        harzfleck(0, 0, 2.8, 13, 6, .4)
    with lage(wandrahmen(HB - .34, 9.0, '-x')):
        harzfleck(-.4, 4.2, 2.0, 11, 4, .4)
    with lage(verschiebe(-8.6, 0, -8.2), drehe('x', -90)):
        harzfleck(0, 0, 1.6, 11, 4, .4)


def aufbauen():
    huelle(); kern(); grube(); leitstand(); pult(); lampen(); kram(); befall()


PUNKTE = dict(werkbank=[-9.7, 1.1, 3.9], start=[0, 0, 8.6], blick=0, scheibe=[6.35, 1.6, 0], kuehlung1=[-9.4, 1.5, -6.5], kuehlung2=[3.9, 1.5, -9.5], kuehlung3=[-9.4, 1.5, 6.5], stab1=[-8.5, 1.1, 8.4], stab2=[8.5, 1.1, 8.2], stab3=[8.4, 1.1, -8.4],
              steuerstab=[0, 1.3, 4.3], ausgang=[0, 1.4, -10.1], brut1=[-8.0, .1, -8.2], brut2=[7.4, .1, -6.4], brut3=[-5.6, .1, 5.4], brut4=[6.2, .1, 7.8], kern=[KX, 3.35, KZ], glas=[6.62, 1.86, 0], wasser=[KX, -2.1, KZ], edda=[7.6, 0, .2],
              dampf=[-10.2, 1.68, 1.0], schaechte=[[-10, 3.6, -9.1], [10, 4.2, 9.0], [-7.6, 8.7, -7.6]], wege=[[0, 7], [-5.0, 3.6], [-4.9, -3], [-3, -7.6], [3, -7.4], [5.2, -3], [5.2, 2.6], [3.6, 6]])
GRENZEN = [-10.2, 10.2, -12.9, 10.2]
BODEN = [[KX - GR, KX + GR, KZ - GR, KZ + GR, TIEF, TIEF, '']]
SPIEGEL = [[-HB, 0, -HB], [HB, HOCH, HB]]; SONDE = [-5, 2.6, 5]; LEITLICHT = [.0, .9, .2]; DUNST = [.066, .050, .038, .011]; BELICHTUNG = 2.0
def ring(y, e, r=1.7): return [dict(art='POINT', ort=(KX + r * math.cos(a), y, KZ + r * math.sin(a)), ziel=(KX, 0, KZ + .01), energy=e, grp=1, color=(.34, .8, 1), shadow_soft_size=.35) for a in (.8, 2.9, 5.0)]
LAMPEN = [(-6.6, 7.0), (6.4, 6.6), (-6.4, -6.6), (6.2, -7.0), (0, 7.6)]
LICHTER = ring(1.6, 520) + ring(4.7, 420) + [dict(art='AREA', ort=(KX + a * 3.3, TIEF + .5, KZ + b * 3.3), ziel=(KX + a * 3.2, 9, KZ + b * 3.2 + .01), shape='RECTANGLE', size=1.2, size_y=1.2, energy=330, color=(1, .4, .1)) for a in (-1, 1) for b in (-1, 1)]
LICHTER += [dict(art='SPOT', ort=(x, 6.3, z), ziel=(x, 0, z + .01), spot_size=1.6, spot_blend=.6, shadow_soft_size=.25, energy=2300, color=(1, .74, .46)) for x, z in LAMPEN]
LICHTER += [dict(art='AREA', ort=(8.45, 3.2, 0), ziel=(8.45, 0, .01), shape='RECTANGLE', size=.4, size_y=3.8, energy=170, color=(1, .84, .62)), dict(art='AREA', ort=(0, HOCH - .8, 6), ziel=(0, 0, 6.01), shape='RECTANGLE', size=16, size_y=6, energy=300, color=(1, .6, .35)), dict(art='AREA', ort=(0, HOCH - .8, -8), ziel=(0, 0, -7.99), shape='RECTANGLE', size=16, size_y=4, energy=220, color=(1, .6, .35))]
STRAHLEN = dict(achse='y', ebene=6.3, bereich=[6.3, 0], richtung=[0, -1, .02], farbe=[1, .74, .46], staerke=.03, felder=[[x - .5, x + .5, z - .5, z + .5] for x, z in LAMPEN])
