"""Mine Tiefenrausch: gezimmerter Stollen, Brecherhalle, Sprengkammer im Westen, hinter dem Verbruch Stollen 4 mit dem Schildkern."""
import hoehle as ho
from innen import *
from gelaende import *
import nyxteile as nt
from aussen_mine import lore

random.seed(77)
RAND = [(-4, -36), (4, -36), (9, -31.5), (9.6, -25), (7, -19.4), (2.9, -16.6), (2.7, -12.8), (7, -10.6), (12.4, -8), (15.4, -2), (14.4, 4.4), (9.5, 9.2), (4.4, 10.8), (2.8, 14), (2.7, 22), (2.7, 31), (-2.7, 31), (-2.7, 22), (-2.8, 14), (-4.4, 10.8), (-9, 8.8), (-12.6, 4.8), (-16, 3.3), (-20.6, 4.8), (-25.8, 3), (-27.2, -2.6), (-23.4, -7), (-17.4, -5.6),
        (-12.6, -6.2), (-7.4, -10.4), (-2.9, -12.8), (-3, -16.6), (-7, -19.4), (-9.6, -25), (-9, -31.5)]
ho.UMRISS = weich(RAND, .8, True)[0]; abstand = ho.abstand
KERN = (0., -27.2)
GLEIS = [[(0, 28.6), (0, 12), (-.6, 6.5), (-2.4, 2.6), (-6, -.4), (-12, -1.2), (-20, -1.4)], [(0, 9.5), (.8, 4), (1.2, -2), (.6, -7), (0, -11.4)]]
VERBRUCH = (0., -14.4)
HOLZ = dict(kind='weich', farbe='#6b4c30', rau=.9)
HOLZD = dict(kind='weich', farbe='#4a3523', rau=.92)


def gleisnah(x, z):
    d = np.full(np.shape(x), 99.)
    for p in GLEIS:
        for a, b in zip(p, p[1:]): d = np.minimum(d, strecke(x, z, a, b)[0])
    return d


def hoehe(x, z):
    x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); d = abstand(x, z); h = .1 + fbm(eben(x, z, 6.), 4, 143) * .32 + fbm(eben(x, z, 1.8), 3, 148) * .10 + .9 * stufe(1.6, -.6, d); g = stufe(1.9, .9, gleisnah(x, z)); r = np.hypot(x - KERN[0], z - KERN[1]); h = h * (1 - .92 * g * stufe(.3, 1., d))
    return h * (1 - stufe(3.6, 2.6, r)) + .02 * stufe(3.6, 2.6, r)


def decke_(x, z):
    x, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(z, float)); d = np.maximum(0, abstand(x, z)); w = fbm(eben(x, z, 4.), 4, 157, True); return 2.7 + 5.6 * (1 - np.exp(-np.maximum(0, d - 1.2) / 5.5)) + w * (.25 + .10 * np.minimum(d, 7)) + fbm(eben(x, z, 1.3), 3, 158) * .2 + 1.2 * stufe(10, 5, np.hypot(x - KERN[0], z - KERN[1]))


def geflecht(x, z, y=0.):
    e = eben(x, z, 2.2, np.asarray(y, float) / 2.2); w = fbm(e, 4, 171); v = fbm(e * .6, 3, 175); g = stufe(8., 3., np.hypot(x - KERN[0], z - KERN[1] + 4) + w * 4.) * stufe(2.3, 4.2, np.hypot(x - KERN[0], z - KERN[1]) + w)
    for p, q in (((0, -24), (0, -13)), ((0, -13), (5, -6)), ((-5, -31), (-8, -24))): g = np.maximum(g, stufe(.95, .3, np.abs(strecke(x, z, p, q)[0] + v * 2.2 - .3)))
    return g


def eis(P): return stufe(.16, .5, fbm(np.asarray(P) / [5., 7., 5.], 3, 161)) * .85


