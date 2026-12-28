"""Eishöhle unter dem Bohrloch: Förderkorb, Lampen der Bohrmannschaft, große Halle mit drei Nestern, dahinter der Kern des Geflechts."""
import math
import random
import numpy as np
import geo
from geo import *
from bauteile import *
from gelaende import *
import nyxteile as nt
from nyxteile import rucksack, seilrolle, auf, korb

random.seed(41)
GRUEN = '#5dff8a'
RAND = [(-4, -36), (4, -36), (9.5, -32), (11.2, -25), (9, -17.5), (6.4, -13.4), (11, -11.5), (18, -9.5), (22.5, -3), (22.5, 5), (18, 10.6), (11.5, 11.8), (6.4, 12), (5.0, 16), (6.2, 20), (5.4, 23), (8.4, 27), (8.2, 33), (3.6, 37), (-3.6, 37), (-8, 33), (-7.6, 27), (-2.6, 23), (-1.6, 19.5), (-3.2, 15), (-6.4, 11.6),
        (-12, 12.4), (-18, 11), (-23, 5), (-22.4, -3), (-17, -9), (-11, -11.5), (-6.4, -13.4), (-9, -17.5), (-11.2, -25), (-9.6, -32)]
UMRISS = weich(RAND, .8, True)[0]
KERN = (0., -27.5)
NESTER = [(-15.5, 2.6, 60), (-.4, -4.6, 180), (15.6, 3.0, -60)]      # Mitte, Richtung, in der der Zündkasten steht
SCHACHT = (0., 32.4)
SAEULEN = [(-8.6, -3.4, 1.35), (8.8, -2.6, 1.5), (-9.4, 6.4, 1.0), (8.2, 6.2, 1.15), (15.4, -4.6, 1.0), (-16.2, -4.4, 1.1), (-6.4, -21.2, 1.0), (6.6, -21.8, 1.1)]


def abstand(x, z):
    """Meter bis zur Felswand, innen positiv"""
    x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); a = UMRISS[:-1]; d = UMRISS[1:] - a; X, Z = x.ravel()[:, None], z.ravel()[:, None]
    t = np.clip(((X - a[:, 0]) * d[:, 0] + (Z - a[:, 1]) * d[:, 1]) / (d ** 2).sum(1), 0, 1); r = np.sqrt((X - a[:, 0] - d[:, 0] * t) ** 2 + (Z - a[:, 1] - d[:, 1] * t) ** 2).min(1)
    b = a + d; k = (a[:, 1] > Z) != (b[:, 1] > Z); s = X < d[:, 0] * (Z - a[:, 1]) / np.where(d[:, 1] == 0, 1e-9, d[:, 1]) + a[:, 0]; innen = (k & s).sum(1) % 2 == 1
    return np.where(innen, r, -r).reshape(x.shape)


def hoehe(x, z):
    d = abstand(x, z); h = .3 + fbm(eben(x, z, 8.), 4, 43) * .55 + fbm(eben(x, z, 2.4), 3, 48) * .13 + .9 * stufe(2.2, -.6, d) - .8 * stufe(-12, -20, z) + .5 * stufe(16, 24, z)
    r = np.hypot(x - KERN[0], z - KERN[1]); h = h + .5 * np.exp(-(r / 3.2) ** 2); k = np.hypot(x - SCHACHT[0], z - SCHACHT[1]); return h + (.72 - h) * stufe(3.4, 2.0, k)


def decke_(x, z):
    d = np.maximum(0, abstand(x, z)); w = fbm(eben(x, z, 5.), 4, 57, True); h = 3.1 + 6.4 * (1 - np.exp(-d / 5.)) + w * (.35 + .12 * np.minimum(d, 7)) + fbm(eben(x, z, 1.6), 3, 58) * .22 - .8 * stufe(-12, -20, z) + .5 * stufe(16, 24, z)
    for a, b, r in SAEULEN:
        h = h - 1.1 * np.exp(-(np.hypot(x - a, z - b) / (r * 1.7)) ** 2)
    return h - 1.3 * np.exp(-(np.hypot(x - KERN[0], z - KERN[1]) / 3.) ** 2)


