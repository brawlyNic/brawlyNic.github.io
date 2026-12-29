"""Baukasten für die Innenräume der Eiswelt (mine, kraftwerk, sternwarte, werkstatt, depot, bunker): Halle, Stirnwand mit Tor nach draußen, Schildkern, Kleinkram.
Der Schildkern ist in allen fünf Schildwerken dieselbe Maschine, damit man sie wiedererkennt. Bewegt wird er von spiele/raumstation/schildkern.js."""
import math
import random
import numpy as np
import geo
from geo import *
from bauteile import *
from aussen import kasten, schlauch, dreh       # teilen zu lange Lightmap-Karten selbst

CY = '#7fe6ff'
WARM = '#ffc27a'
BETON = dict(kind='lack', farbe='#7a7d7c', rau=.85)
PETROL = dict(kind='lack', farbe='#2f5a60', rau=.45)
ROST = dict(kind='lack', farbe='#6d4630', rau=.75)
SCHNEEW = dict(kind='weich', farbe='#cfd8df', rau=.85, dichte=.6)
SPOT = dict(art='SPOT', spot_size=1.9, spot_blend=.7, shadow_soft_size=.25, color=(1, .90, .76))
lampen = []


def punkt(x, y, z, e, farbe=(1, .76, .48), g=0, r=.12):
    lampen.append(dict(art='POINT', ort=(x, y, z), ziel=(x, 0, z + .01), energy=e, color=farbe, shadow_soft_size=r, grp=g))


def strahler(x, y, z, e, g=0, farbe=(1, .90, .76), oeffnung=1.9):
    lampen.append(dict(SPOT, ort=(x, y, z), ziel=(x, 0, z + .01), energy=e, grp=g, color=farbe, spot_size=oeffnung))


def streulicht(x, y, z, b, t, e, farbe=(.5, .72, 1), auf=False, g=0):
    lampen.append(dict(art='AREA', ort=(x, y, z), ziel=(x, y + 3 if auf else 0, z + .01), shape='RECTANGLE', size=b, size_y=t, energy=e, color=farbe, grp=g))


def halle(HB, LZ, H, links, rechts, lichter=(), putz='#2a3036', stil=GRAU, stuetzlicht=(), boden_=None, rohre=True, traeger=.4):
    """Halle aus 3 m breiten Feldern entlang z. links, rechts: je Feld eine Funktion, None (offen) oder ('n', f) ohne Rückwand. lichter: (x, z, an) Hängelampen"""
    W = dict(DUNKEL, farbe=putz, dichte=.3); n = len(links); Z = [-LZ + 1.5 + 3 * k for k in range(n)]
    for s, nach, felder in ((-1, '+x', links), (1, '-x', rechts)):
        for i, (z, f) in enumerate(zip(Z, felder)):
            with lage(wandrahmen(s * HB, z, nach)):
                u = -.1 if f is not None and not isinstance(f, tuple) else 2.9
                flaeche((-1.5, u, 0), (1.5, u, 0), (1.5, H, 0), (-1.5, H, 0), **W); hallenwand(i + 2 * (s > 0), H - .3)
                if isinstance(f, tuple): f[1]()
                elif f is not None: f(); block(0, -.25, 3, .6, 9)
        for i, z in enumerate([-LZ + .2, *[q + 1.5 for q in Z[:-1]], LZ - .2]):
            with lage(wandrahmen(s * HB, z, nach)):
                hallenstuetze(H, 1 if (s, i) in stuetzlicht else 0); block(0, .2, .5, .7, 9)
    for i, z in enumerate(Z):
        for q in (-.5, .5):
            with lage(verschiebe(q * HB, H, z), drehe('x', 90)): wellwand(HB, 3, .08, .5, y=-1.5, **dict(GRAU, farbe='#3b444a', dichte=.42))
        if i:
            with lage(verschiebe(0, H - traeger, z - 1.5)):
                ibalken(2 * HB - .4, traeger * 1.3, .32, dichte=.45)
    if rohre:
        for x, r, st in ((-HB + 1.6, .34, STAHL), (HB - 1.4, .22, GRAU), (HB - 2., .08, ORANGE), (-HB + .9, .07, KUPFER)):
            schlauch([(x, H - .95, LZ), (x, H - .95, -LZ)], r, 16 if r > .2 else 8, **dict(st, dichte=.5))
            for z in np.arange(-LZ + 1, LZ, 2.):
                with lage(verschiebe(x, H - .95, z), drehe('x', 90)):
                    dreh([(r, -.035), (r + .03, -.035), (r + .03, .035), (r, .035)], 16 if r > .2 else 8, **dict(EISEN, dichte=.4))
    for x, z, an in lichter:
        with lage(verschiebe(x, H - .7, z)):
            hallenlampe({0: 0, 1: 28, 2: 28}[an], 1 if an == 2 else 0, .9, schief=8 if an == 2 else 0)
        if an: strahler(x, H - 1.95, z, 1500 + H * 380, 1 if an == 2 else 0)
    (boden_ or (lambda: bodenplatten(-HB, HB, -LZ, LZ, 1.5, farbe=dict(PLATTE, farbe='#646b6d'))))()


