"""Sternwarte Nordkamm: große Kuppel mit offenem Spalt und Fernrohr, Wohnhaus, zwei Funkschüsseln, Schildsender."""
from aussen import *

random.seed(41)
PUNKTE = dict(fest=FEST)
GRENZEN = [-34, 34, -34, 34]
W = dict(HELL, farbe='#a4a9aa')


def kuppel(r, y0, spalt=17):
    """Halbkugel aus Feldern, Spalt zu +z"""
    n, m = 32, 7
    P = lambda i, j: np.array([math.cos(i / n * 2 * math.pi) * r * math.cos(j / m * math.pi / 2), y0 + r * math.sin(j / m * math.pi / 2), math.sin(i / n * 2 * math.pi) * r * math.cos(j / m * math.pi / 2)])
    for i in range(n):
        g = (i + .5) / n * 360
        for j in range(m):
            if abs(g - 90) < spalt and j >= 1:
                continue
            q = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)]
            if j == m - 1: q = [q[0], q[1], (q[1] + q[3]) / 2, q[3]]
            flaeche(*q, **dict(W, farbe=['#9ea6a8', '#b0b6b7', '#a6adae'][(i // 2 + j) % 3], rau=.35, dichte=.6, kind='metall', met=.8)); flaeche(*[v * [.97, .985, .97] for v in q[::-1]], **dict(DUNKEL, dichte=.2))
    for i in range(0, n, 2):
        if abs(i / n * 360 - 90) < spalt - 6: continue
        schlauch([P(i, j) * [1.005, 1, 1.005] for j in range(m)], .07, 6, **dict(GRAU, dichte=.4))
    for s in (-1, 1):                            # Schienen am Spalt
        a = math.radians(90 + s * spalt); schlauch([np.array([math.cos(a) * r * math.cos(t), y0 + r * math.sin(t) + .1, math.sin(a) * r * math.cos(t)]) * [1.01, 1, 1.01] for t in np.linspace(.2, 1.35, 12)], .2, 8, **ORANGE)


def schuessel(x, z, r, w, kipp):
    with lage(verschiebe(x, 0, z), drehe('y', w)):
        kasten((0, .5, 0), (2.4, 1.6, 2.4), .1, 'u', **BETON); schlauch([(0, 1, 0), (0, r * .95 + 1, 0)], .4, 14, **GRAU); block(0, 0, 2.4, 2.4, 5)
        with lage(verschiebe(0, r * .95 + 1.4, .3), drehe('x', kipp)):
            prof = [(0, 0), (r * .35, r * .05), (r * .7, r * .2), (r, r * .42)]; dreh(prof, 32, 40, **dict(W, dichte=.5)); dreh([(a, b - .08) for a, b in prof[::-1]], 32, 40, **dict(GRAU, dichte=.4))
            for k in range(3):
                a = k * 2.094; schlauch([(math.cos(a) * r * .8, r * .27, math.sin(a) * r * .8), (0, r * .95, 0)], .05, 6, **STAHL)
            kasten((0, r * .95, 0), (.5, .5, .5), .06, **ORANGE)


def aufbauen():
    platte(-4, 4, 12, 26); R = 10.
    with lage(verschiebe(0, 0, 0)):
        for k in range(24):                      # Trommel
            a, b = k / 24 * 6.2832, (k + 1) / 24 * 6.2832; p, q = np.array([math.cos(a) * R, 0, math.sin(a) * R]), np.array([math.cos(b) * R, 0, math.sin(b) * R]); m = (p + q) / 2; w = math.degrees(math.atan2(m[0], m[2]))
            with lage(verschiebe(*m), drehe('y', w)):
                l = np.linalg.norm(p - q); wellwand(l, 4.9, .07, .33, y=.7, **dict(BLAU, farbe='#33465c', dichte=.6)); kasten((0, .3, 0), (l + .06, 1.4, .3), .04, 'h', **BETON); kasten((l / 2, 2.8, .05), (.22, 5.6, .24), .03, 'h', **GRAU); kasten((0, 5.55, .1), (l + .12, .34, .5), .05, **ORANGE if k % 6 == 0 else DUNKEL)
                if k % 4 == 3: fenster(0, 3.6, 1.5, 1.0)
        for w in (0, 45):
            with lage(drehe('y', w)):
                block(0, 0, R * 1.75, R * 1.75, 9)
        block(0, 0, 20.4, 8.4, 9); block(0, 0, 8.4, 20.4, 9)
        kuppel(9.8, 5.7); dreh([(0, 6.6), (9.0, 6.6)][::-1], 32, **dict(DUNKEL, dichte=.2))
        with lage(verschiebe(0, 9.4, 0), drehe('x', 52)):       # Fernrohr
            dreh([(1.1, -3), (1.25, -2.6), (1.25, 5.8), (1.4, 6.0), (1.4, 7.6), (1.2, 7.6), (1.15, 5.0), (0, 5.0)], 28, 30, **dict(W, farbe='#c5c8c6')); [dreh([(1.26, y), (1.36, y), (1.36, y + .3), (1.26, y + .3)], 28, **ORANGE) for y in (-1.5, 1.2, 3.8)]
        kasten((0, 7.6, 0), (3.6, 2.0, 2.4), .15, **GRAU); punktlicht(0, 8.2, 4, 700)
    kasten((0, 2.3, 10.8), (6.4, 5.0, 2.6), .1, 'u', **W); kasten((0, 5.0, 10.9), (6.0, .4, 2.6), .18, 'u', **SCHNEEW); block(0, 10.8, 6.4, 2.6, 5)
    with lage(wandrahmen(0, 12.1, '+z')):
        PUNKTE['tuer'] = eingang('sternw', breit=4.8, b=1.9)
    huelle(-22, -13.5, -5, 6, 3.4, ORANGE, 'flach', {'+x': [(-2.6, 1.9, 1.4, .8), (2.6, 1.9, 1.4, .8)], '+z': [(0, 1.9, 1.6, .8)], '-x': [(0, 1.9, 2.4, .8, False)]}); kasten((-11.6, 1.6, 0), (5, 2.6, 2.4), .1, **GRAU)
    schuessel(19, -9, 4.6, 40, 40); schuessel(-17, -17, 3.4, -30, 52); schildmast(17, 11, 16, 15)
    laterne(-5.4, 22, 5.6, 90); laterne(5.6, 17, 5.6, -90); gelaender_an((-4.2, 0, 13.6), (-4.2, 0, 25)); gelaender_an((4.2, 0, 19), (4.2, 0, 25))
    for q in ((-9.4, -9.4, 13, 5, 2.0, -45), (11.4, 0, 10, 4, 1.6, 90), (-18, 7.8, 9, 3.4, 1.4, 0), (-24, 0, 12, 4, 1.5, 90), (8, 10, 8, 4, 1.3, -45)):
        wehe(*q, saat=int(q[0] * 3) & 31)
    PUNKTE['mast'] = [17, 16, 11]


gemeinsam(globals())