def geflecht(x, z, y=0.):
    """Anteil Geflecht: rund um Kern und Nester, dazwischen Adern über Boden und Decke"""
    e = eben(x, z, 2.2, np.asarray(y, float) / 2.2); w = fbm(e, 4, 71); v = fbm(e * .6, 3, 75); g = stufe(8.5, 2.5, np.hypot(x - KERN[0], z - KERN[1]) + w * 3.5)
    for a, b, _ in NESTER:
        g = np.maximum(g, stufe(3.8, 1.4, np.hypot(x - a, z - b) + w * 2.))
    for p, q in ((KERN, (0, -13)), ((0, -13), NESTER[0]), ((0, -13), NESTER[1]), ((0, -13), NESTER[2])):
        g = np.maximum(g, stufe(1.15, .35, np.abs(strecke(x, z, p[:2], q[:2])[0] + v * 2.6 - .4)))
    return g


def eis(P):
    return stufe(-.12, .30, fbm(np.asarray(P) / [6., 8., 6.], 3, 61)) * .97


def anteile(x, z, y, ny):
    d = abstand(x, z); w = fbm(eben(x, z, 2.4), 4, 52); f = stufe(-.02, .34, fbm(eben(x, z, 6.), 3, 63) + .12 * w) * .97; reif = stufe(.62, .86, ny + w * .12) * stufe(.05, .4, fbm(eben(x, z, 4.), 3, 66)) * .8 * stufe(-10, -2, z); g = geflecht(x, z)
    return reif * (1 - .6 * f) * (1 - g), f * (1 - .7 * g), 0 * x, g


GELAENDE = Gelaende(-25, 25, -39, 40, hoehe, anteile, loch=lambda x, z: abstand(x, z) < -2.4)


def gewoelbe():
    x, z = np.arange(-25, 25.1, .5), np.arange(-39, 40.1, .5); X, Z = np.meshgrid(x, z, indexing='ij'); Y = decke_(X, Z); P = np.stack([X, Y, Z], -1); N = normalen(P); N = -N * np.sign(N[..., 1:2] + 1e-9)
    G = np.zeros((*X.shape, 4)); G[..., 1] = eis(P * [1, 0, 1] + [40, 0, 0]); G[..., 3] = geflecht(X, Z, 6.) * .95; G[..., 1] *= 1 - .7 * G[..., 3]; L = (abstand(X, Z) < -2.4) | (np.hypot(X - SCHACHT[0], Z - SCHACHT[1]) < 1.5)
    gitter(P, N, G, (.5, .5), dichte=.42, weg=L[:-1, :-1] & L[1:, :-1] & L[:-1, 1:] & L[1:, 1:])


def saeule(x, z, r, saat):
    """Gewachsene Eissäule vom Boden bis zur Decke"""
    y0, y1 = float(GELAENDE(x, z)) - .4, float(decke_(x, z)) + .5; n, m = max(8, round((y1 - y0) / .45)), 20; t = np.linspace(0, 1, n + 1); w = np.arange(m + 1) / m * 2 * np.pi; T, W = np.meshgrid(t, w, indexing='ij')
    R = r * (.78 + 1.0 * np.abs(2 * T - 1) ** 3.2) * (1 + .11 * np.cos(W * 5 + 2.5 * T + saat) + .22 * fbm(np.stack([np.cos(W) * 1.2, T * (y1 - y0) * .5, np.sin(W) * 1.2], -1), 4, saat)); s = fbm(np.stack([T * 2, 0 * T, 0 * T], -1), 2, saat + 7) * .5
    P = np.stack([x + s + R * np.cos(W), y0 + (y1 - y0) * T, z + .6 * s + R * np.sin(W)], -1); P[:, -1] = P[:, 0]; N = normalen(P[:, :-1], um=True); N = np.concatenate([N, N[:, :1]], 1); N *= np.sign((N * (P - [x, 0, z]) * [1, 0, 1]).sum())
    G = np.zeros((*T.shape, 4)); G[..., 1] = np.maximum(.75, eis(P)); G[..., 3] = geflecht(P[..., 0], P[..., 2], P[..., 1]) * stufe(3.2, 1.2, P[..., 1]); G[..., 1] *= 1 - .7 * G[..., 3]; gitter(P, N, G, ((y1 - y0) / n, 6.28 * r / m), dichte=.55); block_an(x, z, r * 1.75, r * 1.75, .4 * saat, 7)


