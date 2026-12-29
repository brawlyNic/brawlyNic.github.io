"""Absturzstelle von außen: Die Lumen liegt in drei Stücken am Ende ihrer Furche. Von hier bricht Jona auf."""
from aussen import *
import lumenwrack as lw

random.seed(78)
PUNKTE = dict(fest=FEST)
GRENZEN = [-26, 26, -30, 30]


def matrix(x, y, z, w, n, r):
    return verschiebe(x, y, z) @ drehe('y', w) @ drehe('x', n) @ drehe('z', r)


def aufbauen():
    with lage(matrix(-7.5, .55, -8.5, 22., 3., -5.)):
        lw.stueck(lambda m: m[:, 2] < 2.8, [(0, 0, 1, 1.5, -1)], ruß=.28, delle=.05, saat=4, dichte=.45); lw.innen(-3.6, 1.2); lw.aussen(-3.55, 1.0, 1, 7, .15)
        block(0, -4.4, 3.8, 11.6, 3)
    with lage(matrix(-13.5, .75, 13., -58., -8., 27.)):
        lw.stueck(lambda m: (m[:, 2] > 1.5) & ~((m[:, 0] > 1.7) & (m[:, 2] > 3.05)), [(0, 0, 1, 2.6, 1)], ruß=.75, delle=.09, saat=9, dichte=.45); lw.innen(2.6, 4.0, licht=False, saat=11); lw.aussen(2.9, 3.95, -1, 8, .55)
        block(-.3, 5.0, 4.4, 6.8, 3)
    with lage(matrix(13., .9, 14., 28., 24., 16.)):
        with lage(verschiebe(-2.5, -.35, -7.2)):
            lw.stueck(lambda m: (m[:, 0] > 1.7) & (m[:, 2] > 3.05), [(0, 0, 1, 4.9, 1)], ruß=.85, delle=.06, saat=6, dichte=.45)
        block(0, .5, 2, 4.8, 2.4)
    Q = random.Random(3)
    for _ in range(60):                          # Splitter
        t = Q.random(); x, z = -4 + 9 * t + Q.gauss(0, 4), -4 + 32 * t + Q.gauss(0, 2); s = Q.uniform(.12, .8)
        if math.hypot(x - 4, z + 6) < 4:
            continue
        with lage(verschiebe(x, s * .1, z), drehe('y', Q.uniform(0, 360)), drehe('x', Q.uniform(-60, 60))):
            kasten((0, 0, 0), (s * Q.uniform(.8, 2.4), s * .1, s * Q.uniform(.7, 1.6)), s * .02, **dict(Q.choice([dict(kind='lack', farbe='#c5c0b2', rau=.5), DUNKEL, STAHL, GRAU, ORANGE]), dichte=.5))
    # Lager: Kisten im Windschatten, Notsender, Lampe
    kistenhaufen(1.5, -14, 5)
    with lage(verschiebe(9.5, 0, -10), drehe('y', 25)):
        for a in (20, 140, 260):
            with lage(drehe('y', a)):
                schlauch([(0, 1.0, 0), (.75, -.1, 0)], .03, 7, **STAHL)
        schlauch([(0, .4, 0), (0, 3.4, 0)], .035, 8, **ORANGE); schlauch([(0, 3.4, 0), (0, 5.4, 0)], .015, 6, **STAHL); warnlicht(0, 5.4, 0, .07)
        for h, b in ((2.6, .9), (3.0, .6), (3.35, .36)):
            schlauch([(-b / 2, h, 0), (b / 2, h, 0)], .012, 5, enden=True, **STAHL)
        kasten((0, .82, .1), (.46, .5, .26), .03, **GELB); block(0, 0, .7, .7, 1.4)
    laterne(-1.2, -16.8, 4.2, 20, kraft=900)
    for i, q in enumerate(((-13, -5, 14, 5, 1.6, 68), (-1.5, -2.5, 11, 3.2, 1.1, 68), (-3, 15, 16, 4, 1.3, 75), (8.5, 21, 18, 4.5, 1.5, 70), (-19, 17, 11, 5, 1.7, 30), (17, 15, 8, 4, 1.4, -30), (-10, -20.5, 9, 5, 1.8, 0))):
        wehe(*q, saat=i + 5)
    punktlicht(-6.6, 1.5, -9.5, 90); PUNKTE.update(rauch=[-14, 3.4, 15], tuer=[4.0, 1.2, -6.0])


gemeinsam(globals())
