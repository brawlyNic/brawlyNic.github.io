"""Werkstatt Talstation von außen: Halle mit Rolltor, Schuppen, Ladekran, Reifen und Raupenketten im Schnee."""
from aussen import *
import aussen

random.seed(5)
PUNKTE = dict(fest=FEST)
GRENZEN = [-20, 20, -20, 20]


def aufbauen():
    platte(-8, 8, 4.5, 15); platte(-9.5, -7, -2, 6)
    huelle(-7, 7, -6, 5, 4.6, ORANGE, 'tonne', {'-x': [(-2.6, 2.6, 1.6, .9), (2.2, 2.6, 1.6, .9)], '+x': [(0, 2.6, 2.2, .9)], '-z': [(-3, 3.0, 2, .8), (3, 3.0, 2, .8, False)]}, {'+z': [(-2.4, 4.6, 3.6)]}, stich=2.0)
    with lage(wandrahmen(-2.4, 5, '+z')):
        tor(4.4, 3.4)
    with lage(wandrahmen(4.2, 5, '+z')):
        PUNKTE['tuer'] = eingang('werkstatt', breit=4.4)
    huelle(7.3, 12, -5, 1, 3.0, ROSTROT, 'flach', {'+z': [(0, 1.8, 1.4, .8)]})
    tank(-10.5, -3.5, .95, 4.6, 6)
    with lage(verschiebe(10.4, 0, 6.6)):         # Ladekran
        s = gitterturm(1.6, 6.4, 1.2, GELB); kasten((0, 6.7, 0), (1.6, .5, 1.6), .06, **DUNKEL); kasten((-2.6, 7.1, 0), (7.6, .34, .34), .03, **GELB); kasten((1.6, 6.9, 0), (1.2, .8, .9), .06, **BETON); schlauch([(-5.4, 7, 0), (-5.4, 3.4, 0)], .03, 5, **STAHL); kasten((-5.4, 3.2, 0), (.3, .4, .2), .05, **ORANGE); warnlicht(0, 6.95, 0)
    for x, z, w in ((-8.6, 8.4, 0), (-8.2, 9.4, 20), (-9.4, 9.0, 0)):     # Reifenstapel
        with lage(verschiebe(x, 0, z), drehe('y', w)):
            for k in range(3):
                dreh([(.26, .02 + k * .27), (.52, .0 + k * .27), (.56, .13 + k * .27), (.52, .26 + k * .27), (.26, .24 + k * .27)], 18, 60, **GUMMI)
            block(0, 0, 1.1, 1.1, .9)
    for k in range(9):                           # alte Raupenkette
        with lage(verschiebe(7.2 + k * .34, .06, 9.4 + .3 * math.sin(k * .7)), drehe('y', 20 * math.cos(k * .7))):
            kasten((0, 0, 0), (.3, .1, .72), .02, **EISEN)
    kistenhaufen(-8.8, 13.0, 4); laterne(6.8, 13.6, 6, 180); laterne(-7.6, 14.8, 6, 160)
    for q in ((-7.6, -1, 9, 3, 1.1, 90), (0, -7.0, 15, 3.4, 1.4, 0), (13, -2.4, 7, 2.6, .9, 90), (8.4, -6.4, 7, 2.4, .8, 10)):
        wehe(*q, saat=int(q[0] * 7) & 63)
    PUNKTE['fahrzeug'] = [-2.4, .1, 9.6]; schlauch([(-3.6, 7.4, 2), (-3.6, 9.2, 2)], .16, 10, **STAHL)
    PUNKTE['rauch'] = [-3.6, 9.3, 2]


gemeinsam(globals())