def arbeitslampe(x, z, w, h=1.9, farbe=(1, .80, .56), kraft=260, ziel=None):
    """Stativ mit Strahler, von der Bohrmannschaft"""
    y = float(GELAENDE(x, z))
    with lage(verschiebe(x, y, z), drehe('y', w)):
        for k in range(3):
            a = k * 2.094 + .5; schlauch([(0, h * .62, 0), (math.cos(a) * .48, -.05, math.sin(a) * .48)], .018, 6, **STAHL)
        schlauch([(0, h * .5, 0), (0, h, 0)], .024, 8, **EISEN)
        for s in (-.24, .24):
            with lage(verschiebe(s, h + .1, 0), drehe('x', 12)):
                kasten((0, 0, 0), (.42, .32, .13), .03, **GELB); kasten((0, 0, .068), (.34, .24, .015), .005, **LICHT('#ffe0b0', 16)); [kasten((q, 0, .085), (.012, .27, .012), .003, **DUNKEL) for q in (-.1, 0, .1)]
        schlauch([(0, h, -.06), (.08, h * .5, -.12), (.15, .03, -.4), (.5, .02, -1.0)], .012, 5, 4, **GUMMI)
    a = math.radians(w); v = np.array([math.sin(a), 0, math.cos(a)]); o = np.array([x, y + h + .1, z]) + v * .22; block(x, z, .5, .5, 2)
    nt.lampen.append(dict(art='SPOT', ort=tuple(o), ziel=tuple(o + v * 5 + [0, -1.2, 0]), energy=kraft * 9, spot_size=2.4, spot_blend=.8, shadow_soft_size=.16, color=farbe))


def lichterkette(p, alle=2, kraft=70):
    """Kabel mit Gitterlampen an der Decke entlang. p: [(x, z)]"""
    q = [np.array([x, float(decke_(x, z)) - .55, z]) for x, z in p]
    for i, (a, b) in enumerate(zip(q, q[1:])):
        schlauch([a + (b - a) * t - [0, .45 * 4 * t * (1 - t), 0] for t in np.linspace(0, 1, 9)], .014, 5, 1, **GUMMI)
    for i, a in enumerate(q):
        schlauch([a + [0, 1.4, 0], a], .012, 5, **STAHL)
        if i % alle == 0:
            with lage(verschiebe(*a)):
                dreh([(0, -.02), (.07, -.02), (.09, -.12), (0, -.12)][::-1], 12, 40, **ORANGE); dreh([(0, -.40), (.05, -.37), (.07, -.28), (.07, -.13), (0, -.13)], 12, 60, **LICHT('#ffd092', 14))
                for k in range(5):
                    w = k * 1.2566; schlauch([(.085 * math.cos(w), -.12, .085 * math.sin(w)), (.095 * math.cos(w), -.3, .095 * math.sin(w)), (.01 * math.cos(w), -.45, .01 * math.sin(w))], .006, 4, 2, **EISEN)
            nt.lampen.append(dict(art='POINT', ort=tuple(a - [0, .62, 0]), ziel=(0, 0, 0), energy=kraft, shadow_soft_size=.08, color=(1, .70, .40)))


def leuchtstab(x, z, w=0., kraft=60):
    """Knicklicht im Eis"""
    y = float(GELAENDE(x, z))
    with lage(verschiebe(x, y + .035, z), drehe('y', w), drehe('z', 4)):
        schlauch([(-.13, 0, 0), (.13, 0, 0)], .018, 8, enden=True, **LICHT('#58f0ff', 7)); schlauch([(.12, 0, 0), (.16, 0, 0)], .021, 8, enden=True, **DUNKEL)
    nt.lampen.append(dict(art='POINT', ort=(x, y + .3, z), ziel=(0, 0, 0), energy=kraft, shadow_soft_size=.05, color=(.22, .85, 1.)))