def anteile(x, z, y, ny):
    w = fbm(eben(x, z, 2.4), 4, 152); g = geflecht(x, z); return stufe(26, 31, z) * .9 * stufe(-.3, .3, w + .3), stufe(.25, .55, fbm(eben(x, z, 5.), 3, 163)) * .7 * (1 - g), stufe(1.8, .4, gleisnah(x, z)) * .5 + .25 * stufe(0, .5, w), g


GELAENDE = Gelaende(-29, 17, -38, 33, hoehe, anteile, loch=lambda x, z: abstand(x, z) < -2.2)
ho.GELAENDE = GELAENDE; ho.decke_ = decke_


def gewoelbe():
    x, z = np.arange(-29, 17.1, .5), np.arange(-38, 33.1, .5); X, Z = np.meshgrid(x, z, indexing='ij'); Y = decke_(X, Z); P = np.stack([X, Y, Z], -1); N = normalen(P); N = -N * np.sign(N[..., 1:2] + 1e-9)
    G = np.zeros((*X.shape, 4)); G[..., 1] = eis(P * [1, 0, 1] + [40, 0, 0]); G[..., 3] = geflecht(X, Z, 6.) * .9; G[..., 1] *= 1 - .7 * G[..., 3]; L = abstand(X, Z) < -2.2
    gitter(P, N, G, (.5, .5), dichte=.42, weg=L[:-1, :-1] & L[1:, :-1] & L[:-1, 1:] & L[1:, 1:])


def balken(a, b, d=.24, stil=HOLZ):
    """Vierkantholz zwischen zwei Punkten"""
    a, b = np.array(a, float), np.array(b, float); v = b - a; l = float(np.linalg.norm(v)); w = math.degrees(math.atan2(v[0], v[2])); n = math.degrees(math.asin(max(-1, min(1, v[1] / l))))
    with lage(verschiebe(*a), drehe('y', w), drehe('x', -n)): kasten((0, 0, l / 2), (d, d, l), .025, **stil)


def zimmerung(x, z, w, b=4.6, h=2.75, schief=0.):
    """Türstock: zwei Stempel, Kappe, Verzug darüber"""
    y = float(GELAENDE(x, z))
    with lage(verschiebe(x, 0, z), drehe('y', w)):
        for s in (-1, 1): balken((s * (b / 2 - .05), y - .3, 0), (s * (b / 2 - .28), y + h, schief * s), .27, random.choice([HOLZ, HOLZD])); block(s * (b / 2 - .15), 0, .4, .4, 3); balken((s * (b / 2 - .3), y + h - .7, 0), (s * (b / 2 - 1.0), y + h, 0), .15, HOLZD)
        balken((-b / 2, y + h + .1, -schief * .5), (b / 2, y + h + .06, schief * .5), .3)
        for k in range(5): balken((-b / 2 + .5 + k * (b - 1) / 4, y + h + .3, -1.0), (-b / 2 + .4 + k * (b - 1) / 4, y + h + .34, 1.05), .13, random.choice([HOLZ, HOLZD]))


def gleise():
    for p in GLEIS:
        q, _ = weich(p, .75); q = [(x, z) for x, z in q]
        for s in (-.42, .42):
            r = []
            for i, (x, z) in enumerate(q):
                a, b = q[max(0, i - 1)], q[min(len(q) - 1, i + 1)]; t = np.array([b[0] - a[0], b[1] - a[1]]); t = t / np.linalg.norm(t); X, Z = x - t[1] * s, z + t[0] * s; r.append((X, float(GELAENDE(X, Z)) + .13, Z))
            for i in range(0, len(r) - 1, 10): schlauch(r[i:i + 11], .045, 5, **EISEN)
        for (x, z), (a, b) in zip(q, q[1:]):
            with lage(verschiebe(x, float(GELAENDE(x, z)) + .04, z), drehe('y', math.degrees(math.atan2(a - x, b - z)))): kasten((0, 0, 0), (1.5, .14, .22), .03, 'u', **HOLZD)


