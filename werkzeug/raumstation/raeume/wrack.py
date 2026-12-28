"""Ringstück der Erebos im Eis: gekippter Gang der Quartiere, aufgerissene Gärten, Okoyes Tresor in einem Stück Kommandodeck. Dahinter ragt der Rest des Rings aus dem Gletscher."""
import math
import random
import numpy as np
import geo
from geo import *
from bauteile import *
from gelaende import *
import nyxteile as nt
from nyxteile import auf, raupe, innen
import gang
import garten
import pflanzen
from pflanzen import blatt, farn, baum, erde

random.seed(41)
nt.leihen(gang); nt.leihen(garten)
matrix = lambda x, y, z, w, n, r: verschiebe(x, y, z) @ drehe('y', w) @ drehe('x', n) @ drehe('z', r)
GANG = matrix(-10.5, .55, .5, 6., 2.6, 6.); GI = np.linalg.inv(GANG)           # Gang entlang z, x von -1.95 bis 1.95, z von -13 bis 13
GART = matrix(9.2, .45, -10.5, -14., -2.2, -4.); GAI = np.linalg.inv(GART)     # Gartenstück 11 x 15,6 m
KDO = matrix(11.8, .55, 9.6, 32., 3., -5.); KI = np.linalg.inv(KDO)            # Stück Kommandodeck 6,5 x 6,5 m
SONNE = np.array([.62, .30, -.52]) / np.linalg.norm([.62, .30, -.52])
FLAECHEN = [(GANG, GI, (-1.95, 1.95, -13.2, 13.2)), (GANG, GI, (-6.1, -1.9, -1.3, 2.6)), (GART, GAI, (-5.5, 5.5, -7.8, 7.8)), (KDO, KI, (-3.3, 3.3, -3.3, 3.3))]
RAND = [(-10, -27), (2, -28.5), (14, -26.5), (23, -22), (25, -8), (23.5, 5), (25, 16), (19, 25), (7, 28), (-6, 26.5), (-18, 24.5), (-23, 14), (-22, 1), (-24, -12), (-19, -23)]
FEUER = [(-6.6, -14.6, 1.2), (2.6, 3.4, 1.5), (16.4, -1.8, 1.0), (-13.8, 16.4, .9), (6.2, 13.6, .8)]


def ebene(M, x, z):
    n = M[:3, 1]; o = M[:3, 3]; return o[1] - ((x - o[0]) * n[0] + (z - o[2]) * n[2]) / n[1]


def lokal(I, x, y, z):
    return [I[i, 0] * x + I[i, 1] * y + I[i, 2] * z + I[i, 3] for i in range(3)]


def abstand(k, x, z):
    M, I, (x0, x1, z0, z1) = FLAECHEN[k]; y = ebene(M, x, z); u, _, w = lokal(I, x, y, z); return np.maximum(np.maximum(x0 - u, u - x1), np.maximum(z0 - w, w - z1)), y


def hoehe(x, z):
    h = .45 + fbm(eben(x, z, 9.), 4, 43) * .85 + fbm(eben(x, z, 2.8), 3, 48) * .22 + 1.8 * stufe(18, 27, np.hypot(x, z)); h = h - 1.0 * np.exp(-((x - 1) ** 2 + (z - 2) ** 2) / 60)
    for x0, z0, r, a in ((-11.6, 16.8, 2.2, -.25), (-8.6, -16.0, 2.4, -.2), (3.4, -5.4, 1.8, -.1)):
        h = h + (np.minimum(h, .55) - h) * stufe(r + 1.5, r, np.hypot(x - x0, z - z0))
    q = [abstand(k, x, z) for k in range(4)]; frei = stufe(.2, 1., np.min([d for d, _ in q], 0))
    for d, y in q:                              # Wälle rund um die Wrackteile, dann der Boden darin
        h = h + .55 * np.exp(-((d - 1.5) / .9) ** 2) * frei * stufe(1.2, .4, np.abs(h - y))
    for k, (d, y) in enumerate(q):
        h = h + (y - .06 - h) * stufe(.95 if k != 3 else 1.6, .15, d)
    return h


def anteile(x, z, y, ny):
    w = fbm(eben(x, z, 2.2), 4, 72); eis = stufe(.25, .8, fbm(eben(x, z, 8.), 3, 81) + .25 * w) * .95; eis = np.maximum(eis, stufe(8, 4, np.hypot(x - 1, z - 2) + w * 2)); russ = np.zeros_like(x)
    for a, b, r in FEUER:
        russ = np.maximum(russ, stufe(3.4 * r, .7 * r, np.hypot(x - a, z - b) + w * 1.6))
    for k in range(4):
        russ = np.maximum(russ, .55 * stufe(1.8, .2, abstand(k, x, z)[0] + w))
    return stufe(.46, .74, ny + w * .10) * (1 - .75 * eis), eis, russ, .85 * stufe(5.2, 2.0, np.hypot(x - 10.5, z + 13.5) + w * 2.2)