def nest(k):
    """Brutnest mit Knollen, daneben Mirnas Zündkasten"""
    x, z, w = NESTER[k]; y = float(GELAENDE(x, z)); R = random.Random(k + 3); a = math.radians(w); zx, zz = x + math.sin(a) * 2.5, z + math.cos(a) * 2.5
    with beweglich(f'nest{k + 1}', punkt=(x, y, z)):
        for i in range(11 if k != 1 else 14):
            q, d = i * 2.4 + R.uniform(-.3, .3), .32 * math.sqrt(i) * 1.05; r = R.uniform(.26, .5) * (1.25 - d * .4); px, pz = x + math.cos(q) * d, z + math.sin(q) * d
            with lage(verschiebe(px, float(GELAENDE(px, pz)) - .06 + .32 * max(0, 1 - d), pz), drehe('z', -math.cos(q) * d * 26), drehe('x', math.sin(q) * d * 26 - 90)):
                harzknolle(0, 0, r, R.uniform(.14, .55))
        for i in range(9):                      # Rippen, die das Nest umschließen
            q = i / 9 * 6.283 + .2; l = R.uniform(1.0, 1.7); p = [(1.75, -.2), (1.7, .35 * l), (1.35, .85 * l), (.8, 1.15 * l)]; schlauch([(x + math.cos(q + j * .13) * e, y + h, z + math.sin(q + j * .13) * e) for j, (e, h) in enumerate(p)], [.16, .12, .08, .02], 7, 4, **HARZ)
    with lage(verschiebe(x, y + .06, z), drehe('x', -90)):
        for i in range(12):
            q = i / 12 * 6.283 + R.uniform(-.2, .2); ranke((math.cos(q) * .9, math.sin(q) * .9, .05), (math.cos(q), math.sin(q), 0), R.uniform(1.6, 3.2), .10, 0)
    nt.lampen.append(dict(art='POINT', ort=(x, y + 1.9, z), ziel=(0, 0, 0), energy=420, shadow_soft_size=.5, color=(1, .20, .05), grp=1)); block(x, z, 2.5, 2.5, 1.3)
    zy = float(GELAENDE(zx, zz))                # Zündkasten
    with lage(verschiebe(zx, zy, zz), drehe('y', w)):
        kasten((0, .30, 0), (.56, .52, .36), .04, **ORANGE); kasten((0, .58, 0), (.60, .05, .40), .015, **DUNKEL); kasten((0, .30, .185), (.44, .36, .02), .008, **GRAU); kasten((-.12, .36, .2), (.10, .10, .03), .01, **LICHT(ROT, 8, 0)); kasten((.14, .3, .21), (.05, .2, .04), .01, **EISEN)
        for s in (-.2, .2):
            schlauch([(s, .02, 0), (s, -.12, 0)], .03, 6, **DUNKEL)
        with beweglich(f'zuender{k + 1}'):
            kasten((-.12, .36, .222), (.115, .115, .012), .004, **LICHT(GRUEN, 14, 0)); kasten((.14, .38, .245), (.07, .06, .04), .012, **dict(GELB))
    block(zx, zz, .6, .6, .7); return np.array([zx, zy, zz])


def kabel(p, r=.022, stil=None):
    q, _ = weich(p, .6); q = [(x + .12 * math.sin(i * .9), float(GELAENDE(x, z)) + .03, z + .1 * math.cos(i * 1.3)) for i, (x, z) in enumerate(q)]
    for i in range(0, len(q) - 1, 12):
        schlauch(q[i:i + 13], r, 6, 1, **(stil or dict(GUMMI, farbe='#b3401a')))


