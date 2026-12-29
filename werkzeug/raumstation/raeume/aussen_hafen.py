"""Weltraumhafen Nyx: Abfertigung mit Glasfront, Kontrollturm, Schiffshalle, drei Landeplätze. Auf einem steht eine eingeschneite Fähre, die nie mehr fliegt."""
from aussen import *
import lumenwrack as lw

random.seed(91)
PUNKTE = dict(fest=FEST)
GRENZEN = [-95, 95, -95, 95]
H = dict(HELL, farbe='#8f989a')


def landeplatz(x, z, r, nr):
    """Runde Platte mit Leuchtkranz und Zielkreis"""
    with lage(verschiebe(x, 0, z)):
        dreh([(r + .5, -.5), (r + .3, .06), (r - 1.2, .10)], 72, 30, **dict(BETON, dichte=.3)); n = max(3, round(2 * r / 5)); s = 2 * r / n
        for i in range(n):
            for j in range(n):
                a, b = -r + (i + .5) * s, -r + (j + .5) * s
                if math.hypot(a, b) < r - s * .3:
                    f = random.uniform(.9, 1.1); kasten((a, .0, b), (s - .06, .2, s - .06), .02, 'u', **dict(PLATTE, dichte=.3, farbe=tuple(v * f for v in hexfarbe('#5a6264'))))
        for q, w in ((r - 1.1, .3), (r * .5, .22)):
            dreh([(q + w, .112), (q, .112)], 72, **dict(ORANGE, rau=.7, dichte=.3))
        with lage(verschiebe(0, .113, 0), drehe('x', -90)):
            kleber('lande', 0, 0, r * .62, r * .62, .002); kleber(nr, 0, -r * .72, 2.6, 2.6, .002)
        for k in range(18):
            a = k / 18 * 6.283
            with lage(verschiebe(math.cos(a) * (r - .5), .1, math.sin(a) * (r - .5))):
                dreh([(.2, 0), (.2, .1), (.12, .16), (0, .16)], 10, 40, **LICHT('#ffb257' if k % 2 else '#7fd8ff', 18, 1))
        BODEN.append([round(v, 2) for v in (x - r * .74, x + r * .74, z - r * .74, z + r * .74)] + [.1, .1]); FEST.append(BODEN[-1][:4] + ['platte'])


