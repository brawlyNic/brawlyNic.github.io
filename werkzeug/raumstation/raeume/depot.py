"""Fahrzeughalle Süd: lange Halle mit abgedeckten Fahrzeugen, Grube und Portalkran. Der Jeep steht im Spiel hinten vor dem Schiebetor, ein Container blockiert ihn."""
from innen import *
from werkstatt import reifenwand, rolltor, werkzeugwagen, GELBW

random.seed(64)
HB, LZ, H = 9.6, 13.5, 6.8
JEEP = (3.2, -7.4)


def plane(x, z, w, l, b, h, farbe='#5d6446'):
    """Fahrzeug unter einer Plane"""
    n, m = 14, 9; P = np.zeros((n + 1, m + 1, 3)); R = random.Random(int(x * 10)); f = [R.uniform(0, 6) for _ in range(4)]
    for i in range(n + 1):
        for j in range(m + 1):
            u, v = i / n * 2 - 1, j / m * 2 - 1; k = (1 - abs(u) ** 6) * (1 - abs(v) ** 6); d = .62 + .38 * (1 if -.35 < u < .55 else 0) if abs(u) < .97 else .4
            P[i, j] = (v * b / 2 * (1 + .06 * math.sin(u * 9 + f[0])), max(.02, h * d * min(1, k * 3.0) + .05 * math.sin(u * 13 + v * 5 + f[1]) * k), u * l / 2 * (1 + .04 * math.sin(v * 8 + f[2])))
    a = np.gradient(P, axis=0); c = np.gradient(P, axis=1); N = np.cross(a, c); N *= np.sign(N[..., 1:2] + 1e-9); N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-9; pos, nr, st = [], [], []
    for i in range(n):
        for j in range(m):
            e = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
            for q in (0, 1, 2, 0, 2, 3): pos.append(P[e[q]]); nr.append(N[e[q]]); st.append((e[q][0] * l / n * 1.1, e[q][1] * b / m * 1.2))
    with lage(verschiebe(x, 0, z), drehe('y', w)):
        geo._karte(pos, nr, st, [0] * len(pos), dict(kind='weich', farbe=farbe, rau=.85)); block(0, 0, b, l, h)
        for s in (-1, 1):
            for q in (-.3, .3): schlauch([(s * b / 2 * .98, h * .5, q * l), (s * b / 2 * 1.1, .04, q * l)], .012, 5, **GUMMI)


def grube():
    x, z, b, t = -3.6, -1.5, 1.2, 5.4
    for s in (-1, 1): kasten((x + s * (b / 2 + .1), .06, z), (.2, .14, t + .4), .02, **GELBW); kasten((x, .06, z + s * (t / 2 + .1)), (b, .14, .2), .02, **GELBW)
    flaeche((x - b / 2, -1.5, z + t / 2), (x + b / 2, -1.5, z + t / 2), (x + b / 2, -1.5, z - t / 2), (x - b / 2, -1.5, z - t / 2), **dict(DUNKEL, farbe='#2a2522'))
    for a, c in (((x - b / 2, z + t / 2), (x + b / 2, z + t / 2)), ((x + b / 2, z + t / 2), (x + b / 2, z - t / 2)), ((x + b / 2, z - t / 2), (x - b / 2, z - t / 2)), ((x - b / 2, z - t / 2), (x - b / 2, z + t / 2))): flaeche((c[0], -1.5, c[1]), (a[0], -1.5, a[1]), (a[0], 0, a[1]), (c[0], 0, c[1]), **dict(BETON, farbe='#6a6862'))
    for q in (-1.6, 1.6): kasten((x - b / 2 + .06, -.6, z + q), (.08, .1, 1.1), .02, **LICHT(WARM, 14)); punkt(x, -.6, z + q, 60)
    block(x, z, b + .3, t + .3, .9)


def kran():
    y = 5.35
    for s in (-1, 1):
        with lage(verschiebe(s * (HB - .75), y, 0), drehe('y', 90)):
            for k in range(3):
                with lage(verschiebe((k - 1) * 9, 0, 0)): ibalken(8.98, .36, .24, **GELBW)
        for z in np.arange(-12, 12.1, 3): kasten((s * (HB - .4), y - .22, z), (.7, .2, .28), .02, **DUNKEL)
    x, z = JEEP
    for q in (-.7, .7): kasten((0, y + .45, z + 4 + q), (2 * HB - 1.6, .5, .26), .025, **GELBW)
    kleber('last', -2, y + .45, 2.2, .44, z + 4 + .832); kasten((x, y + .85, z + 4), (1.3, .3, 1.7), .04, **DUNKEL)
    with beweglich('last', (0, 2.0, 0), (x, 0, z + 4)):
        with lage(verschiebe(x, 0, z + 4), drehe('y', 90)): container(l=4.4, h=1.9, stil=dict(ORANGE, farbe='#a14f1f'), schild='gefahr', nummer='nr12', sperren_=False)
        for a in (-2, 2):
            for b in (-1, 1): schlauch([(x + a, 1.9, z + 4 + b), (x + a * .12, 3.0, z + 4 + b * .12)], .016, 6, **STAHL)
        kasten((x, 3.05, z + 4), (.5, .16, .4), .03, **DUNKEL); kasten((x, 3.2, z + 4), (.28, .22, .22), .04, **GELBW)
    for a in (-.1, .1): schlauch([(x + a, y + .7, z + 4), (x + a, 3.2, z + 4)], .012, 6, **STAHL)
    block(x, z + 4, 4.4, 2.4, 1.9, 'last')


