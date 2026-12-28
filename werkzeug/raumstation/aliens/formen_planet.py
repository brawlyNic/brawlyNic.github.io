"""Die Tiere von Nyx IV: Panzer, blasse durchscheinende Haut, kaltes Leuchten. Nichts an ihnen ist menschlich.
Stoffe wie in sdf.py, hier gelesen als HAUT = Haut, GEWAECHS = Panzer, FLEISCH = Inneres, ZAHN = klares Horn, KERN = leuchtendes Organ."""
import numpy as np
from sdf import Koerper, bogen, HAUT, GEWAECHS, FLEISCH, ZAHN, KERN
from formen import V, norm, achsen, beidseits, drehung, ranken, kruste, wachsen, schaedel

PANZER, HORN, GEFLECHT = GEWAECHS, ZAHN, 5


def platte(k, m, lang, oben, r, kn, k_=.006, stoff=PANZER):
    """Panzerplatte: flacher Schild. lang = Längsrichtung, oben = nach außen, r = (halbe Breite, halbe Länge, Dicke)"""
    k.ei(m, r, kn, k_, stoff, dreh=achsen(lang, oben))


def stachel(k, a, r, l, dick, kn, krumm=(0, -.2, 0), stoff=HORN, seiten=6, n=4):
    a = np.array(a, float); r = norm(np.array(r, float)); m = np.array(krumm, float)
    p = bogen(a - r * dick, a + r * l * .5 + m * l * .12, a + r * l + m * l * .5, n=n); k.dorn(p, np.append(np.linspace(dick, dick * .3, len(p) - 1), dick * .03), kn, stoff, seiten)


def auge(k, o, r, blick, kn, lid=1.):
    """Glattes leuchtendes Auge unter einem Wulst aus Panzer"""
    o = np.array(o, float); b = norm(np.array(blick, float)); k.ei(o, (r, r, r), kn, .002, KERN); a = achsen(b)
    k.ei(o + V(0, r * .75, 0) + b * r * .10, (r * 1.25, r * .95, r * .42), kn, r * .4, PANZER, dreh=achsen(b, (0, 1, 0)))
    for j in range(5): w = (j / 4 - .5) * 3.0 - np.pi / 2; q = a[0] * np.cos(w) + a[2] * np.sin(w); k.ei(o + q * r * 1.05 - b * r * .1, (r * .42,) * 3, kn, r * .5, HAUT)


def schweif(k, p, r, knochen, grenzen, k_):
    """Schwanz, der auf mehrere Knochen verteilt ist; grenzen = z, ab dem der nächste übernimmt"""
    k.gruppe += 1; k.in_kette = True
    for i in range(len(p) - 1): z = (p[i][2] + p[i + 1][2]) / 2; k.kegel(p[i], p[i + 1], r[i], r[i + 1], knochen[sum(z < g for g in grenzen)], k_)
    k.in_kette = False


def vergroessern(k, namen, M, f):
    """Alles an diesen Knochen um M herum größer machen (Kopf im Verhältnis zum Leib)"""
    nr = {k.nr[n] for n in namen}; M = np.array(M, float)
    for z in k.formen:
        if int(z[10]) in nr:
            z[1:4] = M + (z[1:4] - M) * f
            if z[0] == 0: z[4:7] = M + (z[4:7] - M) * f; z[7:9] *= f
            else: z[4:7] *= f
    k.dornen = [(M + (p - M) * f, r_ * f, *rest) if rest[0] in nr else (p, r_, *rest) for p, r_, *rest in k.dornen]
    for n in namen:
        b = k.knochen[k.nr[n]]; b['ort'] = (M + (np.array(b['ort']) - M) * f).tolist()
        if b['spitze']: b['spitze'] = (M + (np.array(b['spitze']) - M) * f).tolist()


