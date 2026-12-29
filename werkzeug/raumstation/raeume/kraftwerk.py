"""Erdwärmewerk innen: Maschinenhalle mit drei Turbinen, Bohrlochgrube, Ventilwand, Leitstand. Hinten speist alles den Schildkern."""
from innen import *

random.seed(83)
HB, LZ, H = 10.5, 16.5, 8.6
TURBINEN = [(-4.9, 8.6), (-4.9, 1.6), (-4.9, -5.4)]
KERN = (0., -11.3)
GRUBE = (5.4, 8.6)


def ventilfeld(n, farbe, nummer):
    """Rohr mit Handrad und Farbring"""
    def f():
        ventil(f'ventil{n}', dict(kind='lack', farbe=farbe, rau=.45)); kasten((1.02, 1.5, .1), (.5, .5, .1), .02, 'h', **DUNKEL); kleber(nummer, 1.02, 1.5, .4, .4, .152); kleber('mano', .95, 2.1, .28, .28, .1)
        kasten((.95, 2.1, .05), (.36, .36, .08), .03, 'h', **STAHL)
    return f


def turbine(n, x, z):
    with lage(verschiebe(x, 0, z)):
        kasten((0, .2, 0), (2.9, .4, 5.4), .05, 'u', **BETON)
        for q in (-2.7, 2.7): kleber('streifen', 0, .2, 2.6, .2, q + .002) if q > 0 else None
        with lage(verschiebe(0, 1.55, 0), drehe('x', 90)):
            dreh([(0, -2.5), (.35, -2.5), (.42, -2.1), (.95, -1.9), (1.12, -1.5), (1.12, -.2), (.98, 0)], 32, 40, **PETROL); dreh([(.98, 0), (1.2, 0), (1.2, .26), (.98, .26)], 32, 30, **ORANGE)
            dreh([(.98, .26), (.9, 1.0), (.62, 1.5), (.62, 2.1), (.5, 2.2)], 32, 40, **GRAU); dreh([(.5, 2.2), (.0, 2.2)], 20, 30, **DUNKEL)
            for y in np.arange(-1.4, -.2, .19): dreh([(1.12, y), (1.2, y), (1.2, y + .06), (1.12, y + .06)], 32, 30, **EISEN)
            for k in range(14):
                with lage(drehe('y', k * 360 / 14), verschiebe(1.1, .26, 0)): dreh([(.05, 0), (.05, .06), (0, .06)], 6, 20, **BLANK)
            with beweglich(f'rotor{n}', (0, 0, 0), (0, 2.32, 0)):
                dreh([(0, 2.22), (.44, 2.22), (.44, 2.42), (0, 2.42)], 24, 30, **BLANK)
                for k in range(6):
                    with lage(drehe('y', k * 60), verschiebe(.28, 2.44, 0)): kasten((0, 0, 0), (.26, .05, .07), .01, **ORANGE)
        for q in (-1.4, .9): kasten((0, .75, q), (1.7, .8, .35), .05, **GRAU)
        schlauch([(0, 2.4, -1.0), (0, 3.4, -1.0), (-.4, 4.0, -1.0), (-5.2, 4.0, -1.0)], .34, 16, 5, **STAHL); schlauch([(.5, 2.45, -.5), (.9, 3.2, -.5), (1.2, 5.2, -.5), (1.2, H, -.5)], .16, 12, 5, **ORANGE)
        # Reglerkasten mit Klappe, zeigt zum Mittelgang
        with lage(verschiebe(1.42, 0, 1.1), drehe('y', 90)):
            kasten((0, 1.15, .1), (.9, .9, .34), .04, **HELL); kasten((0, .55, .1), (.2, .5, .2), .02, **DUNKEL); kasten((0, 1.15, .275), (.7, .66, .02), .006, 'h', **DUNKEL)
            kleber('mano', -.18, 1.28, .22, .22, .29); kleber('mano', .14, 1.28, .22, .22, .29); kleber(f'b{n}', 0, 1.84, .5, .5, .1) if False else None
            with beweglich(f'regler{n}', (0, 0, 0), (0, .98, .3)): dreh_an(0, .98, .29)
            kasten((.27, .95, .29), (.06, .06, .02), .006, 'h', **LICHT(BERNSTEIN, 7))
        block(0, 0, 3.0, 5.4, 2.6); block(1.55, 1.1, .5, .9, 1.7)


def dreh_an(x, y, z):
    with lage(verschiebe(x, y, z), drehe('x', 90)):
        dreh([(0, 0), (.05, 0), (.05, .07), (0, .07)], 10, 30, **EISEN)
        schlauch([(.14 * math.cos(a), .07, .14 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 17)], .016, 6, **ORANGE); [schlauch([(0, .07, 0), (.14 * math.cos(a), .07, .14 * math.sin(a))], .01, 5, **ORANGE) for a in (0, 2.1, 4.2)]