GELAENDE = Gelaende(-30, 30, -34, 34, hoehe, anteile)
A_HELL = dict(HELL, farbe='#8d8f8a'); ASCHE = dict(kind='lack', farbe='#2a2826', rau=.8); R = random.Random(17)
T = lambda f, *a, **k: (lambda: f(*a, **k))
stoff = lambda: R.choice([A_HELL, A_HELL, dict(HELL, farbe='#74756f'), ASCHE, GRAU])


def huelle(z0, z1, b, h, fehlt=.12, dach=True, seiten=(-1, 1), offen=()):
    """Außenhaut in Feldern von 2,6 m: Seiten, Schrägen, Dach, dazwischen Spanten. offen: Felder ohne Seite, (Seite, Nummer)"""
    n = round((z1 - z0) / 2.6); prof = [(b, -.5), (b, h * .62), (b - .9, h + .55), (-b + .9, h + .55), (-b, h * .62), (-b, -.5)]
    for k in range(n + 1):
        z = z0 + k * 2.6
        for i in range(5):
            s = 1 if i < 2 else -1
            if k in (0, n) and R.random() < .3 or not dach and i == 2 or i != 2 and (s, k) in offen and (s, k - 1) in offen:
                continue
            (x0, y0), (x1, y1) = prof[i], prof[i + 1]
            schlauch([(x0 * .985, y0, z), (x1 * .985, y1, z)], .085, 6, enden=True, **DUNKEL)
    for k in range(n):
        for i in range(5):
            s = 1 if i < 2 else -1
            if i != 2 and (s, k) in offen or not dach and i == 2 or s not in seiten and i in (0, 4) or R.random() < fehlt + (.3 if k in (0, n - 1) else 0):
                continue
            (x0, y0), (x1, y1) = prof[i], prof[i + 1]; m = np.array([(x0 + x1) / 2, (y0 + y1) / 2, z0 + (k + .5) * 2.6]); u = np.array([x1 - x0, y1 - y0, 0.]); L = np.linalg.norm(u); u /= L; w = np.cross((0, 0, 1.), u); w = w if w @ [m[0], m[1] - h * .4, 0] > 0 else -w
            with lage(rahmen(m + w * .1, u, np.cross(w, u), w), drehe('x', R.uniform(-1, 1) * (5 if k in (0, n - 1) else .8))):
                st = stoff(); kasten((0, 0, 0), (L - .05, 2.54, .07), .02, **st)
                if L > 2 and R.random() < .7:
                    kasten((0, 0, .045), (L - .7, 1.7, .03), .012, 'h', **st); kleber(R.choice(['russ', 'schlieren', 'kratzer']), 0, 0, 1.7, 1.7, .0605, R.uniform(0, 360))
                if i in (1, 3):
                    kasten((0, -1.0, .045), (L - .1, .3, .02), .006, 'h', **ORANGE)


def risskante(M_, b, h, saat):
    """Abgerissenes Ende: verbogene Bleche, Rohre und Kabel rund um die Öffnung (z zeigt nach außen)"""
    q = random.Random(saat)
    with M_:
        for _ in range(16):
            s = q.choice([-1, 1, 0]); x, y = (s * (b - .15), q.uniform(.2, h)) if s else (q.uniform(-b + .3, b - .3), h + q.uniform(0, .4)); l = q.uniform(.5, 1.7); dx, dy = q.uniform(-.4, .4), q.uniform(-.7, .3)
            schlauch([(x, y, -.6), (x, y, .1), (x + dx * .4, y + dy * .4, l * .6), (x + dx, y + dy, l)], q.choice([.012, .02, .03, .06]), 6, 4, enden=True, **q.choice([GUMMI, dict(GUMMI, farbe='#7a2a16'), KUPFER, STAHL, STAHL]))
        for _ in range(7):
            s = q.choice([-1, 1]); y = q.uniform(.3, h - .3)
            with lage(verschiebe(s * (b + .1), y, .1), drehe('y', s * q.uniform(-10, 55)), drehe('x', q.uniform(-20, 20))):
                prisma([(-.5, -.4), (.1, -.5), (.7, -.2), (.45, .1), (.8, .4), (-.1, .5), (-.5, .35)], .04, .01, hinten=True, **stoff())


# ---------- Gang der Quartiere ----------
def zelle(name):
    """Energiezelle in einer Halterung, xz-Ebene. raum.beweglich[name] ist die Zelle selbst"""
    kasten((0, .30, 0), (.62, .60, .5), .03, **DUNKEL); kasten((0, .62, -.2), (.62, .5, .1), .02, **GRAU)
    for s in (-1, 1):
        kasten((s * .27, .8, .02), (.07, .4, .36), .015, **ORANGE)
    with beweglich(name):
        with lage(verschiebe(0, .62, .04)):
            dreh([(0, 0), (.15, 0), (.17, .03), (.17, .10), (.15, .12), (.15, .46), (.17, .48), (.17, .55), (.14, .58), (0, .58)], 18, 40, **STAHL); dreh([(.152, .14), (.16, .15), (.16, .43), (.152, .44)], 18, **LICHT('#6fd0ff', 9, 1)); schlauch([(-.09, .57, 0), (-.08, .68, 0), (.08, .68, 0), (.09, .57, 0)], .014, 6, 3, **ORANGE)
    block(0, 0, .65, .55, 1.0)