# ---------- Läufer ----------
def laeufer():
    """Rudeljäger auf vier Stelzen: Windhundleib, Tiefseemaul, drei Augenpaare"""
    k = Koerper(); z = np.random.default_rng(31)
    k.gelenk('becken', None, (0, 1.22, -.46)); k.gelenk('lende', 'becken', (0, 1.27, -.22)); k.gelenk('brust', 'lende', (0, 1.30, .06)); k.gelenk('hals1', 'brust', (0, 1.36, .36)); k.gelenk('hals2', 'hals1', (0, 1.47, .55)); k.gelenk('kopf', 'hals2', (0, 1.56, .72)); k.gelenk('kiefer', 'kopf', (0, 1.525, .76), [0, 1.45, 1.18])
    for i, p in enumerate(((0, 1.24, -.62), (0, 1.22, -.92), (0, 1.17, -1.22), (0, 1.11, -1.50))): k.gelenk(f'schwanz{i}', 'becken' if i == 0 else f'schwanz{i - 1}', p, [0, 1.04, -1.85] if i == 3 else None)
    # Rumpf: tiefer Kiel, Wespentaille
    k.ei((0, 1.235, .14), (.118, .185, .25), 'brust', .03); k.ei((0, 1.13, .20), (.052, .125, .20), 'brust', .06); k.ei((0, 1.30, .02), (.105, .09, .22), 'brust', .05)
    k.kegel((0, 1.27, -.02), (0, 1.27, -.26), .082, .052, 'lende', .06); k.ei((0, 1.235, -.45), (.098, .088, .145), 'becken', .06)
    schweif(k, bogen((0, 1.24, -.55), (0, 1.22, -.92), (0, 1.17, -1.22), (0, 1.11, -1.50), (0, 1.03, -1.86), n=5), np.linspace(.050, .006, 21), ('becken', 'schwanz0', 'schwanz1', 'schwanz2', 'schwanz3'), (-.62, -.92, -1.22, -1.50), .03)
    ruecken = bogen((0, 1.255, -.62), (0, 1.325, -.42), (0, 1.335, -.18), (0, 1.375, .06), (0, 1.40, .26), (0, 1.455, .42), (0, 1.565, .56), (0, 1.625, .70), n=4)
    kn = lambda q: 'becken' if q[2] < -.30 else 'lende' if q[2] < -.04 else 'brust' if q[2] < .36 else 'hals1' if q[2] < .52 else 'hals2'
    for s in (-1, 1):
        k.muskel((s * .035, 1.31, -.50), (s * .040, 1.34, -.02), .025, 'lende', .5); k.muskel((s * .045, 1.35, -.10), (s * .040, 1.40, .32), .028, 'brust', .5)
        for i in range(9):                                                    # Rippen stehen durch die Haut
            zz = .34 - i * .052; b = .122 * np.sqrt(max(.2, 1 - ((zz - .14) / .30) ** 2)); k.sehne(bogen((s * .020, 1.375, zz), (s * b * .86, 1.335, zz - .012), (s * b * 1.03, 1.225, zz - .004), (s * b * .62, 1.09, zz + .028), (s * .012, 1.035 + .02 * i * .5, zz + .05), n=4), .0062, 'brust', .011)
        k.muskel((s * .050, 1.20, -.02), (s * .055, 1.20, -.40), .022, 'lende', .5, versatz=(0, .012, 0))
        for i in range(4): k.sehne(bogen((s * .036, 1.40 - .015 * i, .30), (s * (.052 - i * .006), 1.44 - i * .032, .46), (s * .040, 1.55 - i * .022, .66), n=4), .0125, 'hals1', .012)
    k.kegel((0, 1.33, .30), (0, 1.45, .50), .078, .052, 'hals1', .05); k.kegel((0, 1.45, .50), (0, 1.54, .70), .052, .050, 'hals2', .03)
    k.sehne(bogen((0, 1.24, .38), (0, 1.36, .54), (0, 1.47, .72), n=4), np.linspace(.030, .024, 9), 'hals1', .02, FLEISCH)
    for i in range(6): k.sehne(bogen((-.026, 1.30 + i * .030, .455 + i * .036), (0, 1.285 + i * .030, .478 + i * .036), (.026, 1.30 + i * .030, .455 + i * .036), n=3), .0055, 'hals1' if i < 3 else 'hals2', .005, FLEISCH)      # Knorpelringe der Kehle
    # Schindeln über Rücken und Schwanz, dazwischen Dornen aus klarem Horn
    for i, p in enumerate(ruecken[:-1]):
        d = norm(ruecken[i + 1] - p); g = np.sin((i + 3) / (len(ruecken) + 4) * np.pi)
        platte(k, p + V(0, .006, 0) - d * .02, norm(d + V(0, -.16, 0)), (0, 1, 0), (.030 + .046 * g, .044, .011), kn(p), .005)
        for s in (-1, 1): platte(k, p + V(s * (.036 + .040 * g), -.022 - .012 * g, 0), norm(d + V(s * .1, -.16, 0)), (s * .8, 1, 0), (.028 + .016 * g, .038, .008), kn(p), .005)
        if i % 2 == 0 and i > 1: l = .10 + .13 * g; stachel(k, p + V(z.normal(0, .004), .012, 0), (z.normal(0, .08), .75, -1), l, .0085, kn(p), (0, -.35, 0))
        for s in (-1, 1):
            if i % 3 == 1: stachel(k, p + V(s * .055 * g, -.004, 0), (s * .55, .55, -1), .07 + .06 * g, .006, kn(p), (0, -.3, 0), seiten=5)
    sw = bogen((0, 1.255, -.62), (0, 1.25, -.92), (0, 1.195, -1.22), (0, 1.13, -1.50), (0, 1.045, -1.84), n=5)
    for i, p in enumerate(sw[1:-1]): platte(k, p, (0, -.14, -1), (0, 1, 0), (.036 * (1 - i / 24), .042, .009), f'schwanz{min(3, i // 5)}', .005)
    for s in (-1, 1):                                                          # Schwanzende: zwei Klingen
        k.dorn(bogen((s * .006, 1.075, -1.72), (s * .055, 1.045, -1.88), (s * .030, 1.01, -2.10), n=5), np.append(np.linspace(.010, .004, 10), .0006), 'schwanz3', PANZER, 5)
    # Kopf: langer flacher Schädel, nach hinten ausgezogener Schild
    k.ei((0, 1.572, .84), (.068, .054, .150), 'kopf', .02); k.kegel((0, 1.565, .90), (0, 1.530, 1.190), .048, .020, 'kopf', .03); k.ei((0, 1.60, .74), (.060, .042, .10), 'kopf', .03)
    for s in (-1, 1):
        k.kegel((s * .050, 1.545, .78), (s * .024, 1.520, 1.12), .016, .010, 'kopf', .014); k.muskel((s * .052, 1.585, .70), (s * .050, 1.525, .84), .026, 'kopf', .5)
        platte(k, (s * .040, 1.632, .70), (s * .28, .34, -1), (s * .35, 1, .2), (.034, .125, .010), 'kopf', .006); platte(k, (s * .022, 1.606, .99), (0, -.22, 1), (s * .5, 1, 0), (.022, .11, .008), 'kopf', .006)
        stachel(k, (s * .052, 1.668, .60), (s * .38, .42, -1), .16, .0095, 'kopf', (0, -.2, 0), PANZER)
        for j in range(3):                                                     # Kiemenspalten
            k.ei((s * .062, 1.548 - j * .003, .735 - j * .026), (.018, .026, .0042), 'kopf', .006, FLEISCH, ab=1)
        k.ei((s * .017, 1.545, 1.155), (.006, .005, .016), 'kopf', .004, FLEISCH, ab=1)
        auge(k, (s * .053, 1.592, .915), .0175, (s * .75, .25, .7), 'kopf'); auge(k, (s * .043, 1.600, .972), .0125, (s * .6, .4, .8), 'kopf'); auge(k, (s * .064, 1.583, .855), .0100, (s * 1, .15, .1), 'kopf')
    k.ei((0, 1.625, .80), (.012, .010, .11), 'kopf', .012, PANZER)
    k.ei((0, 1.512, 1.00), (.028, .022, .165), 'kopf', .006, FLEISCH, ab=1)
    for s in (-1, 1):
        k.kegel((s * .052, 1.530, .765), (s * .042, 1.470, .86), .017, .014, 'kiefer', .014); k.sehne(bogen((s * .042, 1.470, .86), (s * .036, 1.445, 1.00), (s * .012, 1.462, 1.205), n=4), np.linspace(.014, .0095, 9), 'kiefer', .010)
        platte(k, (s * .046, 1.462, .90), (0, -.22, 1), (s, -.35, 0), (.020, .085, .007), 'kiefer', .005)
    k.kegel((-.012, 1.462, 1.205), (.012, 1.462, 1.205), .011, .011, 'kiefer', .008); k.ei((0, 1.462, .98), (.030, .008, .17), 'kiefer', .010, FLEISCH); k.sehne(bogen((0, 1.478, .84), (0, 1.486, .95), (0, 1.476, 1.08), n=4), np.linspace(.015, .006, 9), 'kiefer', .008, FLEISCH)
    for s in (-1, 1):                                                          # Nadelzähne, länger als der Kiefer hoch ist
        for i in range(11):
            t = i / 10; zz = .90 + t * .285; b = .040 - .022 * t; lg = (.052 + .038 * np.sin(t * 2.6 + .5) * (1 if i % 3 else 1.6)) * z.uniform(.8, 1.15)
            k.dorn(bogen((s * b, 1.524 - .002 * i * .4, zz), (s * (b + .005), 1.500, zz + .003), (s * (b - .002), 1.518 - lg, zz + .016 * z.uniform(-.4, 1)), n=3), np.array([.0046, .0044, .0038, .003, .002, .0011, .0003]), 'kopf', HORN, 5)
            lg = (.046 + .034 * np.sin(t * 2.2 + .9) * (1 if i % 3 != 1 else 1.7)) * z.uniform(.8, 1.15)
            k.dorn(bogen((s * (b + .001), 1.452 + .012 * abs(t - .5), zz + .012), (s * (b + .009), 1.478, zz + .016), (s * (b + .005), 1.462 + lg, zz + .024), n=3), np.array([.0046, .0044, .0038, .003, .002, .0011, .0003]), 'kiefer', HORN, 5)
        for j in range(3): k.dorn(bogen((s * .040, 1.522, .850 + j * .02), (s * .043, 1.495, .852 + j * .02), (s * .040, 1.470, .856 + j * .02), n=4), np.array([.0035, .0026, .0018, .0013, .0012, .0013, .0018, .0026, .0035]), 'kopf', FLEISCH, 4, 'kiefer')
    # Beine
    def bein(P, n, s):
        for v, teil, S, E, F, B, dick in (('v', 'brust', P(.095, 1.27, .24), P(.285, .985, .085), P(.300, .470, .330), P(.350, .0, .350), 1.15), ('h', 'becken', P(.085, 1.225, -.44), P(.265, .900, -.160), P(.275, .480, -.640), P(.320, .0, -.560), 1.28)):
            m = v + n; k.gelenk('ober' + m, teil, S); k.gelenk('unter' + m, 'ober' + m, E); k.gelenk('fuss' + m, 'unter' + m, F, B.tolist()); o, u, f = norm(E - S), norm(F - E), norm(B - F); knick = norm(np.cross(np.cross(o, u), o)) * (1 if v == 'v' else 1)
            k.ei(S, (.042 * dick, .055 * dick, .055 * dick), 'ober' + m, .04); k.kegel(S, E, .025 * dick, .017 * dick, 'ober' + m, .02)
            k.muskel(S + V(0, .05, -.05), E + V(0, .05, -.012), .046 * dick, 'ober' + m, .32, versatz=(0, 0, -.018)); k.muskel(S + V(0, .03, .05), E + V(0, .03, .014), .040 * dick, 'ober' + m, .36, versatz=(0, 0, .016)); k.muskel(S + P(.022, .02, 0), E + P(.012, .05, 0), .034 * dick, 'ober' + m, .4)
            k.ei(E, (.022, .027, .025), 'unter' + m, .014); k.kegel(E, F, .0205, .0135, 'unter' + m, .014)
            for a in (-1, 1): k.muskel(E + V(0, 0, a * .012), E + (F - E) * .72 + V(0, 0, a * .006),   .0265, 'unter' + m, .26, k=.010); k.sehne([E + (F - E) * .60 + V(0, 0, a * .010), F + V(0, 0, a * .011)], .0040, 'unter' + m, .005)
            k.ei(F, (.0155, .020, .020), 'fuss' + m, .010)
            # Unterschenkel und Fuß: Panzerröhre, die in einen Eispickel ausläuft
            k.kegel(F, F + (B - F) * .55, .0125, .0110, 'fuss' + m, .010, PANZER); k.kegel(F + (B - F) * .5, F + (B - F) * .80, .0125, .0095, 'fuss' + m, .008, PANZER)
            k.dorn(bogen(F + (B - F) * .70, F + (B - F) * .88 + V(0, 0, .010), B, n=4), np.append(np.linspace(.0100, .0045, 8), .0008), 'fuss' + m, PANZER, 7)
            for a in (-1, 1): p = F + (B - F) * .78; k.dorn(bogen(p, p + P(a * .035, -.012, .020), p + P(a * .055, -.090, .030), n=3), np.append(np.linspace(.0075, .0030, 6), .0006), 'fuss' + m, PANZER, 5)
            platte(k, S + (E - S) * .30 + P(.040, .0, 0), o, P(1, .15, 0), (.044 * dick, .105, .010), 'ober' + m, .006); platte(k, S + (E - S) * .62 + P(.032, .0, 0), o, P(1, .1, 0), (.034 * dick, .085, .008), 'ober' + m, .006)
            platte(k, E + (F - E) * .22 + V(0, 0, .018 if v == 'v' else .020), u, V(0, .2, 1), (.020, .085, .007), 'unter' + m, .005)
            hint = -1 if v == 'v' else 1
            if v == 'v':                                                       # Sichel am Unterarm
                k.dorn(bogen(E + V(0, .02, -.01), E + V(0, .03, -.115), E + V(0, -.14, -.215), E + V(0, -.36, -.175), n=5), np.append(np.linspace(.022, .0075, 15), .0008), 'unter' + m, PANZER, 7)
            else: stachel(k, F + V(0, .01, -.01), (0, .35, -1), .10, .009, 'unter' + m, (0, .3, 0), PANZER)
    beidseits(k, bein); vergroessern(k, ('kopf', 'kiefer'), (0, 1.54, .74), 1.38); return k