def stirn(HB, z, nach, H, schild=None, tor=True, felder=(), name='eingang', b=2.4, h=2.75, licht=BERNSTEIN, mitte=0.):
    """Stirnwand der Halle bei z. tor: Schleuse nach draußen, felder: (x, Funktion) in Wandkoordinaten"""
    with lage(wandrahmen(0, z, nach)):
        if tor:
            with lage(verschiebe(mitte, 0, 0)):
                wand_mit_loch(-HB - mitte, HB - mitte, H, -b / 2 - .1, b / 2 + .1, h + .05, **dict(DUNKEL, farbe='#2a3036', dichte=.3)); tuer(name, b, h, licht=licht)
                if schild: kleber(schild, 0, h + 1.0, 3.0, .75, .06); kasten((0, h + 1.0, .03), (3.2, .9, .05), .015, 'h', **DUNKEL)
            for a, e in ((-HB, mitte - b / 2 - .42), (mitte + b / 2 + .42, HB)): block((a + e) / 2, -.2, e - a, .6, 9)
        else:
            flaeche((-HB, -.1, 0), (HB, -.1, 0), (HB, H, 0), (-HB, H, 0), **dict(DUNKEL, farbe='#2a3036', dichte=.3)); block(0, -.2, 2 * HB, .6, 9)
        k = 0; x = -HB + 1.5
        while x < HB - .9:
            if not (tor and abs(x - mitte) < 1.6 + b / 2 - .1): 
                with lage(verschiebe(x, 0, 0)): hallenwand(k + 1, H - .3)
            elif H > 5.2 and abs(x - mitte) < 1.4:
                with lage(verschiebe(x, 1.4, 0)): hallenwand(k + 1, H - 1.7)
            x += 3; k += 1
        for x, f in felder:
            with lage(verschiebe(x, 0, 0)): f()


