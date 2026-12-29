"""Sternwarte Nordkamm innen: runder Kuppelsaal mit dem großen Teleskop, Archiv und Schlafecke am Rand. Der Schildkern steht auf der Rückseite, das Teleskop kann ihn treffen."""
from innen import *

random.seed(93)
R, H0, KH = 12.0, 4.4, 9.6            # Halbmesser, Höhe der Wand, Höhe der Kuppel
N = 24                                # Wandfelder
KERN = (0., -8.2)
HOLZ = dict(kind='weich', farbe='#6b4c30', rau=.85)
NACHT = dict(kind='lack', farbe='#27323c', rau=.55)


def feld_buecher():
    kasten((0, 1.5, .17), (2.4, 3.0, .34), .02, 'h', **HOLZ)
    for f in range(5):
        y = .22 + f * .56; kasten((0, y + .24, .36), (2.2, .48, .02), .004, 'h', **dict(DUNKEL, farbe='#15110d')); kasten((0, y - .02, .4), (2.3, .04, .2), .008, **HOLZ); x = -1.06
        while x < 1.0:
            b = random.uniform(.035, .075); h = random.uniform(.26, .42)
            if random.random() < .86: kasten((x + b / 2, y + h / 2, .43), (b * .94, h, .15), .006, kind='weich', farbe=random.choice(['#5a2a22', '#2c3f4e', '#4a4a34', '#6e5a3c', '#33302e', '#7a7468']), rau=.8)
            x += b


def feld_stern(name='sterne'):
    def f():
        sockel(); paneel(0, 1.0, 2.3, 1.0, .02, .06, einzug=.1, **NACHT); kasten((0, 2.2, .05), (2.2, 1.2, .08), .015, 'h', **DUNKEL); bildschirm(name, 0, 2.2, 1.9, .95, .09, em=1.2)
    return f


def feld_paneel():
    sockel(); paneel(-.58, 1.6, 1.1, 2.4, .02, .06, einzug=.1, **NACHT); paneel(.58, 1.6, 1.1, 2.4, .02, .06, einzug=.1, **NACHT)


def feld_fenster():
    sockel(); paneel(0, .95, 2.3, .9, .02, .06, einzug=.1, **NACHT); kasten((0, 2.25, .04), (2.1, 1.3, .08), .02, 'h', **DUNKEL); kasten((0, 2.25, .075), (1.9, 1.1, .02), .006, 'h', **LICHT('#7fa6d8', 1.2))
    for x in (-.32, .32): kasten((x, 2.25, .1), (.05, 1.12, .04), .008, 'h', **DUNKEL)
    kasten((0, 1.55, .2), (2.1, .08, .34), .02, **HOLZ)


def feld_koje():
    paneel(0, 2.5, 2.3, 1.3, .02, .06, einzug=.1, **NACHT)
    with lage(verschiebe(0, 0, .1)): bett_schmal(2.0, '#7a4a34')
    kasten((0, 2.1, .12), (.5, .08, .1), .01, 'h', **LICHT(WARM, 9)); zettel_('zettel1', -.7, 1.7)


def zettel_(n, x, y):
    with lage(verschiebe(x, y, .1)): zettel(n, .3)


def waende():
    b = 2 * R * math.tan(math.pi / N)
    F = {0: 'tuer', 12: feld_rohre_, 11: feld_server_, 13: feld_server_, 1: feld_paneel, 23: lambda: (feld_paneel(), schalttafel('sicherung')), 2: feld_buecher, 3: feld_buecher, 4: feld_koje, 5: feld_fenster, 6: feld_buecher, 7: feld_paneel, 8: feld_stern('rauschen'), 9: feld_paneel, 10: feld_fenster, 14: feld_fenster, 15: feld_paneel, 16: feld_stern('welle'), 17: feld_paneel, 18: feld_stern(), 19: feld_buecher, 20: feld_fenster, 21: lambda: (feld_paneel(), pinnwand('eiskarte', 'zettel2', 'zettel1')), 22: feld_paneel}
    for i in range(N):
        with lage(drehe('y', i * 360 / N), verschiebe(0, 0, R), drehe('y', 180)):
            f = F[i]
            if f == 'tuer':
                wand_mit_loch(-b / 2, b / 2, H0, -1.0, 1.0, 2.6, **dict(NACHT, dichte=.4)); tuer('eingang', 1.9, 2.55, licht=BERNSTEIN, tiefe=2.6); kleber('sternw', 0, 3.6, 1.9, .47, .03)
            else:
                flaeche((-b / 2, -.05, 0), (b / 2, -.05, 0), (b / 2, H0, 0), (-b / 2, H0, 0), **dict(NACHT, dichte=.35)); f(); block(0, -.2, b, .6, 9)
            kasten((0, H0 - .35, .06), (b, .5, .12), .02, 'h', **DUNKEL); kasten((0, H0 - .66, .1), (b - .3, .04, .05), .01, **LICHT('#ff5a3a' if i % 4 else '#ff7a50', 3.5))
            with lage(verschiebe(-b / 2, 0, 0)): rippe(H0)