# ---------- Speier ----------
def speier():
    """Dreibein mit hängendem Kehlsack: ein Körper wie eine Qualle auf Stelzen, vorn ein Rüssel, der sich vierfach öffnet"""
    k = Koerper(); z = np.random.default_rng(47)
    k.gelenk('rumpf', None, (0, 1.78, -.05)); k.gelenk('hals1', 'rumpf', (0, 1.80, .24)); k.gelenk('hals2', 'hals1', (0, 1.92, .46)); k.gelenk('hals3', 'hals2', (0, 1.98, .68)); k.gelenk('kopf', 'hals3', (0, 1.96, .88)); k.gelenk('kern', 'rumpf', (0, 1.42, .17), [0, 1.22, .19])
    for i in range(4): w = np.pi / 4 + i * np.pi / 2; k.gelenk(f'maul{i}', 'kopf', (np.cos(w) * .040, 1.95 + np.sin(w) * .040, 1.00), [float(np.cos(w) * .075), float(1.95 + np.sin(w) * .075), 1.20])
    k.ei((0, 1.79, -.06), (.215, .180, .290), 'rumpf', .05); k.ei((0, 1.86, .02), (.180, .130, .240), 'rumpf', .06); k.ei((0, 1.66, -.02), (.150, .110, .200), 'rumpf', .07)
    # Rückenschild aus drei Reihen Schindeln, dazwischen Schlote, aus denen Frost dampft
    for i in range(6):
        zz = .20 - i * .095; q = np.sqrt(max(.10, 1 - ((zz + .05) / .33) ** 2))
        for w, br in ((0, .115), (.62, .085), (-.62, .085), (1.18, .075), (-1.18, .075), (1.68, .060), (-1.68, .060)):
            n = norm(V(np.sin(w) * 1.0, np.cos(w) * 1.05, -.22 * (zz + .05) / .33 * -1 * 2.2 * (1 - q))); platte(k, (np.sin(w) * .222 * q, 1.80 + np.cos(w) * .188 * q, zz - .01), norm(V(0, -.05, -1) + n * .16), n, (br * (.35 + .65 * q), .082, .015), 'rumpf', .008)
    for s in (-1, 1):
        for i in range(3):
            a = V(s * (.075 + .012 * i), 1.96 - .02 * i, .06 - i * .13); r = norm(V(s * .55, 1, -.45)); l = .17 - .025 * i; k.sehne([a, a + r * l * .6, a + r * l], [.034, .026, .030], 'rumpf', .02, HAUT); k.ei(a + r * l * 1.03, (.019, .019, .019), 'rumpf', .008, FLEISCH, ab=1)
            for j in range(3): k.sehne([a + r * l * (.25 + j * .25) + norm(np.cross(r, V(0, 0, 1))) * q * .028 for q in (-1, 0, 1)], .006, 'rumpf', .008)
    # Kehlsack: leuchtet durch ein Netz aus Haut und Adern
    c = V(0, 1.42, .17); R = V(.150, .185, .150); k.ei(c, R, 'kern', .03, KERN)
    for i in range(9): w = i * 2.4; k.ei(c + V(np.cos(w) * .080, (i - 4) * .032, np.sin(w) * .080), (.080,) * 3, 'kern', .025, KERN)
    for i in range(11):
        w = i / 11 * 6.283 + z.normal(0, .1); p = [c + V(np.cos(w + q * .35 * (1 if i % 2 else -1)) * np.sin(q) * R[0], np.cos(q) * R[1], np.sin(w + q * .35 * (1 if i % 2 else -1)) * np.sin(q) * R[2]) * 1.03 for q in np.linspace(.30, 2.95 if i % 3 == 0 else 1.9, 9)]; k.sehne(p, np.linspace(.020, .006, 9), 'kern', .016, HAUT)
    k.sehne(bogen((0, 1.66, .10), (0, 1.58, .14), (0, 1.52, .16), n=4), [.10, .098, .095, .09, .088, .088, .09, .095, .10], 'rumpf', .05); k.ei((0, 1.235, .175), (.042, .035, .042), 'kern', .02)
    # Hals: Schwanenbogen mit Ringen
    hals = bogen((0, 1.78, .12), (0, 1.80, .26), (0, 1.915, .46), (0, 1.985, .68), (0, 1.962, .90), n=5); hn = lambda q: 'rumpf' if q[2] < .22 else 'hals1' if q[2] < .44 else 'hals2' if q[2] < .67 else 'hals3'
    for i in range(len(hals) - 1): q = i / (len(hals) - 1); k.kegel(hals[i], hals[i + 1], .092 - .038 * q, .092 - .038 * (q + 1 / 20), hn((hals[i] + hals[i + 1]) / 2), .03)
    for i in range(2, len(hals) - 1):
        q = i / len(hals); d = norm(hals[min(i + 1, len(hals) - 1)] - hals[i - 1]); platte(k, hals[i] + V(0, .078 - .030 * q, 0) - d * .01, norm(d * -1 + V(0, .30, 0)), (0, 1, -.1), (.062 - .02 * q, .040, .010), hn(hals[i]), .005); r = .088 - .036 * q; a = achsen(d)
        k.sehne([hals[i] + (a[0] * np.cos(w) + a[2] * np.sin(w)) * r for w in np.linspace(np.pi * 1.05, np.pi * 1.95, 7) * (1 if a[2][1] > 0 else -1)], .0085, hn(hals[i]), .009, FLEISCH if i % 2 else HAUT)
    # Kopf: Kranz aus Augen um einen Rüssel
    k.ei((0, 1.965, .92), (.080, .078, .110), 'kopf', .03); platte(k, (0, 2.030, .89), (0, .16, -1), (0, 1, .1), (.078, .115, .015), 'kopf', .008)
    for s in (-1, 1): platte(k, (s * .066, 2.000, .87), (s * .30, .06, -1), (s, .8, 0), (.044, .105, .012), 'kopf', .008); stachel(k, (s * .070, 2.035, .80), (s * .5, .45, -1), .15, .012, 'kopf', (0, .2, 0), PANZER)
    auge(k, (0, 2.030, .985), .021, (0, .45, 1), 'kopf')
    for s in (-1, 1): auge(k, (s * .056, 2.010, .978), .0165, (s * .7, .35, .7), 'kopf'); auge(k, (s * .082, 1.968, .955), .0130, (s * 1, .1, .5), 'kopf'); auge(k, (s * .078, 1.925, .950), .0095, (s * 1, -.2, .5), 'kopf')
    k.ei((0, 1.95, 1.03), (.034, .034, .085), 'kopf', .012, FLEISCH, ab=1)
    for i in range(4):
        w = np.pi / 4 + i * np.pi / 2; d = V(np.cos(w), np.sin(w), 0); q = V(-np.sin(w), np.cos(w), 0); n = f'maul{i}'; C = V(0, 1.95, 0)
        p = bogen(C + d * .044 + V(0, 0, .985), C + d * .062 + V(0, 0, 1.07), C + d * .058 + V(0, 0, 1.15), C + d * .036 + V(0, 0, 1.215), n=4)
        for e in (-1, 0, 1): k.sehne(p + q * e * np.linspace(.020, .003, len(p))[:, None], np.interp(np.arange(len(p)), [0, 3, 12], [.0200, .0135, .006]) * (1 if e == 0 else .85), n, .006)
        for j in (2, 5, 8): platte(k, p[j] + d * .017, norm(p[j] - p[j + 2] + d * .02), d, (.024 - .0018 * j, .032, .006), n, .004)
        k.sehne(p[1:] - d * .015, np.linspace(.012, .004, len(p) - 1), n, .008, FLEISCH)
        for j in range(8):
            t = 1.5 + j * 1.35; a = p[int(min(t, 11))] - d * .012
            for e in (-1, 1): k.dorn(bogen(a + q * e * .012, a + q * e * .010 - d * .010, a + q * e * .008 - d * (.030 + .004 * (j % 3)) + V(0, 0, -.012), n=2), np.array([.0042, .0038, .003, .0018, .0003]), n, HORN, 5)
        k.dorn(bogen(p[-3], p[-1], p[-1] - d * .006 + V(0, 0, .055), n=3), np.append(np.linspace(.008, .003, 6), .0005), n, PANZER, 6)
    # Drei Beine: Hüfte tief, Knie hoch über dem Rücken
    for i, w in enumerate((.72, -.72, np.pi)):
        d = V(np.sin(w), 0, np.cos(w)); S = V(0, 1.74, -.05) + d * V(.17, 0, .22); E = V(0, 2.36 if i < 2 else 2.30, -.05) + d * .56; F = V(0, 1.02, -.05) + d * .84; B = V(0, 0, -.05) + d * .93
        k.gelenk(f'ober{i}', 'rumpf', S); k.gelenk(f'unter{i}', f'ober{i}', E); k.gelenk(f'fuss{i}', f'unter{i}', F, B.tolist()); o, u, f = norm(E - S), norm(F - E), norm(B - F); q = norm(np.cross(V(0, 1, 0), d))
        k.ei(S, (.080, .085, .080), f'ober{i}', .05); k.kegel(S, E, .040, .026, f'ober{i}', .03); k.muskel(S - d * .04 + V(0, .06, 0), E - d * .02 - o * .06, .058, f'ober{i}', .35, versatz=-d * .02); k.muskel(S + d * .05, E + d * .012 - o * .08, .050, f'ober{i}', .4, versatz=d * .02)
        for e in (-1, 1): k.muskel(S + q * e * .035, E + q * e * .012, .036, f'ober{i}', .4)
        k.ei(E, (.042, .044, .042), f'unter{i}', .02); platte(k, E + V(0, .034, 0) + d * .01, norm(d + V(0, -.5, 0)), (0, 1, 0), (.044, .070, .013), f'unter{i}', .007); stachel(k, E + V(0, .03, 0), -d * .6 + V(0, 1, 0), .15, .014, f'unter{i}', tuple(-d * .4), PANZER)
        k.kegel(E, F, .028, .017, f'unter{i}', .02)
        for e in (-1, 1): k.muskel(E + q * e * .014, E + (F - E) * .55 + q * e * .010, .034, f'unter{i}', .25, k=.012); k.sehne([E + (F - E) * .45 + q * e * .016, F + q * e * .015], .0062, f'unter{i}', .008)
        for j in range(4): a = E + (F - E) * (.16 + j * .2); platte(k, a + d * (.030 - .003 * j), u, d, (.032 - .003 * j, .125, .008), f'unter{i}', .006)
        k.ei(F, (.024, .028, .024), f'fuss{i}', .014); k.kegel(F, F + (B - F) * .75, .020, .013, f'fuss{i}', .012, PANZER); k.dorn(bogen(F + (B - F) * .65, F + (B - F) * .85 + d * .012, B, n=4), np.append(np.linspace(.0145, .007, 8), .001), f'fuss{i}', PANZER, 7)
        for e in (-1, 0, 1): r = norm(d * (.9 if e else -1.) + q * e * 1.1); a = F + (B - F) * .86; k.dorn(bogen(a, a + r * .045 + V(0, -.010, 0), a + r * .085 + V(0, -.140, 0), n=4), np.append(np.linspace(.0145, .006, 8), .0008), f'fuss{i}', PANZER, 6)
    # Fäden unter dem Bauch, tasten in der Luft
    for i in range(7):
        w = i / 7 * 6.283 + .3; a = V(np.sin(w) * .115, 1.60, -.10 + np.cos(w) * .13); l = z.uniform(.42, .72); b = a + V(z.normal(0, .02), -l * .5, z.normal(0, .02)); e = a + V(z.normal(0, .04), -l, z.normal(0, .04)); k.gelenk(f'faden{i}a', 'rumpf', a); k.gelenk(f'faden{i}b', f'faden{i}a', b, e.tolist())
        m = (a + b) / 2; k.sehne([a, m, b], [.017, .0115, .0095], f'faden{i}a', .014, HAUT); k.sehne([b, (b + e) / 2, e], [.0095, .0075, .0055], f'faden{i}b', .004, HAUT); k.ei(e, (.012, .017, .012), f'faden{i}b', .006, KERN)
    return k


