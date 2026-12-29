"""Verlassene Mine Tiefenrausch: Förderturm mit Seilscheiben, Waschkaue, Förderband zum Bunker, Loren, Abraumhalde."""
from aussen import *

random.seed(31)
PUNKTE = dict(fest=FEST)
GRENZEN = [-34, 34, -34, 34]
ROST = dict(kind='lack', farbe='#6d4630', rau=.75)
ALT = dict(kind='lack', farbe='#7c7a66', rau=.7)


def scheibe(x, y, z, r):
    with lage(verschiebe(x, y, z), drehe('z', 90)):
        dreh([(r - .16, -.12), (r, -.16), (r - .06, 0), (r, .16), (r - .16, .12)], 32, 40, **ROST); dreh([(0, -.2), (.22, -.2), (.22, .2), (0, .2)], 12, 30, **EISEN)
        for k in range(8):
            a = k * math.pi / 4; schlauch([(math.cos(a) * .2, 0, math.sin(a) * .2), (math.cos(a) * (r - .1), 0, math.sin(a) * (r - .1))], .05, 6, **ROST)


def lore(x, z, w, y=.12, voll=True):
    with lage(verschiebe(x, y, z), drehe('y', w)):
        for s in (-1, 1):
            for q in (-.45, .45):
                with lage(verschiebe(s * .42, .2, q), drehe('z', 90)):
                    dreh([(0, -.05), (.2, -.05), (.2, .05), (0, .05)], 14, 40, **EISEN)
        with lage(verschiebe(0, 0, -.85)):
            prisma([(-.42, .36), (.42, .36), (.66, 1.25), (-.66, 1.25)], 1.7, .03, hinten=True, **dict(ROST, farbe='#7a5038'))
        kasten((0, .3, 0), (.7, .14, 1.9), .02, **DUNKEL)
        if voll:
            for k in range(9):
                with lage(verschiebe(random.uniform(-.38, .38), 1.25, random.uniform(-.6, .6)), drehe('y', random.uniform(0, 90)), drehe('x', random.uniform(-30, 30))):
                    kasten((0, 0, 0), (.42, .34, .38), .1, kind='lack', farbe='#2c3034', rau=.7)
        block(0, 0, 1.4, 2, 1.4)


def gleis(p):
    for (ax, az), (bx, bz) in zip(p, p[1:]):
        l = math.hypot(bx - ax, bz - az); w = math.degrees(math.atan2(bx - ax, bz - az))
        with lage(verschiebe(ax, 0, az), drehe('y', w)):
            for s in (-.42, .42):
                kasten((s, .13, l / 2), (.07, .12, l), .01, 'u', **dict(EISEN, dichte=.4))
            for k in range(int(l / .9)):
                kasten((0, .03, .45 + k * .9), (1.5, .12, .22), .02, 'u', kind='weich', farbe='#4a3a2c', rau=.9, dichte=.4)


def halde(x, z, r, h, saat):
    R = random.Random(saat); f = [R.uniform(0, 6) for _ in range(3)]; n, m = 28, 7
    P = [[np.array([x + math.cos(a) * r * t * (1 + .14 * math.sin(a * 3 + f[0]) + .05 * math.sin(a * 11 + f[1])), h * (1 - t) ** 1.05 * (1 + .1 * math.sin(a * 5 + f[2])) - (.5 if j == m else 0), z + math.sin(a) * r * t * (1 + .14 * math.sin(a * 3 + f[0]))]) for j, t in enumerate(np.linspace(0, 1, m + 1))] for a in np.linspace(0, 2 * math.pi, n + 1)]
    for i in range(n):
        for j in range(m):
            if j: flaeche(P[i][j], P[i + 1][j], P[i + 1][j + 1], P[i][j + 1], kind='lack', farbe=R.choice(['#3a3c3e', '#34373a', '#404346']), rau=.95, dichte=.3)
            else: flaeche(P[i][0], P[i + 1][1], (P[i + 1][1] + P[i][1]) / 2, P[i][1], kind='lack', farbe='#3a3c3e', rau=.95, dichte=.3)
    block(x, z, r * 1.2, r * 1.2, 9)