def herz():
    """Der Kern: ein glühender Leib in einem Käfig aus Strängen, zwischen Boden und Decke gewachsen"""
    x, z = KERN; y = float(GELAENDE(x, z)); o = float(decke_(x, z)); R = random.Random(8); m = y + 3.0
    with beweglich('herz', punkt=(x, m, z)):
        with lage(verschiebe(x, m, z)):
            p = [(math.sin(t) * 1.55 * (1 + .10 * math.sin(t * 9)), -math.cos(t) * 2.15) for t in np.linspace(.0, math.pi, 19)]; dreh(p, 30, 80, **dict(HARZ, farbe='#a63a10', em=.16, grp=1, rau=.12))
            for k in range(34):                 # Kammern, verschieden hell
                t, a = math.acos(1 - 2 * (k + .5) / 34), k * 2.4; f = R.uniform(.34, .66)
                with lage(verschiebe(math.sin(t) * 1.42 * math.cos(a), -math.cos(t) * 1.95, math.sin(t) * 1.42 * math.sin(a)), drehe('y', -math.degrees(a)), drehe('z', math.degrees(t) - 90)):
                    dreh([(math.sin(u) * f, -math.cos(u) * f * 1.2) for u in np.linspace(0, math.pi, 9)], 14, 80, **dict(HARZ, farbe='#a63a10', em=R.choice([.05, .12, .3, .7]), grp=1, rau=.12))
            for k in range(15):                 # Adern über der Haut
                a, v = k * .4189, R.uniform(-.8, .8); schlauch([(math.sin(t) * 1.60 * math.cos(a + v * t), -math.cos(t) * 2.2, math.sin(t) * 1.60 * math.sin(a + v * t)) for t in np.linspace(.15, 2.95, 12)], [.03 + .055 * math.sin(t) for t in np.linspace(.15, 2.95, 12)], 6, 2, **HARZ)
    for k in range(17):                         # Stränge vom Boden zur Decke
        a = k / 17 * 6.283 + R.uniform(-.12, .12); v = R.uniform(.5, 1.1) * (1 if k % 2 else -1); f = R.uniform(2.6, 4.4); g = R.uniform(2.4, 4.0); t = np.linspace(0, 1, 13)
        e = 1.95 + (f - 1.95) * np.maximum(0, 1 - t * 2.6) ** 1.7 + (g - 1.95) * np.maximum(0, (t - .58) / .42) ** 1.8; r = R.uniform(.13, .25); schlauch([(x + e[i] * math.cos(a + v * s), y - .3 + (o - y + .7) * s, z + e[i] * math.sin(a + v * s)) for i, s in enumerate(t)], [r * (1.7 - 1.0 * math.sin(math.pi * s)) for s in t], 9, 3, **HARZ)
    n = 0
    while n < 41:                               # einundvierzig Lichter, für jede Stimme eines
        a, d = R.uniform(0, 6.283), R.uniform(2.9, 8.2); px, pz = x + math.cos(a) * d, z + math.sin(a) * d
        if abstand(px, pz) > .9 and not (abs(px) < 1.2 and pz > z + 2.6):
            n += 1
            with lage(auf(GELAENDE, px, pz, -.04), drehe('x', -90)):
                harzknolle(0, 0, R.uniform(.12, .27), .7)
    with lage(verschiebe(x, y + .1, z), drehe('x', -90)):
        for i in range(16):
            q = i / 16 * 6.283; ranke((math.cos(q) * 2.6, math.sin(q) * 2.6, .08), (math.cos(q), math.sin(q), 0), R.uniform(2.8, 5.2), .15, 0)
    block(x, z, 4.6, 4.6, 4)
    for q, e, h in ((90, 1500, 3.0), (210, 900, 3.4), (330, 900, 3.4)):
        a = math.radians(q); nt.lampen.append(dict(art='POINT', ort=(x + math.cos(a) * 3.0, y + h, z + math.sin(a) * 3.0), ziel=(0, 0, 0), energy=e, shadow_soft_size=.7, color=(1, .19, .045), grp=1))