def feld_rohre_():
    with lage(verschiebe(0, 0, 0)): feld_offen()


def feld_server_(): feld_server()


def kuppel():
    """Halbkugel aus Segmenten mit offenem Spalt über dem Teleskop, durch ihn fällt kaltes Licht"""
    ns = 32; prof = [(R * math.cos(a), H0 + (KH - H0) * math.sin(a)) for a in np.linspace(0, math.pi / 2, 9)]
    for i in range(ns):
        w0, w1 = i / ns * 2 * math.pi, (i + 1) / ns * 2 * math.pi; m = (w0 + w1) / 2; spalt = abs(math.atan2(math.sin(m - math.pi / 2), math.cos(m - math.pi / 2))) < .2
        for (r0, y0), (r1, y1) in zip(prof, prof[1:]):
            if spalt and y0 > H0 + .3: continue
            e = lambda r, w, y: (r * math.cos(w), y, r * math.sin(w)); f = random.uniform(.9, 1.06); flaeche(e(r0, w0, y0), e(r0, w1, y0), e(max(r1, .02), w1, y1), e(max(r1, .02), w0, y1), **dict(GRAU, farbe=tuple(v * f for v in hexfarbe('#4a555e')), dichte=.42))
        if i % 2 == 0 and not spalt: schlauch([(r * .985 * math.cos(w0), y - .05, r * .985 * math.sin(w0)) for r, y in prof[:-1]], .07, 6, **dict(DUNKEL, dichte=.4))
    for h in (2, 4, 6):
        r, y = prof[h]; schlauch([(r * .98 * math.cos(a), y - .06, r * .98 * math.sin(a)) for a in np.linspace(math.pi / 2 + .24, math.pi * 2.5 - .24, 41)], .06, 6, **dict(ORANGE if h == 2 else DUNKEL, dichte=.4))
    for i in range(N):                          # Laufschiene der Kuppel
        with lage(drehe('y', i * 360 / N), verschiebe(0, H0, R - .15)): kasten((0, .05, 0), (3.2, .3, .4), .03, **EISEN)
    with lage(drehe('y', 0)):                    # Himmel im Spalt
        flaeche((-3.2, H0 + .5, R * 1.15), (3.2, H0 + .5, R * 1.15), (3.2, KH + 4, 0), (-3.2, KH + 4, 0), **LICHT('#2c4a86', .35))


def teleskop():
    """Montierung aus Beton, darüber schwenkt das Rohr (beweglich teleskop, dreht um die Hochachse)"""
    dreh([(2.6, 0), (2.6, .18), (2.4, .26), (1.5, .26), (1.25, .5), (1.05, 1.9), (1.3, 2.1), (1.3, 2.35), (0, 2.35)], 40, 30, **BETON); dreh([(1.34, 2.36), (1.5, 2.4), (1.5, 2.62), (1.34, 2.66)], 40, 30, **ORANGE)
    for k in range(16):
        with lage(drehe('y', k * 22.5), verschiebe(2.0, .27, 0)): dreh([(.06, 0), (.06, .06), (0, .06)], 6, 20, **STAHL)
    with beweglich('teleskop', (0, 0, 0), (0, 2.6, 0)):
        dreh([(1.25, 2.4), (1.25, 2.8), (.9, 2.95), (0, 2.95)], 32, 30, **HELL)
        for s in (-1, 1): prisma_seite(s)
        with lage(verschiebe(0, 4.5, 0), drehe('x', 62)):   # Rohr, zeigt nach +z oben
            dreh([(.95, -2.3), (1.0, -2.2), (1.0, .4), (.92, .5), (.92, 4.0), (1.0, 4.1), (1.0, 4.35), (.84, 4.35), (.84, 3.4), (0, 3.4)], 40, 30, **HELL); dreh([(0, -2.62), (.5, -2.62), (.62, -2.5), (.95, -2.3)], 32, 30, **DUNKEL)
            for y in (-1.6, .1, 1.6, 3.0): dreh([(1.0, y), (1.07, y), (1.07, y + .14), (1.0, y + .14)], 40, 30, **(ORANGE if y in (.1,) else STAHL))
            dreh([(0, 3.42), (.8, 3.42)][::-1], 32, 30, kind='lack', farbe='#0a1420', rau=.05)
            schlauch([(1.15, -1.4, 0), (1.15, 2.4, 0)], .13, 14, enden=True, **DUNKEL)       # Sucher
            with lage(verschiebe(0, -2.62, 0)): schlauch([(0, 0, 0), (0, -.45, 0)], .16, 14, enden=True, **EISEN)
            for a in range(6): w = a * math.pi / 3; schlauch([(1.0 * math.cos(w), .5, 1.0 * math.sin(w)), (.94 * math.cos(w), 3.9, .94 * math.sin(w))], .03, 6, **EISEN)
    block(0, 0, 3.4, 3.4, 5)