def gangstueck():
    F_ = dict(PLATTE, farbe='#5c5852'); H = 2.95
    with lage(GANG):
        for k in range(10):                     # Bodenplatten, am Riss verschoben
            z = -13 + (k + .5) * 2.6
            for x in (-.98, .98):
                with lage(verschiebe(x, -.03, z), drehe('x', R.uniform(-1, 1)), drehe('z', R.uniform(-1, 1))):
                    kasten((0, 0, 0), (1.92, .06, 2.56), .012, **dict(F_, farbe=tuple(v * R.uniform(.7, 1.1) for v in hexfarbe(F_['farbe']))))
        # Westwand (blickt nach +x), beginnt bei z = 13: Kabine bei den Feldern 4 und 5 offen
        w = [T(gang.feld_holz, True, None, 1), ('n', T(feld_kojen, 3, (.5, 0), (False, False))), T(gang.feld_holz, False, None, 0), feld_offen, 'kab', T(gang.feld_holz, False, None, 1), ('n', T(feld_kojen, 7, (0, 1), (False, True))), feld_offen, feld_rohre, None]
        reihe(-1.95, 13, '+x', [None if q == 'kab' else q for q in w], H, stuetze=True)
        # Ostwand: zwei Löcher, durch die man in den Hof kommt
        reihe(1.95, -13, '-x', [None, feld_offen, None, ('n', T(feld_kojen, 11, (.2, .7), (True, False))), feld_spinde, T(gang.feld_holz, True, None, 0), None, feld_offen, T(gang.feld_holz, False, None, 1), feld_glatt], H)
        for k in range(10):                     # Decke, zwei Felder fehlen
            z = -13 + (k + .5) * 2.6
            if k in (2, 6):
                for _ in range(5):
                    x = R.uniform(-1.6, 1.6); l = R.uniform(.5, 1.3); schlauch([(x, H + .2, z), (x + .1, H - l * .5, z + .15), (x + R.uniform(-.3, .3), H - l, z + .2)], R.choice([.012, .02, .035]), 6, 4, enden=True, **R.choice([GUMMI, KUPFER, dict(GUMMI, farbe='#7a2a16')]))
                continue
            for x in (-.98, .98):
                with lage(verschiebe(x, H, z), drehe('z', R.uniform(-3, 3)), drehe('x', 90 + R.uniform(-2, 2))):
                    kasten((0, 0, 0), (1.9, 2.52, .06), .015, **dict(GRAU, dichte=.6)); kasten((0, 0, .035), (1.4, 1.9, .02), .008, 'h', **dict(DUNKEL, dichte=.6))
            if k in (0, 4, 8):
                kasten((0, H - .06, z), (.34, .06, 1.7), .015, **DUNKEL); kasten((0, H - .095, z), (.24, .02, 1.5), .006, **LICHT('#ff4a2a' if k != 4 else '#ffc27a', 9, 1)); p = welt([(0, H - .2, z)])[0]; nt.lampen.append(dict(art='AREA', ort=tuple(p), ziel=tuple(p + [0, -1, .01]), shape='RECTANGLE', size=.3, size_y=1.5, energy=55 if k != 4 else 75, color=(1, .22, .12) if k != 4 else (1, .7, .42), grp=1))
        huelle(-13, 13, 2.75, H, .08, offen={(1, 9), (1, 7), (1, 3), (-1, 4), (-1, 5)})
        risskante(lage(verschiebe(0, 0, 13.0)), 2.3, H, 3); risskante(lage(verschiebe(0, 0, -13.0), drehe('y', 180)), 2.3, H, 4)
        # Kajas Kabine
        x0, x1, z0, z1 = -6.1, -1.95, -1.3, 2.6
        bodenplatten(x0, x1, z0, z1, 1.3, farbe=dict(PLATTE, farbe='#6a5f52')); reihe(x0, z1, '+x', [('n', T(koje_wand, 6)), ], H, b=3.9)
        reihe(x1 - .0, z1, '-z', [T(gang.feld_holz, True, None, 1), ], H, b=2.6); reihe(x0 + 1.55, z0, '+z', [feld_kajas], H, b=2.6)
        for a, b in ((x0 + .75, z1), (x0 + .75, z0)):
            with lage(wandrahmen(a, b, '-z' if b == z1 else '+z')):
                kasten((0, H / 2, .02), (1.5, H, .1), .02, 'h', **CREME); block(0, 0, 1.5, .4, 9)
        kasten(((x0 + x1) / 2, H + .02, (z0 + z1) / 2), (x1 - x0, .08, z1 - z0), .02, **dict(GRAU, dichte=.6)); kasten(((x0 + x1) / 2 - .4, H + .5, (z0 + z1) / 2), (x1 - x0 + 1.2, .5, z1 - z0 + 1.0), .1, **dict(A_HELL, dichte=.5)); kasten((x0 - 1.1, 1.3, .65), (.3, 3.6, 4.6), .06, **dict(A_HELL, dichte=.5))
        for z in (z0 - .45, z1 + .45):
            kasten(((x0 + x1) / 2 - .5, 1.3, z), (x1 - x0 + 1.2, 3.6, .25), .06, **dict(A_HELL, dichte=.5))
        kasten((-3.9, H - .1, .65), (.9, .06, .3), .015, **DUNKEL); kasten((-3.9, H - .135, .65), (.8, .02, .22), .006, **LICHT('#ffc27a', 12, 1)); p = welt([(-3.9, H - .25, .65)])[0]; nt.lampen.append(dict(art='AREA', ort=tuple(p), ziel=tuple(p + [0, -1, .01]), shape='RECTANGLE', size=.8, size_y=.25, energy=80, color=(1, .72, .42), grp=1))
        with lage(verschiebe(-3.3, .012, .8)):
            gang.teppich(-1.1, 1.1, -.9, .9, dict(STOFF, farbe='#6b3a34'))
        with lage(verschiebe(-3.0, 0, 1.6), drehe('y', 210), drehe('x', 82), verschiebe(0, -.3, 0)):
            stuhl()
        for x, z, w, st in ((-2.5, 9.6, 20, OLIV), (-1.0, -6.2, -25, GRAU), (1.2, 3.6, 40, ORANGE)):
            with lage(verschiebe(min(1.3, max(-1.3, x)), .02, z), drehe('y', w), drehe('z', R.choice([0, 90]))):
                kiste(.7, .42, .46, st)
        for x, z, w, g_ in ((-1.9, -9.4, 0, 1.2), (1.9, -3.4, 180, 1.0), (-1.9, 11.4, 0, .8)):      # Geflecht, das den Sturz überlebt hat
            with lage(verschiebe(x + (.13 if x < 0 else -.13), 1.3, z), drehe('y', 90 if x < 0 else -90)):
                harzfleck(0, 0, g_, 10, 4, .5)
        with lage(verschiebe(-1.35, 0, 7.6), drehe('y', 90)):
            zelle('zelle1')