def rekorder(x, z, w):
    """Kajas Rekorder auf einem erkalteten Strang vor dem Kern"""
    y = float(GELAENDE(x, z))
    with lage(verschiebe(x, y, z), drehe('y', w)):
        dreh([(.75, -.15), (.6, .12), (.46, .42), (.36, .62), (.30, .66), (0, .68)], 14, 70, **HARZ)
        with beweglich('rekorder'):
            with lage(verschiebe(0, .68, 0), drehe('x', -8)):
                kasten((0, .09, 0), (.36, .17, .24), .03, **dict(CREME)); kasten((0, .185, -.01), (.30, .02, .17), .006, **DUNKEL)
                for s in (-.075, .075):
                    with lage(verschiebe(s, .195, -.02)):
                        dreh([(0, 0), (.055, 0), (.055, .012), (.018, .014), (.018, .02), (0, .02)], 16, 40, **BLANK)
                kasten((.13, .11, .122), (.025, .025, .01), .003, **LICHT(ROT, 14)); kasten((-.05, .09, .122), (.18, .09, .01), .004, **EISEN); schlauch([(-.17, .17, 0), (-.17, .27, 0), (.17, .27, 0), (.17, .17, 0)], .011, 6, **DUNKEL)
    block(x, z, .8, .8, .7)


def lagerplatz():
    """Letztes Lager der Bohrmannschaft am Eingang der Halle"""
    with lage(auf(GELAENDE, -4.4, 9.2), drehe('y', 24)):
        kasten((0, .72, 0), (1.5, .05, .7), .012, **HOLZ); [schlauch([(a, .7, b), (a * 1.08, -.1, b * 1.1)], .02, 6, **STAHL) for a in (-.68, .68) for b in (-.28, .28)]; block(0, 0, 1.5, .7, .8)
        with lage(verschiebe(.42, .745, -.05), drehe('y', -14)):
            kasten((0, .02, .1), (.42, .035, .28), .01, **DUNKEL)
            with lage(verschiebe(0, .04, -.05), drehe('x', -16)):
                bildschirm('welle', 0, .15, .40, .26, .0, .02)
        dreh([(0, .75), (.04, .75), (.045, .85), (.04, .85), (.036, .77), (0, .77)], 12, **ORANGE); kasten((-.4, .76, .05), (.30, .02, .22), .004, **CREME)
        with lage(verschiebe(-.55, .745, -.18)):
            helm(GELB)
        with lage(verschiebe(.1, 0, .75), drehe('y', 200)):
            rucksack(dict(STOFF, farbe='#93401d'))
        with lage(verschiebe(-1.35, 0, -.1), drehe('y', 12)):
            stapel(1, OLIV)
    for x, z, w in ((-2.0, 9.9, 60), (-6.2, 7.6, -20)):
        with lage(auf(GELAENDE, x, z, .02), drehe('y', w)):       # Schlafsäcke, leer
            kasten((0, .10, 0), (.75, .22, 1.95), .10, **dict(STOFF, farbe='#34566a')); kasten((0, .2, -.75), (.6, .16, .35), .07, **dict(STOFF, farbe='#7d8588'))
    with lage(auf(GELAENDE, -1.0, 7.8)):
        seilrolle(.3)


