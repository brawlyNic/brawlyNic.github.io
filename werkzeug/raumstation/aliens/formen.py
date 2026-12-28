"""Die Kreaturen: Skelett, Muskeln, Haut. Blick nach +Z, links ist +X, Meter."""
import numpy as np
from sdf import Koerper, feld, neigung, naechste, bogen, spiegel, HAUT, GEWAECHS, FLEISCH, ZAHN, KERN

V = lambda *a: np.array(a, float)
norm = lambda v: v / (np.linalg.norm(v) + 1e-12)


def schlauch(p, r, s):
    n = len(p); T = np.gradient(p, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12; h = V(0, 1, 0) if abs(T[0][1]) < .8 else V(1, 0, 0)
    v = []; N = norm(np.cross(T[0], h))
    for i in range(n):
        N = norm(N - T[i] * (N @ T[i])); B = np.cross(T[i], N)
        for j in range(s): w = j / s * 2 * np.pi; v.append(p[i] + (N * np.cos(w) + B * np.sin(w)) * r[i])
    t = []
    for i in range(n - 1):
        for j in range(s): a, b = i * s + j, i * s + (j + 1) % s; t += [(a, b, b + s), (a, b + s, a + s)]
    t += [(0, j + 1, j) for j in range(1, s - 1)]; e = (n - 1) * s; t += [(e, e + j, e + j + 1) for j in range(1, s - 1)]
    return np.array(v), np.array(t, 'i4')


def achsen(z, oben=(0, 1, 0)):
    """Zeilen: quer, längs (z), dick"""
    z = norm(np.array(z, float)); x = norm(np.cross(z, np.array(oben, float))); return np.array([x, z, np.cross(x, z)])


def beidseits(k, bau):
    for s, n in ((1, 'L'), (-1, 'R')):
        bau(lambda *p, s=s: V(p[0] * s, p[1], p[2]), n, s)


def ranken(k, saat, orte, r, kn, n=5, laenge=.25, richtung=(0, -1, 0), streuung=.6, k_=.010):
    """Vorgemerkt: schwarzes Geflecht, das über die Haut kriecht (siehe wachsen)"""
    k.straenge += [(saat, np.array(o, float), r, k.nr[kn], n, laenge, norm(np.array(richtung, float)), streuung, k_) for o in orte]


def wachsen(k):
    """Führt jeden Strang Schritt für Schritt auf der fertigen Haut entlang, mit Verzweigungen"""
    F = k.fertig(); alle = np.arange(len(F)); f = lambda p: feld(F, alle, len(F), *p)
    grad = lambda p: neigung(F, alle, len(F), *p, .002)
    def auf(p):
        for _ in range(5): p = p - grad(p) * f(p) * .9
        return p
    for saat, o, r, nr, n, l, d0, st, k_ in k.straenge:
        z = np.random.default_rng(saat + int(abs(o[0] * 977 + o[1] * 331))); offen = [(auf(o + z.normal(0, r * 1.5, 3)), norm(d0 + z.normal(0, st, 3)), l * z.uniform(.6, 1.15), r * z.uniform(.7, 1.2)) for _ in range(n)]
        while offen:
            p, d, rest, dick = offen.pop(); P = [p]; R = [dick]; ganz = rest
            while rest > 0 and len(P) < 40:
                g = grad(p); d = norm(d + z.normal(0, .38, 3) + d0 * .12); d = norm(d - g * (d @ g)); s = max(dick * 2.2, .009)
                p = auf(p + d * s); rest -= s; P.append(p + g * dick * .15); R.append(max(dick * (rest / ganz) ** .6 if rest > 0 else 0, .0016))
                if z.random() < .13 and rest > ganz * .25: offen.append((p, norm(d + np.cross(g, d) * z.choice([-1, 1]) * .9), rest * .7, R[-1] * .75))
            k.gruppe += 1; k.in_kette = True
            for i in range(len(P) - 1):
                # Knochen des nächsten Hautstücks übernehmen, damit der Strang mitgeht
                m = (P[i] + P[i + 1]) / 2; w = naechste(F, *m)
                k.kegel(P[i], P[i + 1], R[i], R[i + 1], k.knochen[int(F[w, 10])]['name'], k_, GEWAECHS)
            k.in_kette = False


def kruste(k, saat, mitte, radius, n, gr, blick):
    """Pusteln und Platten aus schwarzem Geflecht auf der Haut"""
    z = np.random.default_rng(saat); F = k.fertig(); alle = np.arange(len(F)); f = lambda p: feld(F, alle, len(F), *p)
    for _ in range(n):
        p = np.array(mitte, float) + z.normal(0, 1, 3) * radius + np.array(blick, float) * .05; e = .002
        for _ in range(7):
            g = neigung(F, alle, len(F), *p, e); p = p - g * f(p) * .9
        if abs(f(p)) > .01: continue
        w = naechste(F, *p); r = gr * z.uniform(.35, 1.15)
        k.ei(p + g * r * .15, (r, r * z.uniform(.7, 1.4), r * .75), k.knochen[int(F[w, 10])]['name'], r * .7, GEWAECHS, dreh=achsen(norm(z.normal(0, 1, 3)), g))


def hand(k, n, s, w, d, quer, gr=1., finger=((-.034, .27, -.30), (-.010, .31, -.08), (.018, .30, .12), (.040, .25, .34)), daumen=True, name='hand', kralle=1., r0=.0125, starr=False):
    """Menschenähnliche Hand mit zu langen Fingern. w Handgelenk, d Richtung, quer = zur Daumenseite"""
    q = quer; flach = np.cross(d, q)
    m = w + d * .13 * gr
    k.ei(w + d * .075 * gr, (.040 * gr, .082 * gr, .019 * gr), name + n, .02, dreh=np.array([q, d, flach]))
    for i, (x, l, sp) in enumerate(finger):
        x = -x; sp = -sp
        a = m + q * x * gr; r = norm(d + q * sp * .75); l = l * gr; b = a + r * l * .42 + flach * .012 * gr; e = b + (norm(r - flach * .25)) * l * .34; f = e + norm(r - flach * .55) * l * .2
        A, B = (name + n,) * 2 if starr else (f'{name}f{i}a{n}', f'{name}f{i}b{n}')
        if not starr: k.gelenk(A, name + n, a); k.gelenk(B, A, b, f.tolist())
        k.sehne([w + q * x * .5 * gr + flach * .012 * gr, a + flach * .008 * gr], [.005 * gr, .008 * gr], name + n, .008)
        k.kegel(a, b, r0 * gr, r0 * .72 * gr, A, .010); k.ei(a, (r0 * 1.35 * gr,) * 3, A, .012)
        k.kegel(b, e, r0 * .78 * gr, r0 * .62 * gr, B, .006); k.ei(b, (r0 * 1.12 * gr,) * 3, B, .008)
        k.kegel(e, f, r0 * .7 * gr, r0 * .5 * gr, B, .006, GEWAECHS)
        k.dorn(bogen(e + (f - e) * .55, f + (f - e) * .25 + flach * .004 * gr, f + norm(r - flach * .9) * .055 * gr * kralle, n=4), np.append(np.linspace(r0 * .62, r0 * .28, 8), .0006) * gr, B, GEWAECHS, 6)
    if daumen:
        a = w + d * .035 * gr + q * .03 * gr; b = a + norm(d * .8 + q * .8 - flach * .3) * .085 * gr; f = b + norm(d + q * .3 - flach * .4) * .08 * gr
        A, B = (name + n,) * 2 if starr else (f'{name}f9a{n}', f'{name}f9b{n}')
        if not starr: k.gelenk(A, name + n, a); k.gelenk(B, A, b, f.tolist())
        k.kegel(a, b, .019 * gr, .011 * gr, A, .02); k.kegel(b, f, .012 * gr, .008 * gr, B, .006)
        k.dorn(bogen(b + (f - b) * .6, f + (f - b) * .15, f + norm(d - flach * .7) * .045 * gr * kralle, n=4), np.append(np.linspace(.0085, .0035, 8), .0006) * gr, B, GEWAECHS, 6)


def schaedel(k, M, gr, kopf='kopf', kiefer='kiefer', saat=1, R=np.eye(3), zahnlang=1., ohne=()):
    """Kopf ohne Augen: Haut ist über die leeren Höhlen gewachsen. M = Ursprung am Kiefergelenk"""
    P = lambda x, y, z: M + R @ V(x, y, z) * gr
    E = lambda *a, **b: k.ei(*a, **b, dreh=R.T)
    E(P(0, .078, -.045), V(.070, .072, .140) * gr, kopf, .03)                         # Schädeldach, weit nach hinten gezogen
    E(P(0, .088, -.165), V(.052, .050, .110) * gr, kopf, .05)
    E(P(0, .045, .060), V(.056, .064, .066) * gr, kopf, .04)                          # Gesicht ohne Augen
    k.kegel(P(0, .125, .010), P(0, .052, .122), .024 * gr, .012 * gr, kopf, .04)
    for s in (-1, 1):
        k.kegel(P(s * .070, .030, -.010), P(s * .046, .022, .088), .013 * gr, .016 * gr, kopf, .022)     # Jochbein
        k.kegel(P(s * .022, .000, .110), P(s * .056, .006, .040), .013 * gr, .012 * gr, kopf, .015)     # Oberkiefer
        k.muskel(P(s * .060, .11, -.06), P(s * .064, .000, .010), .021 * gr, kopf, .4)
        for j in range(3):                                                                               # Falten, wo die Haut über den Schädel spannt
            k.sehne([P(s * (.012 + j * .016), .148 - j * .014, -.02 - j * .02), P(s * (.018 + j * .017), .146 - j * .016, -.13), P(s * (.012 + j * .012), .125 - j * .014, -.235)], np.array([.003, .0065, .003]) * gr, kopf, .010)
    for s in (-1, 1):
        E(P(s * .040, .062, .104), V(.024, .022, .022) * gr, kopf, .030 * gr, HAUT, ab=1)
        E(P(s * .062, .014, .058), V(.013, .020, .030) * gr, kopf, .018 * gr, HAUT, ab=1)
        E(P(s * .0085, .030, .134), V(.0042, .013, .012) * gr, kopf, .006 * gr, FLEISCH, ab=1)
        for j in range(3): E(P(s * (.079 - j * .003), .060 - j * .004, -.03 - j * .030), V(.010, .012, .0045) * gr, kopf, .008 * gr, FLEISCH, ab=1)   # Hörspalten
    E(P(0, -.012, .070), V(.036, .024, .062) * gr, kopf, .008 * gr, FLEISCH, ab=1)                    # Mundhöhle
    # Unterkiefer
    U = [P(0, -.052, .122)]
    for s in (-1, 1):
        k.kegel(P(s * .066, .008, -.004), P(s * .060, -.040, .012), .012 * gr, .013 * gr, kiefer, .012)
        k.kegel(P(s * .060, -.040, .012), P(s * .024, -.054, .108), .013 * gr, .0115 * gr, kiefer, .014)
        k.sehne([P(s * .070, .022, .022), P(s * .064, -.018, .030), P(s * .052, -.044, .038)], .0055 * gr, kiefer, .008, FLEISCH)
    k.kegel(P(-.024, -.054, .108), P(.024, -.054, .108), .012 * gr, .012 * gr, kiefer, .014)
    E(P(0, -.055, .055), V(.040, .011, .055) * gr, kiefer, .014, FLEISCH)                             # Mundboden
    k.sehne([P(0, -.045, .02), P(0, -.036, .06), P(0, -.040, .096)], np.array([.018, .015, .008]) * gr, kiefer, .012, FLEISCH)
    z = np.random.default_rng(saat)
    for oben in (1, 0):
        for i in range(13):
            t = (i - 6) / 6 + z.normal(0, .02); w = t * 1.25; x = np.sin(w) * .042; zz = .070 + np.cos(w) * .050 - (0 if oben else .006)
            l = (.030 + .013 * (abs(i - 6) in (2, 3)) + z.normal(0, .003)) * zahnlang * (1.15 if oben else .9); y = -.004 if oben else -.046; rr = .0062 + .0012 * z.random()
            r = -1 if oben else 1; a = P(x, y - r * .008, zz); e = P(x * 1.0 + z.normal(0, .0025), y + r * l, zz + .010 * (1 if oben else .4) + z.normal(0, .002))
            k.dorn(bogen(a, (a + e) / 2 + R @ V(0, 0, .004) * gr, e, n=3), np.array([rr, rr * 1.08, rr, rr * .92, rr * .72, rr * .42, rr * .08]) * gr, kopf if oben else kiefer, ZAHN, 6)
    for s in (-1, 1):                                                                                     # Hautfetzen und Schleim im Mundwinkel
        for j in range(4):
            x = .050 - j * .006; k.dorn(bogen(P(s * x, .004, .050 + j * .017), P(s * (x - .002), -.022, .050 + j * .016), P(s * x, -.046, .044 + j * .016), n=4), np.array([.0042, .003, .002, .0015, .0014, .0015, .002, .003, .0042]) * gr * (1 - j * .14), kopf, FLEISCH, 4, kiefer)


def jaeger():
    k = Koerper(); z = np.random.default_rng(4)
    k.gelenk('becken', None, (0, 1.20, 0)); k.gelenk('lende', 'becken', (0, 1.31, -.02)); k.gelenk('bauch', 'lende', (0, 1.47, .0)); k.gelenk('brust', 'bauch', (0, 1.64, -.01))
    k.gelenk('hals1', 'brust', (0, 2.00, -.02)); k.gelenk('hals2', 'hals1', (0, 2.11, .035)); k.gelenk('kopf', 'hals2', (0, 2.21, .10)); k.gelenk('kiefer', 'kopf', (0, 2.232, .125), [0, 2.17, .25])
    k.gelenk('kern', 'brust', (0, 1.79, .02))
    # Wirbelsäule und Rumpf
    ruecken = bogen((0, 1.16, -.055), (0, 1.32, -.075), (0, 1.50, -.075), (0, 1.68, -.105), (0, 1.86, -.125), (0, 1.99, -.085), (0, 2.10, -.02), (0, 2.23, .045), n=4)
    kn = lambda y: 'becken' if y < 1.27 else 'lende' if y < 1.42 else 'bauch' if y < 1.60 else 'brust' if y < 1.97 else 'hals1' if y < 2.09 else 'hals2'
    k.ei((0, 1.80, -.005), (.172, .235, .128), 'brust', .03); k.ei((0, 1.90, -.075), (.165, .11, .085), 'brust', .06)                 # Brustkorb
    k.ei((0, 1.945, -.03), (.150, .075, .085), 'brust', .05)
    k.kegel((0, 1.56, -.02), (0, 1.40, -.025), .092, .066, 'bauch', .07); k.kegel((0, 1.42, -.03), (0, 1.27, -.02), .066, .080, 'lende', .06)     # eingefallener Bauch
    for s in (-1, 1):
        k.kegel((s * .045, 1.25, -.03), (s * .118, 1.275, .015), .030, .024, 'becken', .03); k.kegel((s * .118, 1.275, .015), (s * .070, 1.16, .045), .021, .020, 'becken', .025)   # Beckenkamm
        k.muskel((s * .035, 1.22, -.07), (s * .045, 1.62, -.095), .026, 'lende', .5); k.muskel((s * .04, 1.55, -.09), (s * .055, 1.93, -.12), .026, 'brust', .5)
        k.muskel((s * .10, 1.60, .02), (s * .095, 1.28, .01), .017, 'lende', .4, versatz=(-s * .015, 0, 0))
        k.muskel((s * .03, 1.58, .075), (s * .03, 1.24, .040), .017, 'lende', .5, versatz=(0, 0, -.022))
    k.ei((0, 1.17, -.005), (.085, .062, .068), 'becken', .04)
    for i, p in enumerate(ruecken[::1]):                                      # Dornfortsätze unter der Haut
        k.ei(p + V(0, 0, -.006), (.012, .016, .026), kn(p[1]), .014)
    for i, p in enumerate(ruecken[6:-3:2]):
        l = .05 + .045 * np.sin(i / 8 * np.pi); k.dorn(bogen(p + V(0, 0, -.012), p + V(z.normal(0, .004), -.012, -.02 - l * .55), p + V(z.normal(0, .008), -.045 - l * .2, -.02 - l), n=3), np.array([.011, .0105, .0095, .008, .006, .0035, .0006]), kn(p[1]), GEWAECHS, 5)
    # Brusthöhle, von einem gezackten Spalt geöffnet; die Hälften sind eigene Knochen
    k.ei((0, 1.785, .018), (.128, .185, .092), 'brust', .01, FLEISCH, ab=1)
    beidseits(k, lambda P, n, s: (k.gelenk('klappeO' + n, 'brust', P(.135, 1.86, .0), P(.0, 1.88, .13).tolist()), k.gelenk('klappeU' + n, 'brust', P(.130, 1.70, .0), P(0, 1.66, .12).tolist())))
    def rippen(P, n, s):
        for i in range(8):
            y = 1.955 - i * .047; b = .165 * np.sqrt(max(.1, 1 - ((y - 1.80) / .262) ** 2)); kl = ('klappeO' if y > 1.785 else 'klappeU') + n; q = b / .165
            hinten = bogen(P(.022, y + .035, -.118 * q - .005), P(b * .72, y + .030, -.092 * q), P(b * 1.02, y, -.005), n=4); vorn = bogen(P(b * 1.02, y, -.005), P(b * .80, y - .030, .080 * q), P(.034, y - .046, .121 * q), n=4)
            k.sehne(hinten, .0085, 'brust', .010); k.sehne(vorn, np.linspace(.0085, .0075, len(vorn)), kl, .010)
            # Rippenenden als Zähne, die in den Spalt greifen
            a = P(.030, y - .044, .112 * q); e = P(-.020, y - .055 + .0235 * (s > 0), .128 * q + .004)
            k.dorn(bogen(a, (a + e) / 2 + V(0, 0, .008), e, n=4), np.append(np.linspace(.0088, .0030, 8), .0006), kl, ZAHN, 6)
            a = P(.040, y - .02, .092 * q); e = P(.005, y - .035, .055 * q); k.dorn(bogen(a, (a + e) / 2 + V(0, .006, 0), e, n=3), np.append(np.linspace(.006, .002, 6), .0005), kl, ZAHN, 5)
        for j in range(4):
            y = 1.92 - j * .085; k.dorn(bogen(P(.05, y, .072), P(.0, y - .015, .066), P(-.05, y - .01, .070), n=4), np.array([.004, .003, .0022, .0016, .0013, .0016, .0022, .003, .004]), 'klappeO' + n if y > 1.785 else 'klappeU' + n, FLEISCH, 4, ('klappeO' if y > 1.785 else 'klappeU') + ('R' if n == 'L' else 'L'))
    beidseits(k, rippen)
    k.keil((0, 1.79, .11), (.0055, .225, .075), 'brust', .006, FLEISCH, welle=.0045)
    k.ei((0, 1.785, .012), (.050, .078, .046), 'kern', .02, KERN)             # Kern in der Höhle, an Strängen aufgehängt
    for i in range(7):
        w = i * 2.4; k.ei(V(np.cos(w) * .032, 1.785 + (i - 3) * .021, .012 + np.sin(w) * .032), (.021, .025, .021), 'kern', .012, KERN)
    for i in range(8):
        w = i / 8 * 6.283; e = V(np.cos(w) * .125, 1.785 + np.sin(w) * .17, -.02 + .02 * np.sin(i * 3)); k.sehne(bogen(V(np.cos(w) * .035, 1.785 + np.sin(w) * .06, .0), (V(0, 1.785, 0) + e) / 2 + z.normal(0, .015, 3), e, n=3), .0055, 'kern', .012, FLEISCH)
    # Hals: Sehnenstränge
    k.kegel((0, 1.97, -.045), (0, 2.11, .012), .050, .040, 'hals1', .04); k.kegel((0, 2.11, .012), (0, 2.235, .065), .040, .043, 'hals2', .03)
    for s in (-1, 1):
        k.sehne(bogen((s * .024, 1.985, .062), (s * .040, 2.10, .055), (s * .062, 2.235, .062), n=4), [.010] * 4 + [.012] * 4 + [.010], 'hals1', .012)
        k.sehne(bogen((s * .085, 1.985, -.03), (s * .052, 2.08, .0), (s * .052, 2.23, .03), n=4), .012, 'hals1', .016)
        k.sehne(bogen((s * .010, 1.985, .055), (s * .013, 2.09, .068), (s * .016, 2.19, .105), n=4), .0075, 'hals1', .008)
    schaedel(k, V(0, 2.232, .115), 1.30)
    # Arme, viel zu lang
    def arm(P, n, s):
        S, E, W = P(.225, 1.945, -.03), P(.555, 1.575, -.065), P(.925, 1.165, -.01); d = norm(W - E); o = norm(E - S)
        k.gelenk('schulter' + n, 'brust', P(.05, 1.965, .0)); k.gelenk('oberarm' + n, 'schulter' + n, S); k.gelenk('unterarm' + n, 'oberarm' + n, E); k.gelenk('hand' + n, 'unterarm' + n, W)
        hinten = V(0, 0, -1)
        k.sehne(bogen(P(.03, 1.965, .075), P(.12, 1.985, .055), P(.215, 1.985, -.015), n=4), .0125, 'schulter' + n, .012)      # Schlüsselbein
        k.muskel(P(.07, 1.99, -.05), S + V(0, .02, -.01), .026, 'schulter' + n, .5); k.muskel(P(.03, 2.07, -.02), S + V(0, .02, -.02), .020, 'schulter' + n, .5, k=.03)
        k.ei(P(.135, 1.86, -.110), (.060, .095, .016), 'schulter' + n, .025, dreh=achsen((-.35 * s, 1, .15), (0, 0, 1)))       # Schulterblatt
        k.muskel(P(.10, 1.90, .085), S + o * .10 + V(0, 0, .02), .021, 'schulter' + n, .45)
        k.ei(S, (.050,) * 3, 'oberarm' + n, .03); k.muskel(S + V(0, .03, 0), S + o * .24 + P(.02, 0, 0), .042, 'oberarm' + n, .3)
        for j in range(5):                                                                     # Flughaut: gespannte Haut zwischen Flanke und Arm
            t = j / 4; k.sehne(bogen(P(.150 - .03 * t, 1.88 - .28 * t, -.05 - .02 * t), P(.21 + .03 * t, 1.84 - .10 * t, -.05), S + o * (.07 + .15 * t) + V(0, -.012, -.01), n=3), .0115, 'schulter' + n, .034)
        k.kegel(S, E, .024, .019, 'oberarm' + n, .02); k.muskel(S + o * .04 + V(0, 0, .02), E + V(0, 0, .014), .034, 'oberarm' + n, .5, versatz=(0, 0, .016)); k.muskel(S + o * .02 - V(0, 0, .02), E - V(0, 0, .018), .036, 'oberarm' + n, .4, versatz=(0, 0, -.016))
        k.ei(E, (.029,) * 3, 'unterarm' + n, .018); k.kegel(E + V(0, 0, -.012), E - d * .02 + V(0, 0, -.036), .017, .012, 'unterarm' + n, .012)
        q = norm(np.cross(d, V(0, 0, 1)))
        for a, r in ((-1, .013), (1, .012)): k.kegel(E + q * a * .012, W + q * a * .017, .015, r, 'unterarm' + n, .010)
        for i in range(5):
            w = i / 5 * 6.283 + .5; v = q * np.cos(w) * .027 + V(0, 0, 1) * np.sin(w) * .027
            k.muskel(E + v * .7 + d * .01, E + d * (.33 + .03 * i) + v * .55, .0215, 'unterarm' + n, .25, k=.010); k.sehne([E + d * .3 + v * .6, W + v * .62], .0042, 'unterarm' + n, .007)
        hand(k, n, s, W, d, V(0, 0, 1), gr=1.32)
        ranken(k, 7 + s, [W - d * .02, W + d * .05], .0065, 'hand' + n, 4, .16, -d, .35); ranken(k, 17 + s, [W - d * .10], .006, 'unterarm' + n, 5, .24, -d, .3)
        ranken(k, 27 + s, [P(.14, 1.97, -.09), P(.06, 1.90, -.17)], .012, 'brust', 6, .42, (s * .3, -.4, .1), .6)
    beidseits(k, arm)
    # Beine: läuft auf den Zehen, die Ferse steht wie ein zweites Knie
    def bein(P, n, s):
        H, K, F, B, Z = P(.105, 1.17, .0), P(.150, .725, .085), P(.158, .300, -.105), P(.165, .050, .045), P(.170, .022, .15)
        k.gelenk('oberschenkel' + n, 'becken', H); k.gelenk('unterschenkel' + n, 'oberschenkel' + n, K); k.gelenk('fuss' + n, 'unterschenkel' + n, F); k.gelenk('zehen' + n, 'fuss' + n, B, Z.tolist())
        o, u, m = norm(K - H), norm(F - K), norm(B - F)
        k.ei(H + P(.012, .02, -.005), (.046, .05, .05), 'oberschenkel' + n, .03); k.kegel(H, K, .034, .024, 'oberschenkel' + n, .03)
        k.muskel(P(.055, 1.24, -.085), K + V(0, .08, -.02), .052, 'oberschenkel' + n, .3, versatz=(0, 0, -.02)); k.muskel(H + V(0, .02, .03), K + V(0, .035, .024), .048, 'oberschenkel' + n, .4, versatz=(0, 0, .026))
        k.muskel(H + P(.03, 0, 0), K + P(.022, .03, .0), .043, 'oberschenkel' + n, .4, versatz=(s * .016, 0, 0)); k.muskel(P(.03, 1.13, .01), K + P(-.022, .02, -.01), .030, 'oberschenkel' + n, .35)
        k.sehne([P(.112, 1.265, .03), H + P(.02, -.15, .058), K + P(-.02, .01, .02)], .009, 'oberschenkel' + n, .010)
        k.ei(K + V(0, 0, .016), (.028, .036, .024), 'unterschenkel' + n, .016); k.kegel(K, F, .022, .0165, 'unterschenkel' + n, .016); k.sehne([K + V(0, -.03, .022), F + V(0, .05, .014)], .0095, 'unterschenkel' + n, .008)
        for a in (-1, 1): k.muskel(K + P(a * .013, .0, -.02), F + V(0, .13, -.008), .034, 'unterschenkel' + n, .3, k=.014, versatz=(a * .010, 0, -.034))
        k.sehne([F + V(0, .17, -.022), F + V(0, .0, -.032)], [.010, .010], 'unterschenkel' + n, .012)
        k.ei(F + V(0, 0, -.014), (.022, .026, .03), 'fuss' + n, .016)
        for i in range(4):
            x = (i - 1.5); b = B + P(x * .023, 0, -.006 * abs(x)); k.kegel(F + P(x * .009, -.02, .0), b, .0125, .0105, 'fuss' + n, .009)
            sp = norm(V(s * x * .20, -.16, 1)); e = b + sp * .062 + V(0, .012, 0); f = e + norm(sp + V(0, -.45, 0)) * .055; k.ei(b, (.0165,) * 3, 'zehen' + n, .010)
            k.kegel(b, e, .0135, .0105, 'zehen' + n, .008); k.kegel(e, f, .0110, .0085, 'zehen' + n, .006, GEWAECHS); k.dorn(bogen(e + (f - e) * .5 + V(0, .003, 0), f + sp * .02 + V(0, .006, 0), f + sp * .055 + V(0, -.012, 0), n=4), np.append(np.linspace(.0085, .004, 8), .0006), 'zehen' + n, GEWAECHS, 6)
        ranken(k, 37 + s, [F + V(0, .05, .0)], .0075, 'unterschenkel' + n, 7, .28, (0, 1, .2), .35); ranken(k, 47 + s, [F - V(0, .08, -.02)], .0065, 'fuss' + n, 5, .14, (0, -1, .4), .4)
    beidseits(k, bein)

    def klappen(v, W):
        """Die vordere Brustwand gehört zu den vier Klappen, die sich öffnen"""
        glatt = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1)); x, y, z_ = v.T
        an = glatt(-.012, .035, z_) * glatt(1.545, 1.60, y) * (1 - glatt(1.965, 2.0, y)) * (np.abs(x) < .2); b, links, oben = k.nr['brust'], (x > 0) * 1., glatt(1.755, 1.815, y)
        for n in ('kern',): an = an * (1 - W[:, k.nr[n]])
        quelle = [b] + [k.nr[n] for n in ('bauch', 'schulterL', 'schulterR', 'klappeOL', 'klappeOR', 'klappeUL', 'klappeUR')]; m = W[:, quelle].sum(1) * an; W[:, quelle] *= (1 - an)[:, None]
        for n, f in (('klappeOL', links * oben), ('klappeOR', (1 - links) * oben), ('klappeUL', links * (1 - oben)), ('klappeUR', (1 - links) * (1 - oben))): W[:, k.nr[n]] += m * f
        return W
    k.nachgewicht = klappen
    kruste(k, 5, (.10, 1.98, -.10), .085, 60, .026, (0, 0, -1)); kruste(k, 6, (-.09, 1.88, -.13), .06, 26, .018, (0, 0, -1)); kruste(k, 8, (.30, 1.88, -.05), .05, 26, .017, (0, .5, -1)); kruste(k, 9, (0, 2.36, -.13), .055, 20, .014, (0, .5, -1))
    ranken(k, 57, [(.02, 2.37, -.10), (.0, 2.22, -.05)], .008, 'kopf', 6, .24, (0, .1, .6), .7)
    wachsen(k); return k