def aufbauen():
    halle(HB, LZ, H, [feld_spinde, reifenwand, feld_kisten, feld_werkbank, feld_rohre, reifenwand, feld_offen, feld_tanks, feld_glatt], [feld_tanks, feld_rohre, feld_glatt, reifenwand, feld_konsole, feld_kisten, feld_rohre, feld_server, feld_spinde], [(-3.2, 9.4, 1), (3.4, 5, 0), (-3.4, 1.0, 1), (3.4, -4.8, 2), (-3.6, -8.8, 1)], stuetzlicht=((1, 2), (-1, 6)), putz='#2d3230', boden_=lambda: bodenplatten(-HB, HB, -LZ, LZ, 1.2, aus=lambda x, z: abs(x + 3.6) < .7 and abs(z + 1.5) < 2.8))
    stirn(HB, LZ, '-z', H, 'halle', felder=((5.4, lambda: schalttafel('sicherung')), (-5.6, lambda: pinnwand('zettel2', 'schicht', 'eiskarte')), (8.3, feld_glatt), (-8.3, feld_rohre)))
    stirn(HB, -LZ, '+z', H, tor=False, felder=((3.2, lambda: rolltor(5.0, 3.6)), (-3.0, feld_server), (-6, feld_konsole), (-8.6, feld_glatt), (7.6, feld_spinde)))
    kran(); grube(); plane(-3.6, 6.4, 4, 4.4, 2.1, 1.7); plane(3.9, 7.6, 176, 4.4, 2.1, 1.8, '#4d5a63'); plane(-6.6, -8.4, 60, 5.4, 2.2, 2.2, '#6b5a40')
    werkzeugwagen(-1.6, -2.6, -90)
    with lage(verschiebe(6.9, 0, 1.4), drehe('y', 200)): stapler()
    with lage(verschiebe(.2, 0, -10.9), drehe('y', 10)): stapel(0, None)
    with lage(verschiebe(7.6, 0, -3.4), drehe('y', 75)):       # Kranpult
        with lage(verschiebe(0, 0, 0)): pult(1.5, 'fahrzeug')
    with lage(verschiebe(7.9, .0, 4.4), drehe('y', 70)):
        with beweglich('batterie'): kasten((0, .92, 0), (.42, .3, .24), .03, **dict(kind='lack', farbe='#22466a', rau=.5)); [dreh_pol(s) for s in (-.13, .13)]
        kasten((0, .38, 0), (.9, .76, .6), .03, **GRAU); block(0, 0, .9, .6, .8)
    with lage(verschiebe(-7.7, 0, -4.2), drehe('y', 90)):
        with beweglich('rad'): 
            with lage(verschiebe(0, .4, 0), drehe('x', 78)): dreh([(.21, -.13), (.36, -.14), (.41, -.07), (.41, .07), (.36, .14), (.21, .13)], 26, 30, **GUMMI); dreh([(.22, -.03), (.08, .03), (0, .03)], 20, 30, **STAHL)
    for x, z in ((-8.6, 10.6), (-8.1, 11.1), (8.4, -9.2), (.6, -5.0)):
        with lage(verschiebe(x, 0, z)): tonne(); block(0, 0, .6, .6, .9)
    with lage(drehe('x', -90)):
        for x, y, b in ((3.2, 7.4, 3.4), (-3.6, -6.4, 3), (0, 2, 2.6), (5, -3, 2.4)): kleber('russ', x, y, b, b, .006, random.uniform(0, 360), .8)
        kleber('pfeil', 0, -9, 1.3, 1.3, .005, 0, .7); kleber('blut', -1.8, 5.2, 1.8, 1.8, .006, 40, .9, True); kleber('lande', 3.2, 7.4, 2.6, 2.6, .005, 180, .35) if False else None
        for s in (-1.6, 1.6): kleber('streifen', JEEP[0] + s, 7.4, 4.6, .14, .005, 90, .8)
    schutt(70, (-HB + 1, HB - 1, -LZ + 1, LZ - 1), .08, lambda x, z: abs(x + 3.6) > 1 or abs(z + 1.5) > 3); gerippe(-8.7, 2.0, 80)
    with lage(verschiebe(-6.6, H - .15, -10.5), drehe('x', 90)): harzfleck(0, 0, 2.2, 12, 6)
    streulicht(0, 5.6, 5, 14, 12, 260, auf=True); streulicht(0, 5.8, -5, 14, 14, 330); punkt(7.4, 2.2, -3.4, 60, (.6, .85, 1)); punkt(5.6, 2.4, 12.4, 50)


def dreh_pol(s):
    with lage(verschiebe(s, 1.07, 0)): dreh([(.03, 0), (.03, .05), (0, .05)], 10, 30, **BLANK)


PUNKTE = dict(start=[0, 0, 11.4], blick=0, ausgang=p(0, 12.7), sicherung=p(-5.4, 12.8), kranpult=p(6.9, -3.6), batterie=p(7.4, 4.3), rad=p(-7.4, -4.2), schublade=p(-2.2, -2.6), jeep=p(1.6, -6.9), maschine=[JEEP[0], .02, JEEP[1]], tor=p(3.2, -12.6),
              brut1=p(-7.8, -11.6, .1), brut2=p(7.2, -11.8, .1), brut3=p(-7.6, 9.0, .1), brut4=p(7.6, 9.8, .1), schaechte=[[-6.6, 6.4, -10.5]], wege=[[0, 10], [0, 6], [0, 2], [0, -2], [0, -7], [-6, -3], [-6.4, 3], [6, 3.4], [6.6, -10], [-3, -10.6]])
GRENZEN = [-HB + .3, HB - .3, -LZ + .3, LZ - .1]; SPIEGEL = [[-HB, 0, -LZ], [HB, H, LZ]]; SONDE = [0, 2.4, 3]; LEITLICHT = [.1, .95, .25]; DUNST = [.040, .044, .044, .012]; BELICHTUNG = 2.1
gemeinsam(globals())