def koje_wand(n):
    kasten((0, .16, .04), (3.88, .32, .1), .012, 'h', **DUNKEL); koje(.42, n, .15, True); kasten((0, 2.2, .04), (3.88, 1.4, .08), .02, 'h', **HOLZ)
    for s in (-1, 1):
        kasten((s * 1.62, 1.0, .03), (.64, 1.5, .08), .02, 'h', **HOLZ)
    kleber('kind', -.7, 2.2, .62, .46, .0815, -5); kleber('kaja', .8, 2.45, .5, .25, .0815); block(0, -.3, 3.9, .8, 9)


def feld_kajas():
    """Schreibtisch mit Kajas Rekorder"""
    gang.feld_holz(False, None, 0); kasten((0, .76, .38), (2.0, .06, .7), .015, **HOLZ)
    for x in (-.9, .9):
        kasten((x, .37, .38), (.06, .74, .6), .01, **DUNKEL)
    with lage(verschiebe(-.2, .79, .42), drehe('y', 12)):
        kasten((0, .06, 0), (.34, .12, .22), .02, **DUNKEL); kasten((0, .125, -.02), (.26, .01, .13), .004, **dict(HELL, farbe='#b7a98a')); kasten((.11, .128, .08), (.04, .02, .02), .004, **LICHT(ROT, 6, 1))
        for s in (-.06, .06):
            with lage(verschiebe(s, .13, -.02)):
                dreh([(0, 0), (.035, 0), (.035, .008), (0, .008)], 14, **EISEN)
    kleber('strich', .7, 1.95, .7, .7, .06); block(0, .38, 2.0, .7, .8)