def brecher():
    """Erzbrecher mit Trichter und Förderband, in der Halle rechts"""
    x, z = 8.6, 1.6; y = float(GELAENDE(x, z))
    with lage(verschiebe(x, y, z), drehe('y', -70)):
        kasten((0, .3, 0), (3.6, .9, 2.8), .08, **BETON)
        for s in (-1, 1):
            for q in (-1, 1): kasten((s * 1.5, 1.6, q * 1.1), (.24, 2.6, .24), .03, **ROST)
        prisma_t([(1.9, 1.5), (.7, .55)], 2.9, 4.1); kasten((0, 2.4, 0), (2.0, 1.4, 1.6), .08, **dict(ORANGE, farbe='#8f4a1f'))
        for s in (-1, 1):
            with lage(verschiebe(s * 1.14, 2.3, 0), drehe('z', 90)): dreh([(0, -.12), (.62, -.12), (.72, -.08), (.72, .08), (.62, .12), (0, .12)], 28, 30, **EISEN); dreh([(.14, .12), (.14, .2), (0, .2)], 12, 30, **BLANK)
        kleber('gefahr', 0, 2.5, .8, .8, .805); block(0, 0, 3.7, 2.9, 4)
        with lage(verschiebe(0, 1.0, 1.5), drehe('x', -14)):
            kasten((0, 0, 2.2), (1.1, .1, 5.0), .02, **GUMMI)
            for s in (-1, 1): kasten((s * .6, .06, 2.2), (.12, .28, 5.0), .02, **ROST)
            for k in range(6):
                for _ in range(2):
                    with lage(verschiebe(random.uniform(-.3, .3), .16, .3 + k * .75), drehe('y', random.uniform(0, 90)), drehe('x', random.uniform(-20, 20))): kasten((0, 0, 0), (.3, .24, .26), .07, kind='lack', farbe='#2c3034', rau=.7)


def prisma_t(gr, y0, y1):
    """Trichter: oben gr[0], unten gr[1] (halbe Breite, halbe Tiefe), innen offen"""
    (a, b), (c, d) = gr
    for (p, q, r, s) in (((-c, y0, d), (c, y0, d), (a, y1, b), (-a, y1, b)), ((c, y0, d), (c, y0, -d), (a, y1, -b), (a, y1, b)), ((c, y0, -d), (-c, y0, -d), (-a, y1, -b), (a, y1, -b)), ((-c, y0, -d), (-c, y0, d), (-a, y1, b), (-a, y1, -b))): flaeche(p, q, r, s, **ROST); flaeche(q, p, s, r, **dict(ROST, farbe='#4c3222'))
    for s in (-1, 1): kasten((0, y1, s * b), (2 * a + .2, .14, .14), .03, **EISEN); kasten((s * a, y1, 0), (.14, .14, 2 * b), .03, **EISEN)


def verbruch():
    """Verbruch vor Stollen 4, verschwindet mit der Sprengung"""
    x, z = VERBRUCH; R = random.Random(9)
    with beweglich('geroell', (0, -4, 0), (x, 0, z)):
        for i in range(46):
            a, b = R.uniform(-2.9, 2.9), R.uniform(-1.3, 1.3); y = R.uniform(0, 3.3) * (1 - abs(b) / 2.4); r = R.uniform(.35, .8)
            with lage(verschiebe(x + a, y, z + b), drehe('y', R.uniform(0, 360)), drehe('x', R.uniform(-40, 40))): kasten((0, 0, 0), (r * 1.4, r, r * 1.2), r * .22, kind='weich', farbe=R.choice(['#4a4d50', '#3c3f42', '#54524e']), rau=.9)
        for k in range(5): balken((x + R.uniform(-2.4, 2.4), R.uniform(0, .6), z + R.uniform(.4, 1.6)), (x + R.uniform(-2.4, 2.4), R.uniform(1.6, 2.8), z + R.uniform(-.6, .8)), .24, HOLZD)
    block(x, z, 6, 2.6, 4, 'geroell')
    for k, a in enumerate((-1.5, 0, 1.5)):
        with beweglich(f'ladung{k + 1}'): ladung(x + a, 1.0 + .3 * (k % 2), z + 1.75, 0)