def kriecher():
    """Sechs Menschenarme an einem Rumpf, der Kopf ist längs gespalten"""
    k = Koerper(); z = np.random.default_rng(9)
    k.gelenk('rumpf', None, (0, .36, -.04)); k.gelenk('vorn', 'rumpf', (0, .37, .10)); k.gelenk('hinten', 'rumpf', (0, .36, -.16)); k.gelenk('steiss', 'hinten', (0, .34, -.32), [0, .30, -.50])
    k.gelenk('hals', 'vorn', (0, .385, .25)); k.gelenk('kopf', 'hals', (0, .385, .33)); k.gelenk('kopfL', 'kopf', (.028, .385, .35), [.03, .37, .56]); k.gelenk('kopfR', 'kopf', (-.028, .385, .35), [-.03, .37, .56])
    k.ei((0, .365, .10), (.112, .088, .150), 'vorn', .04); k.ei((0, .375, -.05), (.080, .062, .140), 'rumpf', .05); k.ei((0, .355, -.20), (.092, .075, .115), 'hinten', .05)
    k.sehne(bogen((0, .35, -.26), (0, .335, -.36), (0, .30, -.46), (0, .29, -.54), n=4), np.append(np.linspace(.055, .012, 12), .006), 'steiss', .04)
    ruecken = bogen((0, .335, -.40), (0, .405, -.28), (0, .425, -.12), (0, .435, .04), (0, .445, .18), (0, .425, .28), n=3); kn = lambda q: 'steiss' if q[2] < -.31 else 'hinten' if q[2] < -.12 else 'rumpf' if q[2] < .05 else 'vorn' if q[2] < .24 else 'hals'
    for i, p in enumerate(ruecken):
        k.ei(p, (.011, .018, .014), kn(p), .010)
        if 1 < i < 14: l = .035 + .035 * np.sin(i / 14 * np.pi); k.dorn(bogen(p + V(0, .008, 0), p + V(z.normal(0, .004), .014 + l * .5, -.012), p + V(z.normal(0, .006), .012 + l, -.04), n=3), np.array([.0085, .008, .007, .006, .0045, .0025, .0005]), kn(p), GEWAECHS, 5)
    for s in (-1, 1):
        k.muskel((s * .030, .420, -.30), (s * .035, .435, .02), .022, 'hinten', .5); k.muskel((s * .035, .43, -.06), (s * .035, .43, .25), .024, 'vorn', .5)
        for i in range(7):
            zz = .20 - i * .043; b = .108 * np.sqrt(max(.2, 1 - ((zz - .09) / .19) ** 2)); k.sehne(bogen((s * .016, .43, zz + .02), (s * b * .85, .42, zz + .012), (s * b * 1.03, .36, zz), (s * b * .6, .295, zz + .015), (s * .012, .280, zz + .03), n=4), .0065, 'vorn' if zz > .05 else 'rumpf', .010)
    k.kegel((0, .38, .20), (0, .385, .34), .050, .040, 'hals', .04)
    for i in range(6): w = i / 6 * 6.283 + .5; k.sehne([V(np.cos(w) * .062, .375 + np.sin(w) * .058, .20), V(np.cos(w) * .040, .385 + np.sin(w) * .042, .36)], .0095, 'hals', .010)
    # Kopf: zwei Hälften, innen dicht mit Zähnen besetzt
    for s, n in ((1, 'L'), (-1, 'R')):
        kn_ = 'kopf' + n; k.ei((s * .030, .392, .415), (.046, .066, .100), kn_, .012); k.ei((s * .026, .405, .355), (.046, .056, .070), kn_, .03); k.kegel((s * .026, .375, .47), (s * .014, .355, .535), .032, .014, kn_, .03)
        k.muskel((s * .058, .43, .34), (s * .040, .36, .47), .018, kn_, .4); k.kegel((s * .020, .448, .37), (s * .012, .412, .50), .012, .010, kn_, .02)
        k.ei((s * .068, .395, .435), (.012, .016, .022), kn_, .018, HAUT, ab=1)
        for j in range(3): k.ei((s * .074, .39 + j * .012, .375 - j * .014), (.010, .0035, .012), kn_, .006, FLEISCH, ab=1)
    k.ei((0, .385, .435), (.026, .040, .085), 'kopf', .010, FLEISCH, ab=1); k.keil((0, .385, .47), (.0035, .085, .135), 'kopf', .005, FLEISCH, welle=.0022)
    k.sehne(bogen((0, .375, .34), (0, .370, .40), (0, .374, .46), n=4), np.linspace(.013, .005, 9), 'kopf', .01, FLEISCH)
    for s, n in ((1, 'L'), (-1, 'R')):
        for i in range(22):
            w = i / 21 * 4.5 - 2.25; a = V(s * .010, .388 + np.sin(w) * .048, .455 + np.cos(w) * .062); mi = V(0, .386, .43); r = norm(mi - a); r = norm(r * .55 + V(-s * .75, 0, .25)); l = .026 + z.uniform(0, .014)
            k.dorn(bogen(a - r * .008, a + r * l * .5 + V(0, 0, .002), a + r * l, n=2), np.array([.0042, .004, .0036, .0022, .0004]), 'kopf' + n, ZAHN, 5)
        for i in range(12):
            w = i / 11 * 4. - 2.; a = V(s * .017, .388 + np.sin(w) * .032, .435 + np.cos(w) * .045); r = norm(V(-s * .8, 0, -.5)); k.dorn([a - r * .006, a + r * .010, a + r * .022], [.0034, .0026, .0004], 'kopf' + n, ZAHN, 5)
    for j in range(6):
        w = j / 5 * 3.6 - 1.8; y, zz = .388 + np.sin(w) * .052, .43 + np.cos(w) * .055; k.dorn(bogen((.016, y, zz), (0, y - .004, zz - .002), (-.016, y, zz), n=4), np.array([.003, .0022, .0016, .0012, .001, .0012, .0016, .0022, .003]), 'kopfL', FLEISCH, 4, 'kopfR')
    # Sechs Arme, Ellbogen über dem Rücken
    for i, (zs, ze, zh, gr) in enumerate(((.17, .30, .40, 1.), (-.02, -.01, .0, .94), (-.20, -.33, -.42, 1.06))):
        for s, n in ((1, 'L'), (-1, 'R')):
            n = f'{i}{n}'; teil = ('vorn', 'rumpf', 'hinten')[i]; S, E, W = V(s * .098, .375, zs), V(s * .300 * gr, .545 * gr + z.normal(0, .012), ze), V(s * .420, .085, zh)
            k.gelenk('ober' + n, teil, S); k.gelenk('unter' + n, 'ober' + n, E); k.gelenk('hand' + n, 'unter' + n, W); o, d = norm(E - S), norm(W - E); q = norm(np.cross(d, V(0, 0, 1)))
            k.ei(S, (.036,) * 3, 'ober' + n, .03); k.kegel(S, E, .019, .015, 'ober' + n, .02)
            for v in (1, -1): k.muskel(S + q * v * .012, E + q * v * .008, .023, 'ober' + n, .4 if v > 0 else .55, k=.012, versatz=q * v * .010)
            k.muskel(V(s * .04, .43, zs * .85), S + o * .10, .024, teil, .5, k=.03); k.muskel(V(s * .05, .30, zs * .8), S + o * .08, .022, teil, .5, k=.03)
            k.ei(E, (.0225, .0245, .0225), 'unter' + n, .014); k.kegel(E, E - d * .03, .015, .009, 'unter' + n, .010); k.kegel(E, W, .014, .010, 'unter' + n, .012)
            for j in range(4): w = j / 4 * 6.283 + .6; v = (q * np.cos(w) + V(0, 0, 1) * np.sin(w)) * .015; k.muskel(E + v * .7, E + d * .30 + v * .6, .0145, 'unter' + n, .28, k=.007); k.sehne([E + d * .27 + v * .5, W + v * .55], .0030, 'unter' + n, .005)
            hd = norm(V(s * .75, -.42, (zh - ze) * 2.2)); quer = norm(np.cross(V(0, 1, 0), hd)) * s * -1; hand(k, n, s, W, hd, quer if np.cross(hd, quer)[1] < 0 else -quer, gr=.72, finger=((-.034, .19, -.5), (-.011, .23, -.15), (.014, .23, .18), (.038, .19, .55)), daumen=i == 0, kralle=.9, starr=True)
            ranken(k, 60 + i * 2 + s, [W - d * .02], .005, 'unter' + n, 4, .20, -d, .3)
    kruste(k, 3, (.03, .43, -.16), .055, 34, .015, (0, 1, 0)); kruste(k, 4, (-.04, .44, .10), .04, 20, .012, (0, 1, 0)); ranken(k, 77, [(0, .43, -.1), (.03, .43, .15)], .006, 'rumpf', 6, .3, (0, 0, 1), .8)
    wachsen(k); return k