# ---------- Gärten ----------
def gartenstueck():
    B2, L2 = 5.5, 7.8; GW = dict(garten.GRUENWEISS, farbe='#8f9a92')
    with lage(GART):
        for i in range(8):
            for j in range(12):
                x, z = -B2 + (i + .5) * 1.375, -L2 + (j + .5) * 1.3; rand = max(abs(x) / B2, abs(z) / L2)
                if rand > .86 and R.random() < .35:
                    continue
                with lage(verschiebe(x, -.03, z), drehe('x', R.uniform(-1, 1)), drehe('z', R.uniform(-1, 1))):
                    kasten((0, 0, 0), (1.35, .06, 1.28), .012, **dict(PLATTE, farbe=tuple(v * R.uniform(.6, 1.05) for v in hexfarbe('#6a6f6a'))))
        # Rippen des Gewölbes, nach Westen hin abgerissen
        for k, z in enumerate(np.arange(-7.5, 7.6, 3.0)):
            ende = [.55, .95, 1., .72, .5, .35][k]; N = 14; pk = [(5.6 * math.cos(math.pi * t), 1.2 + 5.2 * math.sin(math.pi * t), z) for t in np.linspace(0, ende, max(4, round(N * ende)))]; pk = [(5.6, -.4, z)] + pk + ([(-5.6, -.4, z)] if ende == 1. else [])
            for a, b in zip(pk, pk[1:]):
                a, b = np.array(a), np.array(b); u = b - a; L = np.linalg.norm(u); u /= L
                with lage(rahmen((a + b) / 2, u, np.cross((0, 0, 1.), u), (0, 0, 1.))):
                    kasten((0, 0, 0), (L + .04, .26, .22), .03, **dict(GW, dichte=.6))
            block(5.6, z, .5, .5, 6)
            if ende == 1.:
                block(-5.6, z, .5, .5, 6)
        for i, t in enumerate((.08, .2, .33, .46, .6)):
            x, y = 5.5 * math.cos(math.pi * t), 1.2 + 5.1 * math.sin(math.pi * t); schlauch([(x, y, -7.5), (x, y, 7.5 - [0, 0, 3, 3, 6][i])], .06, 6, enden=True, **dict(GW, dichte=.5))
        for i in range(5):                      # Scheiben, die noch halten: vereist
            for k in range(5):
                if R.random() < .42 and i * .13 + .2 < [.55, .72, .72, .5, .35][k]:
                    t0, t1 = .02 + i * .13, .14 + i * .13; p = lambda t, z: (5.45 * math.cos(math.pi * t), 1.2 + 5.05 * math.sin(math.pi * t), z); z0 = -7.5 + k * 3 + .15
                    for s in (0, .04):
                        e = [p(t0, z0), p(t1, z0), p(t1, z0 + 2.7), p(t0, z0 + 2.7)]; flaeche(*(e if s else e[::-1]), kind='lack', farbe='#9fc0c6', rau=.12, dichte=.6)
        with lage(wandrahmen(0, -7.8, '+z')):   # Stirnwand steht noch, dahinter war der Gang
            for s in (-1, 0, 1):
                with lage(verschiebe(s * 2.6, 0, 0)):
                    (feld_rohre if s < 0 else feld_offen if s else feld_glatt)(); kasten((0, 1.4, -.12), (2.6, 3.2, .16), .02, **dict(A_HELL)); block(0, -.1, 2.6, .5, 9)
        beete = [(-2.9, -3.6, 1.7, 4.4), (.2, -3.4, 1.7, 4.8), (3.2, -3.4, 1.7, 4.6), (-2.9, 3.4, 1.7, 3.6), (3.3, 3.0, 1.7, 4.4)]
        for n, (x, z, b, t) in enumerate(beete):
            with lage(verschiebe(0, 0, 0), *([verschiebe(x, .1, z), drehe('z', 9), drehe('y', 14), verschiebe(-x, 0, -z)] if n == 3 else [])):
                f = garten.beet(x, z, b, t)
                for _ in range(15):
                    px, pz = R.uniform(-.6, .6), R.uniform(-t / 2 + .3, t / 2 - .3); art = R.random()
                    with lage(verschiebe(x + px, f(px, pz) - .02, z + pz)):
                        if art < .5:            # verkohlte Stängel
                            h = R.uniform(.3, 1.3); schlauch([(0, 0, 0), (R.uniform(-.1, .1), h * .6, R.uniform(-.1, .1)), (R.uniform(-.3, .3), h, R.uniform(-.3, .3))], [.018, .012, .004], 5, 2, **dict(HARZ, farbe='#15110e', rau=.9))
                        elif art < .8:
                            farn(R.uniform(.35, .7), 7, R.choice(['#231c14', '#3a2d1a', '#4a3a22']))
                        else:
                            farn(R.uniform(.3, .5), 7, R.choice(['#8fa3a6', '#7d9294']))      # im Frost erstarrt
        for x, z, h in ((-.9, 6.0, 4.2), (4.3, 6.4, 3.4)):
            with lage(verschiebe(x, 0, z)):
                dreh([(.62, 0), (.7, .5), (.62, .5), (.56, .06), (0, .06)], 14, 40, **dict(GRAU)); erde(.9, .9, .1, h0=.4); baum(h, 1.5, 0, '#15110e', .12, 8, dict(HARZ, farbe='#14100d', rau=.95)); block(0, 0, 1.2, 1.2, 2.5)
        # Beet in der Mitte: hier lebt es noch
        with lage(verschiebe(.2, .72, -3.6), drehe('x', -90)):
            harzfleck(0, 0, 1.5, 14, 0, .6)
            for a, b, r in ((0, .3, .34), (-.4, -.3, .26), (.42, -.1, .24), (.1, 1.0, .22), (-.2, -1.0, .28), (.3, -1.5, .18)):
                harzknolle(a, b, r, .75)
        p = welt([(.2, 1.5, -3.6)])[0]; nt.lampen.append(dict(art='POINT', ort=tuple(p), ziel=(0, 0, 0), energy=60, shadow_soft_size=.4, color=(1, .32, .10), grp=1))
        with lage(verschiebe(1.7, 0, -.2), drehe('y', -30)):
            waermelampe()
        for x, z, w in ((-1.6, .2, 40), (2.0, 6.6, 100)):
            with lage(verschiebe(x, .05, z), drehe('y', w), drehe('z', 7)):
                kasten((0, .06, 0), (.34, .08, 2.4), .015, **DUNKEL)
        with lage(verschiebe(4.6, 0, -6.6), drehe('y', -90)):
            zelle('zelle2')


