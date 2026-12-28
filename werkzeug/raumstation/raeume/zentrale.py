"""Befehlsstand: Panoramafenster zu Nyx IV, runder Kartentisch, der Sessel der Kommandantin, das Pult für die zwei Schlüssel, eine Barrikade vor dem Ausgang."""
import math
import random
import numpy as np
import geo
from geo import *
from bauteile import *

random.seed(412)
HB, LZ, H = 6.5, 7.8, 4.4
W0, W1, WU, WO = -5.3, 5.3, 1.02, 3.55          # Fensteröffnung
TZ, SZ, PZ, AZ = -2.3, 1.3, 5.0, -2.6           # Kartentisch, Sessel, Schlüsselpult, Ausgang
NACHT = dict(kind='lack', farbe='#2b3a44', rau=.45)
HUELLE = dict(DUNKEL, farbe='#1c2024', dichte=.45)
BODENF = dict(PLATTE, farbe='#566066')
LEDER = dict(kind='weich', farbe='#4a2c20', rau=.55)


def T(f, *a, **k):
    return lambda: f(*a, **k)


# ------------------------------------------------------------------ Hülle
def oberband(art=0):
    """Schräge Blende über den Wandfeldern, trägt Schirme oder Licht"""
    with lage(verschiebe(0, 2.93, .03), drehe('x', 16)):
        kasten((0, .66, .0), (2.58, 1.34, .1), .02, 'h', **NACHT)
        if art == 1:
            bildschirm('rumpf', -.62, .7, 1.04, .52, .05, em=1.1); bildschirm('leben', .62, .7, 1.04, .52, .05, em=1.1, farbe='#d08434')
        elif art == 2:
            bildschirm('crew', -.62, .7, 1.04, .52, .05, em=1.2, farbe='#c23318'); bildschirm('rauschen', .62, .7, 1.04, .52, .05, em=.7)
        else:
            for x in (-.64, .64):
                kasten((x, .68, .06), (1.16, .92, .03), .012, 'h', **dict(NACHT, farbe='#34464f')); rechteck_schrauben(x, .68, 1.16, .92, .075)
    kasten((0, 2.93, .1), (2.6, .07, .2), .015, 'h', **DUNKEL); kasten((0, 2.89, .1), (2.3, .015, .06), .004, **LICHT(BERNSTEIN if art != 2 else ROT, 5, 1 if art == 2 else 0))


def feld(f, art=0):
    def bau():
        f(); oberband(art)
    return bau


def loch():
    feld_loch(2.6, 2.9); oberband(); flaeche((-1.3, 2.9, 0), (1.3, 2.9, 0), (1.3, H, 0), (-1.3, H, 0), **HUELLE); block(0, -.2, 2.6, .5, 9)


def huelle():
    bodenplatten(-HB, HB, -LZ, LZ, 1.3, farbe=BODENF); flaeche((-HB, -.05, LZ), (HB, -.05, LZ), (HB, -.05, -LZ), (-HB, -.05, -LZ), **dict(DUNKEL, farbe='#101214', dichte=.2))
    decke(-HB, HB, -LZ, LZ, H, 1.3, {(1, 2): 0, (8, 2): 0, (1, 9): 0, (8, 8): 1, (4, 10): 0}, dict(NACHT, farbe='#39464d'), '#dbe8f2', 9)
    # links und rechts
    reihe(-HB, LZ, '+x', [feld(feld_server, 1), feld(feld_glatt), feld(feld_konsole, 2), ('l', loch), feld(feld_tanks), feld(feld_rohre, 1)], H, HUELLE)
    reihe(HB, -LZ, '-x', [feld(T(feld_glatt, None, None), 1), None, None, feld(feld_glatt), feld(feld_wandschirm, 2), feld(feld_spinde)], H, HUELLE)
    # Ausgang rechts
    with lage(wandrahmen(HB, AZ, '-x')):
        wand_mit_loch(-2.6, 2.6, H, -1.2, 1.2, 2.62, **HUELLE); tuer('ausgang', 2.2, 2.55, licht=BERNSTEIN, schild='reaktor')
        for s in (-1, 1):
            kasten((s * 2.12, 1.45, .06), (.92, 2.88, .1), .02, 'h', **dict(GRAU, farbe='#55616a')); kasten((s * 2.12, 1.45, .12), (.6, 2.3, .03), .012, 'h', **NACHT); rechteck_schrauben(s * 2.12, 1.45, .92, 2.86, .11); block(s * 2.1, -.1, 1.0, .5, 9)
            with lage(verschiebe(s * 1.3, 0, 0)):
                oberband()
    # hinten: Büro, große Karte, die Luke aus dem Schacht
    reihe(HB, LZ, '-z', [feld(feld_kisten), ('l', lambda: nebenraum(2.6, 2.5, 2.7, 2.5, schild=('okoye', 4), front=NACHT, innen=dict(CREME, farbe='#a49c88'), boden=dict(PLATTE, farbe='#6b5d4d'), licht=WARM, em=10)), stationskarte, ('l', luke), feld(feld_server, 1)], H, HUELLE)
    with lage(wandrahmen(2.6, LZ, '-z')):
        flaeche((-1.3, 2.9, -.1), (1.3, 2.9, -.1), (1.3, H, -.1), (-1.3, H, -.1), **HUELLE); oberband()
    fenster()
    for s in (-1, 1):                            # Eckpfosten
        for q in (-1, 1):
            with lage(verschiebe(s * (HB - .12), 0, q * (LZ - .12))):
                kasten((0, H / 2, 0), (.42, H, .42), .04, 'ou', **GRAU); kasten((0, .2, 0), (.5, .4, .5), .04, 'u', **DUNKEL); block(0, 0, .5, .5, 9)