def schildkern(x, z, w=0., hoch=4.6, y=0.):
    """Schildwerk: Sockel mit drei Klemmen, dazwischen der Kern im Käfig. beweglich: kern, kernring1, kernring2, klemme1-3. Liefert die drei Griffpunkte und die Kernmitte"""
    pte = []
    with lage(verschiebe(x, y, z), drehe('y', w)):
        dreh([(2.35, 0), (2.35, .16), (2.2, .24), (1.75, .24), (1.6, .5), (1.25, .62), (1.15, .95), (0, .95)], 36, 30, **DUNKEL)
        for k in range(12):
            with lage(drehe('y', k * 30 + 15), verschiebe(2.02, .25, 0)): kasten((0, .02, 0), (.3, .06, .5), .015, **GRAU); kasten((0, .055, 0), (.05, .02, .36), .005, **LICHT(CY, 7, 1))
        dreh([(0, hoch - .9), (1.0, hoch - .9), (1.15, hoch - .55), (1.35, hoch - .4), (1.35, hoch + .1), (.9, hoch + .5), (.5, hoch + .6), (.5, hoch + 1.6), (0, hoch + 1.6)], 32, 30, **PETROL)
        for k in range(3):
            with lage(drehe('y', k * 120 + 60)):         # Käfigstreben
                prisma([(1.05, .7), (1.45, .7), (1.85, 1.6), (1.95, 2.5), (1.75, hoch - .9), (1.3, hoch - .1), (1.0, hoch - .1), (1.4, hoch - 1.), (1.6, 2.5), (1.5, 1.7)], .22, .03, hinten=True, **HELL)
                kasten((1.93, 2.35, .11), (.05, 1.2, .1), .012, **ORANGE)
            with lage(drehe('y', k * 120)):              # Klemme mit Schalthebel
                kasten((1.75, .62, 0), (.75, .8, .62), .05, **GRAU); kasten((2.14, .72, 0), (.03, .34, .4), .008, **DUNKEL); kasten((2.16, .82, 0), (.02, .05, .3), .004, **LICHT(CY, 9, 1)); kleber_seite(2.165, .62, .3)
                with beweglich(f'klemme{k + 1}', (0, 0, 0), (1.75, 1.0, 0)):
                    prisma([(1.6, .95), (1.95, .95), (1.75, 1.6), (1.1, 2.15), (.62, 2.2), (.62, 2.0), (1.0, 1.9), (1.45, 1.4)], .3, .03, hinten=True, **ORANGE); kasten((.66, 2.1, .15), (.14, .4, .42), .03, **KUPFER)
                    schlauch([(1.9, 1.0, .15), (2.25, 1.25, .15), (2.3, 1.45, .15)], .03, 8, **STAHL)
                pte.append(welt([(2.45, 1.05, 0)])[0]); block(1.75, 0, .9, .8, 1.2)
        with beweglich('kern', (0, 0, 0), (0, 2.1, 0)):
            dreh([(0, 1.0), (.16, 1.1), (.34, 1.6), (.4, 2.1), (.34, 2.6), (.16, 3.1), (0, 3.2)], 16, 20, **LICHT('#c8f6ff', 14, 1))
        for i, (r, d, c) in enumerate(((.85, .055, KUPFER), (1.05, .045, STAHL))):
            with beweglich(f'kernring{i + 1}', (0, 0, 0), (0, 2.1, 0)):
                schlauch([(r * math.cos(a), 2.1, r * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 33)], d, 8, **c)
                for k in range(4):
                    a = k * math.pi / 2; kasten((r * math.cos(a), 2.1, r * math.sin(a)), (.16, .16, .16), .03, **DUNKEL)
        block(0, 0, 2.3, 2.3, 5); m = welt([(0, 2.1, 0)])[0]
        for k in range(3):
            a = math.radians(k * 120 + 60); q = welt([(math.cos(a) * 1.0, 2.1, math.sin(a) * 1.0)])[0]; punkt(*map(float, q), 190, (.35, .85, 1), 1, .3)
    p = lambda q, h=None: [round(float(v), 2) for v in q]
    return [p(q) for q in pte], p(m)


def kleber_seite(x, y, b):
    with lage(verschiebe(x, y, 0), drehe('y', 90)): kleber('strahlung', 0, -.02, b * .7, b * .7, .001)


def zettel(name, b=.34):
    """Hängt an der xy-Ebene"""
    kleber(name, 0, 0, b, b * 340 / 256, .004, random.uniform(-4, 4))


def pinnwand(*namen):
    kasten((0, 1.65, .05), (1.7, 1.05, .05), .015, 'h', **dict(kind='lack', farbe='#7a5c3a', rau=.9)); [kasten((0, y, .07), (1.8, .06, .06), .01, **STAHL) for y in (1.1, 2.2)]
    for i, n in enumerate(namen):
        with lage(verschiebe(-.52 + i * .52, 1.66 + .05 * (i % 2), .075)): zettel(n, .42)


