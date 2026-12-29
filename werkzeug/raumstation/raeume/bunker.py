"""Waffenlager der Wache: Vorraum mit Wachpult und Schießstand, dahinter hinter einer Tresortür die Waffenkammer mit zwei Vitrinen."""
from innen import *

random.seed(65)
HB, LZ, H = 7.2, 12.0, 4.2
TZ = -2.4                               # Trennwand
WAND = dict(kind='lack', farbe='#565a58', rau=.85)
OLIVW = dict(kind='lack', farbe='#4f5a42', rau=.6)


def feld_beton(schild=None, art=0):
    def f():
        for x in (-.76, .76): kasten((x, 1.45, .05), (1.44, 2.86, .1), .03, 'h', **dict(WAND, dichte=.8)); [schraube(x + a, 1.45 + b, .1, .02) for a in (-.6, .6) for b in (-1.2, 1.2)]
        if schild: kleber(schild, 0, 2.0, 1.1, 1.1, .102)
        if art: schlauch([(-1.5, 2.5, .2), (1.5, 2.5, .2)], .06, 8, **ORANGE); schlauch([(-1.5, 2.3, .18), (1.5, 2.3, .18)], .03, 8, **GUMMI)
    return f


def gestell():
    """Waffenständer mit Umrissen und Gewehren"""
    kasten((0, 1.5, .06), (2.8, 2.6, .1), .02, 'h', **OLIVW); kasten((0, .35, .35), (2.7, .12, .6), .02, **DUNKEL); kasten((0, 1.55, .2), (2.7, .1, .16), .02, **DUNKEL); kasten((0, 2.86, .24), (2.4, .07, .12), .012, **LICHT(WEISS, 9))
    for k in range(6):
        x = -1.15 + k * .46
        if random.random() < .55:
            with lage(verschiebe(x, .42, .32), drehe('x', -8)): kasten((0, .2, 0), (.06, .4, .15), .02, **GUMMI); kasten((0, .62, 0), (.07, .5, .12), .02, **DUNKEL); schlauch([(0, .85, .01), (0, 1.42, .01)], .016, 8, enden=True, **EISEN); kasten((0, .52, .1), (.04, .22, .07), .01, **EISEN); kasten((0, .8, -.06), (.03, .22, .05), .01, **GRAU)


def munition():
    kasten((0, 1.45, .04), (2.8, 2.8, .08), .02, 'h', **DUNKEL)
    for y in (.1, .85, 1.6, 2.35):
        kasten((0, y, .32), (2.7, .06, .62), .01, **GRAU); x = -1.25
        while x < 1.1:
            b = random.choice((.3, .42, .5)); h = random.uniform(.2, .34)
            if random.random() < .82: kasten((x + b / 2, y + .03 + h / 2, .34), (b - .03, h, .4), .025, **random.choice([OLIVW, GRAU, dict(ORANGE, farbe='#8f4a1f')])); kasten((x + b / 2, y + .03 + h, .34), (b * .5, .02, .06), .006, **STAHL)
            x += b


def vitrine(n, x, z, w):
    """Glasvitrine auf Sockel; das Glas fährt hoch (beweglich glas<n>), die Waffe legt das Spiel hinein"""
    with lage(verschiebe(x, 0, z), drehe('y', w)):
        kasten((0, .4, 0), (1.7, .8, .8), .04, **DUNKEL); kasten((0, .82, 0), (1.76, .06, .86), .015, **STAHL); kasten((0, .4, .405), (1.3, .4, .02), .006, 'h', **GRAU); kasten((0, .856, 0), (1.5, .015, .6), .004, **dict(POLSTER, farbe='#1d2226'))
        for s in (-.8, .8): kasten((s, .87, 0), (.03, .03, .7), .006, **LICHT(CY, 12)); kasten((s * .98, 1.6, -.36), (.06, 1.6, .06), .012, **STAHL)
        kasten((0, 2.42, -.2), (1.7, .1, .5), .02, **DUNKEL); kasten((0, 2.36, -.1), (1.4, .02, .16), .005, **LICHT(WEISS, 26))
        with beweglich(f'glas{n}', (0, 1.1, 0)):
            for q in (-.38, .38): kasten((0, .89, q), (1.62, .03, .03), .006, **STAHL); kasten((0, 1.45, q), (1.62, .03, .03), .006, **STAHL); [schlauch([(s, .9, q), (s, 1.45, q)], .012, 6, **STAHL) for s in (-.8, .8)]
        block(0, 0, 1.75, .85, 2); m = welt([(0, 1.05, 0)])[0]; a = welt([(0, 2.2, .1)])[0]
        lampen.append(dict(SPOT, ort=tuple(map(float, a)), ziel=(float(m[0]), 0, float(m[2]) + .01), energy=220, spot_size=1.7, color=(.9, .96, 1), grp=0)); return [round(float(v), 2) for v in m]