# ---------- Gräber ----------
GLIEDER = 13
def graeber():
    """Vier Meter Tausendfüßer. Der Kopf ist ein Bohrer aus drei Schaufeln, dahinter ein leuchtender Schlund. In Ruhe liegt er gestreckt entlang z"""
    k = Koerper(); z = np.random.default_rng(53); y = .32; ab = .30; rad = lambda i: .245 * (1 - .035 * max(0, GLIEDER - 4 - i) ** 1.18) if i < GLIEDER - 3 else .245 - .012 * (i - GLIEDER + 4)
    zz = [(i - GLIEDER) * ab for i in range(GLIEDER)]
    for i in range(GLIEDER): k.gelenk(f's{i}', None if i == 0 else f's{i - 1}', (0, y, zz[i]), [0, y, zz[i] + ab])
    k.gelenk('kopf', f's{GLIEDER - 1}', (0, y, 0), [0, y, .20]); k.gelenk('kern', 'kopf', (0, y, .10), [0, y, .22])
    for i in range(GLIEDER):
        r = max(rad(i), .05); n = f's{i}'; m = zz[i] + ab * .5; k.ei((0, y, m), (r * .92, r * .86, ab * .66), n, .03); k.ei((0, y - r * .34, m), (r * .74, r * .62, ab * .60), n, .03, FLEISCH if i % 2 else HAUT)
        for j in range(3): k.sehne([V(np.cos(w) * r * .84, y + np.sin(w) * r * .90, m + (j - 1) * ab * .30) for w in np.linspace(-np.pi * .88, -np.pi * .12, 7)], .013 * r / .24, n, .014)
        # Rückenpanzer: ein breiter Schild und zwei Flanken, nach hinten überstehend
        platte(k, (0, y + r * .74, m - .03), (0, .10, -1), (0, 1, 0), (r * .74, ab * .74, r * .24), n, .010)
        for s in (-1, 1):
            platte(k, (s * r * .74, y + r * .42, m - .03), (s * .08, .06, -1), (s * 1, .75, 0), (r * .52, ab * .68, r * .17), n, .010); platte(k, (s * r * .92, y - r * .08, m - .02), (s * .10, 0, -1), (s * 1, .05, 0), (r * .30, ab * .56, r * .11), n, .008)
            stachel(k, (s * r * .52, y + r * .88, m - ab * .25), (s * .5, .9, -1), .10 + .10 * r / .24, .018 * r / .24, n, (0, -.4, 0), PANZER); stachel(k, (s * r * 1.02, y + r * .12, m - ab * .3), (s, .15, -.9), .12 * r / .24, .014 * r / .24, n, (0, -.2, 0), PANZER)
        stachel(k, (0, y + r * .95, m - ab * .2), (0, 1, -.8), .15 * r / .24, .021 * r / .24, n, (0, -.4, 0), PANZER)
        if i > 0:                                                              # Beinpaar: Haken, mit denen er sich durch den Schnee zieht
            for s, q in ((1, 'L'), (-1, 'R')):
                a = V(s * r * .72, y - r * .46, m); b = a + V(s * r * .85, r * .10, .03); c = b + V(s * r * .42, -r * .95, .07); g = f'bein{i}{q}'; k.gelenk(g, n, a, c.tolist())
                k.kegel(a, b, .036 * r / .24, .024 * r / .24, g, .014); k.muskel(a - V(s * .02, 0, 0), b, .036 * r / .24, g, .4); k.ei(b, (.027 * r / .24,) * 3, g, .010, PANZER); k.dorn(bogen(b - (c - b) * .05, b + (c - b) * .5 + V(s * .03, 0, 0), c, n=4), np.append(np.linspace(.022, .009, 8), .0012) * r / .24, g, PANZER, 7)
    k.sehne(bogen((0, y, zz[0] + .1), (0, y, zz[0] - .15), (0, y + .02, zz[0] - .42), n=4), np.linspace(.055, .008, 9), 's0', .03, PANZER)
    # Kopf: Kragen, drei Schaufeln, innen Zahnreihen bis in den Schlund
    k.ei((0, y, .02), (.215, .205, .17), 'kopf', .03); k.ei((0, y, .22), (.135, .135, .20), 'kopf', .02, FLEISCH, ab=1)
    for j in range(9): w = j / 9 * 6.283; d = V(np.cos(w), np.sin(w), 0); platte(k, V(0, y, .02) + d * .205, V(0, 0, -1) + d * .25, d, (.080, .125, .020), 'kopf', .010); stachel(k, V(0, y, -.06) + d * .225, d * .8 + V(0, 0, -1), .15, .017, 'kopf', tuple(d * -.1), PANZER)
    for j in range(6): w = j / 6 * 6.283 + .5; d = V(np.cos(w), np.sin(w), 0); auge(k, V(0, y, .115) + d * .195, .0175, d + V(0, 0, .8), 'kopf')
    k.ei((0, y, .09), (.085, .085, .075), 'kern', .02, KERN)
    for j in range(6): w = j / 6 * 6.283; k.ei((np.cos(w) * .055, y + np.sin(w) * .055, .12), (.040, .040, .045), 'kern', .015, KERN)
    for ring in range(2):
        for j in range(12): w = j / 12 * 6.283 + ring * .26; d = V(np.cos(w), np.sin(w), 0); a = V(0, y, .125 + ring * .05) + d * (.112 + ring * .018); k.dorn(bogen(a + d * .015, a - d * .025 + V(0, 0, .012), a - d * (.062 - ring * .008) + V(0, 0, -.012), n=3), np.array([.0085, .008, .007, .0055, .004, .002, .0005]), 'kopf', HORN, 6)
    for j in range(3):
        w = np.pi / 2 + j * 2 * np.pi / 3; d = V(np.cos(w), np.sin(w), 0); q = V(-np.sin(w), np.cos(w), 0); n = f'maul{j}'; A = V(0, y, .12) + d * .175; T_ = V(0, y, .66) + d * .062; k.gelenk(n, 'kopf', A, T_.tolist())
        p = bogen(A - V(0, 0, .03), V(0, y, .27) + d * .205, V(0, y, .43) + d * .150, V(0, y, .56) + d * .100, T_, n=4); br = np.interp(np.linspace(0, 1, len(p)), [0, .3, .65, 1], [.125, .150, .088, .010])
        for i in range(0, len(p) - 1): dd = norm(p[i + 1] - p[i]); g = achsen(dd, d); k.ei((p[i] + p[i + 1]) / 2, (br[i], np.linalg.norm(p[i + 1] - p[i]) * .85, .026 - .010 * i / len(p)), n, .018 if i < 4 else .007, PANZER, dreh=g)
        k.sehne(p + d * .020, np.append(np.linspace(.020, .010, len(p) - 1), .004), n, .014, PANZER)
        for e in (-1, 1): k.sehne(p[2:] + d * .010 + q * e * br[2:, None] * .55, np.linspace(.011, .004, len(p) - 2), n, .010, PANZER)
        k.sehne(p[:-3] - d * .022, np.linspace(.055, .014, len(p) - 3), n, .03, FLEISCH)
        for i in range(2, len(p) - 1):                                        # Randzähne greifen ineinander
            for e in (-1, 1): a = p[i] + q * e * br[i] * .90; r = norm(q * e * .55 - d * .9 + V(0, 0, .35)); k.dorn(bogen(a - r * .012, a + r * .025, a + r * (.055 + .02 * (i % 2)) + V(0, 0, -.012), n=3), np.array([.0095, .009, .0078, .006, .0042, .0022, .0005]), n, HORN, 6)
            if i < 11:
                for e in (-.45, 0, .45): a = p[i] - d * .040 + q * e * br[i]; k.dorn(bogen(a, a - d * .020 - V(0, 0, .006), a - d * .038 - V(0, 0, .024), n=2), np.array([.0065, .006, .0045, .0025, .0004]), n, HORN, 5)
        for i in range(3): w2 = w + np.pi / 3; e = V(np.cos(w2), np.sin(w2), 0); a = V(0, y, .10) + e * .17 + V(0, 0, i * .035); b = f'maul{(j + 1) % 3}'
    return k