def pult(b, *schirme):
    """Steuerpult auf der xz-Ebene, bedient von +z"""
    prisma_ = [(-.45, 0), (.25, 0), (.3, .75), (.42, .82), (.38, .9), (-.05, 1.02), (-.2, 1.5), (-.45, 1.5)]
    with lage(verschiebe(-b / 2, 0, 0), drehe('y', 90)): prisma([(-x, y) for x, y in prisma_][::-1], b, .02, hinten=True, **GRAU)
    with lage(verschiebe(0, .965, .17), drehe('x', -74)): kasten((0, 0, 0), (b - .16, .32, .02), .006, 'h', **DUNKEL); [tastenfeld(-b / 2 + .35 + i * .8, 0, 6, 3) for i in range(max(1, int(b / .8)))]
    for i, s in enumerate(schirme):
        with lage(verschiebe(-b / 2 + (i + .5) * b / len(schirme), 1.27, -.10), drehe('x', -17)): bildschirm(s, 0, 0, min(.9, b / len(schirme) - .1), min(.45, b / len(schirme) / 2 - .05), .02, em=1.3)
    kasten((0, .1, .02), (b - .1, .18, .5), .02, **DUNKEL); block(0, -.05, b, .95, 1.5)


def schalttafel(name, farbe=ORANGE):
    """Schaltkasten an der Wand, der Hebel ist raum.beweglich[name]"""
    kasten((0, 1.35, .12), (.8, 1.2, .24), .03, 'h', **GRAU); kasten((0, 1.4, .25), (.62, .9, .03), .01, 'h', **DUNKEL); kleber('streifen', 0, .84, .7, .08, .2415); kasten((-.2, 1.72, .27), (.08, .08, .03), .01, 'h', **LICHT(ROT, 7)); kasten((.2, 1.72, .27), (.08, .08, .03), .01, 'h', **dict(kind='lack', farbe='#274a30', rau=.3))
    with beweglich(name, (0, 0, 0), (0, 1.3, .27)): kasten((0, 1.3, .29), (.2, .14, .08), .02, **EISEN); schlauch([(0, 1.3, .3), (0, 1.52, .42)], .025, 8, **STAHL); kasten((0, 1.56, .44), (.2, .07, .07), .025, **farbe)
    schlauch([(.25, 1.95, .1), (.25, 2.9, .1)], .03, 8, **GUMMI)


def schneewehe(x, z, r, h=.35, saat=1):
    from aussen import wehe
    wehe(x, z, r * 2, r * 1.5, h, random.Random(saat).uniform(0, 180), saat)


def gerippe(x, z, w, name=None):
    """Raumanzug, in dem niemand mehr ist, an die Wand gelehnt"""
    with lage(verschiebe(x, 0, z), drehe('y', w)):
        A = dict(kind='weich', farbe='#8a5a34', rau=.8)
        with lage(verschiebe(0, .5, -.12), drehe('x', -16)): dreh([(.05, -.35), (.2, -.32), (.23, 0), (.2, .22), (.08, .32)], 14, 60, **A); kasten((0, 0, -.2), (.3, .44, .16), .05, **GRAU)
        with lage(verschiebe(.03, .98, -.18), drehe('z', 14), drehe('x', 24)): helm(HELL, True)
        for s in (-1, 1): schlauch([(s * .1, .2, 0), (s * .18, .36, .42), (s * .2, .08, .85)], .085, 8, 4, True, **A); schlauch([(s * .22, .72, -.12), (s * .34, .42, .1), (s * .18, .3, .34)], .06, 8, 4, True, **A); kasten((s * .2, .09, .93), (.13, .18, .28), .05, **GUMMI)


def gemeinsam(modul, **mehr):
    modul.update({**dict(TAFEL='eis', LICHTER=lampen, HIMMEL=None), **mehr})


def p(x, z, h=1.1):
    return [round(float(x), 2), h, round(float(z), 2)]