def trennwand():
    """Betonwand mit runder Tresortür. beweglich tresor schwenkt auf"""
    with lage(wandrahmen(0, TZ, '+z')):
        for s in (-1, 1): kasten((s * (HB + 1.15) / 2, H / 2, -.3), (HB - 1.15, H, .6), .02, **WAND); block(s * (HB + 1.15) / 2, -.3, HB - 1.15, .6, 9)
        kasten((0, (H + 2.5) / 2, -.3), (2.3, H - 2.5, .6), .02, **WAND)
        for s in (-1, 1): kasten((s * 1.2, 1.25, .04), (.2, 2.6, .16), .03, **GELBW)
        kasten((0, 2.56, .04), (2.6, .2, .16), .03, **GELBW); kleber('warnung', 3.2, 2.2, 1.2, .6, .002); kleber('sperr', 0, 3.25, 2.8, .7, .002); kleber('b1', -3.4, 1.9, 1.3, 1.3, .002)
        with beweglich('tresor', (0, 0, 0), (-1.1, 0, .05)):
            kasten((0, 1.25, .02), (2.16, 2.44, .22), .04, 'hv', **GRAU) if False else kasten((0, 1.25, .02), (2.16, 2.44, .22), .04, **GRAU)
            with lage(verschiebe(0, 1.3, .13), drehe('x', 90)): dreh([(.78, 0), (.78, .06), (.7, .1), (.3, .1), (.26, .16), (0, .16)], 40, 30, **STAHL)
            for k in range(10): a = k * math.pi / 5; kasten((.9 * math.cos(a), 1.3 + .9 * math.sin(a), .15), (.1, .1, .06), .015, **DUNKEL)
            with lage(verschiebe(0, 1.3, .3)):
                schlauch([(.3 * math.cos(a), .3 * math.sin(a), 0) for a in np.linspace(0, 2 * math.pi, 25)], .025, 8, **ORANGE); [schlauch([(0, 0, -.02), (.3 * math.cos(a), .3 * math.sin(a), 0)], .018, 6, **STAHL) for a in np.arange(5) * 2 * math.pi / 5]
        block(0, 0, 2.3, .5, 9, 'tresor')
        with lage(verschiebe(1.75, 0, 0)): kasten((0, 1.4, .06), (.5, .7, .12), .02, 'h', **DUNKEL); bildschirm('gesperrt', 0, 1.56, .4, .2, .12, em=1.4); tastenfeld_senkrecht()


def tastenfeld_senkrecht():
    for i in range(3):
        for j in range(3): kasten((-.1 + i * .1, 1.18 + j * .08, .13), (.07, .06, .03), .008, 'h', **HELL)


GELBW = dict(kind='lack', farbe='#b8862a', rau=.55)


def schiessstand():
    """Zwei Bahnen entlang der rechten Wand, Scheiben beweglich scheibe1-3"""
    for x in (3.6, 5.4): kasten((x, 1.0, 5.2), (1.5, .08, .7), .02, **GRAU); [kasten((x + s * .7, .5, 5.2), (.06, 1.0, .6), .01, **DUNKEL) for s in (-1, 1)]
    for x in (2.7, 4.5, 6.3): kasten((x, 1.4, 5.0), (.08, 2.2, 1.3), .02, **OLIVW)
    block(4.5, 5.2, 3.8, .8, 1.05)
    for k, (x, z) in enumerate(((3.4, -1.4), (4.6, -1.2), (5.8, -1.5))):
        schlauch([(x, 3.9, z), (x, 2.3, z)], .02, 6, **STAHL)
        with beweglich(f'scheibe{k + 1}', (0, 0, 0), (x, 2.3, z)):
            kasten((x, 1.55, z), (.56, 1.5, .03), .1, kind='weich', farbe='#1c1f22', rau=.8); kasten((x, 1.95, z + .02), (.24, .3, .01), .004, kind='lack', farbe='#c8c4b4', rau=.7); kasten((x, 1.45, z + .02), (.3, .42, .01), .004, kind='lack', farbe='#c8c4b4', rau=.7); kasten((x, 1.45, z + .028), (.1, .14, .01), .004, kind='lack', farbe='#a8281a', rau=.7)
    with lage(verschiebe(4.6, 0, -1.9)): 
        for k in range(6): kasten((-1.9 + k * .76, .5 + .24 * (k % 2), 0), (.74, .9, .3), .12, kind='weich', farbe='#6d6350', rau=.95)


