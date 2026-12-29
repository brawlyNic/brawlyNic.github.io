"""Werkstatt der Talstation: kleine Garage mit Hebebühne (darauf steht im Spiel das Motorrad), Werkbänken, Ofen und Rolltor."""
from innen import *
from nyxteile import ofen

random.seed(63)
HB, LZ, H = 6.6, 7.5, 5.2
GELBW = dict(kind='lack', farbe='#b8862a', rau=.55)
HOLZ = dict(kind='weich', farbe='#6b4c30', rau=.85)


def reifenwand():
    kasten((0, 1.6, .04), (2.7, 3.0, .08), .02, 'h', **DUNKEL)
    for y, n in ((2.5, 3), (1.45, 3), (.45, 3)):
        schlauch([(-1.3, y - .32, .42), (1.3, y - .32, .42)], .03, 8, **STAHL); [schlauch([(s, y - .32, .06), (s, y - .32, .42)], .025, 6, **STAHL) for s in (-1.25, 1.25)]
        for k in range(n):
            if random.random() < .8:
                with lage(verschiebe(-.86 + k * .86, y + .04, .3), drehe('x', 90)): dreh([(.2, -.1), (.34, -.11), (.38, -.05), (.38, .05), (.34, .11), (.2, .1)], 24, 30, **GUMMI); dreh([(.2, -.08), (.2, .08)], 20, 30, **STAHL)


def rolltor(b, h):
    for k in range(int(h / .28)): kasten((0, .14 + k * .28, .05), (b, .265, .07), .02, 'h', **dict(GRAU, farbe='#59646a'))
    for s in (-1, 1): kasten((s * (b / 2 + .1), h / 2, .1), (.24, h + .2, .26), .03, **GELBW)
    kasten((0, h + .25, .2), (b + .5, .55, .5), .06, **DUNKEL); kleber('streifen', 0, .16, b - .2, .2, .087); kleber('krallen', 1.0, 1.4, 1.1, 1.1, .088, 200); kleber('pfeil', -1.1, 1.8, .7, .7, .088)


def hebebuehne(z):
    kasten((0, .05, z), (1.5, .1, 3.0), .02, 'u', **DUNKEL); kasten((0, .30, z), (.95, .1, 2.6), .02, **GELBW); [schlauch([(s * .5, .1, z + q * .9), (s * .5, .28, z - q * .5)], .035, 8, **STAHL) for s in (-1, 1) for q in (-1, 1)]
    for k in range(9): kasten((0, .355, z - 1.12 + k * .28), (.8, .012, .05), .003, **STAHL)
    block(0, z, 1.0, 2.6, 1.1)


def feld_schraub():
    feld_werkbank()


def werkzeugwagen(x, z, w):
    with lage(verschiebe(x, 0, z), drehe('y', w)):
        kasten((0, .5, 0), (.8, .78, .5), .03, **ORANGE); [kasten((0, .26 + k * .155, .255), (.72, .135, .02), .006, 'h', **dict(ORANGE, farbe='#a14a18')) for k in range(5)]; [kasten((0, .30 + k * .155, .275), (.4, .02, .02), .005, **STAHL) for k in range(5)]; kasten((0, .91, 0), (.84, .04, .54), .012, **GUMMI)
        for a in (-.32, .32):
            for b in (-.18, .18): kasten((a, .05, b), (.06, .1, .1), .02, **GUMMI)
        for k in range(5): schlauch([(-.3 + k * .13, .945, -.15), (-.27 + k * .13, .945, .12)], .013, 6, enden=True, **BLANK)
        with beweglich('schublade', (0, 0, .34)): kasten((0, .725, .3), (.72, .135, .02), .006, 'h', **dict(ORANGE, farbe='#c8651b')); kasten((0, .73, .32), (.4, .02, .02), .005, **STAHL); kasten((0, .68, .08), (.68, .015, .42), .004, **DUNKEL); [kasten((s * .34, .72, .08), (.012, .1, .42), .003, **DUNKEL) for s in (-1, 1)]; kasten((.1, .7, .1), (.09, .05, .16), .012, **HELL)
        block(0, 0, .85, .6, 1)