def grube():
    """Bohrlochköpfe unter einem Gitter, von unten glüht es"""
    x, z = GRUBE; b, t = 4.4, 5.6
    for s in (-1, 1):
        kasten((x + s * b / 2, .12, z), (.24, .3, t + .24), .03, **GELBW); kasten((x, .12, z + s * t / 2), (b, .3, .24), .03, **GELBW)
        gelaender_an((x + s * b / 2, .2, z - t / 2), (x + s * b / 2, .2, z + t / 2)); gelaender_an((x - b / 2, .2, z + s * t / 2), (x + b / 2, .2, z + s * t / 2))
    flaeche((x - b / 2, -2.6, z + t / 2), (x + b / 2, -2.6, z + t / 2), (x + b / 2, -2.6, z - t / 2), (x - b / 2, -2.6, z - t / 2), **dict(DUNKEL, farbe='#1a1512'))
    for a, c in (((x - b / 2, z + t / 2), (x + b / 2, z + t / 2)), ((x + b / 2, z + t / 2), (x + b / 2, z - t / 2)), ((x + b / 2, z - t / 2), (x - b / 2, z - t / 2)), ((x - b / 2, z - t / 2), (x - b / 2, z + t / 2))):
        flaeche((c[0], -2.6, c[1]), (a[0], -2.6, a[1]), (a[0], 0, a[1]), (c[0], 0, c[1]), **dict(BETON, farbe='#5c5a56'))
    for q in (-1.5, 1.5):
        with lage(verschiebe(x, -2.6, z + q)):
            dreh([(.9, 0), (.9, .3), (.55, .4), (.45, 1.2), (.62, 1.3), (.62, 1.5), (.4, 1.6), (.4, 2.4), (.6, 2.5), (.6, 2.7), (0, 2.7)], 24, 40, **ROST); dreh([(.98, .02), (1.25, .02)], 24, 40, **LICHT('#ff6a1c', 9, 1))
            for k in range(8):
                with lage(drehe('y', k * 45), verschiebe(.54, 1.5, 0)): dreh([(.05, 0), (.05, .1), (0, .1)], 6, 20, **STAHL)
            schlauch([(0, 2.6, 0), (0, 5.2, 0), (.6, 6.2, 0), (4.8, 6.4, 0)], .3, 14, 5, **STAHL)
        punkt(x, -1.2, z + q, 420, (1, .42, .12), 1, .3)
    with lage(verschiebe(x, .02, z)):
        for k in range(12): kasten((-b / 2 + (k + .5) * b / 12, 0, 0), (.05, .08, t), .008, **EISEN)
    block(x, z, b + .3, t + .3, 1.2)


GELBW = dict(kind='lack', farbe='#b8862a', rau=.55)


def leitstand():
    with lage(verschiebe(6.6, 0, -6.4), drehe('y', -62)):
        kasten((0, .08, .3), (4.4, .16, 2.6), .03, 'u', **DUNKEL)
        with lage(verschiebe(0, .1, 0)): pult(3.4, 'turbine', 'schild', 'alarm')
        with lage(verschiebe(.4, .16, 1.25), drehe('y', 200)): stuhl()
    with lage(verschiebe(8.9, 0, -9.4), drehe('y', -40)): tisch_schmal(1.3, .6)