# ---------- Kommandodeck ----------
def kommando():
    with lage(KDO):
        bodenplatten(-3.3, 3.3, -3.3, 3.3, 1.32, farbe=dict(PLATTE, farbe='#5f6468'), aus=lambda x, z: abs(x) + abs(z) > 5.2)
        with lage(wandrahmen(0, -3.2, '+z')):
            for s, f in ((-1.3, feld_konsole), (1.3, feld_wandschirm)):
                with lage(verschiebe(s, 0, 0)):
                    f(); kasten((0, 1.5, -.12), (2.6, 3.4, .18), .02, **A_HELL); block(0, 0, 2.6, .5, 9)
        with lage(wandrahmen(3.25, -1.9, '-x')):
            feld_server(); kasten((0, 1.5, -.12), (2.6, 3.2, .18), .02, **A_HELL)
        # Okoyes Tresor, aufgeplatzt
        with lage(verschiebe(-1.7, 0, .6), drehe('y', 40), drehe('z', 11)):
            S_ = dict(GRAU, farbe='#4a5358'); kasten((0, .08, 0), (1.3, .16, 1.1), .04, **S_); kasten((0, 1.52, 0), (1.3, .16, 1.1), .04, **S_); kasten((-.57, .8, 0), (.16, 1.3, 1.1), .03, **S_); kasten((.57, .8, 0), (.16, 1.3, 1.1), .03, **S_); kasten((0, .8, -.47), (1.0, 1.3, .16), .02, **S_); kasten((0, .72, -.05), (1.0, .04, .7), .008, **STAHL)
            with lage(verschiebe(.68, .8, .58), drehe('y', -118)):
                kasten((-.55, 0, 0), (1.14, 1.42, .2), .04, **S_); kasten((-.55, 0, .11), (.9, 1.15, .04), .02, **ORANGE); kleber('tresor', -.55, .32, .6, .3, .1315)
                with lage(verschiebe(-.6, -.15, .14), drehe('x', 90)):
                    schlauch([(.17 * math.cos(a), .04, .17 * math.sin(a)) for a in np.linspace(0, 6.283, 25)], .02, 8, **STAHL); dreh([(0, -.02), (.05, -.02), (.05, .06), (0, .06)], 12, **STAHL)
            with lage(verschiebe(-.05, .76, .05)), beweglich('navigation'):
                kasten((0, .16, 0), (.5, .3, .36), .03, **DUNKEL); kasten((0, .33, 0), (.42, .04, .28), .012, **ORANGE); kasten((0, .18, .185), (.36, .16, .012), .006, 'h', **LICHT(CYAN, 5, 1))
                for s in (-1, 1):
                    schlauch([(s * .2, .33, 0), (s * .2, .44, 0), (s * .08, .44, 0)], .016, 6, 2, **STAHL)
            for a, b in ((-.2, .2), (.25, -.1)):
                with lage(verschiebe(a, .2, b), drehe('y', 30 * a)):
                    kasten((0, .02, 0), (.3, .04, .22), .008, **CREME)
            block(0, 0, 1.4, 1.2, 1.6)
        with lage(verschiebe(1.0, 0, 1.4), drehe('y', 150)):
            stuhl()
        p = welt([(-.6, 2.0, 1.6)])[0]; nt.lampen.append(dict(art='POINT', ort=tuple(p), ziel=(0, 0, 0), energy=45, shadow_soft_size=.3, color=(1, .55, .3), grp=1))


# ---------- Der Ring dahinter ----------
def ringbogen():
    """Der größere Rest des Rings steht schräg im Eis und bricht oben ab"""
    M = verschiebe(4, -13, -45) @ drehe('y', 16) @ drehe('x', -7); R0, r, n = 34., 4.6, 10; a0, da = 18., 4.6
    P = lambda a, b, q=1.: (lambda A, B: np.array([(R0 + r * q * math.cos(B)) * math.cos(A), (R0 + r * q * math.cos(B)) * math.sin(A), r * q * 1.25 * math.sin(B)]))(math.radians(a), math.radians(b))
    with lage(M):
        for k in range(27):
            a = a0 + k * da
            for i in range(n):
                b0, b1 = i * 360 / n, (i + 1) * 360 / n
                if R.random() < max(.05, (k - 20) / 7):
                    continue
                e = [P(a + .06, b0), P(a + da - .06, b0), P(a + da - .06, b1), P(a + .06, b1)]; m = np.mean(e, 0); A = math.radians(a + da / 2); aussen = m - np.array([R0 * math.cos(A), R0 * math.sin(A), 0]); w = np.cross(e[1] - e[0], e[3] - e[0]); e = e if w @ aussen > 0 else e[::-1]
                f = R.choice(['#8d8f8a', '#7e807b', '#5b5c59', '#35332f'] if k < 18 else ['#5b5c59', '#35332f', '#2a2826']); flaeche(*e, kind='lack', farbe=f, rau=.6, dichte=.14)
                if i in (0, 5) and k % 2 == 0 and k < 20:
                    c = np.mean(e, 0); u = (e[1] - e[0]) / np.linalg.norm(e[1] - e[0]); q = np.cross(e[1] - e[0], e[3] - e[0]); q /= np.linalg.norm(q)
                    with lage(rahmen(c, u, np.cross(q, u), q)):
                        kasten((0, 0, .06), (1.7, 1.2, .14), .05, **dict(DUNKEL, dichte=.2)); kasten((0, 0, .14), (1.4, .9, .02), .01, 'h', kind='lack', farbe='#0a1016', rau=.1, dichte=.2)
            [schlauch([P(a, w, .97) for w in np.linspace(h, h + 120, 8)], .16, 5, **dict(DUNKEL, dichte=.16)) for h in (0, 120, 240)]
        for i in range(0, n, 2):                # Längsträger, am Bruch bloßgelegt
            pk = [P(t, i * 36, .93) for t in np.linspace(a0, a0 + 27 * da + R.uniform(0, 8), 34)]
            for q in range(0, 33, 7):
                schlauch(pk[q:q + 8], .13, 5, **dict(EISEN, dichte=.16))