# ---------- Koloss ----------
def koloss(befallen=False):
    """Vier Meter Rammbock: Schultern wie ein Fels, Hammerfäuste, der Kopf ein Schild. Unter den Rückenplatten sitzen die Wärmeorgane"""
    k = Koerper(); z = np.random.default_rng(61)
    k.gelenk('becken', None, (0, 1.95, -1.25)); k.gelenk('lende', 'becken', (0, 2.20, -.70)); k.gelenk('brust', 'lende', (0, 2.45, -.05)); k.gelenk('hals', 'brust', (0, 2.42, .80)); k.gelenk('kopf', 'hals', (0, 2.25, 1.20)); k.gelenk('kiefer', 'kopf', (0, 1.98, 1.22), [0, 1.62, 1.85])
    k.gelenk('schwanz0', 'becken', (0, 1.95, -1.75)); k.gelenk('schwanz1', 'schwanz0', (0, 1.72, -2.25), [0, 1.35, -2.8])
    k.ei((0, 2.40, .15), (.78, .72, .82), 'brust', .12); k.ei((0, 2.78, .12), (.62, .46, .66), 'brust', .15); k.ei((0, 1.95, .30), (.50, .42, .58), 'brust', .15)
    k.ei((0, 2.18, -.62), (.58, .52, .62), 'lende', .18); k.ei((0, 1.98, -1.22), (.52, .46, .50), 'becken', .15); schweif(k, bogen((0, 2.02, -1.55), (0, 1.95, -1.80), (0, 1.72, -2.25), (0, 1.36, -2.80), n=5), np.linspace(.30, .035, 16), ('becken', 'schwanz0', 'schwanz1'), (-1.75, -2.25), .10)
    for s in (-1, 1):
        for i in range(7): zz = -.05 - i * .15; b = .66 - .025 * i; k.sehne(bogen((s * .20, 2.86 - i * .07, zz + .05), (s * b * .85, 2.62 - i * .06, zz), (s * b * 1.02, 2.12 - i * .02, zz + .02), (s * b * .6, 1.66 + i * .01, zz + .12), n=4), .036, 'brust' if i < 3 else 'lende', .05)
        k.muskel((s * .22, 2.95, -.10), (s * .24, 2.30, -1.25), .15, 'lende', .4); k.muskel((s * .30, 1.75, .40), (s * .26, 1.72, -1.0), .13, 'lende', .5); k.muskel((s * .35, 2.95, .30), (s * .20, 2.55, 1.05), .17, 'hals', .4)
        k.muskel((s * .30, 1.95, .55), (s * .22, 1.98, 1.15), .15, 'hals', .4)
    k.kegel((0, 2.45, .60), (0, 2.28, 1.15), .42, .33, 'hals', .15)
    for i in range(5): k.sehne([V(np.cos(w) * (.46 - .02 * i), 2.38 - .04 * i + np.sin(w) * .42, .68 + i * .095) for w in np.linspace(-np.pi * .95, -np.pi * .05, 9)], .030, 'hals', .035, FLEISCH if i % 2 else HAUT)
    # Kopf: ein Schild mit sechs Augen darunter, breiter Kiefer mit Hauern
    k.ei((0, 2.26, 1.36), (.33, .30, .36), 'kopf', .08); k.kegel((0, 2.18, 1.42), (0, 2.03, 1.72), .24, .13, 'kopf', .1)
    for (x, yy, zz, b, l, d, n, o) in ((0, 2.55, 1.38, .30, .40, .075, (0, -.42, 1), (0, 1, .42)), (0, 2.33, 1.72, .24, .30, .070, (0, -1.1, 1), (0, .7, 1)), (.27, 2.50, 1.32, .22, .40, .060, (.10, -.35, 1), (.75, 1, .3)), (-.27, 2.50, 1.32, .22, .40, .060, (-.10, -.35, 1), (-.75, 1, .3)), (.23, 2.30, 1.66, .16, .26, .055, (0, -1, 1), (.8, .5, .8)), (-.23, 2.30, 1.66, .16, .26, .055, (0, -1, 1), (-.8, .5, .8))): platte(k, (x, yy, zz), n, o, (b, l, d), 'kopf', .02)
    for s in (-1, 1):
        for j, (x, yy, zz, br, l) in enumerate(((.40, 2.56, 1.36, .26, .34), (.60, 2.50, 1.26, .22, .30), (.78, 2.40, 1.14, .16, .25))):      # Rammschild, breiter als der Kopf
            platte(k, (s * x, yy, zz), (s * (.10 + j * .16), -.75, 1), (s * (.25 + j * .2), .8, .75), (br, l, .070 - j * .012), 'kopf', .018); platte(k, (s * (x + .02), yy - .19, zz + .10), (s * .1, -1.2, .8), (s * .3, .5, 1), (br * .8, l * .55, .052), 'kopf', .014)
        k.kegel((s * .15, 2.44, 1.25), (s * .74, 2.42, 1.10), .16, .075, 'kopf', .06)
        k.dorn(bogen((s * .72, 2.36, 1.14), (s * .98, 2.24, 1.34), (s * 1.02, 2.06, 1.72), (s * .84, 1.96, 2.04), n=5), np.append(np.linspace(.092, .030, 15), .004), 'kopf', PANZER, 9)
        for j in range(3): stachel(k, (s * (.34 + j * .20), 2.70 - j * .06, 1.12 - j * .05), (s * (.2 + j * .3), 1, -.5), .20 - j * .03, .042, 'kopf', (0, 0, -.3), PANZER, 7)
        auge(k, (s * .205, 2.13, 1.70), .036, (s * .6, .1, 1), 'kopf'); auge(k, (s * .275, 2.17, 1.58), .029, (s * 1, .1, .7), 'kopf'); auge(k, (s * .145, 2.07, 1.79), .023, (s * .4, 0, 1), 'kopf')
        k.kegel((s * .26, 2.02, 1.26), (s * .24, 1.76, 1.45), .10, .085, 'kiefer', .05); k.sehne(bogen((s * .24, 1.76, 1.45), (s * .22, 1.70, 1.68), (s * .10, 1.72, 1.90), n=4), np.linspace(.085, .060, 9), 'kiefer', .05); platte(k, (s * .28, 1.80, 1.50), (0, -.25, 1), (s, -.2, 0), (.11, .28, .035), 'kiefer', .014)
        k.dorn(bogen((s * .20, 1.76, 1.72), (s * .30, 1.86, 1.92), (s * .27, 2.10, 2.06), n=5), np.append(np.linspace(.048, .016, 10), .003), 'kiefer', HORN, 8); k.muskel((s * .27, 2.28, 1.20), (s * .25, 1.84, 1.38), .10, 'kiefer', .5, stoff=FLEISCH)
        for i in range(6):
            t = i / 5; a = V(s * (.19 - .12 * t), 1.98, 1.50 + .33 * t); k.dorn(bogen(a, a + V(0, -.05, .01), a + V(0, -.115 - .03 * (i % 2), .02), n=3), np.array([.024, .023, .020, .016, .011, .006, .001]), 'kopf', HORN, 6); a = V(s * (.18 - .11 * t), 1.755, 1.54 + .33 * t); k.dorn(bogen(a, a + V(0, .05, .01), a + V(0, .11 + .03 * (i % 2), .01), n=3), np.array([.024, .023, .020, .016, .011, .006, .001]), 'kiefer', HORN, 6)
        for j in range(3): k.ei((s * .335, 2.20 - j * .02, 1.26 - j * .07), (.05, .085, .016), 'kopf', .02, FLEISCH, ab=1)
        for j in range(4): k.dorn(bogen((s * .20, 1.97, 1.42 + j * .05), (s * .205, 1.88, 1.43 + j * .05), (s * .195, 1.79, 1.46 + j * .05), n=4), np.array([.018, .013, .009, .006, .005, .006, .009, .013, .018]), 'kopf', FLEISCH, 5, 'kiefer')
    k.kegel((-.10, 1.72, 1.90), (.10, 1.72, 1.90), .062, .062, 'kiefer', .04); k.ei((0, 1.74, 1.62), (.17, .045, .28), 'kiefer', .04, FLEISCH); k.ei((0, 1.93, 1.62), (.14, .085, .28), 'kopf', .02, FLEISCH, ab=1)
    # Wärmeorgane: eines im Nacken, eines an jeder Flanke
    for i, (o, r, b) in enumerate((((0, 2.98, -.42), .23, 'lende'), ((.60, 2.36, -.62), .20, 'lende'), ((-.60, 2.36, -.62), .20, 'lende'))):
        o = V(*o); aus = norm(V(o[0] * 1.6, .9 if i == 0 else .35, -.15)); k.ei(o + aus * .10, (r * 1.35,) * 3, b, .04, FLEISCH, ab=1); k.gelenk(f'kern{i}', b, o); k.ei(o, (r, r, r), f'kern{i}', .02, KERN)
        for j in range(7): k.ei(o + norm(z.normal(0, 1, 3)) * r * .6, (r * .48,) * 3, f'kern{i}', .03, KERN)
        a = achsen(aus)
        for j in range(10): w = j / 10 * 6.283; v = a[0] * np.cos(w) + a[2] * np.sin(w); k.sehne(bogen(o + v * r * 1.55 + aus * .10, o + v * r * 1.12 + aus * r * .55, o + v * r * .55 + aus * r * 1.02, n=4), np.linspace(.055, .012, 9), b, .035, FLEISCH if j % 2 else HAUT)
    # Rückenplatten: drei bewegliche Deckel über den Organen, sonst feste Schindeln
    for n, o, l, ob, r, sp in (('deckel0', (0, 3.06, -.10), (0, -.42, -1), (0, 1, -.38), (.46, .56, .075), (0, 2.86, -.95)), ('deckel1', (.52, 2.80, -.52), (.18, -1, -.22), (1, .30, -.12), (.44, .42, .065), (.74, 2.02, -.66)), ('deckel2', (-.52, 2.80, -.52), (-.18, -1, -.22), (-1, .30, -.12), (.44, .42, .065), (-.74, 2.02, -.66))):
        o = V(*o); k.gelenk(n, 'lende', o, list(sp)); m = (o + V(*sp)) / 2 + norm(V(*ob)) * .11; platte(k, m, l, ob, r, n, .02); a = achsen(l, ob)
        for j in range(3): platte(k, m + norm(V(*ob)) * .045 + norm(V(*l)) * (j - 1) * .24, norm(V(*l)) + norm(V(*ob)) * .22, ob, (r[0] * (.72 - .12 * j), .21, .05), n, .015)
        for j in range(4) if n == 'deckel0' else (0, 3): stachel(k, m + norm(V(*ob)) * .07 + a[0] * (j - 1.5) * r[0] * .42, norm(V(*ob)) + V(0, .2, -.5), .30 + .12 * (j in (1, 2)), .045, n, (0, .1, -.3), HORN, 7)
    for i in range(6):                                                         # Schulterwall
        w = (i - 2.5) / 2.5; o = V(w * .66, 3.12 - .30 * w * w, .30 - .10 * abs(w)); platte(k, o, (w * .4, -.40, 1), (w * .9, 1, .30), (.25, .46, .085), 'brust', .02); platte(k, o + V(w * .10, .035, -.32), (w * .4, -.10, 1), (w * .9, 1, .0), (.22, .32, .070), 'brust', .02)
    for i in range(13): w = z.uniform(-1, 1); a = V(w * .62, 3.18 - .30 * w * w, z.uniform(-.05, .50)); l = z.uniform(.30, .78) * (1.15 - abs(w) * .5); stachel(k, a, (w * .55 + z.normal(0, .1), 1, -.42 + z.normal(0, .12)), l, .055 + .05 * l, 'brust', (0, .1, -.15), HORN, 6, 5)      # Eis, das auf ihm gewachsen ist
    for i in range(5): o = V(0, 2.50 - i * .055, -1.12 - i * .17); platte(k, o, (0, -.35, -1), (0, 1, -.25), (.40 - .045 * i, .20, .055), 'becken', .02); stachel(k, o + V(0, .04, 0), (0, 1, -.9), .26, .042, 'becken', (0, -.2, 0), PANZER)
    for i in range(6): o = V(0, 2.08 - i * .145, -1.86 - i * .175); platte(k, o, (0, -.75, -1), (0, 1, -.7), (.21 - .026 * i, .17, .04), 'schwanz0' if i < 3 else 'schwanz1', .014)
    # Glieder
    def glied(P, n, s):
        for v, teil, S, E, F, B, g in (('v', 'brust', P(.70, 2.62, .32), P(1.18, 1.72, .12), P(1.10, .80, .55), P(1.10, .0, .62), 1.35), ('h', 'becken', P(.42, 1.92, -1.22), P(.72, 1.18, -.82), P(.70, .55, -1.34), P(.74, .0, -1.18), 1.)):
            m = v + n; k.gelenk('ober' + m, teil, S); k.gelenk('unter' + m, 'ober' + m, E); k.gelenk('fuss' + m, 'unter' + m, F, B.tolist()); o, u = norm(E - S), norm(F - E); L, M_ = np.linalg.norm(E - S), np.linalg.norm(F - E)
            k.ei(S, (.23 * g, .25 * g, .24 * g), 'ober' + m, .12); k.kegel(S, E, .17 * g, .12 * g, 'ober' + m, .08); k.muskel(S + V(0, .10, -.12), E - o * .10 + V(0, 0, -.06), .19 * g, 'ober' + m, .35, k=.05, versatz=(0, 0, -.06)); k.muskel(S + V(0, .06, .12), E - o * .12 + V(0, 0, .06), .18 * g, 'ober' + m, .38, k=.05, versatz=(0, 0, .06)); k.muskel(S + P(.10, 0, 0), E + P(.04, .1, 0), .15 * g, 'ober' + m, .4, k=.05)
            k.ei(E, (.135 * g, .15 * g, .14 * g), 'unter' + m, .06); k.kegel(E, F, .115 * g, .125 * g if v == 'v' else .085 * g, 'unter' + m, .06)
            for a in (-1, 1): k.muskel(E + V(0, 0, a * .05), F + V(0, .08, a * .05), .135 * g, 'unter' + m, .4, k=.04)
            for j in range(3): platte(k, S + (E - S) * (.12 + .27 * j) + P(.17 * g, .03, 0), o, P(1, .25, 0), (.23 * g - .02 * j, .27 * g, .055), 'ober' + m, .02)
            for j in range(3): platte(k, E + (F - E) * (.10 + .30 * j) + P(.115 * g, 0, .03), u, P(1, .1, .25), (.17 * g, .22 * g, .045), 'unter' + m, .018); platte(k, E + (F - E) * (.12 + .30 * j) + V(0, 0, .12 * g), u, V(0, .1, 1), (.14 * g, .20 * g, .04), 'unter' + m, .018)
            stachel(k, E + V(0, .02, -.10), P(.35, .4, -1), .42 * g, .068 * g, 'unter' + m, (0, .3, 0), PANZER, 8)
            if v == 'v':                                                       # Hammerfaust: ein Block aus Panzer mit drei stumpfen Klauen
                k.ei((F + B) / 2 + V(0, .10, .0), (.245, .31, .26), 'fuss' + m, .06); k.ei(F + V(0, -.02, 0), (.20, .20, .20), 'fuss' + m, .06)
                for j in range(5): w = (j - 2) * .62; d = V(np.sin(w), 0, np.cos(w)); platte(k, F + V(0, -.36, 0) + d * .235, (d[0] * .10, -1, d[2] * .10), d, (.135, .28, .062), 'fuss' + m, .02)
                for j in range(3): d = norm(P((j - 1) * .55, 0, 1)); a = V(F[0], .22, F[2]) + d * .20; k.dorn(bogen(a, a + d * .16 + V(0, .03, 0), a + d * .32 + V(0, -.19, 0), n=5), np.append(np.linspace(.090, .045, 10), .010), 'fuss' + m, PANZER, 8)
                k.ei((F[0], .10, F[2] + .02), (.23, .10, .25), 'fuss' + m, .04)
            else:
                k.ei(F, (.12, .13, .13), 'fuss' + m, .05); k.kegel(F, B + V(0, .12, 0), .095, .125, 'fuss' + m, .05); platte(k, F + (B - F) * .4 + V(0, 0, .10), B - F, V(0, .1, 1), (.11, .20, .035), 'fuss' + m, .016); k.ei(B + V(0, .09, .02), (.16, .09, .18), 'fuss' + m, .05)
                for j in range(3): d = norm(P((j - 1) * .55, 0, 1)); a = B + V(0, .11, .04) + d * .13; k.dorn(bogen(a, a + d * .12 + V(0, .015, 0), a + d * .23 + V(0, -.10, 0), n=4), np.append(np.linspace(.058, .026, 8), .005), 'fuss' + m, PANZER, 7)
    beidseits(k, glied)
    if befallen:
        n = len(k.formen); befall(k)
        for f in k.formen[n:]: f[11] = GEFLECHT if f[11] == GEWAECHS else f[11]
    return k