def ladung(x, y, z, w):
    with lage(verschiebe(x, y, z), drehe('y', w)):
        for s in (-.09, 0, .09): schlauch([(s, -.2, 0), (s, .2, 0)], .042, 10, enden=True, **dict(kind='lack', farbe='#a8281a', rau=.55))
        for h in (-.1, .1): kasten((0, h, .0), (.29, .04, .1), .01, **DUNKEL)
        kasten((0, 0, .06), (.12, .1, .05), .012, **GRAU); kasten((.03, .02, .088), (.02, .02, .01), .003, **LICHT(ROT, 12))


def sprengkammer():
    y = float(GELAENDE(-22.4, -1.4))
    for k, (x, z, w) in enumerate(((-24.6, 1.0, 100), (-24.9, -2.8, 80), (-21.2, -4.4, 20))):
        h = float(GELAENDE(x, z))
        with lage(verschiebe(x, h - .05, z), drehe('y', w)): kiste(1.3, .7, .8, dict(kind='lack', farbe='#8a2a1c', rau=.6)); block(0, 0, 1.3, .8, .8); kleber('gefahr', .3, .36, .36, .36, .405)
        with beweglich(f'vorrat{k + 1}'): ladung(x, h + .92, z, w + 20)
    with lage(verschiebe(-18.4, float(GELAENDE(-18.4, 2.4)), 2.4), drehe('y', 160)): regal(2.7, (.12, 1.2), 2.1, .7, .7); block(0, .35, 2.8, .8, 2.2)
    nt.lampen.append(dict(art='POINT', ort=(-22.8, 2.4, -.6), ziel=(0, 0, 0), energy=170, shadow_soft_size=.1, color=(1, .5, .3)))
    with lage(verschiebe(-22.8, 3.0, -.6)): hallenlampe(12, 0, .4)


def eingang():
    with lage(wandrahmen(0, 30.2, '-z')):
        wand_mit_loch(-4, 4, 5, -1.3, 1.3, 2.8, **dict(BETON, farbe='#5b5e5e')); tuer('eingang', 2.4, 2.75, licht=BERNSTEIN); kleber('mine', 0, 3.62, 2.2, .55, .02)
        for s in (-1, 1): block(s * 2.9, -.2, 2.6, .6, 5)


