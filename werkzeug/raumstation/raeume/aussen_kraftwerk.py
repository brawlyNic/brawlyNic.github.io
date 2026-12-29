"""Erdwärmewerk: Turbinenhalle, zwei Kühltürme, Bohrköpfe mit Dampfleitungen, Umspannfeld, Schildsender auf dem Dach."""
from aussen import *

random.seed(23)
PUNKTE = dict(fest=FEST)
GRENZEN = [-40, 40, -40, 40]
G = dict(GRAU, farbe='#5e6c72')


def kuehlturm(x, z, r, h):
    prof = [(r * (.62 + .38 * ((1 - t / .72) ** 2 if t < .72 else .55 * ((t - .72) / .28) ** 2 * .6)), t * h + 1.6) for t in np.linspace(0, 1, 13)]
    with lage(verschiebe(x, 0, z)):
        for a, b in zip(prof[:-1:3], prof[3::3]):
            i = prof.index(a); dreh(prof[i:i + 4], 40, 30, **dict(BETON, farbe='#8a8d8c', dichte=.35))
        dreh([(prof[-1][0], h + 1.6), (prof[-1][0] - .35, h + 1.6), (prof[-3][0] - .4, prof[-3][1])], 40, 40, **dict(BETON, dichte=.3)); dreh([(prof[-4][0] - .4, prof[-4][1]), (0, prof[-4][1])][::1], 30, **dict(DUNKEL, farbe='#20262a', dichte=.15))
        for k in range(20):
            a = k / 20 * 6.283; q = (k + 1) / 20 * 6.283; schlauch([(math.cos(a) * r * 1.04, -.2, math.sin(a) * r * 1.04), (math.cos(q) * r, 1.8, math.sin(q) * r)], .16, 6, **dict(BETON, dichte=.4)); schlauch([(math.cos(q) * r * 1.04, -.2, math.sin(q) * r * 1.04), (math.cos(a) * r, 1.8, math.sin(a) * r)], .16, 6, **dict(BETON, dichte=.4))
        dreh([(prof[-1][0] + .02, h + 1.0), (prof[-1][0] + .1, h + 1.0), (prof[-1][0] + .1, h + 1.5), (prof[-1][0] + .02, h + 1.5)], 40, **dict(ORANGE, farbe='#a8411c')); block(0, 0, r * 1.75, r * 1.75, h); block_rund(r)
        for k in range(3):
            a = k * 2.094; warnlicht(math.cos(a) * prof[-1][0], h + 1.6, math.sin(a) * prof[-1][0], .16)


def block_rund(r):
    with lage(drehe('y', 45)):
        block(0, 0, r * 1.75, r * 1.75, 9)


def bohrkopf(x, z, w):
    with lage(verschiebe(x, 0, z), drehe('y', w)):
        dreh([(1.3, -.2), (1.3, .35), (1.1, .45), (0, .45)], 20, 40, **BETON); dreh([(.42, .45), (.42, 1.5), (.6, 1.55), (.6, 1.8), (.36, 1.85), (.36, 2.6), (.52, 2.65), (.52, 2.85), (0, 2.9)], 18, 40, **dict(ORANGE, farbe='#b32a16'))
        for y in (1.1, 2.2):
            with lage(verschiebe(0, y, .62), drehe('x', 90)):
                dreh([(.34, 0), (.38, .03), (.34, .06), (.30, .03)], 18, 40, **GELB); schlauch([(0, -.3, 0), (0, .05, 0)], .05, 8, **STAHL)
        rohr([(.3, 2.2, 0), (2.4, 2.2, 0), (2.4, 3.6, 0)], .24, stuetzen=False); block(0, 0, 2.2, 2.2, 3)