def aufbauen():
    halle(HB, LZ, H, [feld_spinde, reifenwand, feld_werkbank, feld_rohre, feld_kisten], [feld_glatt, feld_tanks, ('n', ofennische), reifenwand, feld_konsole], [(-2.2, 2.6, 1), (2.4, -2.6, 1), (0, -5.6, 0)], putz='#33302c', traeger=.3,
          boden_=lambda: bodenplatten(-HB, HB, -LZ, LZ, 1.65, farbe=dict(PLATTE, farbe='#6f6b64')))
    stirn(HB, LZ, '-z', H, 'werkstatt', felder=((4.9, lambda: schalttafel('sicherung')), (-4.7, lambda: pinnwand('motorrad', 'zettel1', 'eiskarte'))), b=2.2, h=2.6)
    stirn(HB, -LZ, '+z', H, tor=False, felder=((0, lambda: rolltor(4.4, 3.3)), (-4.8, feld_spinde), (4.8, feld_rohre)))
    hebebuehne(-1.4); werkzeugwagen(-2.6, -1.2, 70)
    with lage(verschiebe(3.4, 0, 4.6), drehe('y', -60)): stapel(1, None)
    with lage(verschiebe(-4.4, 0, 5.4), drehe('y', 20)): kiste(1.1, .7, .7, GELBW); block(0, 0, 1.1, .7, .7)
    # Ersatzteile zum Mitnehmen
    with lage(verschiebe(2.7, 0, -4.9), drehe('y', -30)):
        with beweglich('kanister'):
            kasten((0, .24, 0), (.36, .46, .18), .05, **dict(kind='lack', farbe='#a8281a', rau=.5)); schlauch([(-.1, .47, 0), (-.08, .54, 0), (.08, .54, 0), (.1, .47, 0)], .018, 8, **dict(kind='lack', farbe='#a8281a', rau=.5)); dreh_deckel()
    with lage(verschiebe(3.7, 0, -5.2)): tonne(dict(kind='lack', farbe='#8a2a1c', rau=.5)); block(0, 0, .6, .6, .9)
    with lage(verschiebe(4.3, 0, -4.8)): tonne(); block(0, 0, .6, .6, .9)
    with lage(verschiebe(4.6, 0, 1.7), drehe('y', -70)): stuhl()
    with lage(drehe('x', -90)):
        for x, y, b in ((0, 1.6, 3.0), (-3, -2, 2.0), (2.6, 4.6, 2.2)): kleber('russ', x, y, b, b, .006, random.uniform(0, 360), .8)
        kleber('schlieren', 1.4, .4, 1.8, 1.8, .006, 40)
    schutt(40, (-HB + .8, HB - .8, -LZ + .8, LZ - .8), .06); gerippe(-5.3, -6.1, 40)
    punkt(4.9, 1.0, .1, 150, (1, .46, .16), 1, .2); punkt(-5.6, 2.2, -.2, 60); streulicht(0, 4.6, 0, 9, 11, 150, auf=True); streulicht(0, 4.6, 0, 9, 11, 120)


def dreh_deckel():
    with lage(verschiebe(.13, .47, 0)): dreh([(.03, 0), (.03, .04), (0, .04)], 10, 30, **DUNKEL)


def ofennische():
    flaeche((-1.5, -.1, 0), (1.5, -.1, 0), (1.5, 2.95, 0), (-1.5, 2.95, 0), **dict(BETON, farbe='#5a5550'))
    with lage(verschiebe(0, 0, .75)): ofen()
    block(0, .2, 3, 1.7, 9)


PUNKTE = dict(start=[0, 0, 5.7], blick=0, ausgang=p(0, 6.7), sicherung=p(-4.9, 6.8), schublade=p(-1.95, -.95), kanister=p(2.5, -4.6), regal=p(-5.9, 3.0), motorrad=p(0, .15), maschine=[0, .36, -1.4], tor=p(0, -6.9), ofen=p(5.0, 0),
              brut1=p(-3.8, -5.4, .1), brut2=p(3.6, -6.2, .1), brut3=p(-4.8, 3.4, .1), brut4=p(1.2, -6.4, .1), glut=[4.9, .8, .1], schaechte=[[0, 4.9, -5]], wege=[[0, 5], [-2.6, 3], [2.4, 2.4], [2.4, -2], [-2.4, -3.8], [0, -5.6], [3.6, -3.4]])
GRENZEN = [-HB + .3, HB - .3, -LZ + .3, LZ - .1]; SPIEGEL = [[-HB, 0, -LZ], [HB, H, LZ]]; SONDE = [1.8, 2.2, 2]; LEITLICHT = [.1, .95, .25]; DUNST = [.044, .038, .032, .012]; BELICHTUNG = 2.1
gemeinsam(globals())
