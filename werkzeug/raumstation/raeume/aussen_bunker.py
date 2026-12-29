"""Waffenlager der Wache Nyx: halb eingegrabener Bunker mit Panzertor, Wachturm, Zaun, Sandsäcken."""
from aussen import *

random.seed(37)
PUNKTE = dict(fest=FEST)
GRENZEN = [-24, 24, -24, 24]
B = dict(BETON, farbe='#6a706e')


def aufbauen():
    platte(-5, 5, 6, 18)
    for s in (-1, 1):                            # schräge Flanken
        with lage(verschiebe(0, 0, -8)):
            prisma([(s * 6, -.3), (s * 9.6, -.3), (s * 7.4, 4.1), (s * 6, 4.1)][::s], 14, .08, hinten=True, **dict(B, dichte=.35))
    kasten((0, 1.9, -1), (12.2, 4.4, 14), .08, 'u', **dict(B, dichte=.4)); kasten((0, 4.25, -1), (13.6, .5, 14.8), .2, 'u', **dict(B, dichte=.4)); kasten((0, 4.7, -1), (12.8, .5, 14), .24, 'u', **SCHNEEW)
    kasten((0, 2.3, 6.4), (9, 5.2, 1.4), .12, 'u', **B); block(0, -1, 18, 15.4, 5)
    with lage(wandrahmen(0, 7.1, '+z')):
        PUNKTE['tuer'] = eingang('sperr', b=2.4, h=2.7, breit=5.2, vor=.9)
        for s in (-1, 1):
            kleber('strahlung' if s < 0 else 'gefahr', s * 3.4, 2.2, 1.0, 1.0, .0015); kasten((s * 3.4, 3.7, .2), (.6, .34, .4), .05, **DUNKEL); kasten((s * 3.4, 3.7, .41), (.46, .22, .02), .006, **LICHT(ROT, 14, 1))
    for x, z in ((-4, -4), (3.6, 1), (3.0, -5.4)):  # Lüfter auf dem Dach
        with lage(verschiebe(x, 4.4, z)):
            dreh([(.5, 0), (.5, 1.1), (.8, 1.15), (.7, 1.5), (0, 1.6)], 18, 30, **GRAU)
    with lage(verschiebe(12, 0, 9)):             # Wachturm
        gitterturm(3.2, 7.2, 2.6, OLIV); kasten((0, 7.4, 0), (3.6, .3, 3.6), .05, **GRAU)
        for w in range(4):
            with lage(drehe('y', w * 90)):
                kasten((0, 8.0, 1.6), (3.3, 1.0, .12), .03, **OLIV); kasten((0, 8.95, 1.6), (3.0, .85, .05), .01, **(LICHT(WARM, 1.2, 1) if w == 3 else dict(kind='lack', farbe='#0b1116', rau=.08)))
                kasten((1.6, 8.6, 1.6), (.2, 2.3, .2), .03, **GRAU)
        kasten((0, 9.85, 0), (4.2, .25, 4.2), .06, **DUNKEL); kasten((0, 10.1, 0), (3.9, .34, 3.9), .16, 'u', **SCHNEEW)
        with lage(verschiebe(-1.4, 10.6, 1.4), drehe('y', -50), drehe('x', 18)):
            dreh_schein()
        for k in range(18):
            kasten((0, .3 + k * .4, 1.5 - .015 * k), (.6, .05, .06), .01, **STAHL)
        warnlicht(0, 10.2, 0)
    for x, z, l, w in ((-6.4, 12.6, 5, 20), (6.6, 14.8, 4, -30), (-3.6, 19.4, 4, 0)):      # Sandsäcke
        with lage(verschiebe(x, 0, z), drehe('y', w)):
            for r in range(3):
                for k in range(int(l / .72)):
                    kasten(((k + (r % 2) * .5) * .72 - l / 2 + .3, .16 + r * .26, random.uniform(-.04, .04)), (.76, .3, .46), .13, kind='weich', farbe=random.choice(['#7c745e', '#6f6955', '#857d66']), rau=.95, dichte=.5)
            block(0, 0, l, .7, .95)
    zaun([(4.4, 21), (18, 21), (21, 14), (21, -14), (12, -20), (-12, -20), (-21, -12), (-21, 14), (-16, 21), (-4.4, 21)], 2.8)
    with lage(verschiebe(-9.6, 0, 9.4), drehe('y', 70)):
        container(5.8, stil=OLIV, offen=True)
    laterne(-7, 17.5, 6, 160); laterne(6.4, 9.6, 5.6, -90); schlauch([(-5, 4.6, -6), (-5, 15, -6)], .08, 8, **STAHL); schlauch([(-7, 13, -6), (-3, 13, -6)], .03, 5, **STAHL); warnlicht(-5, 15, -6, .1)
    for q in ((-10.4, -2, 13, 5, 1.8, 90), (10.4, -3, 12, 5, 1.9, 90), (0, -9.4, 16, 5, 2.4, 0), (17, 16, 9, 4, 1.2, 40)):
        wehe(*q, saat=int(q[0] * 3) & 31)


def dreh_schein():
    with lage(drehe('x', 90)):
        dreh([(0, -.4), (.3, -.36), (.42, .2), (.38, .2)], 18, 30, **DUNKEL); dreh([(.38, .16), (0, .16)][::-1], 18, **LICHT('#fff0d8', 30, 1))


gemeinsam(globals())