def aufbauen():
    halle(HB, LZ, H,
          [feld_spinde, feld_rohre, feld_tanks, feld_rohre, feld_server, feld_rohre, feld_offen, feld_rohre, feld_tanks, feld_rohre, feld_glatt][::-1],
          [feld_offen, feld_server, feld_glatt, ventilfeld(3, '#2f6fa8', 'b3'), feld_rohre, ventilfeld(2, '#c89a1e', 'b2'), feld_rohre, ventilfeld(1, '#b3301e', 'b1'), feld_tanks, feld_konsole, feld_kisten],
          [(0, 12.6, 1), (0, 5.2, 2), (-1, -2, 1), (4.6, -5.4, 1), (-7.6, -11, 0), (6, 2.0, 0)], stuetzlicht=((-1, 3), (1, 6)), boden_=lambda: bodenplatten(-HB, HB, -LZ, LZ, 1.4, farbe=dict(PLATTE, farbe='#5f6668'), aus=lambda x, z: abs(x - GRUBE[0]) < 2.2 and abs(z - GRUBE[1]) < 2.8))
    stirn(HB, LZ, '-z', H, 'waerme', felder=((-5.6, lambda: schalttafel('sicherung')), (5.4, lambda: pinnwand('zettel1', 'schicht', 'zettel2')), (-8.4, feld_tanks), (8.6, feld_glatt)))
    stirn(HB, -LZ, '+z', H, tor=False, felder=((-9, feld_server), (-6, feld_rohre), (-3, feld_offen), (0, feld_server), (3, feld_offen), (6, feld_rohre), (9, feld_server)))
    for k, (x, z) in enumerate(TURBINEN): turbine(k + 1, x, z)
    grube(); leitstand(); g, m = schildkern(*KERN, 90, 5.2)
    # Speiseleitungen von den Turbinen zum Kern
    for k, x in enumerate((-2.2, -1.9, -1.6)):
        schlauch([(-3.2, .12, TURBINEN[k][1] - 1.6), (x, .1, TURBINEN[k][1] - 2.6), (x, .1, -8.0), (x * .6, .12, -9.2)], .07, 8, 4, **dict(GUMMI, farbe=['#5e2a16', '#23343c', '#17191b'][k]))
    schlauch([(KERN[0], 6.6, KERN[1]), (KERN[0], H, KERN[1])], .5, 18, **STAHL)
    for x, z, w, a, st in ((8.6, 13.8, 10, 0, None), (3.0, 13.9, -20, 1, OLIVW), (-8.8, 12.6, 80, 2, None), (8.4, -13.8, 30, 1, None), (-8.3, -9.6, 5, 0, None)):
        with lage(verschiebe(x, 0, z), drehe('y', w)): stapel(a, st)
    for x, z in ((2.6, 3.4), (3.1, 3.0), (-8.9, -13.6), (2.4, -4.6)):
        with lage(verschiebe(x, 0, z)): tonne(BLAUW); block(0, 0, .6, .6, .9)
    with lage(verschiebe(3.4, 0, -1.2), drehe('y', 25)): kiste(1.2, .8, .8, ORANGE); block(0, 0, 1.2, .8, .8)
    gerippe(8.9, 1.0, -70); schutt(90, (-HB + 1, HB - 1, -LZ + 1, LZ - 1), frei=lambda x, z: abs(x - GRUBE[0]) > 2.6 or abs(z - GRUBE[1]) > 3.2)
    with lage(drehe('x', -90)):
        for x, y, b, w in ((-1, -13, 3, 20), (2, -6, 2.6, 100), (0, 3, 3.4, 60), (-1.6, 9, 3.6, 0), (6, 1, 2.6, 200)): kleber('russ', x, y, b, b, .006, w, .7)
        kleber('pfeil', 0, -11, 1.3, 1.3, .005, 0, .7); kleber('blut', 7.9, -1.3, 1.8, 1.8, .006, 40, .9, True); kleber('strahlung', 0, 7.0, 1.6, 1.6, .005, 0, .8)
    with lage(wandrahmen(-HB + .2, -12.5, '+x')): harzfleck(0, 4.6, 1.8, 11, 5)
    with lage(verschiebe(7.6, H - .1, -12.5), drehe('x', 90)): harzfleck(0, 0, 2.2, 12, 6)
    streulicht(0, 6.4, 6, 15, 12, 420, auf=True); streulicht(0, 7.0, -7, 15, 14, 520); punkt(6.2, 2.3, -6.6, 90, (.55, .85, 1)); punkt(5.4, 2.6, 15.2, 60)
    PUNKTE.update(klemme1=g[0], klemme2=g[1], klemme3=g[2], kern=m)


OLIVW = dict(kind='lack', farbe='#5d6446', rau=.6); BLAUW = dict(kind='lack', farbe='#2f5777', rau=.5)
PUNKTE = dict(start=[0, 0, 14.4], blick=0, ausgang=p(0, 15.7), sicherung=p(5.6, 15.9), zettel=p(-5.4, 15.9), ventil1=p(9.9, 6.0), ventil2=p(9.9, 0.0), ventil3=p(9.9, -6.0), regler1=p(-2.9, 9.7), regler2=p(-2.9, 2.7), regler3=p(-2.9, -4.3), pult=p(6.0, -6.1), kammer=p(-9.4, 12.0),
              brut1=p(-8.8, -7.4, .1), brut2=p(8.4, -12.0, .1), brut3=p(-8.8, 5.2, .1), brut4=p(8.6, 12.4, .1), dampf=[5.4, .4, 7.2], dampf2=[5.4, .4, 10.1], schaechte=[[-9, 6.8, -12], [7.6, 7.6, -12.5], [9, 6, 3]],
              wege=[[0, 13], [0, 9], [.4, 5], [1, 1], [1, -3], [0, -7], [4, -9], [-4, -9.4], [4, -12.5], [3.6, -3], [7.6, 3.6], [-8, 12], [-8.4, 5], [-8.4, -2]])
GRENZEN = [-HB + .3, HB - .3, -LZ + .3, LZ - .1]; SPIEGEL = [[-HB, 0, -LZ], [HB, H, LZ]]; SONDE = [1, 2.6, 0]; LEITLICHT = [.1, .95, .25]; DUNST = [.052, .050, .046, .014]; BELICHTUNG = 2.1
gemeinsam(globals())