def fenster():
    """Fünfteiliges Panoramafenster nach vorn, davor das Fensterband der Pulte"""
    with lage(wandrahmen(0, -LZ, '+z')):
        flaeche((-HB, -.1, 0), (HB, -.1, 0), (HB, WU, 0), (-HB, WU, 0), **HUELLE); flaeche((-HB, WO, 0), (HB, WO, 0), (HB, H, 0), (-HB, H, 0), **HUELLE)
        for s in (-1, 1):
            x0, x1 = sorted((s * W1, s * HB)); flaeche((x0, WU, 0), (x1, WU, 0), (x1, WO, 0), (x0, WO, 0), **HUELLE); kasten((s * 5.95, 2.2, .06), (1.1, 2.5, .1), .03, 'h', **dict(GRAU, farbe='#55616a')); rechteck_schrauben(s * 5.95, 2.2, 1.1, 2.5, .11, .08, .018)
        b = (W1 - W0) / 5
        for k in range(6):                       # Streben, nach außen tief
            x = W0 + k * b; kasten((x, (WU + WO) / 2, -.12), (.17, WO - WU + .2, .56), .03, **GRAU); kasten((x, (WU + WO) / 2, .17), (.09, WO - WU - .2, .03), .01, 'h', **DUNKEL)
            for y in (WU + .22, WO - .22):
                kasten((x, y, .185), (.24, .1, .03), .01, 'h', **ORANGE)
        kasten((0, WO + .06, -.1), (W1 - W0 + .3, .18, .56), .04, **GRAU); kasten((0, WU - .05, -.1), (W1 - W0 + .3, .16, .56), .04, **GRAU)
        for s in (-1, 1):                       # Fasen in den Ecken der Öffnung
            for y, f in ((WU, 1), (WO, -1)):
                with lage(verschiebe(s * W1, y, -.1)):
                    prisma([(0, 0), (-s * .4, 0), (0, f * .4)], .24, .012, hinten=True, **GRAU)
        kasten((0, WO + .52, .12), (2 * HB, .62, .22), .03, 'h', **NACHT); kasten((0, WO + .2, .16), (10.4, .03, .06), .006, **LICHT(CYAN, 2.4)); kleber('befehl', 0, WO + .54, 3.4, .425, .2315)
        block(0, -.1, 2 * HB, .6, 9)
    for i, x in enumerate((-4.15, -1.4, 1.4, 4.15)):
        with lage(verschiebe(x, 0, -6.95)):
            leitpult(2.6, [('log', 'kurs'), ('rauschen', 'kurs'), ('rauschen', None), ('welle', 'karte')][i], kaputt=i in (1, 2))


