"""Impulsgewehr und Schienengewehr aus dem Tresor der Wache auf Nyx. Maße und Achsen wie in waffen_planet_modell.py (Millimeter, y nach vorn, z oben), dunkles Oliv mit roten Marken.
Haltegriff vorn bei HALT, Visierrahmen an derselben Stelle wie beim Bolzenwerfer."""
import math
import bpy  # vor bmesh
from waffen_modell import objekt, prisma, kasten, kreis, drehkoerper, ausschneiden, schraube, griffstueck
from waffen_planet_modell import reif, rohr, haltegriff, anzeige, schalen

HALT = (0, 205, -34)


def visier(k, y=0):
    objekt(k, prisma([(-44, 51), (30, 51), (30, 55), (24, 59), (-38, 59), (-44, 56)], 'x', -11, 11), 'stahl', 1, 3)
    r = objekt(k, prisma([(-17, 58), (17, 58), (19, 61), (19, 82), (12, 91), (-12, 91), (-19, 82), (-19, 61)], 'y', y - 8, y + 16), 'polymer', 1, 3)
    ausschneiden(r, [prisma([(-14, 61), (14, 61), (14.8, 63), (14.8, 81), (10.6, 87), (-10.6, 87), (-14.8, 81), (-14.8, 63)], 'y', y - 40, y + 40)])
    for s in (-1, 1):
        objekt(k, prisma([(y - 4, 62), (y + 10, 62), (y + 6, 82), (y + 1, 82)], 'x', s * 18.6, s * 20.4), 'rot', .4)
        schraube(k, s * 18.4, y + 12, 66, 1.8)


# ---------- Impulsgewehr: kurzer Lauf in einem Käfig aus Kühlrippen, Zellblock unten ----------
def salve():
    k = 'sa_koerper'
    g = objekt(k, prisma([(-70, 14), (166, 14), (178, 22), (178, 46), (166, 53), (-60, 53), (-80, 46), (-80, 22)], 'x', -15.5, 15.5), 'polymer', 1.8, 3)
    ausschneiden(g, [kasten(-30, 30, y, y + 5, 49, 60) for y in range(44, 160, 13)] + [kasten(-9, 9, 88, 150, 5, 30)])
    schalen(k, 'oliv_sa', 15, [(-58, 20), (84, 20), (96, 27), (160, 27), (168, 33), (168, 45), (20, 45), (12, 49), (-50, 49), (-66, 42), (-66, 27)], 3, [(y, 30, 42) for y in (124, 133, 142, 151)], [(-54, 34), (112, 37)])
    for s in (-1, 1):
        objekt(k, prisma([(-40, 15.5), (78, 15.5), (82, 18.5), (-40, 18.5)], 'x', s * 15, s * 17), 'rot', .4)
        objekt(k, kasten(min(s * 17.4, s * 18.6), max(s * 17.4, s * 18.6), 30, 74, 35.5, 38.5), 'leuchtkalt')
    # Lauf mit glühendem Kern, darum vier Holme und Rippen
    objekt(k, drehkoerper([(9, 170), (9, 372), (7, 374)], 40, 'y', (0, 0, 40)), 'stahl')
    objekt(k, reif([(9.2, 186), (10.6, 187), (10.6, 356), (9.2, 357)], 40, (0, 0, 40)), 'leuchtring')
    for i in range(9):
        y = 184 + i * 19; r = 24 - i * .55
        q = objekt(k, reif([(12.5, y), (r, y), (r + .8, y + 1.2), (r + .8, y + 6.8), (r, y + 8), (12.5, y + 8)], 8, (0, 0, 40)), 'stahl' if i % 4 else 'polymer', .6)
        q['glatt'] = 20
    for i in range(4):
        w = math.pi / 4 + i * math.pi / 2; c, s = math.cos(w), math.sin(w)
        objekt(k, drehkoerper([(3, 172), (3, 366)], 18, 'y', (c * 22, 0, 40 + s * 22)), 'blank')
    m = objekt(k, prisma([(-21, 26), (-14, 18), (14, 18), (21, 26), (21, 54), (14, 62), (-14, 62), (-21, 54)], 'y', 358, 392), 'stahl', 1.8, 3)
    ausschneiden(m, [prisma(kreis(0, 40, 10.5), 'y', 350, 400)] + [kasten(-40, 40, 370, 377, a, b) for a, b in ((10, 24), (56, 70))] + [kasten(a, b, 370, 377, 33, 47) for a, b in ((-30, -15), (15, 30))])
    objekt(k, reif([(10.7, 380), (14, 380), (14, 397), (10.7, 397)], 40, (0, 0, 40)), 'blank')
    objekt(k, reif([(14.2, 388), (15.4, 388), (15.4, 392), (14.2, 392)], 40, (0, 0, 40)), 'leuchtkalt')
    # Handschutz unten, Halterung für den Griff
    objekt(k, prisma([(168, 12), (330, 12), (344, 18), (344, 23), (168, 23)], 'x', -14, 14), 'polymer', 1.6, 3)
    for y in (252, 276, 300):
        objekt(k, kasten(-14.8, 14.8, y, y + 12, 9, 13), 'griff', .8)
    rohr(k, 'gummi', [(17, 96, 30), (24, 120, 26), (24, 160, 20), (19, 188, 18), (13, 200, 20)], 3)
    visier(k); anzeige(k, -80, 34, 13); griffstueck(k, 'sa_abzug', False); haltegriff(k, HALT[1], 14)
    objekt(k, prisma([(84, -2), (156, -2), (156, 16), (84, 16)], 'x', -14.5, 14.5), 'stahl', 1.4, 3); ausschneiden(teil_letztes(k), [kasten(-11.5, 11.5, 90, 150, -20, 40)])
    # Zellblock: wird nach unten herausgezogen
    z = 'sa_block'
    objekt(z, prisma([(92, -58), (142, -66), (148, -60), (148, 12), (92, 12)], 'x', -10.6, 10.6), 'polymer', 1.6, 3)
    ausschneiden(teil_letztes(z), [kasten(s * 14 - 5, s * 14 + 5, y, y + 8, -46, -8) for s in (-1, 1) for y in (100, 114, 128)])
    for s in (-1, 1):
        for y in (100, 114, 128):
            objekt(z, kasten(s * 9.4 - .7, s * 9.4 + .7, y + .8, y + 7.2, -45, -9), 'leuchtkalt')
    objekt(z, prisma([(89, -56), (143, -65), (146, -72), (88, -63)], 'x', -13, 13), 'rot', 1.4, 3)
    # Verschluss: zuckt bei jedem Schuss
    v = 'sa_schlitten'
    objekt(v, prisma([(-9, 44), (9, 44), (9, 52), (5, 56), (-5, 56), (-9, 52)], 'y', 60, 150), 'blank', 1, 3)
    ausschneiden(teil_letztes(v), [kasten(-20, 20, y, y + 3, 53, 70) for y in range(68, 146, 9)])
    objekt(v, kasten(15, 27, 66, 76, 46, 51), 'stahl', 1.2, 3)