def aufbauen():
    platte(-13, 13, 10, 24); platte(13, 20, -6, 12)
    huelle(-13, 13, -8, 10, 9.5, G, 'flach', {'+z': [(-8.5, 6.6, 3.4, 1.5, True, 1.3, 4), (8.5, 6.6, 3.4, 1.5, True, 1.3, 4), (-3.4, 6.6, 3.4, 1.5, False, 0, 4)], '+x': [(-4, 6.4, 3, 1.4), (4, 6.4, 3, 1.4)], '-x': [(0, 6.4, 3, 1.4)]}, {'+z': [(-7, 5.0, 4.4)]})
    with lage(wandrahmen(-7, 10, '+z')):
        tor(4.8, 4.2)
    with lage(wandrahmen(4.4, 10, '+z')):
        PUNKTE['tuer'] = eingang('waerme', breit=5.6, b=2.0, h=2.6)
    huelle(-9, 2, -6, 5, 13.5, dict(HELL, farbe='#8e979a'), 'flach', {'+z': [(-2.4, 11.6, 3, 1.0), (2.4, 11.6, 3, 1.0)]}, sperre=False)
    for x in (4.5, 7.2, 9.9):                    # Schornsteine
        dreh_ = [(.7, 9.4), (.66, 17), (.74, 17.2), (.74, 17.8), (.5, 17.8)]
        with lage(verschiebe(x, 0, -4)):
            dreh(dreh_, 18, 30, **dict(STAHL, dichte=.4)); dreh([(.71, 15.4), (.73, 15.4), (.73, 16.6), (.71, 16.6)], 18, **ORANGE)
    warnlicht(7.2, 17.8, -4); kuehlturm(-25, -8, 8.4, 21); kuehlturm(-24, 13.5, 7.2, 17)
    rohr([(-13, 3.4, 0), (-18.5, 3.4, 0), (-18.5, 3.4, 9)], .62); rohr([(-13, 4.8, -3), (-17.5, 4.8, -5)], .5)
    for i, (x, z) in enumerate(((19, -17), (27, -11), (30, 0))):
        bohrkopf(x, z, i * 40)
    rohr([(21.4, 3.6, -17), (21.4, 3.6, -3), (13, 3.6, -3)], .4); rohr([(29.4, 4.3, -11), (22.6, 4.3, -11), (22.6, 4.3, -1), (13, 4.3, -1)], .4); rohr([(32, 3.6, 0), (32, 3.6, 4), (13, 3.6, 4)], .4)
    for k in range(3):                           # Umspanner
        with lage(verschiebe(20 + k * 4.6, 0, 15)):
            kasten((0, .15, 0), (3.6, .5, 3.2), .05, **BETON); kasten((0, 1.6, 0), (2.4, 2.4, 1.8), .06, **OLIV); lamellen(0, 1.6, 2.0, 1.8, 10, .92, **GRAU); block(0, 0, 3, 2.6, 4)
            for x in (-.7, 0, .7):
                dreh_isol(x, 2.8)
    zaun([(17.4, 12), (17.4, 18.6), (33, 18.6), (33, 12), (22, 12)]); schildmast(3, -19, 19, 0)
    for x, z, w in ((-12, 21, 180), (12, 22, 180), (16.6, 9, -90), (-14.6, 6, 90)):
        laterne(x, z, 6.4, w)
    kistenhaufen(-10.6, 15.4, 2); tank(9.4, 15.8, .9, 4, 90)
    for q in ((0, -9.8, 22, 4, 1.7, 0), (14.6, -8, 8, 3, 1.2, 90), (-14.4, -6, 9, 3, 1.1, 90), (26, 21, 14, 5, 1.6, 0), (34, -8, 12, 5, 1.6, 90)):
        wehe(*q, saat=int(q[0] * 3) & 31)
    PUNKTE.update(dampf1=[-25, 23, -8], dampf2=[-24, 19, 13.5], rauch=[7.2, 18, -4], leck=[30, 2.6, 0])


def dreh_isol(x, y):
    with lage(verschiebe(x, y, 0)):
        for k in range(5):
            dreh([(.08, k * .2), (.2, k * .2 + .05), (.08, k * .2 + .12)], 12, 40, **dict(kind='lack', farbe='#6b2f1c', rau=.25))
        schlauch([(0, 0, 0), (0, 1.25, 0)], .06, 8, **STAHL)
    PUNKTE['mast'] = [3, 19, -19]


gemeinsam(globals())