def leitpult(b, schirme, kaputt=False):
    """Schreibpult mit geneigter Tastenfläche, bedient von der Seite +z"""
    with lage(verschiebe(-b / 2 + .02, 0, 0), drehe('y', 90)):
        prisma([(-.42, .74), (-.42, .82), (.06, .98), (.36, .98), (.36, 0), (-.06, 0), (-.02, .62)], b - .04, .014, hinten=True, **HELL)
    kasten((0, .34, .12), (b - .3, .5, .04), .012, 'h', **NACHT); kasten((0, .04, .02), (b - .1, .08, .6), .012, 'u', **DUNKEL)
    with lage(verschiebe(0, .9, .19), drehe('x', -71.5)):
        kasten((0, 0, .004), (b - .2, .42, .02), .006, 'h', **DUNKEL); tastenfeld(-b / 4, 0, 9, 4); tastenfeld(b / 4, 0, 9, 4); kasten((0, 0, .02), (.34, .3, .03), .01, 'h', **EISEN); kasten((0, .05, .05), (.05, .05, .07), .015, **ORANGE)
    n = len(schirme)
    for k, s in enumerate(schirme):
        x = (k - (n - 1) / 2) * (b / n * .92)
        with lage(verschiebe(x, 1.27, -.2), drehe('x', -9), *([drehe('z', random.uniform(-7, 7))] if kaputt else [])):
            kasten((0, 0, -.02), (.84, .34, .06), .015, **DUNKEL); kasten((0, -.25, -.03), (.14, .26, .05), .01, **EISEN)
            if s:
                bildschirm(s, 0, 0, .92, .46, 0, .05, em=1.2 if not kaputt else .5, farbe='#39a8c4')
            else:
                kasten((0, 0, .025), (.99, .53, .05), .012, 'h', **DUNKEL); kasten((0, 0, .052), (.92, .46, .006), .002, 'h', kind='lack', farbe='#06080a', rau=.12)
            if kaputt:
                kleber('riss', .05, .02, .8, .4, .0565)
    if kaputt:
        kleber('russ', 0, .36, 1.4, .7, .1415)
        for k in range(5):
            x = random.uniform(-b / 3, b / 3); schlauch([(x, .92, .1), (x + .05, 1.08, .24), (x + random.uniform(-.1, .1), .96, .36), (x, .74, .46)], .009, 5, 4, **dict(GUMMI, farbe=random.choice(['#7a3416', '#24505c', '#17191b'])))
    block(0, 0, b, .84, 1.2)


def stationskarte():
    """Große Schautafel hinten: die ganze Station im Schnitt"""
    kasten((0, .5, .1), (2.58, 1.0, .18), .02, 'uh', **NACHT); kasten((0, 1.03, .13), (2.6, .06, .26), .015, 'h', **DUNKEL)
    kasten((0, 2.36, .08), (2.6, 2.5, .14), .03, 'h', **DUNKEL); bildschirm('station', 0, 2.42, 2.4, 1.2, .15, .03, em=1.2)
    for k in range(9):
        kasten((-1.0 + k * .25, 1.5, .16), (.12, .05, .03), .008, 'h', **(LICHT(ROT, 5, 1) if k in (3, 4) else LICHT(BERNSTEIN, 3) if k in (0, 7) else DUNKEL))
    kleber('klein2', -.9, 1.32, .5, .125, .1515); kasten((0, 3.95, .06), (2.58, .8, .1), .02, 'h', **NACHT); block(0, .1, 2.6, .5, 9)


def luke():
    """Offene Schachtluke, durch die Jona hereinkommt"""
    b, u, o = 1.25, .0, 1.35; D = dict(EISEN, dichte=.6)
    flaeche((-1.3, o, 0), (1.3, o, 0), (1.3, H, 0), (-1.3, H, 0), **HUELLE)
    for s in (-1, 1):
        kasten((s * (b / 2 + .32), .68, .05), (.66, 1.4, .1), .02, 'uh', **GRAU); flaeche(*[(s * b / 2, 0, 0), (s * b / 2, 0, -1.6), (s * b / 2, o, -1.6), (s * b / 2, o, 0)][::-s], **D); kleber('streifen', s * (b / 2 + .32), .68, 1.2, .1, .1015, 90)
    flaeche((-b / 2, 0, 0), (b / 2, 0, 0), (b / 2, 0, -1.6), (-b / 2, 0, -1.6), **D); flaeche((-b / 2, o, -1.6), (b / 2, o, -1.6), (b / 2, o, 0), (-b / 2, o, 0), **D); flaeche((-b / 2, 0, -1.6), (b / 2, 0, -1.6), (b / 2, o, -1.6), (-b / 2, o, -1.6), **dict(D, farbe='#07090a'))
    paneel(0, 2.12, 2.56, 1.4, .02, .08, einzug=.14); oberband()
    with lage(verschiebe(1.18, .66, .42), drehe('y', 74)):       # aufgeschwenktes Gitter
        lamellen(0, 0, 1.15, 1.2, 9); block(0, 0, 1.15, .12, 1.3)
    kasten((0, 1.46, .13), (.5, .05, .03), .008, 'h', **LICHT(BERNSTEIN, 7)); block(0, -.2, 2.6, .5, 9)