def aufbauen():
    halle(HB, LZ, H, [munition, gestell, gestell, feld_beton(None, 1), feld_spinde, feld_beton('b2', 1), feld_server, feld_beton(None, 1)], [gestell, munition, gestell, feld_beton('gefahr', 1), feld_beton(None, 1), feld_beton('b3', 1), feld_konsole, feld_beton(None, 1)], [(-2.4, 8.4, 1), (-2.6, 2.4, 2), (4.6, 2.0, 1), (0, -5.2, 1), (0, -9.6, 1)], putz='#3a3d3b', traeger=.25, rohre=False,
          boden_=lambda: bodenplatten(-HB, HB, -LZ, LZ, 1.8, farbe=dict(PLATTE, farbe='#62665f')))
    stirn(HB, LZ, '-z', H, None, felder=((5.0, lambda: schalttafel('sicherung')), (-4.6, lambda: pinnwand('zettel1', 'schicht', 'zettel2'))), b=2.0, h=2.5); stirn(HB, -LZ, '+z', H, tor=False, felder=((-5, munition), (5, munition), (0, gestell)))
    trennwand(); schiessstand(); v1 = vitrine(1, -2.4, -8.0, 20); v2 = vitrine(2, 2.4, -8.0, -20)
    with lage(verschiebe(-4.7, 0, 7.4), drehe('y', 70)): pult(1.9, 'alarm', 'gesperrt')
    with lage(verschiebe(-3.6, 0, 7.0), drehe('y', 250)): stuhl()
    for k, (x, z, w) in enumerate(((-6.0, 4.2, 80), (6.1, 9.2, -70), (-1.4, 3.2, 15))):
        with lage(verschiebe(x, 0, z), drehe('y', w)): kiste(1.0, .6, .6, OLIVW); block(0, 0, 1.0, .6, .6)
        with beweglich(f'marke{k + 1}'):
            with lage(verschiebe(x, .66, z), drehe('y', w)): schlauch([(.08 * math.cos(a), 0, .13 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 15)], .005, 5, **STAHL); kasten((.02, .005, .15), (.05, .008, .09), .003, **BLANK); kasten((.02, .012, .15), (.02, .002, .02), .001, **LICHT(CY, 14))
    gerippe(-6.2, -.6, 80); gerippe(1.3, 10.9, 200); gerippe(5.8, -10.6, -40)
    with lage(drehe('x', -90)):
        for x, y, b in ((-2, -3, 2.6), (3, 6, 3), (0, 9, 2.4)): kleber('russ', x, y, b, b, .006, random.uniform(0, 360), .7)
        kleber('blut', -5.2, .4, 1.8, 1.8, .006, 40, .9, True); kleber('blut', 1.2, -9.8, 1.5, 1.5, .006, 200, .9, True); kleber('krallen', .4, -.9, 1.4, 1.4, .006, 10)
    # Einschusslöcher und Hülsen
    for _ in range(60):
        with lage(verschiebe(random.gauss(-1, 1.6), .012, random.gauss(5, 2.0)), drehe('y', random.uniform(0, 360))): schlauch([(0, 0, 0), (.045, 0, 0)], .009, 6, enden=True, **KUPFER)
    schutt(40, (-HB + .8, HB - .8, 0, LZ - .8), .06); streulicht(0, 3.4, 5, 10, 10, 190); streulicht(0, 3.4, -7, 10, 8, 160); punkt(-4.0, 1.9, 7.2, 40, (1, .4, .3)); PUNKTE.update(waffe1=v1, waffe2=v2, vitrine1=p(-2.15, -7.2), vitrine2=p(2.15, -7.2))


PUNKTE = dict(start=[0, 0, 10.0], blick=0, ausgang=p(0, 11.2), sicherung=p(-5.0, 11.3), pult=p(-4.0, 7.2), marke1=p(-5.6, 4.1), marke2=p(5.6, 9.1), marke3=p(-1.4, 3.6), tresor=p(1.6, -1.8), stand=p(3.6, 5.9), schublade=p(-6.6, -1.4),
              brut1=p(-5.6, 1.6, .1), brut2=p(1.8, 1.4, .1), brut3=p(-5.4, -10.6, .1), brut4=p(5.4, -5.2, .1), schaechte=[[-5.6, 4, 1.6], [4, 4, -10]], wege=[[0, 9], [-2, 6], [-3.4, 1], [0, 0], [0, -5], [-5, -6], [5, -8], [0, -10.4]])
GRENZEN = [-HB + .3, HB - .3, -LZ + .3, LZ - .1]; SPIEGEL = [[-HB, 0, -LZ], [HB, H, LZ]]; SONDE = [0, 2.0, 3]; LEITLICHT = [.1, .95, .25]; DUNST = [.040, .044, .040, .014]; BELICHTUNG = 2.1
gemeinsam(globals())