def aufbauen():
    BODEN.clear(); R = random.Random(17)
    felswand(RAND, 9.5, GELAENDE, .10, 1.0, eis, zu=True, saat=72, schritt=.55, kante=0, dach=1.4, geflecht=lambda P: geflecht(P[..., 0], P[..., 2], P[..., 1]) * .95)
    gewoelbe(); herz(); kasten_ = [nest(k) for k in range(3)]; rekorder(0., -22.6, 0); lagerplatz()
    for i, s in enumerate(SAEULEN):
        saeule(*s, i + 5)
    # Schacht mit Korb
    x, z = SCHACHT; y = .72
    with lage(verschiebe(x, 0, z)):
        o = float(decke_(x, z)); dreh([(1.75, 17.), (1.75, o - .5), (1.95, o - .5), (1.95, o + .6)], 26, 30, **dict(EISEN, dichte=.4)); dreh([(0, 16.8), (1.75, 16.8)], 20, **dict(DUNKEL, farbe='#050607', dichte=.2))
        for h in np.arange(o + 1, 16, 2.4):
            dreh([(1.75, h), (1.62, h + .05), (1.62, h + .2), (1.75, h + .25)], 24, 30, **dict(ROSTROT, dichte=.3))
        dreh([(1.75, y - .5), (1.75, y + .05), (1.65, y + .08), (0, y + .08)], 26, 30, **PLATTE)
        with lage(drehe('y', 180)):
            korb(y + .08)
        schlauch([(0, y + 2.45, 0), (0, 16.8, 0)], .022, 6, **STAHL)
        for a in range(4):
            w = a * math.pi / 2 + .785; schlauch([(1.45 * math.cos(w), y, 1.45 * math.sin(w)), (1.45 * math.cos(w), o + 1.5, 1.45 * math.sin(w))], .035, 6, **EISEN)
        for a, b, c, d in ((-1.3, 0, .2, 2.4), (1.3, 0, .2, 2.4), (0, 1.3, 2.4, .2)):
            block(a, b, c, d, 2.4)
    BODEN.append([x - 1.3, x + 1.3, z - 1.4, z + 1.3, .84, .84]); BODEN.append([x - 1.3, x + 1.3, z - 2.3, z - 1.4, round(float(GELAENDE(x, z - 2.3)), 2), .84, 'z'])
    for hx, hz, w, st in ((-12.6, 5.4, 40, GELB), (-13.4, 5.9, -70, ORANGE), (12.6, 4.6, 120, GELB), (1.9, -21.6, 200, HELL)):
        with lage(auf(GELAENDE, hx, hz, .06), drehe('y', w), drehe('x', 24)):
            helm(st, kaputt=st is ORANGE)
    kasten((x, .74, z - 1.85), (2.0, .06, 1.0), .015, **PLATTE)
    nt.lampen.append(dict(art='AREA', ort=(x, 15.8, z), ziel=(x, 0, z), shape='DISK', size=3., size_y=3., energy=5200, color=(.45, .72, 1.)))
    # Licht der Bohrmannschaft
    arbeitslampe(-4.6, 29.6, 150, kraft=230); arbeitslampe(-6.6, 10.6, 155, kraft=330); arbeitslampe(5.0, 9.4, 150, kraft=300); arbeitslampe(-3.6, -14.2, 172, kraft=150, farbe=(.86, .92, 1.))
    lichterkette([(1.6, 30), (2.0, 26), (1.6, 22), (2.0, 18), (1.0, 14), (-1.2, 10.6), (-6.4, 8.4), (-11.4, 6.6)], 2, 190); lichterkette([(1.0, 13.6), (5.6, 9.4), (11.0, 7.0)], 2, 190)
    for p in ((3.6, 25.2, 30), (.2, 17.0, 80), (3.4, 13.0, 10), (-12.0, -6.6, 40), (12.4, -7.4, 100), (-19.4, 7.2, 20), (19.4, 6.6, 70), (-7.4, 1.0, 130), (6.6, 1.6, 15), (-4.0, -9.4, 60), (4.2, -11.6, 100), (0.6, 3.2, 100), (-8.0, -26.0, 10), (8.2, -29.0, 70)):
        leuchtstab(*p)
    a, b, c = [(q[0], q[2]) for q in kasten_]; kabel([b, (-4, -7.6), (-10, -8.0), (-12.6, 1), a]); kabel([b, (4, -8.6), (11, -7.4), (12.2, 1), c]); kabel([b, (1.6, -11), (2.0, -17), (1.2, -22.0)])
    # Eisblöcke, Brocken, Zapfen
    for i, (x, z, r, h) in enumerate(((5.8, 29.8, 1.0, 1.1), (-5.8, 26.6, .8, 1.3), (-.6, 20.8, .7, 1.), (13.0, 8.8, 1.3, 1.1), (-13.6, 8.8, 1.2, 1.2), (18.6, -1.2, 1.3, 1.3), (-19.4, .2, 1.2, 1.2), (4.4, -7.2, 1.2, 1.2), (-4.8, 1.2, 1.1, 1.1), (3.6, 4.2, 1.2, 1.2), (12.0, -6.0, 1.2, 1.1), (-12.6, -5.4, 1.1, 1.2), (-4.2, -17.0, 1.0, 1.3), (8.0, -26.4, .9, 1.4), (-7.8, -30.6, 1.2, 1.4), (6.6, -32.4, 1.2, 1.3), (20.0, 2.8, 1.1, 1.2))):
        brocken(x, z, (r, r * R.uniform(.75, 1.)), GELAENDE, h, 3, eis=.95 if i % 3 else 0, saat=i + 130, schnee=.25, wehe=False)
        for _ in range(2):
            a, d = R.uniform(0, 6.28), r * R.uniform(1.0, 1.5); brocken(x + math.cos(a) * d, z + math.sin(a) * d, r * R.uniform(.14, .32), GELAENDE, 1., 2, eis=.9, saat=R.random(), dichte=.5, schnee=.2)
    n = 0
    while n < 230:
        x, z = R.uniform(-22, 22), R.uniform(-35, 36); d = float(abstand(x, z))
        if d > .3 and math.hypot(x - SCHACHT[0], z - SCHACHT[1]) > 2.6 and fbm(np.array([[x / 3.4, 0, z / 3.4]]), 2, 88)[0] > .08:
            n += 1; y = float(decke_(x, z)); eiszapfen(x, y + .15, z, min(y - 2.6, R.uniform(.5, 2.6)), R.uniform(.05, .17), 5)
    n = 0
    while n < 70:
        x, z = R.uniform(-22, 22), R.uniform(-35, 36)
        if abstand(x, z) > .5:
            n += 1; brocken(x, z, R.uniform(.05, .22), GELAENDE, .9, 1, saat=R.random(), tief=.15, dichte=.4, eis=R.choice([0, .9]), schnee=.2)
    GELAENDE.bauen(); LICHTER.extend(nt.lampen); orte(kasten_)