def buero():
    """Okoyes Büro mit dem Tresor"""
    with lage(wandrahmen(2.6, LZ, '-z')):       # innen z = -.2 bis -2.9, x = -1.25 bis 1.25
        with lage(verschiebe(-.62, 0, -2.52)):
            kasten((0, .1, 0), (1.0, .2, .74), .02, 'u', **DUNKEL); kasten((0, .82, 0), (.96, 1.24, .7), .04, **dict(NACHT, farbe='#3b4a50')); kasten((0, .82, .355), (.8, 1.08, .05), .025, 'h', **dict(GRAU, farbe='#6d777c'))
            for y in (.45, 1.2):
                kasten((-.42, y, .38), (.08, .18, .06), .015, **EISEN)
            with lage(verschiebe(.12, .78, .39), drehe('x', 90)):
                dreh([(0, 0), (.09, 0), (.09, .03), (.07, .05), (0, .05)], 24, 40, **STAHL)
                for a in range(0, 360, 120):
                    with lage(drehe('y', a)):
                        schlauch([(0, .04, 0), (.17, .05, 0)], .012, 7, enden=True, **BLANK)
            kasten((.12, 1.1, .385), (.2, .09, .02), .006, 'h', **DUNKEL); kasten((.18, 1.1, .398), (.03, .03, .01), .004, 'h', **LICHT(ROT, 8)); kleber('zettel', -.16, 1.12, .2, .26, .3815, -4); block(0, 0, 1.0, .74, 1.5)
        with lage(verschiebe(.82, 0, -1.7), drehe('y', -90)):
            tisch_schmal(1.5, .6)
            with lage(verschiebe(.42, .78, -.06)):
                schlauch([(0, 0, 0), (0, .3, 0), (.0, .42, .12)], .012, 8, 4, **STAHL)
                with lage(verschiebe(0, .42, .14), drehe('x', 20)):
                    dreh([(.09, -.05), (.05, .03), (0, .05)], 16, 60, **NACHT); dreh([(0, -.04), (.075, -.04)], 16, **LICHT(WARM, 26))
            for k in range(3):
                with lage(verschiebe(-.2 + k * .17, .785, .05 + .06 * (k % 2)), drehe('y', 20 * k - 14), drehe('x', -90)):
                    kasten((0, 0, 0), (.2, .27, .004), 0, 'h', **dict(kind='weich', farbe='#b8b2a0', rau=.9)); kleber('zettel', 0, 0, .2, .26, .003)
        with lage(verschiebe(.1, 0, -1.75), drehe('y', 70)):
            stuhl(); block(0, 0, .5, .5, .9)
        with lage(verschiebe(-1.22, 0, -1.2), drehe('y', 90)):
            kasten((0, 1.62, .1), (1.1, .035, .24), .008, **HOLZ); kasten((.35, 1.72, .1), (.16, .2, .03), .008, **EISEN); kleber('foto_', .35, 1.72, .13, .17, .1165)
            for k in range(8):
                kasten((-.45 + k * .062, 1.75, .1), (.045, random.uniform(.18, .25), .17), .004, **dict(kind='weich', farbe=random.choice(['#6b2f28', '#2f4a57', '#a08a55', '#3c4a36', '#c4bba6']), rau=.8))