def befall(k):
    """Das Geflecht hat den Koloss durchwachsen und trägt die Gesichter der Besatzung an ihm"""
    z = np.random.default_rng(77); k.formen = [f for f in k.formen]
    for i, (o, b, yy, xx, g) in enumerate((((.40, 2.98, .62), 'brust', .5, -.45, 1.75), ((-.62, 2.72, .66), 'brust', -.75, -.10, 1.9), ((.10, 1.72, .86), 'brust', .1, .15, 1.6), ((-.50, 2.02, .78), 'brust', -.45, .05, 1.5), ((.60, 1.98, .74), 'brust', .65, .0, 1.45), ((-.80, 2.28, -.20), 'brust', -1.45, -.10, 1.5))):
        n = f'mund{i}'; k.gelenk(n, b, o); o = V(*o); R = drehung(yy, xx, z.normal(0, .3)); k.ei(o - R @ V(0, -.05, .14), (.20 * g / 1.6,) * 3, b, .10, GEWAECHS); schaedel(k, o, g, b, n, 40 + i, R, 1.1)
        for j in range(6): w = j / 6 * 6.283 + z.normal(0, .3); k.sehne(bogen(o + R @ V(np.cos(w) * .24, .05 + np.sin(w) * .25, -.18), o + R @ V(np.cos(w) * .13, .06 + np.sin(w) * .15, .03), o + R @ V(np.cos(w + .5) * .06, .09 + np.sin(w + .5) * .08, .10), n=4), np.linspace(.036, .008, 9), b, .025, GEWAECHS)
    ranken(k, 91, [(.3, 2.9, .5), (-.4, 2.8, .5), (0, 2.0, .9), (.6, 2.2, -.2), (-.7, 2.3, .1)], .034, 'brust', 6, 1.1, (0, -.3, .1), 1.1, .02); ranken(k, 92, [(.2, 2.35, 1.0), (-.2, 2.35, 1.0)], .026, 'hals', 6, .9, (0, .1, 1), .7, .016)
    ranken(k, 93, [(0, 2.5, -.9), (.4, 2.0, -.9), (-.4, 2.0, -.9)], .030, 'lende', 6, 1.0, (0, -.2, -.6), 1., .02)
    for s, n in ((1, 'L'), (-1, 'R')): ranken(k, 94 + s, [(s * .95, 2.3, .4), (s * 1.15, 1.8, .2)], .028, 'oberv' + n, 7, 1.2, (0, -1, 0), .4, .016)
    kruste(k, 21, (.45, 2.95, .30), .24, 60, .085, (0, 1, .4)); kruste(k, 22, (-.55, 2.75, .20), .24, 50, .080, (0, 1, .2)); kruste(k, 23, (0, 2.05, .75), .26, 50, .070, (0, 0, 1)); wachsen(k)


ARTEN = dict(laeufer=laeufer, speier=speier, graeber=graeber, koloss=koloss, koloss_befallen=lambda: koloss(True))
GITTER = dict(laeufer=.030, speier=.036, graeber=.044, koloss=.080, koloss_befallen=.080)