def INNEN(p):
    return np.ones(len(p), bool)


BODEN = []
PUNKTE = {}


def orte(k):
    p = lambda x, z, h=1.1: [round(float(x), 2), round(float(GELAENDE(x, z)) + h, 2), round(float(z), 2)]; vor = lambda q, i: p(q[0] + math.sin(math.radians(NESTER[i][2])) * .55, q[2] + math.cos(math.radians(NESTER[i][2])) * .55, .75)
    PUNKTE.update(start=p(.4, 28.4, 0), blick=0, probe=p(-3.4, 8.6, .9), nest1=vor(k[0], 0), nest2=vor(k[1], 1), nest3=vor(k[2], 2), kern=p(0, -20.6), rekorder=p(0, -22.0, 1.0), ausgang=[SCHACHT[0], 2.0, SCHACHT[1] - .9],
                  brut1=p(-19.6, -3.2, .1), brut2=p(8.6, -24.2, .1), brut3=p(19.4, -5.4, .1), brut4=p(-17.6, 8.6, .1), glut=[[x, float(GELAENDE(x, z)) + .2, z, 2.6] for x, z, _ in NESTER], herz=[KERN[0], float(GELAENDE(*KERN)) + 3.0, KERN[1]], dampf=p(6.0, 13.4, .1),
                  wege=[[1.8, 24], [2, 18], [1, 13], [-2.5, 5.5], [-12.4, 3.6], [-12, -2], [3, 0], [11.6, 3], [12, -3], [0, -9.5], [0, -15], [-5, -24], [5, -25]])


GRENZEN = [-24, 24, -37, 38]
SPIEGEL = [[-24, 0, -37], [24, 8.6, 38]]; SONDE = [0, 3, 2.5]; LEITLICHT = [.2, .9, .3]; DUNST = [.022, .034, .045, .026]; BELICHTUNG = 2.3; WEITE = 60; SCHNEE = 0.
HIMMEL = [(-1, (0, 0, 0)), (1, (.001, .001, .001))]
LICHTER = []