# ------------------------------------------------------------------ Mitte
def kartentisch():
    with lage(verschiebe(0, 0, TZ)):
        dreh([(1.02, 0), (1.02, .08), (.72, .16), (.62, .5), (.8, .74), (1.24, .8), (1.3, .84), (1.3, .92), (1.24, .95), (1.02, .95)], 44, 30, **HELL)
        dreh([(1.02, .95), (1.0, .9), (.62, .89), (0, .89)], 44, 30, **dict(DUNKEL, farbe='#0c1114', rau=.15))
        dreh([(1.012, .952), (.985, .952)], 44, **LICHT(CYAN, 6)); dreh([(1.305, .87), (1.305, .89)], 44, **LICHT(CYAN, 3)); dreh([(.4, .892), (.36, .892)], 30, **LICHT(CYAN, 5))
        for k in range(6):                       # Bedienfelder am Rand
            with lage(drehe('y', k * 60 + 30), verschiebe(0, .945, 1.13), drehe('x', -90)):
                kasten((0, 0, .008), (.5, .16, .02), .006, 'h', **DUNKEL); tastenfeld(0, 0, 6, 2, .07)
        for a, b in ((0, 0), (0, 45)):
            with lage(drehe('y', b)):
                block(0, 0, 2.4, 1.02, 1.0); block(0, 0, 1.02, 2.4, 1.0)
        dreh([(2.15, .006), (2.02, .006)], 60, **dict(STAHL, dichte=.6)); dreh([(1.98, .007), (1.955, .007)], 60, **LICHT(CYAN, 1.6))
    # Lichtring über Tisch und Sessel
    with lage(verschiebe(0, 3.45, TZ)):
        dreh([(1.7, 0), (1.95, 0), (1.98, .03), (1.98, .16), (1.95, .2), (1.7, .2), (1.67, .16), (1.67, .03), (1.7, 0)], 60, 30, **NACHT); dreh([(1.76, -.004), (1.89, -.004)], 60, **LICHT('#e6f0f6', 7))
        for k in range(4):
            a = k * math.pi / 2 + math.pi / 4; x, z = 1.82 * math.cos(a), 1.82 * math.sin(a); schlauch([(x, .2, z), (x, H - 3.45, z)], .03, 8, **STAHL)
        for w, n, f in ((0, 'leben', '#d08434'), (180, 'rumpf', '#39a8c4'), (90, 'crew', '#c23318'), (270, 'alarm', '#c23318')):
            with lage(drehe('y', w), verschiebe(0, .42, 1.72), drehe('x', 12)):
                bildschirm(n, 0, 0, .96, .48, 0, .05, em=1.1, farbe=f); kasten((0, 0, -.02), (.86, .4, .05), .015, **DUNKEL)


def sessel():
    """Kommandosessel auf flachem Sockel, Blick zum Fenster"""
    with lage(verschiebe(0, 0, SZ)):
        dreh([(1.12, 0), (1.12, .03), (1.08, .045), (0, .045)], 40, 30, **dict(PLATTE, farbe='#434c52')); dreh([(1.04, .047), (1.0, .047)], 40, **LICHT(BERNSTEIN, 2))
        with lage(drehe('y', 180)):
            dreh([(.3, .04), (.3, .08), (.1, .13), (.08, .16), (.08, .36), (0, .36)], 24, 30, **EISEN); kasten((0, .4, .02), (.66, .1, .62), .04, **DUNKEL); kasten((0, .46, .04), (.56, .12, .56), .05, **LEDER)
            with lage(verschiebe(0, .46, -.27), drehe('x', -10)):
                kasten((0, .52, -.05), (.68, 1.08, .1), .045, **NACHT); kasten((0, .36, .03), (.54, .6, .12), .05, **LEDER); kasten((0, .88, .03), (.4, .24, .13), .055, **LEDER); kasten((0, .55, -.11), (.3, .8, .03), .012, **DUNKEL)
                for s in (-1, 1):
                    kasten((s * .3, .5, .05), (.09, .8, .16), .04, **LEDER)
            for s in (-1, 1):
                kasten((s * .4, .68, .06), (.14, .07, .5), .025, **LEDER); kasten((s * .4, .5, -.02), (.08, .32, .3), .02, **DUNKEL); kasten((s * .4, .725, .22), (.11, .02, .14), .006, **DUNKEL)
                for k in range(3):
                    kasten((s * .4 - .03 + k * .03, .738, .22), (.02, .012, .05), .003, **(LICHT(ROT, 6) if k == 1 and s > 0 else LICHT(BERNSTEIN, 2) if k == 0 else HELL))
        block(0, .05, .95, .9, 1.4)