STEINE = [(-3.2, 9.6, 1.4), (6.6, 1.6, 1.4), (-16.6, -8.0, 1.8), (-17.6, 8.6, 1.5), (18.6, -13.4, 1.9), (17.2, 3.2, 1.6), (0.6, -12.6, 1.5), (-2.2, -20.6, 1.8), (2.2, 19.6, 1.5), (-6.0, 21.4, 1.3), (20.2, 13.0, 1.5), (3.6, -21.8, 1.3), (-15.2, -18.0, 1.4)]


def truemmer():
    for x, z, b, h, w, k in ((-3.4, 1.4, 2.6, 2.2, 30, -64), (1.0, 8.0, 3.0, 2.0, -50, -78), (2.4, -8.2, 2.2, 1.8, 80, -58), (16.8, -4.6, 2.8, 2.2, 200, -66), (-17.4, 3.0, 2.4, 2.0, 100, -55), (6.8, 21.8, 2.2, 1.6, 10, -80), (-13.0, -17.6, 2.6, 2.0, -20, -60), (18.0, 19.6, 2.2, 1.9, 140, -70)):
        with lage(auf(GELAENDE, x, z, .1), drehe('y', w), drehe('x', k)):
            st = stoff(); kasten((0, h / 2, 0), (b, h, .1), .025, **st); kasten((0, h / 2, .06), (b - .5, h - .5, .03), .012, 'h', **st); kleber(R.choice(['russ', 'kratzer', 'schlieren']), 0, h / 2, 1.4, 1.4, .0765)
            for q in np.arange(-b / 2 + .3, b / 2, .7):
                kasten((q, h / 2, -.1), (.08, h - .1, .12), .012, **DUNKEL)
        if k > -62:
            block_an(x, z, b, .9, math.radians(w), 1.7)
    q = random.Random(23)
    for _ in range(150):
        x, z = q.uniform(-19, 21), q.uniform(-22, 23); s = q.uniform(.05, .34)
        if min(float(abstand(k, np.float64(x), np.float64(z))[0]) for k in range(4)) < .3:
            continue
        with lage(auf(GELAENDE, x, z, s * .08), drehe('y', q.uniform(0, 360)), drehe('x', q.uniform(-50, 50))):
            kasten((0, 0, 0), (s * q.uniform(.8, 2.6), s * .16, s * q.uniform(.7, 1.6)), s * .03, **q.choice([A_HELL, DUNKEL, STAHL, GRAU, ORANGE, ASCHE]))
    for x, z, w, l in ((-4.6, -5.0, 60, 4.2), (6.0, 5.2, -20, 5.0), (-.6, 14.4, 100, 3.6), (13.4, -20.4, 30, 4.4)):
        with lage(auf(GELAENDE, x, z, .35), drehe('y', w), drehe('z', q.uniform(6, 16))):
            ibalken(l)
    for x, z, w, st in ((-14.6, 13.0, 30, OLIV), (15.4, 13.8, -20, GRAU), (5.4, 16.4, 60, ORANGE)):
        with lage(auf(GELAENDE, x, z, -.08), drehe('y', w), drehe('z', 12)):
            kiste(1.05, .7, .7, st)
        block_an(x, z, 1.05, .75, math.radians(w), .7)
    with lage(auf(GELAENDE, -13.0, -20.0), drehe('y', 25)):         # Technikgestell mit der dritten Zelle
        zelle('zelle3')
        with lage(verschiebe(1.2, 0, -.2), drehe('z', -14)):
            kasten((0, .9, 0), (1.0, 1.8, .7), .04, **GRAU); lamellen(0, 1.1, .7, .8, 8, .355); block(0, 0, 1.1, .8, 1.8)


