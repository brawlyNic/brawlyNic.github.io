"""Fahrzeughalle Süd: lange Tonnenhalle mit drei Toren, Zapfsäulen, Tanks, eingeschneite Raupe, Ladestation."""
from aussen import *
import nyxteile as nt

random.seed(43)
PUNKTE = dict(fest=FEST)
GRENZEN = [-30, 30, -30, 30]


def aufbauen():
    platte(-15, 15, 7, 22)
    huelle(-12, 12, -9, 7, 6.4, BLAU, 'tonne', {'-z': [(x, 4.4, 2.6, 1.1, i == 1) for i, x in enumerate((-8, -2.6, 2.6, 8))], '+x': [(0, 6.0, 4, 1.2)], '-x': [(0, 6.0, 4, 1.2, False)]}, {'+z': [(-8.2, 5.2, 4.9), (-1.6, 5.2, 4.9)]}, stich=3.4)
    for x, auf in ((-8.2, 0), (-1.6, 0)):
        with lage(wandrahmen(x, 7, '+z')):
            tor(5.0, 4.7, auf=auf); kleber('b1' if x < -5 else 'b2', 0, 2.8, 1.8, 1.8, .063)
    with lage(wandrahmen(6.6, 7, '+z')):
        PUNKTE['tuer'] = eingang('halle', breit=6.0, b=1.9)
    huelle(12.6, 19, -7, 2, 3.4, HELL, 'flach', {'+z': [(0, 2.0, 2.4, .9)], '+x': [(0, 2.0, 2, .9)]})
    tank(-18.6, -5, 1.5, 8); tank(-22.6, -5, 1.5, 8, schild=None); rohr([(-18.6, .5, -.8), (-18.6, .5, 11), (-13.4, .5, 11)], .16, KUPFER)
    for x in (-12.4, -10.2):                     # Zapfsäulen
        with lage(verschiebe(x, 0, 12.4)):
            kasten((0, .12, 0), (1.5, .3, 1.0), .05, **BETON); kasten((0, 1.2, 0), (.8, 2.0, .55), .06, **ORANGE); kasten((0, 1.55, .29), (.6, .5, .03), .008, **LICHT(BERNSTEIN, 5, 1)); schlauch([(.42, 1.3, 0), (.75, .7, .1), (.5, .25, .2), (.44, .9, .2)], .035, 7, 5, **GUMMI); block(0, 0, 1.5, 1.0, 2.2)
    kasten((-11.3, 4.3, 12.4), (6, .35, 4), .08, **GRAU); kasten((-11.3, 4.6, 12.4), (5.8, .4, 3.8), .18, 'u', **SCHNEEW); [(kasten((x, 2.1, 12.4), (.24, 4.2, .24), .03, **GRAU), block(x, 12.4, .3, .3, 4)) for x in (-13.8, -8.8)]; kasten((-11.3, 4.1, 12.4), (2.4, .06, .5), .01, **LICHT('#ffe2b4', 22, 1)); punktlicht(-11.3, 3.8, 12.4, 420)
    with lage(verschiebe(13.4, 0, 13), drehe('y', 196)):
        nt.raupe()
    with lage(verschiebe(12.6, 0, 13)):
        kasten((.6, 1.9, .5), (1.6, .3, 1.8), .14, **SCHNEEW)
    for x, z, w in ((-16, 20, 160), (3, 23, 180), (17, 20, 200)):
        laterne(x, z, 7, w, kraft=2200)
    for k in range(3):
        with lage(verschiebe(20 + k * 1.4, 0, 8 + k * .3), drehe('y', 8 * k)):
            for j in range(4 - k):
                dreh([(.34, .02 + j * .36), (.72, .0 + j * .36), (.78, .18 + j * .36), (.72, .35 + j * .36), (.34, .33 + j * .36)], 18, 60, **GUMMI)
            block(0, 0, 1.5, 1.5, 1)
    kistenhaufen(-20, 6, 7); schlauch([(16, 3.6, -3), (16, 13, -3)], .08, 8, **STAHL); warnlicht(16, 13, -3, .1)
    for q in ((0, -10.8, 22, 4.6, 1.9, 0), (-13.6, -4, 11, 3.4, 1.4, 90), (20.4, -3, 9, 3.4, 1.5, 90), (23, 12, 9, 5, 1.4, 60), (-24, 10, 12, 5, 1.6, 20)):
        wehe(*q, saat=int(q[0] * 3) & 31)
    PUNKTE['fahrzeug'] = [-1.6, .1, 12.4]


gemeinsam(globals())