def aufbauen():
    platte(-7, 8, 8, 19)
    huelle(-6, 8, -4, 8, 6.0, ALT, 'tonne', {'+z': [(-5.0, 4.0, 1.4, 1.0, False), (5.6, 4.0, 1.4, 1.0, False)], '+x': [(-2.5, 3.4, 2, 1.1, False), (2.5, 3.4, 2, 1.1, False)]}, stich=2.4)
    with lage(wandrahmen(1, 8, '+z')):
        PUNKTE['tuer'] = eingang('mine', breit=5.6, b=2.2, h=2.7)
    for s in (-1.6, 1.6):                        # Förderturm über der Halle
        for z0, z1 in ((-3.4, -1), (-16, -2)):
            schlauch([(1 + s * 1.7, -.3, z0), (1 + s, 21, z1)], .26, 10, **dict(ROST, dichte=.4))
        kasten((1 + s * 1.7, .2, -16), (1.4, 1.2, 1.4), .08, **BETON); block(1 + s * 1.7, -16, 1.4, 1.4, 4)
    for t in np.linspace(.15, .95, 8):
        y = 21.3 * t - .3; za, zb = -3.4 + 2.4 * t, -16 + 14 * t; b = 1.6 * (1.7 - .7 * t)
        schlauch([(1 - b, y, za), (1 + b, y, za)], .1, 6, **ROST); schlauch([(1 - b, y, zb), (1 + b, y, zb)], .1, 6, **ROST)
        for s in (-1, 1):
            schlauch([(1 + s * b, y, za), (1 + s * b, y, zb)], .09, 6, **ROST)
            if t < .9: schlauch([(1 + s * b, y, za), (1 + s * b * .95, y + 2.4, zb + 1.6)], .06, 5, **ROST)
    kasten((1, 21.1, -1.4), (5.4, .3, 4.6), .05, **dict(PLATTE, farbe='#5d5a50')); kasten((1, 24.3, -1.4), (5.6, .22, 4.8), .06, **ROST)
    for s in (-1, 1):
        for z in (-3.4, .6):
            kasten((1 + s * 2.5, 22.7, z), (.18, 3.2, .18), .02, **ROST)
        gelaender_an((1 + s * 2.6, 21.2, -3.6), (1 + s * 2.6, 21.2, .8))
    scheibe(.3, 22.6, -1.4, 1.35); scheibe(1.7, 22.6, -1.4, 1.35); warnlicht(1, 24.4, -1.4)
    for x in (.3, 1.7):
        schlauch([(x, 23.7, -2.2), (x, 5.4, -13.5)], .035, 5, **STAHL)
    huelle(-3, 5, -19.5, -13, 4.4, ROSTROT, 'flach', {'-z': [(0, 2.6, 1.8, .9, False)]})        # Maschinenhaus
    for t0, t1 in ((0, .5), (.5, 1)):            # Förderband
        a, b = np.array([-6, 5.2, 1.]), np.array([-19, 10.5, -5.]); p, q = a + (b - a) * t0, a + (b - a) * t1; d = q - p; l = np.linalg.norm(d)
        with lage(verschiebe(*((p + q) / 2)), drehe('y', math.degrees(math.atan2(-d[2], d[0]))), drehe('z', math.degrees(math.asin(d[1] / l)))):
            kasten((0, 0, 0), (l, 1.9, 1.7), .06, **dict(ALT, dichte=.5)); [kasten((x, .15, s * .87), (1.2, .5, .04), .01, kind='lack', farbe='#0b1116', rau=.1) for x in np.arange(-l / 2 + 1, l / 2 - .5, 2.2) for s in (-1, 1)]
    for x, z, h in ((-10.6, -1.1, 6.3), (-15, -3.1, 8.2)):
        with lage(verschiebe(x, 0, z)):
            gitterturm(1.9, h, 1.5, ROST)
    with lage(verschiebe(-21.5, 0, -6)):         # Verladebunker
        for s in (-1, 1):
            for z in (-1, 1):
                kasten((s * 1.9, 2.6, z * 1.9), (.4, 5.8, .4), .04, 'u', **BETON); block(s * 1.9, z * 1.9, .5, .5, 6)
        kasten((0, 8.6, 0), (5.4, 6.0, 5.4), .1, **ALT); dreh([(.7, 4.0), (2.6, 5.7)], 4, 20, **ROST); kleber_an('fracht')
    gleis([(-21.5, -10), (-21.5, 4), (-16, 14), (-8, 17.5)]); lore(-21.5, -6, 0); lore(-21.5, -3.6, 2); lore(-14.4, 14.7, 66); lore(-9.4, 18.4, 20, .3, False)
    halde(18, -16, 13, 9, 3); halde(24, 3, 8, 5, 5); schildmast(16, 13, 14, 30)
    laterne(-8.4, 12, 5.4, 90); laterne(10, 17, 5.4, 200); kistenhaufen(-4.6, 14.6, 6)
    with lage(verschiebe(5.6, 0, 13.6), drehe('y', 30)):
        container(5.8, stil=dict(GELB, farbe='#8a6a22'))
    for q in ((9.6, 2, 12, 3.4, 1.7, 90), (-7.4, 3, 8, 3, 1.1, 90), (-13, 9, 11, 5, 1.2, 20), (1, -21, 12, 4, 1.6, 0), (12, -5, 13, 6, 1.8, 40)):
        wehe(*q, saat=int(q[0] * 3) & 31)


def kleber_an(n):
    for s, w in ((2.71, '+z'),):
        with lage(wandrahmen(0, s, w)):
            kleber('last', 0, 9.2, 3.4, .85, .002)
    PUNKTE['mast'] = [16, 14, 13]


gemeinsam(globals())