def teil_letztes(t):
    from waffen_modell import teile
    return teile[t][-1]


# ---------- Schienengewehr: zwei lange Schienen, dazwischen Spulen ----------
def schiene():
    k = 'si_koerper'
    g = objekt(k, prisma([(-72, 12), (150, 12), (164, 20), (164, 52), (150, 57), (-56, 57), (-82, 46), (-82, 20)], 'x', -17, 17), 'polymer', 2, 3)
    ausschneiden(g, [kasten(-9, 9, 40, 134, 50, 70), kasten(-40, -8, 26, 92, 20, 48)])
    schalen(k, 'oliv_si', 16.6, [(100, 19), (146, 19), (156, 26), (156, 48), (146, 53), (100, 53), (94, 47), (94, 25)], 3, [], [(108, 26), (146, 46)])
    objekt(k, prisma([(-60, 19), (88, 19), (88, 53), (-46, 53), (-68, 43), (-68, 26)], 'x', 16.6, 19.6), 'oliv_si', .8, 3)
    objekt(k, prisma([(-60, 19), (20, 19), (20, 53), (-46, 53), (-68, 43), (-68, 26)], 'x', -19.6, -16.6), 'oliv_si', .8, 3)
    for s in (-1, 1):
        objekt(k, prisma([(-44, 13.4), (140, 13.4), (146, 16.8), (-44, 16.8)], 'x', s * 16.4, s * 18.4), 'rot', .4)
    # Träger unten, darauf fünf Spulen um den Schusskanal
    tr = objekt(k, prisma([(150, 12), (430, 16), (444, 22), (444, 27), (150, 27)], 'x', -9, 9), 'stahl', 1.2, 3)
    ausschneiden(tr, [kasten(-20, 20, y, y + 20, 8, 22) for y in range(232, 420, 32)])
    for i in range(5):
        y = 176 + i * 52
        objekt(k, reif([(12, y), (19, y + 1), (20, y + 4), (20, y + 16), (19, y + 19), (12, y + 20)], 8, (0, 0, 40)), 'messing', .5)['glatt'] = 20
        objekt(k, reif([(20, y + 6), (22, y + 6.6), (22, y + 13.4), (20, y + 14)], 8, (0, 0, 40)), 'polymer', .3)['glatt'] = 20
        objekt(k, reif([(10.6, y + 21), (12.8, y + 21), (12.8, y + 25), (10.6, y + 25)], 32, (0, 0, 40)), 'leuchtkalt')
    rohr(k, 'gummi', [(-10, 128, 58), (-21, 160, 60), (-24, 190, 56), (-22, 240, 54), (-22, 340, 54), (-19, 392, 50)], 3.2)
    rohr(k, 'gummi', [(10, 128, 58), (21, 160, 60), (24, 190, 56), (22, 240, 54), (22, 340, 54), (19, 392, 50)], 3.2)
    # Kondensatoren hinten oben
    for y in (52, 74, 96):
        objekt(k, drehkoerper([(6, 48), (8.4, 49), (8.4, 60), (7, 62), (3, 62)], 24, 'z', (0, y + 9, 0)), 'blank')
        objekt(k, drehkoerper([(8.6, 53), (8.6, 56)], 24, 'z', (0, y + 9, 0)), 'leuchtkalt')
    visier(k); anzeige(k, -82, 34, 14); griffstueck(k, 'si_abzug', False); haltegriff(k, HALT[1], 14)
    # Zweibein, eingeklappt
    for s in (-1, 1):
        rohr(k, 'stahl', [(s * 9, 424, 16), (s * 13, 392, 10), (s * 13, 300, 6), (s * 13, 268, 6)], 2.8); objekt(k, drehkoerper([(4, 262), (4.6, 264), (4.6, 272), (3, 274)], 20, 'y', (s * 13, 0, 6)), 'griff')
    # Die Schienen: rücken beim Laden auseinander
    for s, t in ((1, 'si_oben'), (-1, 'si_unten')):
        z = 40 + s * 8
        o = objekt(t, prisma([(-7.6, z - 2.6), (7.6, z - 2.6), (7.6, z + 1), (4, z + 3.6), (-4, z + 3.6), (-7.6, z + 1)] if s > 0 else [(-7.6, z + 2.6), (7.6, z + 2.6), (7.6, z - 1), (4, z - 3.6), (-4, z - 3.6), (-7.6, z - 1)], 'y', 164, 470), 'blank', .8, 3)
        ausschneiden(o, [kasten(-20, 20, y, y + 3, z + s * 2, z + s * 9) if s > 0 else kasten(-20, 20, y, y + 3, z - 9, z - 2) for y in range(446, 466, 7)])
        objekt(t, kasten(-1.6, 1.6, 170, 462, min(z - s * 2.4, z - s * 3.4), max(z - s * 2.4, z - s * 3.4)), 'leuchtkalt')
        objekt(t, prisma([(-9, 0), (9, 0), (9, 9), (-9, 9)], 'y', 432, 446), 'rot', .8, 3)
        for v in teil_letztes(t).data.vertices:
            v.co.z = z + s * (v.co.z - 2.0) * .55 if s > 0 else z - (v.co.z - 2.0) * .55
        if s < 0:
            teil_letztes(t).data.flip_normals()
    # Spulenmagazin links: drei Geschosse in einer Trommel
    m = 'si_magazin'
    objekt(m, drehkoerper([(6, 28), (15, 30), (16.5, 33), (16.5, 86), (15, 89), (6, 91)], 48, 'y', (-24, 0, 34)), 'oliv')
    for y in (38, 76):
        objekt(m, reif([(16.2, y), (17.8, y + .5), (17.8, y + 4.5), (16.2, y + 5)], 48, (-24, 0, 34)), 'stahl')
    objekt(m, reif([(16.3, 53), (17.2, 53.4), (17.2, 63.6), (16.3, 64)], 48, (-24, 0, 34)), 'leuchtkalt')
    for i in range(3):
        w = math.pi / 2 + i * 2 * math.pi / 3
        objekt(m, drehkoerper([(3.4, 24), (3.4, 30), (2, 30.4)], 20, 'y', (-24 + 8 * math.cos(w), 0, 34 + 8 * math.sin(w))), 'messing')
    objekt(m, prisma([(44, 40), (72, 40), (70, 46), (46, 46)], 'x', -44, -39), 'rot', 1, 3)


def alles():
    salve(); schiene()
