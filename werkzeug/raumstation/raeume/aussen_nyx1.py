"""Bohrlager Nyx-1 von außen: Bohrturm über dem Loch, vier Hütten mit Licht, Generator, Lichtmasten."""
from aussen import *

random.seed(19)
PUNKTE = dict(fest=FEST)
GRENZEN = [-36, 36, -36, 36]


def aufbauen():
    platte(-3, 3, 3, 26, mass=3); platte(-14, 14, -1, 3)
    for x0, x1, z0, z1, st, f in ((-17, -11, 4, 17, ORANGE, '+x'), (-15, -9, -14, -6, HELL, '+z'), (10, 18, -13, -5, dict(BLAU, farbe='#3c5a66'), '+z'), (11, 17, 6, 14, ROSTROT, '-x')):
        huelle(x0, x1, z0, z1, 3.2, st, 'flach', {f: [(-1.8, 1.8, 1.4, .8), (1.8, 1.8, 1.4, .8)], '-z': [(0, 1.8, 1.4, .8)]}, schnee=.42)
        c = (x0 + x1) / 2; schlauch([(c, 3.2, z0 + 1.5), (c, 5.0, z0 + 1.5)], .13, 10, **STAHL)
    with lage(verschiebe(0, 0, -14)):             # Bohrturm
        s = gitterturm(8.5, 27, 2.4, dict(EISEN, farbe='#7a4a2c')); kasten((0, .3, 0), (10, .5, 10), .06, **dict(PLATTE, dichte=.4)); kasten((0, 4.6, 0), (6.4, .2, 6.4), .03, **GRAU); kasten((0, 27.3, 0), (3.2, .7, 3.2), .08, **DUNKEL); warnlicht(0, 27.7, 0)
        schlauch([(0, 1, 0), (0, 26.8, 0)], .09, 8, **STAHL); kasten((0, 6.2, 0), (1.3, 2.6, 1.3), .1, **ORANGE); schlauch([(.7, 6.8, 0), (2.2, 5.0, .6), (2.6, .6, 1.2)], .1, 8, 4, **GUMMI)
        for w in (0, 90, 180, 270):
            with lage(drehe('y', w)):
                kasten((0, 11.2, 3.0), (1.2, .55, .3), .05, **DUNKEL); kasten((0, 11.2, 3.17), (1.05, .42, .03), .01, **LICHT('#ffe2b4', 26, 1))
        kasten((0, 2.0, 4.6), (3.0, 2.4, .5), .06, **ORANGE)
        with lage(wandrahmen(0, 4.86, '+z')):
            kleber('nyx1', 0, 6.4, 5.4, 1.35, .24); kasten((0, 6.4, .1), (5.6, 1.5, .24), .04, **DUNKEL)
        punktlicht(0, 9, 5.5, 1500); punktlicht(0, 3.6, 0, 700); block(0, 0, 6, 6, 9)
    # Tor zur Schlucht: hier geht es hinein
    for s in (-1, 1):
        with lage(verschiebe(s * 3.6, 0, 27)):
            gitterturm(1.0, 5.6, .8, ORANGE, 5)
    kasten((0, 5.9, 27), (8.6, .6, .8), .06, **DUNKEL)
    with lage(verschiebe(0, 0, 27.0)):
        kasten((0, 5.9, .36), (6.6, 1.5, .12), .03, **DUNKEL); kleber('nyx1', 0, 5.9, 6.2, 1.55, .4215); punktlicht(0, 5.0, 1.6, 420, (1, .85, .6)); kasten((0, 6.85, .75), (5.4, .08, .12), .02, **LICHT('#fff0d8', 16, 1))
    zaun([(4.2, 27), (24, 27), (30, 20), (30, -20), (20, -28)]); zaun([(-4.2, 27), (-22, 27), (-28, 20), (-28, -18), (-20, -27)])
    tank(23, 2, 1.3, 7, 6); schildmast(-20, -4, 15, 20)
    kistenhaufen(6, 8, 3); kistenhaufen(-6, 10, 8); kistenhaufen(20, 16, 5)
    for x, z, w in ((-5, 22, 90), (5.4, 14, -90), (-7, 1, 0), (7.5, -2, 180)):
        laterne(x, z, 5.6, w)
    for q in ((-14, 18.6, 9, 3, 1.3, 0), (19.4, -9, 10, 3.4, 1.5, 90), (18.5, 10, 9, 3, 1.2, 90), (-12, -15.6, 9, 3, 1.5, 0), (-24, 14, 12, 5, 1.6, 40), (8, -20, 12, 5, 1.4, -20)):
        wehe(*q, saat=int(q[0] * 3) & 31)
    PUNKTE.update(tuer=[0, 1.2, 25.6], turm=[0, 28, -14], rauch=[14, 5.2, -11.5])
    PUNKTE['mast'] = [-20, 15, -4]


gemeinsam(globals())