def schluesselpult():
    """Zwei Schlösser, weit genug auseinander, dass man beide Hände braucht. raum.beweglich.schluessel_l und _r"""
    with lage(verschiebe(0, 0, PZ), drehe('y', 180)):       # bedient von -z her, der Schirm darüber schaut zum Sessel
        kasten((0, .06, 0), (1.5, .12, .62), .02, 'u', **DUNKEL); kasten((0, .52, -.04), (1.2, .84, .4), .03, **dict(GELB, farbe='#a87a24')); kleber('streifen', 0, .22, 1.16, .12, .1615)
        with lage(verschiebe(0, .98, .02), drehe('x', -60)):
            kasten((0, 0, 0), (1.46, .52, .1), .02, **GRAU); kasten((0, .02, .055), (.5, .32, .02), .008, 'h', **DUNKEL); kleber('bahn_', 0, .02, .46, .23, .0665)
            for s in (-1, 1):
                with lage(verschiebe(s * .52, .0, .05)):
                    with lage(drehe('x', 90)):
                        dreh([(.13, 0), (.13, .012), (.11, .02), (.06, .02), (.055, .008), (0, .008)], 28, 30, **STAHL)
                    for a in (0, 90):
                        kasten((.105 * math.cos(math.radians(a + 90)), .105 * math.sin(math.radians(a + 90)), .024), (.02, .02, .008), .003, 'h', **LICHT(ROT if a == 0 else CYAN, 5))
                    with beweglich('schluessel_' + 'lr'[s > 0], punkt=(0, 0, .02)):
                        schluessel()
        with lage(verschiebe(0, 1.62, -.2), drehe('x', 8)):
            bildschirm('bahn', 0, 0, 1.2, .6, 0, .06, em=1.4, farbe='#c23318'); kasten((0, 0, -.03), (1.1, .5, .06), .015, **DUNKEL)
        for s in (-1, 1):
            schlauch([(s * .4, .9, -.14), (s * .4, 1.7, -.26)], .028, 8, **STAHL)
        block(0, 0, 1.5, .7, 1.9)


def schluessel():
    """Befehlsschlüssel, steckt bei z = 0 und zeigt nach +z"""
    kasten((0, 0, .02), (.012, .035, .08), .003, **BLANK); kasten((0, 0, .085), (.016, .085, .07), .006, **dict(ORANGE, farbe='#b32a16')); schlauch([(0, .04, .11), (.02, .09, .12), (0, .11, .12), (-.02, .09, .12), (0, .04, .11)], .004, 5, 3, **STAHL)


def pulte():
    for x, z, w, s, n in ((-3.7, .9, 58, ('funk', 'welle'), 'funk'), (3.55, 3.0, -58, ('leben', 'crew'), None)):
        with lage(verschiebe(x, 0, z), drehe('y', w)):
            leitpult(2.3, s)
            if n:                                # Funk: Handapparat, Drehregler
                kasten((-.98, 1.1, .06), (.2, .22, .16), .02, **DUNKEL); schlauch([(-.98, 1.05, .16), (-.94, .95, .3), (-1.02, .86, .36), (-.98, .99, .2)], .01, 6, 5, **GUMMI)
                for k in range(3):
                    with lage(verschiebe(.86 + k * .11, 1.0, .06), drehe('x', 10)):
                        dreh([(.04, 0), (.036, .05), (0, .05)], 14, 40, **(ORANGE if k == 1 else EISEN))
    for x, z, w, k in ((-2.75, 1.75, 215, 0), (2.4, 3.9, 130, 0), (4.0, -5.6, 170, 0), (1.3, -5.3, 40, 1)):
        if k:                                   # umgestürzt
            with lage(verschiebe(x, .3, z), drehe('y', w), drehe('x', 84), verschiebe(0, -.5, 0)):
                stuhl()
            with lage(verschiebe(x, 0, z), drehe('y', w)):
                block(0, .1, .6, 1.0, .6)
        else:
            with lage(verschiebe(x, 0, z), drehe('y', w)):
                stuhl(); block(0, 0, .5, .5, .9)
    with lage(verschiebe(-4.15, 0, -6.02), drehe('y', 180)):     # Platz des Navigators, die Figur sitzt im Spiel darauf
        stuhl(); block(0, 0, .55, .6, 1.2)