def aufbauen():
    R = random.Random(27); felswand(RAND, 8.5, GELAENDE, .06, .85, eis, zu=True, saat=172, schritt=.55, kante=0, dach=1.2, geflecht=lambda P: geflecht(P[..., 0], P[..., 2], P[..., 1]) * .9); gewoelbe(); eingang(); gleise(); brecher(); verbruch(); sprengkammer()
    for z, s in ((27.4, 0), (24.2, .1), (21, 0), (17.8, -.15), (14.6, .05)): zimmerung(0, z, 0, 4.7, 2.75, s)
    for x, z, w in ((-13.4, -1.3, 86), (-16.4, -1.2, 90)): zimmerung(x, z, w, 6.4, 3.1)
    zimmerung(0, -11.6, 0, 5.0, 2.9, .1); zimmerung(0, -17.6, 0, 5.4, 2.9, -.2)
    g, m = schildkern(*KERN, 90, 5.0)
    for x, z, w, v in ((.0, 19.4, 0, True), (-7.6, -.8, 100, True), (1.1, -3.4, 4, False)): lore(x, z, w, float(GELAENDE(x, z)) + .14, v); block_an(x, z, 1.3, 2.0, math.radians(w), 1.3)
    # Generator, Grubentafel, Zünder
    with lage(verschiebe(-8.2, float(GELAENDE(-8.2, 6.2)), 6.2), drehe('y', 140)):
        kasten((0, .1, 0), (2.2, .2, 1.2), .03, **DUNKEL); kasten((-.2, .75, 0), (1.5, 1.1, 1.0), .06, **ORANGE); lamellen(-.2, .8, 1.1, .6, 7, .505); kasten((.85, .65, 0), (.5, .9, .8), .04, **GRAU); kleber('mano', .85, .85, .24, .24, .402); schlauch([(-.6, 1.3, 0), (-.6, 1.9, 0), (-.8, 2.2, -.3)], .07, 10, 3, **ROST); block(0, 0, 2.3, 1.3, 1.5)
        with beweglich('generator', (0, 0, 0), (.85, .5, .41)): schlauch([(.85, .5, .4), (.85, .5, .5), (.98, .62, .5), (.98, .62, .6)], .02, 6, **BLANK)
    with lage(verschiebe(4.6, float(GELAENDE(4.6, 8.6)), 8.9), drehe('y', 205)):
        [balken((s, -.2, 0), (s, 2.3, 0), .12) for s in (-.95, .95)]; pinnwand('schicht', 'stollen', 'zettel1'); block(0, 0, 2.1, .3, 2.3)
    with lage(verschiebe(4.4, float(GELAENDE(4.4, -6.6)), -6.6), drehe('y', 200)):
        kasten((0, .3, 0), (.5, .6, .4), .04, **ORANGE); kasten((0, .3, .205), (.36, .3, .01), .004, **DUNKEL); block(0, 0, .6, .5, .8)
        with beweglich('zuendhebel', (0, -.26, 0), (0, .7, 0)): schlauch([(0, .5, 0), (0, .95, 0)], .025, 8, **STAHL); schlauch([(-.2, .95, 0), (.2, .95, 0)], .03, 8, enden=True, **GUMMI)
    ho.kabel([(4.2, -6.9), (2.4, -8.4), (1.2, -11), (0.2, -12.3)], .018)
    ho.arbeitslampe(-5.6, 7.4, 150, kraft=300); ho.arbeitslampe(5.6, -7.6, 20, kraft=260); ho.arbeitslampe(-4.6, -21.6, 160, kraft=160, farbe=(.86, .92, 1.)); ho.arbeitslampe(11.8, -4.0, 250, kraft=240)
    ho.lichterkette([(-1.6, 29), (-1.6, 25.8), (-1.7, 22.6), (-1.6, 19.4), (-1.6, 16.2), (-1.8, 12.4), (-3.6, 8), (-6.6, 3), (-11.4, .4), (-15, .4), (-19, .6)], 2, 130); ho.lichterkette([(-1.8, 12.4), (1.4, 8), (3.4, 3), (3, -3), (1.8, -8.4), (1.6, -11)], 2, 170)
    for q in ((1.6, 23.4, 40), (-1.4, 15.4, 100), (6.4, -2.6, 10), (-10.6, -3.8, 60), (-3.6, -9.4, 20), (2.4, -19.4, 70), (-5.6, -24, 30), (6.2, -30.4, 100)): ho.leuchtstab(*q)
    for x, z, w in ((-9.4, 6.9, 40), (2.0, 12.0, -60), (-20.0, 2.2, 10)):
        with lage(auf(GELAENDE, x, z, .06) if False else nt.auf(GELAENDE, x, z, .1), drehe('y', w), drehe('x', 20)): helm(random.choice([GELBW, HELL]), True)
    gerippe(-5.6, -30.6, 30); gerippe(2.05, 21.6, -90); y = float(GELAENDE(-11, 3.6))
    for x, z in ((-11, 3.6), (-11.5, 3.0), (10.6, -6.8), (-24.6, -4.6)):
        with lage(verschiebe(x, float(GELAENDE(x, z)) - .04, z)): tonne(); block(0, 0, .6, .6, .9)
    for i, (x, z, r, h) in enumerate(((12.6, 1.8, 1.3, 1.1), (10.8, 6.4, 1.1, 1.2), (6.6, 7.8, .9, .9), (-11.4, -4.6, 1.0, 1.1), (-6.2, -8.6, 1.1, 1.2), (12.4, -6.2, .9, 1.2), (-7.6, -28.6, 1.2, 1.3), (7.4, -27.2, 1.1, 1.4), (5.0, -21.6, .8, 1.0), (4.6, -33.4, 1.2, 1.3), (-3.8, -34.0, 1.1, 1.2), (4.2, .4, .9, 1.0), (-24.8, 2.0, .9, 1.0))):
        brocken(x, z, (r, r * R.uniform(.75, 1.)), GELAENDE, h, 3, eis=.9 if i % 3 == 0 else 0, saat=i + 230, schnee=0, wehe=False)
        for _ in range(3): a, d = R.uniform(0, 6.28), r * R.uniform(1.0, 1.7); brocken(x + math.cos(a) * d, z + math.sin(a) * d, r * R.uniform(.14, .34), GELAENDE, 1., 2, saat=R.random(), dichte=.5, schnee=0)
    n = 0
    while n < 110:
        x, z = R.uniform(-26, 15), R.uniform(-35, 29)
        if abstand(x, z) > .4 and gleisnah(x, z) > 1.0: n += 1; brocken(x, z, R.uniform(.05, .2), GELAENDE, .9, 1, saat=R.random(), tief=.15, dichte=.4, schnee=0)
    n = 0
    while n < 70:
        x, z = R.uniform(-9, 9), R.uniform(-35, -18)
        if abstand(x, z) > .3: n += 1; y = float(decke_(x, z)); eiszapfen(x, y + .15, z, R.uniform(.4, 1.6), R.uniform(.04, .13), 5)
    for x, z in ((-6.4, -26.6), (6.0, -24.4), (-2.6, -32.6)):
        with lage(verschiebe(x, float(GELAENDE(x, z)), z), drehe('x', -90)): harzfleck(0, 0, 1.4, 9, 6, .4)
        nt.lampen.append(dict(art='POINT', ort=(x, 1.6, z), ziel=(0, 0, 0), energy=170, shadow_soft_size=.4, color=(1, .20, .05), grp=1))
    GELAENDE.bauen(); lampen.extend(nt.lampen); q = lambda x, z, h=1.1: [x, round(float(GELAENDE(x, z)) + h, 2), z]
    PUNKTE.update(klemme1=g[0], klemme2=g[1], klemme3=g[2], kern=m, start=q(0, 27.6, 0), blick=0, ausgang=[0, 1.3, 29.4], halle=q(-.6, 9), generator=q(-7.3, 5.2), tafel=q(4.2, 7.9), vorrat1=q(-23.7, .8), vorrat2=q(-24.0, -2.7), vorrat3=q(-21.0, -3.6), geroell=q(0, -12.4), zuender=q(4.2, -7.3), stollen4=q(0, -20.5), klopfen=q(0, -10.4), wagen=q(1.0, 18.6),
                  brut1=q(-19, 2.6, .1), brut2=q(11, 7.0, .1), brut3=q(-6.6, -22.4, .1), brut4=q(7.2, -24.6, .1), dampf=q(9.6, 3.4, .3), wege=[[0, 24], [0, 16], [0, 10], [3, 5], [4, -4], [-3, 0], [-9, -2.4], [-17, -1], [-22, 0], [0, -9], [0, -18], [4.5, -28], [-4.6, -28], [0, -32]])


GELBW = dict(kind='lack', farbe='#b8862a', rau=.55)
PUNKTE = {}


def INNEN(q): return np.ones(len(q), bool)


GRENZEN = [-28, 16, -37, 30]; SPIEGEL = [[-28, 0, -37], [16, 7, 30]]; SONDE = [0, 2.4, 2]; LEITLICHT = [.2, .9, .3]; DUNST = [.034, .030, .026, .024]; BELICHTUNG = 2.4; WEITE = 60; SCHNEE = 0.
gemeinsam(globals(), HIMMEL=[(-1, (0, 0, 0)), (1, (.001, .001, .001))])