def turm(x, z):
    with lage(verschiebe(x, 0, z)):
        kasten((0, 2, 0), (9, 4.4, 9), .12, **dict(BETON, dichte=.5)); block(0, 0, 9.4, 9.4, 9); n = 7
        for k in range(n):
            b = 5.0 - k * .16; kasten((0, 5.4 + k * 2.8, 0), (b, 2.74, b), .14, **dict(BETON, dichte=.4, farbe=['#6f7271', '#787b7a', '#696c6b'][k % 3]))
            for w in (0, 90, 180, 270):
                with lage(drehe('y', w)):
                    kasten((0, 5.4 + k * 2.8, b / 2 + .02), (.6, 1.3, .06), .02, 'h', **LICHT(WARM, 2.4 if (k + w // 90) % 3 == 0 else .15, 1))
        y = 4 + n * 2.8 + .2; dreh([(3.0, y - .2), (5.2, y + 1.0), (5.2, y + 1.9)], 12, 20, **dict(H, dichte=.5)); dreh([(5.0, y + 1.9), (5.9, y + 4.6)], 12, 20, **dict(kind='lack', farbe='#0d181e', rau=.06, dichte=.4)); dreh([(6.6, y + 4.6), (6.6, y + 5.1), (0, y + 5.7)], 12, 20, **dict(DUNKEL, dichte=.4)); dreh([(6.4, y + 5.12), (6.0, y + 5.5), (0, y + 6.1)], 12, 40, **SCHNEEW)
        dreh([(5.15, y + 2.0), (5.32, y + 2.5)], 12, 20, **LICHT('#8fe0f0', 3, 1)); dreh([(6.6, y + 4.5), (0, y + 4.5)][::-1], 12, **DUNKEL)
        for k in range(12):
            a = k / 12 * 6.283; schlauch([(math.cos(a) * 5.05, y + 1.9, math.sin(a) * 5.05), (math.cos(a) * 5.95, y + 4.6, math.sin(a) * 5.95)], .09, 6, **dict(GRAU, dichte=.4)); q = (k + 1) / 12 * 6.283; schlauch([(math.cos(a) * 5.7, y + 1.6, math.sin(a) * 5.7), (math.cos(q) * 5.7, y + 1.6, math.sin(q) * 5.7)], .04, 5, **dict(GELB, dichte=.3))
        schlauch([(0, y + 5.7, 0), (0, y + 14, 0)], .11, 8, **STAHL); warnlicht(0, y + 14, 0, .22); [schlauch([(-1.4 + k * .3, y + 8 + k * 1.3, 0), (1.4 - k * .3, y + 8 + k * 1.3, 0)], .04, 5, **STAHL) for k in range(4)]
        with lage(verschiebe(3, y + 5.6, -2), drehe('y', 40), drehe('x', 46)):
            dreh([(0, 0), (1.0, .14), (1.9, .54), (2.5, 1.06), (2.54, 1.1), (1.9, .46), (1.0, .06), (0, -.06)], 28, 40, **HELL); schlauch([(0, 0, 0), (0, 1.7, 0)], .04, 6, **STAHL)
        punktlicht(0, y + 3.2, 6.6, 500, (.6, .9, 1)); PUNKTE['turm'] = [x, y + 14, z]


def halle(x, z, w):
    with lage(verschiebe(x, 0, z), drehe('y', w)):
        huelle(-13, 13, -11, 12, 9.6, H, 'tonne', {'-z': [(0, 6, 5, 1.4, True, 1.3, 4)]}, {'+z': [(0, 15.2, 7.6)]}, stich=3.4)
        with lage(wandrahmen(0, 12, '+z')):
            tor(14.6, 7.4); kasten((0, 9.6, .5), (9.4, 2.3, .2), .05, **DUNKEL); kleber('hafen', 0, 9.6, 9.0, 2.25, .605); kasten((0, 11.0, 1.0), (8, .1, .16), .02, **DUNKEL); kasten((0, 10.94, 1.0), (7.8, .03, .12), .005, **LICHT('#fff0d8', 16, 1)); kleber('b1', -4.6, 4.2, 2.4, 2.4, .0625); kleber('gefahr', 4.6, 4.2, 2.0, 2.0, .0625)
            o = welt([(0, 9.4, 3), (-6, 6, 3), (6, 6, 3)]); [punktlicht(*q, 700) for q in o]
        platte(-9, 9, 12, 21)


def abfertigung():
    """Lange Halle mit Glasfront und Vordach. In der Mitte geht es hinein und hindurch auf das Feld"""
    huelle(-22, 22, 30, 42, 6.2, H, 'flach', {'-z': [(q, 3.4, 5.4, 2.6, abs(q) < 12, 1.0, 5) for q in (-16, -8, 0, 8, 16)], '+x': [(0, 3, 5, 1.6)]}, schnee=.5)
    with lage(wandrahmen(0, 42, '+z')):
        for k in range(-3, 4):                   # Glasfelder zwischen Stahlstützen
            if abs(k) > 0:
                x = k * 5.6 + (1.2 if k > 0 else -1.2); kasten((x, 2.9, .10), (5.2, 4.6, .10), .02, 'h', **DUNKEL)
                for i in range(4):
                    for j in range(3):
                        an = (k * 5 + i * 3 + j) % 7 in (0, 3); kasten((x - 1.92 + i * 1.28, 1.4 + j * 1.5, .16), (1.2, 1.4, .04), .008, 'h', **(LICHT(WARM, 1.1, 1) if an else dict(kind='lack', farbe='#0c161c', rau=.06, dichte=.4)))
        for k in range(-3, 4):
            kasten((k * 5.6 + (3.4 if k >= 0 else 2.2), 3.1, 1.9), (.34, 6.2, .34), .04, 'u', **dict(ORANGE, farbe='#a8501f')) if k < 3 else None
        kasten((0, 6.3, 1.4), (44, .5, 3.4), .1, **dict(DUNKEL, dichte=.4)); kasten((0, 6.75, 1.4), (43.6, .5, 3.2), .22, 'u', **SCHNEEW); PUNKTE['tuer'] = eingang(None, b=2.8, h=2.9, vor=1.3)
        kasten((0, 8.2, 1.4), (15.4, 2.7, .24), .06, **DUNKEL); kleber('hafen', 0, 8.2, 10.2, 2.55, .125 + 1.4 + .003); [kasten((s * 6.2, 7.2, 1.2), (.16, 1.6, .16), .02, **GRAU) for s in (-1, 1)]
        kasten((0, 9.72, 2.1), (12, .1, .16), .02, **DUNKEL); kasten((0, 9.66, 2.1), (11.6, .03, .12), .005, **LICHT('#fff0d8', 20, 1)); o = welt([(-5, 9.4, 3.2), (5, 9.4, 3.2), (-13, 4.6, 3), (13, 4.6, 3)]); [punktlicht(*q, 420, (1, .88, .68)) for q in o]


def aufbauen():
    platte(-12, 12, 42.4, 66, mass=4); platte(-22, 22, 20, 30, mass=4); abfertigung(); turm(31, 37); halle(-34, -6, 68)
    landeplatz(0, -6, 14, 'b1'); landeplatz(36, -4, 13, 'b2'); landeplatz(12, -46, 13, 'b3')
    with lage(verschiebe(36, .1, -4), drehe('y', 32)):        # die eingeschneite Fähre
        lw.fremd('faehre', False, .4); block(0, -.4, 4.2, 14, 5); block(0, 4.6, 12, 5, 5)
        kasten((0, 4.62, -.8), (2.6, .5, 7.4), .24, 'u', **SCHNEEW); [kasten((s * 4.0, 2.16, 4.8), (2.8, .34, 1.9), .16, 'u', **SCHNEEW) for s in (-1, 1)]; [kasten((s * 2.45, 4.32, 3.6), (1.1, .34, 3.2), .16, 'u', **SCHNEEW) for s in (-1, 1)]; wehe(0, -1, 9, 13, 1.6, 0, 7)
    for i, z in enumerate((-26, -33, -40)):      # Tanklager
        tank(-20, z, 2.0, 11, 90, schild='treibstoff' if i != 1 else 'gefahr' if False else 'treibstoff')
    rohr([(-13.6, 1.2, -26), (-13.6, 1.2, -42)], .22); rohr([(-13.6, 1.2, -30), (-6, 1.2, -30), (-6, 1.2, -20)], .22)
    for x, z, w, l in ((21, 17, 8, 4), (24, 20.5, -14, 4), (-26, 22, 90, 4), (-48, 14, 30, 4), (-27, 27, 80, 4), (52, 14, 70, 4)):
        with lage(verschiebe(x, 0, z), drehe('y', w)):
            container(5.8, stil=random.choice([OLIV, ROSTROT, BLAU, GRAU]), schild='fracht')
    kistenhaufen(-15, 47, 2); kistenhaufen(17, 25, 5); kistenhaufen(-17, 12, 9)
    for x, z, w in ((-11, 50, 90), (11, 50, -90), (-11, 63, 90), (11, 63, -90), (-20, 24, 180), (20, 24, 180), (-16, -14, 120), (17, 10, -120), (22, -28, -40), (-2, -30, 160)):
        laterne(x, z, 7.4, w, kraft=2400)
    for x, z, w in ((-46, 34, 140), (52, 22, -140), (-32, -50, 40), (40, -44, -40)):      # Flutlichtmasten
        with lage(verschiebe(x, 0, z), drehe('y', w)):
            gitterturm(1.6, 15, 1.0, GRAU, 6); kasten((0, 15.3, .2), (4.2, 1.5, .3), .05, **DUNKEL); [kasten((-1.5 + k, 15.3, .38), (.8, 1.1, .06), .02, **LICHT('#ffe9c4', 24, 1)) for k in range(4)]; p = welt([(0, 15, 1), (0, 0, 24)])
        lampen.append(dict(art='SPOT', ort=tuple(p[0]), ziel=tuple(p[1]), energy=16000, spot_size=1.9, spot_blend=.7, shadow_soft_size=.4, color=(1, .86, .62), grp=1))
    zaun([(12.5, 62), (40, 60), (60, 44), (66, 10), (62, -30), (40, -62), (0, -68), (-40, -60), (-62, -30), (-64, 10), (-56, 42), (-40, 60), (-12.5, 62)], 2.8, 6)
    for i, q in enumerate(((-12, 28.4, 18, 4, 1.4, 0), (14, 44.6, 14, 4, 1.4, 0), (-15, 44.8, 14, 4, 1.5, 0), (-50, -10, 21, 7, 2.4, 70), (31, 29.6, 12, 5, 1.8, 0), (-22, -46.5, 14, 5, 1.7, 0), (-16, -23, 12, 4, 1.4, 0), (57, -6, 20, 6, 2, 90), (0, -64, 21, 7, 2.2, 0), (-30, 56, 20, 6, 2, 25))):
        wehe(*q, saat=i + 11)
    PUNKTE.update(dampf1=[-13.6, 1.8, -34], fahrzeug=[8.0, .1, 58.0])


gemeinsam(globals())