def barrikade():
    """Was sich vor die Tür schieben ließ. Fährt im Spiel an der Wand entlang zur Seite"""
    x, z = 5.42, AZ
    with beweglich('barrikade', (0, 0, 2.78)):
        with lage(verschiebe(x, 0, z)):
            with lage(verschiebe(.34, .0, -.72), drehe('y', -88)):     # Schrank
                kasten((0, .98, 0), (.9, 1.94, .5), .02, **GRAU)
                for k in range(4):
                    kasten((0, .3 + k * .46, .255), (.82, .42, .02), .008, 'h', **dict(GRAU, farbe='#5d676c')); kasten((0, .38 + k * .46, .275), (.22, .025, .03), .006, 'h', **STAHL)
            with lage(verschiebe(.2, .42, .55), drehe('x', 90), drehe('z', 90)):       # Schreibtisch, auf die Seite gekippt
                kasten((0, .4, 0), (.86, .05, 1.5), .015, **HOLZ); kasten((0, .1, .5), (.78, .56, .42), .015, **CREME); kasten((0, .1, -.68), (.78, .56, .05), .01, **DUNKEL)
            with lage(verschiebe(.1, 1.02, .5), drehe('y', 12)):
                kiste(.8, .45, .5, OLIV)
            with lage(verschiebe(-.42, .24, -.35), drehe('y', 32), drehe('x', 80), verschiebe(0, -.45, 0)):
                stuhl()
            with lage(verschiebe(-.05, 1.5, .42), drehe('y', -20)):
                kasten((0, .12, 0), (.5, .22, .34), .02, **DUNKEL)
            schlauch([(.1, 1.96, -1.1), (-.12, 1.55, -.7), (-.2, 1.2, -.1), (-.22, .95, .5), (-.1, .7, 1.1)], .016, 7, 5, **ORANGE); schlauch([(-.12, .4, -1.15), (-.3, .9, -.5), (-.25, 1.35, .15), (.0, 1.75, .7)], .016, 7, 5, **ORANGE)
    block(x, z, 1.5, 2.6, 2.0, name='barrikade'); block(x, z + 2.78, 1.5, 2.6, 2.0, name='barrikade_weg')
    with lage(verschiebe(x - .02, 1.755, z + .42), drehe('y', 40), drehe('x', -90)), beweglich('fund2', punkt=(0, 0, 0)):
        with lage(drehe('y', 90)):
            schluessel()
    with lage(verschiebe(-3.72, .95, -6.72), drehe('y', -30), drehe('x', -90)), beweglich('fund1', punkt=(0, 0, 0)):
        with lage(drehe('y', 90)):
            schluessel()


def spuren():
    for x, z, w, f, h in ((4.9, 5.4, 12, None, .5), (5.3, 6.4, -20, OLIV, .45), (-5.4, 6.2, 80, ORANGE, .5)):
        with lage(verschiebe(x, 0, z), drehe('y', w)):
            kiste(.8, h, .5, f); block(0, 0, .8, .5, h)
    for k in range(14):
        x, z = random.uniform(-5, 5), random.uniform(-5.4, 6.6)
        if math.hypot(x, z - TZ) < 1.4 or math.hypot(x, z - SZ) < 1.2 or abs(x) < .9 and z > 4.4:
            continue
        with lage(verschiebe(x, .014, z), drehe('y', random.uniform(0, 360)), drehe('x', -90)):
            kasten((0, 0, 0), (.2, .27, .004), 0, 'h', **dict(kind='weich', farbe='#b8b2a0', rau=.9)); kleber('zettel', 0, 0, .2, .26, .003)
    with lage(drehe('x', -90)):
        kleber('blut', 4.0, -AZ + .4, 1.3, 1.3, .012, 70, .9, True); kleber('blut', -3.6, 5.3, .9, .9, .012, 10, .8, True); kleber('schlieren', 4.4, -AZ, 1.6, 2.2, .011, 90, .7, True)
    schutt(34, (-6, 6, -6, 7), .07, lambda x, z: math.hypot(x, z - TZ) > 1.4)
    with lage(verschiebe(-5.0, H - .08, -5.6), drehe('x', 90)):
        harzfleck(0, 0, 2.2, 13, 7, .3)
    with lage(wandrahmen(-6.38, -4.4, '+x')):
        harzfleck(0, 2.4, 1.7, 11, 5)
    with lage(verschiebe(5.2, H - .08, 4.6), drehe('x', 90)):
        harzfleck(0, 0, 1.7, 11, 5, .3)
    for x, z, l in ((-4.6, -5.2, 1.4), (-5.3, -5.0, .9), (-4.2, -6.0, .8), (5.0, 4.2, 1.1), (5.5, 5.0, .7)):
        schlauch([(x, H, z), (x + .05, H - l * .5, z + .05), (x - .03, H - l, z)], [.06, .03, .008], 7, 5, enden=True, **HARZ)
    for x, z in ((-1.2, -1.0), (1.35, -2.9)):    # Becher auf dem Tisch
        with lage(verschiebe(x * .92, .952, TZ + (z - TZ) * .5)):
            dreh([(.028, 0), (.036, .01), (.036, .09), (.031, .09), (.03, .02), (0, .02)], 12, 40, **HELL)