def drehung(y, x=0., z=0.):
    """Blick +Z um y (links/rechts) und x (hinunter/hinauf) gedreht"""
    c, s_ = np.cos, np.sin; Ry = np.array([[c(y), 0, s_(y)], [0, 1, 0], [-s_(y), 0, c(y)]]); Rx = np.array([[1, 0, 0], [0, c(x), -s_(x)], [0, s_(x), c(x)]]); Rz = np.array([[c(z), -s_(z), 0], [s_(z), c(z), 0], [0, 0, 1]])
    return Ry @ Rx @ Rz


def brutmutter():
    """Der Chor: ein Leib aus Geflecht, in dem die Gesichter der Besatzung stecken, darüber ein riesiger Rumpf"""
    k = Koerper(); z = np.random.default_rng(12)
    k.gelenk('wurzel', None, (0, .3, 0)); k.gelenk('sack', 'wurzel', (0, 1.0, -.25)); k.gelenk('lende', 'sack', (0, 1.75, -.10)); k.gelenk('bauch', 'lende', (0, 2.25, -.05)); k.gelenk('brust', 'bauch', (0, 2.75, .10))
    k.gelenk('hals1', 'brust', (0, 3.30, .42)); k.gelenk('hals2', 'hals1', (0, 3.46, .72)); k.gelenk('kopf', 'hals2', (0, 3.50, 1.0)); k.gelenk('kiefer', 'kopf', (0, 3.50, 1.06), [0, 3.36, 1.4])
    # Leib
    k.ei((0, .85, -.45), (.95, .80, 1.05), 'sack', .25, GEWAECHS); k.ei((.45, .60, .15), (.62, .55, .60), 'sack', .2, GEWAECHS); k.ei((-.50, .62, .05), (.60, .58, .62), 'sack', .2, GEWAECHS); k.ei((0, .30, -.1), (1.25, .30, 1.2), 'wurzel', .25, GEWAECHS); k.ei((.1, 1.35, -.70), (.62, .55, .62), 'sack', .2, GEWAECHS)
    for i in range(16):                                                        # Wurzeln auf dem Boden
        w = i / 16 * 6.283 + z.normal(0, .12); l = z.uniform(1.7, 2.5); p = [V(np.cos(w) * .8, .42, np.sin(w) * .8)]
        for q in (.45, .7, 1.): p.append(V(np.cos(w + z.normal(0, .12)) * l * q, .10 if q < 1 else .015, np.sin(w + z.normal(0, .12)) * l * q))
        b = bogen(*p, n=5); k.sehne(b, np.linspace(.15, .02, len(b)), 'wurzel', .09, GEWAECHS)
        for _ in range(2): j = z.integers(4, 11); r = norm(b[j] * V(1, 0, 1) + z.normal(0, .5, 3) * V(1, 0, 1)); k.sehne(bogen(b[j], b[j] * V(1, .6, 1) + r * .3, b[j] * V(1, 0, 1) + r * .62 + V(0, .012, 0), n=3), np.linspace(.06, .012, 7), 'wurzel', .05, GEWAECHS)
    # Rumpf
    ruecken = bogen((0, 1.45, -.45), (0, 1.80, -.38), (0, 2.25, -.32), (0, 2.75, -.25), (0, 3.15, -.02), (0, 3.38, .32), (0, 3.55, .68), (0, 3.62, .95), n=5); kn = lambda p: 'sack' if p[1] < 1.6 else 'lende' if p[1] < 2.1 else 'bauch' if p[1] < 2.55 else 'brust' if p[2] < .25 else 'hals1' if p[2] < .65 else 'hals2'
    k.ei((0, 2.80, .10), (.36, .48, .33), 'brust', .08, dreh=drehung(0, .35)); k.ei((0, 3.02, .08), (.40, .20, .26), 'brust', .1)
    k.kegel((0, 2.40, -.06), (0, 2.0, -.12), .19, .165, 'bauch', .15); k.kegel((0, 2.0, -.12), (0, 1.55, -.2), .165, .34, 'lende', .2)
    for s in (-1, 1):
        k.muskel((s * .09, 1.6, -.38), (s * .10, 2.6, -.28), .062, 'bauch', .5); k.muskel((s * .10, 2.4, -.30), (s * .13, 3.15, -.05), .065, 'brust', .5); k.muskel((s * .10, 2.45, .16), (s * .22, 1.55, .15), .048, 'lende', .4)
        for i in range(8):
            y = 3.10 - i * .092; b = .35 * np.sqrt(max(.12, 1 - ((y - 2.80) / .50) ** 2)); vz = .10 + (y - 2.8) * .35; q = b / .35
            k.sehne(bogen((s * .05, y + .07, vz - .32 * q), (s * b * .75, y + .05, vz - .25 * q), (s * b * 1.03, y - .01, vz), (s * b * .8, y - .07, vz + .23 * q), (s * .07, y - .10, vz + .32 * q), n=4), .020, 'brust', .022)
    for i, p in enumerate(ruecken):
        k.ei(p + V(0, .01, -.02), (.030, .045, .055), kn(p), .035)
        if 3 < i < 31 and i % 2: l = .14 + .20 * np.sin((i - 3) / 28 * np.pi); r = norm(V(z.normal(0, .12), .55, -1)); k.dorn(bogen(p, p + r * l * .6, p + r * l + V(0, -.12 * l, 0), n=4), np.append(np.linspace(.034, .011, 8), .001), kn(p), GEWAECHS, 6)
    k.kegel((0, 3.14, .15), (0, 3.44, .62), .13, .085, 'hals1', .1); k.kegel((0, 3.44, .62), (0, 3.52, .95), .085, .10, 'hals2', .06)
    for i in range(7): w = i / 7 * 6.283; k.sehne(bogen(V(np.cos(w) * .16, 3.10 + np.sin(w) * .08, .25 + .05 * np.sin(w)), V(np.cos(w) * .09, 3.42 + np.sin(w) * .085, .62), V(np.cos(w) * .11, 3.53 + np.sin(w) * .10, .95), n=4), .021, 'hals1' if i % 2 else 'hals2', .02)
    schaedel(k, V(0, 3.50, 1.04), 2.35, zahnlang=1.25, R=drehung(0, .18)); kr = [(0, .2, 0)]
    for s in (-1, 1):                                                          # Kranz aus Hörnern, wie eine Krone gewachsen
        for j in range(5):
            w = .35 + j * .42; a = V(s * np.sin(w) * .15, 3.68 + np.cos(w) * .10 - j * .012, .84 - j * .05); r = norm(V(s * np.sin(w), np.cos(w) * .9 + .15, -.75)); l = .44 - j * .045
            k.dorn(bogen(a - r * .04, a + r * l * .5 + V(0, -.02, 0), a + r * l + V(0, .07, .03), n=5), np.append(np.linspace(.034, .010, 10), .001), 'kopf', GEWAECHS, 7)
    # Gesichter im Leib, jedes mit eigenem Kiefer
    for i, (o, yy, xx, g) in enumerate((((.42, 1.02, .55), .45, -.15, 1.5), ((-.40, .80, .66), -.35, -.05, 1.6), ((.02, 1.38, .32), .05, -.35, 1.35), ((.98, .86, .02), 1.25, -.2, 1.5), ((-.98, 1.05, -.08), -1.3, -.25, 1.55), ((.05, .62, .78), .1, .1, 1.4), ((-.55, 1.42, -.25), -.9, -.5, 1.05), ((.60, 1.45, -.35), 1.0, -.5, 1.05))):
        n = f'mund{i}'; k.gelenk(n, 'sack', o); o = V(*o); schaedel(k, o, g, 'sack', n, 20 + i, drehung(yy, xx, z.normal(0, .35)), 1.1)
        for j in range(5): w = z.uniform(0, 6.283); k.sehne(bogen(o + drehung(yy, xx) @ V(np.cos(w) * .16, .05 + np.sin(w) * .17, -.12), o + drehung(yy, xx) @ V(np.cos(w) * .09, .06 + np.sin(w) * .12, .05), o + drehung(yy, xx) @ V(np.cos(w + .5) * .05, .09 + np.sin(w + .5) * .07, .07), n=4), np.linspace(.026, .006, 9), 'sack', .02, GEWAECHS)
    # Drei leuchtende Kerne, die Schwachstellen
    for i, (o, r, b) in enumerate((((0, 2.64, .36), .125, 'brust'), ((.68, 1.42, .16), .15, 'sack'), ((-.74, 1.38, .30), .15, 'sack'))):
        k.gelenk(f'kern{i}', b, o); o = V(*o); k.ei(o, (r,) * 3, f'kern{i}', .015, KERN)
        for j in range(5): k.ei(o + norm(z.normal(0, 1, 3)) * r * .62, (r * .5,) * 3, f'kern{i}', .02, KERN)
        h = norm(V(o[0], 0, .9)); a = achsen(h)
        for j in range(9):
            w = j / 9 * 6.283; v = a[0] * np.cos(w) + a[2] * np.sin(w); k.sehne(bogen(o + v * r * 1.5 - h * r * .5, o + v * r * 1.05 + h * r * .25, o + v * r * .45 + h * r * 1.0, n=4), np.linspace(.034, .008, 9), b, .025, GEWAECHS)
    # Zwei Armpaare
    for s, n in ((1, 'L'), (-1, 'R')):
        for i, (S, E, W, gr, d2) in enumerate((((.42, 3.02, .10), (1.15, 2.72, .35), (1.42, 1.62, 1.15), 2.5, (.10, -.75, .65)), ((.34, 2.55, .12), (.80, 1.95, .55), (.62, 1.72, 1.20), 1.5, (-.15, -.35, 1.)))):
            m = f'{i}{n}'; S, E, W = (V(p[0] * s, p[1], p[2]) for p in (S, E, W)); o, d = norm(E - S), norm(W - E); g = gr / 1.32; q = norm(np.cross(d, V(0, 0, 1)))
            k.gelenk('ober' + m, 'brust', S); k.gelenk('unter' + m, 'ober' + m, E); k.gelenk('hand' + m, 'unter' + m, W)
            k.ei(S, (.062 * g,) * 3, 'ober' + m, .05); k.kegel(S, E, .034 * g, .027 * g, 'ober' + m, .04); k.muskel(V(s * .08, S[1] + .06, -.12), S + o * .22, .055 * g, 'brust', .5, k=.06, ende=.5); k.muskel(V(s * .10, S[1] - .05, .34), S + o * .24, .045 * g, 'brust', .5, k=.05, ende=.5)
            for v in (1, -1): k.muskel(S + q * v * .025 * g, E + q * v * .016 * g, .043 * g, 'ober' + m, .45, k=.02, versatz=q * v * .022 * g)
            for j in range(4): t = j / 3; k.sehne(bogen(V(s * (.33 - .05 * t), S[1] - .1 - .25 * t, .0), S + o * (.12 + .22 * t) + V(0, -.12, 0), S + o * (.2 + .3 * t) + V(0, -.02, 0), n=3), .02, 'brust', .05)
            k.ei(E, (.040 * g,) * 3, 'unter' + m, .03); k.kegel(E, E - d * .05 * g, .03 * g, .012 * g, 'unter' + m, .02); k.kegel(E, W, .025 * g, .017 * g, 'unter' + m, .02)
            for j in range(5): w = j / 5 * 6.283 + .5; v = (q * np.cos(w) + V(0, 0, 1) * np.sin(w)) * .031 * g; L = np.linalg.norm(W - E); k.muskel(E + v * .7, E + d * L * .7 + v * .55, .026 * g, 'unter' + m, .25, k=.013); k.sehne([E + d * L * .6 + v * .6, W + v * .55], .006 * g, 'unter' + m, .01)
            hd = norm(V(d2[0] * s, d2[1], d2[2])); qu = norm(np.cross(hd, V(1, 0, 0))); qu = norm(V(-s, 0, 0) - hd * (V(-s, 0, 0) @ hd)); qu = qu if np.cross(hd, qu)[1] < 0 or 1 else -qu
            hand(k, m, s, W, hd, qu * (1 if s > 0 else 1), gr=gr, starr=True, kralle=1.4); ranken(k, 80 + i * 3 + s, [W - d * .06], .014, 'unter' + m, 6, .6, -d, .3)
    kruste(k, 13, (.12, 3.05, -.12), .17, 60, .06, (0, .3, -1)); kruste(k, 14, (0, 1.75, -.35), .2, 36, .055, (0, .5, -.6)); kruste(k, 15, (0, 1.0, .2), .55, 110, .06, (0, .6, 1)); kruste(k, 16, (0, 1.2, -.9), .5, 60, .09, (0, .6, -1)); kruste(k, 17, (0, 3.72, .80), .08, 26, .028, (0, 1, 0))
    ranken(k, 87, [(0, 1.7, .10), (.2, 1.7, .0), (-.2, 1.7, .0), (.1, 1.7, -.4)], .024, 'lende', 7, .9, (0, 1, 0), .3); ranken(k, 88, [(.0, 1.1, .7), (.8, .8, .4), (-.8, .8, .4), (0, .8, -1.4)], .030, 'sack', 6, 1.0, (0, .1, 0), 1.); ranken(k, 89, [(0, 3.75, .85)], .014, 'kopf', 8, .4, (0, 0, 1), .8)
    wachsen(k); return k


ARTEN = dict(jaeger=jaeger, kriecher=kriecher, brutmutter=brutmutter)
GITTER = dict(jaeger=.032, kriecher=.026, brutmutter=.075)

# Die Tiere des Planeten stehen in formen_planet.py
def alle():
    import formen_planet as fp
    ARTEN.update(fp.ARTEN); GITTER.update(fp.GITTER)