def prisma_seite(s):
    with lage(verschiebe(s * 1.22 - .15, 0, 0), drehe('y', 90)):
        prisma([(-.8, 2.8), (.8, 2.8), (.5, 4.9), (.25, 5.15), (-.25, 5.15), (-.5, 4.9)], .28, .03, hinten=True, **GRAU)
    with lage(verschiebe(s * 1.42, 4.5, 0), drehe('z', 90)): dreh([(0, -.16), (.42, -.16), (.46, -.1), (.46, .1), (.42, .16), (0, .16)], 24, 30, **ORANGE)


def aufbauen():
    waende(); kuppel(); teleskop(); g, m = schildkern(*KERN, 90, 4.4)
    for i in range(10):                         # Boden: Ringe aus Platten
        r0, r1 = i * 1.2, (i + 1) * 1.2; n = max(1, round(2 * math.pi * (r0 + r1) / 2 / 1.6))
        for k in range(n):
            w0, w1 = k / n * 2 * math.pi, (k + 1) / n * 2 * math.pi; e = lambda r, w: (r * math.cos(w), 0, r * math.sin(w)); f = random.uniform(.85, 1.08); u = .006 / max(r0, .6); c = dict(PLATTE, farbe=tuple(v * f for v in hexfarbe('#69727a')))
            if r0 < 2.4: continue
            a, b, c_, d = e(r0 + .007, w0 + u), e(r1 - .007, w0 + u), e(r1 - .007, w1 - u), e(r0 + .007, w1 - u); flaeche(d, c_, b, a, **c)
    dreh([(R + .4, -.03), (0, -.03)], 40, 30, **dict(DUNKEL, farbe='#0c0e10', dichte=.3))
    for r in (3.4, 5.9): schlauch([(r * math.cos(a), .0, r * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 49)], .02, 5, **dict(KUPFER))
    # Leitpult des Teleskops, Rechnertisch, Kartentisch
    with lage(verschiebe(4.6, 0, 3.4), drehe('y', -127)): pult(2.6, 'sterne', 'schild')
    with lage(verschiebe(-6.8, 0, 1.6), drehe('y', 75)): pult(2.2, 'welle', 'rauschen')
    with lage(verschiebe(-4.4, 0, 6.2), drehe('y', 30)):
        kasten((0, .74, 0), (1.9, .08, 1.2), .02, **HOLZ); [kasten((a * .8, .35, b * .48), (.09, .72, .09), .015, **HOLZ) for a in (-1, 1) for b in (-1, 1)]; block(0, 0, 1.9, 1.2, .8)
        with lage(verschiebe(0, .785, 0), drehe('x', -90)): kleber('eiskarte', -.3, 0, 1.1, .73, .002, 4); kleber('zettel2', .62, .1, .3, .4, .003, -9)
        dreh([(0, .78), (.09, .79), (.08, .82), (.02, .84), (.02, 1.12), (.12, 1.14), (.15, 1.26), (.05, 1.32)], 16, 40, **KUPFER); punkt(-4.4, 1.5, 6.2, 40)
    # Himmelsgloben (Spiegel für das Teleskop)
    for n, (x, z) in enumerate(((7.4, -3.6), (-7.4, -4.4), (8.0, 1.0))):
        with lage(verschiebe(x, 0, z)):
            dreh([(.45, 0), (.45, .08), (.12, .16), (.08, .9), (.2, 1.0), (0, 1.0)], 20, 40, **EISEN); block(0, 0, .8, .8, 1.8)
            with beweglich(f'spiegel{n + 1}', (0, 0, 0), (0, 1.5, 0)):
                with lage(verschiebe(0, 1.5, 0), drehe('y', math.degrees(math.atan2(-x, -z)))):
                    dreh_m = [(0, -.05), (.52, -.05), (.56, 0), (.52, .05), (.46, .04), (0, .015)]
                    with lage(drehe('x', 90)): dreh(dreh_m, 30, 30, **BLANK); schlauch([(.6 * math.cos(a), 0, .6 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 25)], .03, 8, **ORANGE)
    for x, z, w in ((9.2, 5.8, 30), (8.4, 6.8, -10), (-9.0, -1.2, 80)):
        with lage(verschiebe(x, 0, z), drehe('y', w)): kiste(.9, .6, .6, random.choice([OLIVW, GRAU])); block(0, 0, .9, .6, .6)
    with lage(verschiebe(4.0, 0, 4.9), drehe('y', 200)): stuhl()
    gerippe(-9.9, 3.6, 70); schutt(60, (-9, 9, -9, 9), .06, lambda x, z: 3 < math.hypot(x, z) < 10)
    # Papier überall
    with lage(drehe('x', -90)):
        for _ in range(26):
            a, r = random.uniform(0, 6.28), random.uniform(3, 10); kleber(random.choice(['zettel1', 'zettel2']), r * math.cos(a), r * math.sin(a), .22, .29, .004 + random.random() * .002, random.uniform(0, 360))
        kleber('russ', -5, 5, 3, 3, .003, 0, .6); kleber('blut', 5.8, -6.6, 1.7, 1.7, .003, 30, .9, True); kleber('krallen', 3.2, 5.4, 1, 1, .003, 50)
    with lage(drehe('y', 205), verschiebe(0, 5.4, R - 1.0), drehe('y', 180)): harzfleck(0, 0, 1.6, 10, 5)
    lampen.append(dict(art='SPOT', ort=(0, KH + 6, 10), ziel=(0, 0, -1.5), energy=26000, spot_size=.62, spot_blend=.4, shadow_soft_size=.6, color=(.42, .62, 1), grp=0))
    for a in (25, 80, 135, 225, 280, 335): w = math.radians(a); punkt(10.2 * math.sin(w), 2.9, 10.2 * math.cos(w), 85, (1, .45, .28), 0, .2)
    punkt(3.9, 2.2, 2.9, 70, (.55, .8, 1)); punkt(-8.6, 2.2, 7.2, 50); punkt(0, 3.4, 10.4, 70); streulicht(0, 5.2, 0, 14, 14, 260, auf=True)
    PUNKTE.update(klemme1=g[0], klemme2=g[1], klemme3=g[2], kern=m)