def aufbauen():
    huelle(); buero(); kartentisch(); sessel(); schluesselpult(); pulte(); barrikade(); spuren()


PUNKTE = dict(start=[-2.6, 0, 6.6], blick=0, kartentisch=[0, 1.0, TZ + 1.0], holo=[0, 1.5, TZ], stuhl=[0, 1.1, SZ - .35], sitz=[0, 0, SZ], navigator=[-4.15, 0, -6.02], funkpult=[-3.3, 1.05, 1.15], schluessel1=[-3.72, 1.0, -6.6], schluessel2=[5.3, 1.75, -2.2],
              schluesselpult=[0, 1.05, PZ - .3], barrikade=[4.8, 1.0, AZ], tresor=[3.1, 1.0, 9.9], ausgang=[HB - .3, 1.3, AZ], fenster=[W0, W1, WU, WO, -LZ - .15], funken=[-1.4, 1.2, -6.8], dampf=[-6.1, 2.4, -5.9],
              brut1=[5.4, .1, 4.4], brut2=[-5.2, .1, -4.2], brut3=[-5.6, .1, -1.3], brut4=[4.4, .1, -5.0], schaechte=[[-5.9, .4, -1.3]], wege=[[-2.2, 4.4], [2.3, 5.6], [2.2, -.2], [-2.3, -.9], [-2.4, -4.4], [2.6, -4.6], [4.6, 1.8], [-4.9, 3.0]])
GRENZEN = [-HB, HB + 2.9, -LZ, LZ + 3.0]
SPIEGEL = [[-HB, 0, -LZ], [HB, H, LZ]]; SONDE = [0, 1.9, -.2]; LEITLICHT = [0, .8, -.6]; DUNST = [.034, .050, .062, .010]; BELICHTUNG = 2.1
KW = (.84, .93, 1)


def feldlampe(i, j, e, g=0):
    x, z = -HB + (i + .5) * 1.3, -LZ + (j + .5) * 1.3; return dict(art='AREA', ort=(x, H - .13, z), ziel=(x, 0, z + .001), shape='RECTANGLE', size=.3, size_y=.85, energy=e, grp=g, color=KW)


def punkt(x, y, z, e, c, g=0): return dict(art='POINT', ort=(x, y, z), ziel=(x, 0, z + .01), energy=e, grp=g, color=c, shadow_soft_size=.1)


LICHTER = [feldlampe(1, 2, 60), feldlampe(8, 2, 60), feldlampe(1, 9, 55), feldlampe(8, 8, 70, 1), feldlampe(4, 10, 55),
           dict(art='AREA', ort=(0, 3.42, TZ), ziel=(0, 0, TZ + .001), shape='DISK', size=3.6, energy=110, color=(.92, .96, 1)), punkt(0, 1.35, TZ, 14, (.3, .8, 1)),
           dict(art='AREA', ort=(0, 2.3, -LZ - .5), ziel=(.5, .6, 0), shape='RECTANGLE', size=10.4, size_y=2.4, energy=420, color=(.42, .68, 1)),
           punkt(2.0, 1.15, 9.0, 5, (1, .72, .42)), punkt(2.6, 2.25, 9.2, 30, (1, .8, .56)), punkt(0, 1.7, 3.9, 16, (1, .22, .1), 1), punkt(-2.6, .7, 8.9, 14, (1, .7, .4))]