def aufbauen():
    gangstueck(); gartenstueck(); kommando(); ringbogen(); q = random.Random(8)
    for i, (x, z, r) in enumerate(STEINE):
        brocken(x, z, (r, r * q.uniform(.7, 1.)), GELAENDE, q.uniform(1.0, 1.35), 4 if r > 1.7 else 3, saat=i + 130, eis=.85 if i % 2 else 0)
    for k in range(26):                         # vom Aufprall aufgeworfene Schollen
        a = k / 26 * 6.283 + q.uniform(-.1, .1); d = q.uniform(17.5, 21); x, z = math.cos(a) * d, math.sin(a) * d * 1.05
        if (x - 10) ** 2 + (z - 22) ** 2 > 22 and min(float(abstand(j, np.float64(x), np.float64(z))[0]) for j in range(4)) > 1.6:
            eisplatte(x, z, q.uniform(.8, 1.7), q.uniform(.3, .6), GELAENDE, (math.sin(a) * -q.uniform(20, 45), math.cos(a) * q.uniform(20, 45)), .05, q.random(), sperre=True)
    truemmer()
    felswand(RAND, 4.8, GELAENDE, .42, 1.1, lambda P: stufe(.0, .5, fbm(P / [6., 9., 6.], 3, 61) + .25) * .97, zu=True, saat=52, schritt=.6)
    with lage(auf(GELAENDE, 14.6, 22.0, -.05), drehe('y', 200)):
        raupe()
    GELAENDE.bauen(); LICHTER.extend(nt.lampen); orte()


def INNEN(p):
    m = np.zeros(len(p), bool)
    for (M, I, (x0, x1, z0, z1)), hoch in zip(FLAECHEN[:2], (2.95, 2.95)):
        q = p @ I[:3, :3].T + I[:3, 3]; m |= (q[:, 0] > x0 - .8) & (q[:, 0] < x1 + .8) & (q[:, 2] > z0 - .2) & (q[:, 2] < z1 + .2) & (q[:, 1] > -.2) & (q[:, 1] < hoch)
    q = p @ GI[:3, :3].T + GI[:3, 3]; offen = (np.abs(q[:, 2] + 6.5) < 1.6) | (np.abs(q[:, 2] - 3.9) < 1.6); return m & ~(offen & (np.abs(q[:, 0]) < 1.5))


PUNKTE = {}


def orte():
    p = lambda x, z, h=1.1: [round(float(x), 2), round(float(GELAENDE(x, z)) + h, 2), round(float(z), 2)]; g = lambda M, x, z, h=1.1: (lambda w: p(w[0], w[2], h))((M @ [x, 0, z, 1])[:3])
    PUNKTE.update(start=p(5.6, 22.8, 0), blick=38, zelle1=g(GANG, -.55, 7.6, .8), kabine=g(GANG, -3.9, -.2, .9), zelle2=g(GART, 3.8, -6.2, .8), zelle3=p(-12.6, -19.1, .9), beet=g(GART, -1.3, -3.4, .9), navigation=g(KDO, -1.1, 1.6, 1.0), ausgang=p(10.4, 21.4),
                  brut1=g(GANG, .2, -11.6, .1), brut2=g(GART, .6, 3.4, .1), brut3=p(-15.6, -13.6, .1), brut4=p(18.8, -8.6, .1), feuer=[[*p(x, z, .05), r] for x, z, r in FEUER], rauch=[[*p(2.6, 3.4, .8), 1.1], [*p(-6.6, -14.6, .8), .8], [-14, 8, -44, 2.2]], dampf=g(GANG, 1.6, -1.2, .6), funken=g(GANG, .6, -6.4, 2.6),
                  waerme=[[2.6, 3.4], [-6.6, -14.6], [16.4, -1.8]], schaechte=[], fest=[[-12.5, -8.5, -12, 13.5, 'platte'], [5, 14, -17, -4, 'platte'], [9, 14.6, 7, 12.4, 'platte']],
                  wege=[[-1, 6], [0, -2], [-3, -10], [2, -17], [14, -2], [8, 4], [6, 12], [-4, 17], [-16, 12], [-17, -3], g(GANG, 0, 3, 0)[::2], g(GANG, 0, -8, 0)[::2]])


GRENZEN = [-21, 22, -24, 24.5]
SPIEGEL = [[-22, 0, -25], [23, 9, 25]]; SONDE = [1, 3, 3]; LEITLICHT = [float(v) for v in SONNE * .6 + [0, .4, 0]]; DUNST = [.095, .100, .115, .013]; BELICHTUNG = 2.1; WEITE = 90; SCHNEE = .58
HIMMEL = [(-1, (.02, .022, .026)), (0, (.25, .25, .28)), (.12, (.19, .21, .27)), (.45, (.11, .15, .22)), (1, (.07, .11, .18))]
_f = lambda x, z, r: dict(art='POINT', ort=(x, float(hoehe(np.float64(x), np.float64(z))) + 1.0, z), ziel=(x, 0, z + .01), energy=430 * r * r, shadow_soft_size=.5, color=(1, .42, .12), grp=1)
LICHTER = [dict(art='SUN', ort=tuple(SONNE * 50), ziel=(0, 0, 0), energy=7.5, angle=.025, color=(1, .64, .40)), *[_f(*q) for q in FEUER]]