OLIVW = dict(kind='lack', farbe='#5d6446', rau=.6)
_w = lambda i, r: p(r * math.sin(i * 2 * math.pi / N), r * math.cos(i * 2 * math.pi / N))
PUNKTE = dict(start=[0, 0, 9.8], blick=0, ausgang=p(0, 11.2), sicherung=_w(23, 11.4), fernrohr=p(4.1, 3.0), funk=p(-6.2, 1.5), karte=p(-3.9, 5.5), buch1=_w(2.5, 11.4), buch2=_w(6, 11.4), buch3=_w(19, 11.4), spiegel1=p(7.0, -3.3), spiegel2=p(-7.0, -4.1), spiegel3=p(7.6, .9), linse=[0, 4.6, 0],
              brut1=_w(9.4, 9.6), brut2=_w(15, 9.6), brut3=_w(6.6, 9.4), brut4=_w(18, 9.4), dampf=[-3, .3, -9], wege=[[0, 8.6], [3.4, 6], [6.4, 4], [7.4, -1], [4.8, -5.4], [-4.8, -5.4], [-7.4, -1], [-8, 4.4], [-3, 4.2], [4.4, -9], [-4.4, -9]])
for _k in ('brut1', 'brut2', 'brut3', 'brut4'): PUNKTE[_k][1] = .1
GRENZEN = [-R, R, -R, R + .2]; SPIEGEL = [[-R, 0, -R], [R, KH, R]]; SONDE = [2, 2.6, 4]; LEITLICHT = [.1, .8, .5]; DUNST = [.036, .046, .066, .012]; BELICHTUNG = 2.2
gemeinsam(globals())
