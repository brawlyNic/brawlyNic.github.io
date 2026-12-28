"""Bolzenwerfer, Schneidbrenner und Schallwerfer: umgebautes Bergungswerkzeug der Lumen. Maße wie in waffen_modell.py (Millimeter, y nach vorn, z oben).
Alle drei haben den Griff der Pistole am Ursprung (Hand hand_r) und vorn einen senkrechten Haltegriff bei HALT (Hand hand_greif)."""
import math
import bpy  # vor bmesh
import bmesh
from waffen_modell import objekt, prisma, kasten, kreis, drehkoerper, ausschneiden, schraube, griffstueck

HALT = {'bolzen': (0, 205, -34), 'brenner': (0, 200, -34), 'schall': (0, 118, -44)}


def reif(profil, n=56, mitte=(0, 0, 0)):
    """Ring um die y-Achse mit Loch: geschlossenes Profil aus (radius, y)"""
    bm = bmesh.new(); r_ = [[bm.verts.new((r * math.cos(i * 2 * math.pi / n) + mitte[0], h + mitte[1], r * math.sin(i * 2 * math.pi / n) + mitte[2])) for i in range(n)] for r, h in profil]
    for a, b in zip(r_, r_[1:] + r_[:1]):
        for i in range(n):
            bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm


def rohr(teil, stoff, punkte, r, n=14):
    """Schlauch oder Leitung entlang von Punkten, die Bögen werden geglättet"""
    from mathutils import Vector
    p = [Vector(q) for q in punkte]; kurve = []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]
        for k in range(8):
            t = k / 8; kurve.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    kurve.append(p[-1]); bm = bmesh.new(); ringe = []; u = Vector((.13, .21, 1)).normalized()
    for i, q in enumerate(kurve):
        t = (kurve[min(i + 1, len(kurve) - 1)] - kurve[max(i - 1, 0)]).normalized(); u = (u - t * u.dot(t)).normalized(); v = t.cross(u)
        ringe.append([bm.verts.new(q + (u * math.cos(w) + v * math.sin(w)) * r) for w in [j * 2 * math.pi / n for j in range(n)]])
    for a, b in zip(ringe, ringe[1:]):
        for i in range(n):
            bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bm.faces.new(ringe[0]); bm.faces.new(ringe[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return objekt(teil, bm, stoff)


def haltegriff(teil, y, oben):
    objekt(teil, drehkoerper([(17, -92), (20, -90), (20, -84), (17.5, -80), (16.5, -60), (18, -34), (16.5, -8), (18, oben - 6), (18, oben)], 40, 'z', (0, y, 0)), 'griff')
    objekt(teil, reif([(17.6, -2), (20.5, -1.4), (20.5, 1.4), (17.6, 2)], 40), 'stahl')
    for v in teile_letztes(teil).data.vertices:
        a, b, c = v.co; v.co = (a, y + c, -84 + b)


def teile_letztes(teil):
    from waffen_modell import teile
    return teile[teil][-1]


def anzeige(teil, y, z, breite=13):
    """Rückplatte mit vertiefter Anzeige, das Bild zeichnet das Spiel (18 x 14 mm bei y - 3,6)"""
    rp = objekt(teil, prisma([(-breite, z - 12), (breite, z - 12), (breite + 1, z - 10), (breite + 1, z + 9), (breite - 3, z + 13), (3 - breite, z + 13), (-breite - 1, z + 9), (-breite - 1, z - 10)], 'y', y - 5, y), 'polymer', .9, 3)
    ausschneiden(rp, [kasten(-9.6, 9.6, y - 9, y - 3.8, z - 7.5, z + 7.5)])


def pult(teil, y, z):
    """Schräge Anzeige auf dem Rücken der Waffe, zum Gesicht geneigt (30 Grad). Bild 20,7 x 16,1 mm, Mitte bei (y - 4, z + 11)"""
    p = objekt(teil, prisma([(y - 16, z), (y + 15, z), (y + 14, z + 16), (y + 8, z + 18), (y - 16, z + 4)], 'x', -14, 14), 'polymer', 1.1, 3)
    c, s = math.cos(math.pi / 6), math.sin(math.pi / 6)
    ausschneiden(p, [prisma([(y - 16 + c * a - s * b, z + 4 + s * a + c * b) for a, b in ((4.8, -1.2), (23, -1.2), (23, 9), (4.8, 9))], 'x', -11, 11)])


def schalen(teil, stoff, x, umriss, dicke=2.6, rillen=(), schrauben=()):
    for s in (-1, 1):
        p = objekt(teil, prisma(umriss, 'x', s * x, s * (x + dicke)), stoff, .8, 3)
        if rillen:
            ausschneiden(p, [prisma([(y, z0), (y + 3, z0), (y + 5, z1), (y + 2, z1)], 'x', s * (x + dicke - 1), s * (x + 9)) for y, z0, z1 in rillen])
        for y, z in schrauben:
            schraube(teil, s * (x + dicke - .3), y, z, 2.1)


# ---------- Bolzenwerfer: Druckluft, offene Schiene, Vorrat an der linken Seite ----------
def bolzenwerfer():
    k = 'bo_koerper'
    g = objekt(k, prisma([(-66, 14), (150, 14), (164, 22), (164, 40), (150, 52), (-58, 52), (-74, 44), (-74, 22)], 'x', -14.5, 14.5), 'polymer', 1.6, 3)
    ausschneiden(g, [kasten(-5.6, 5.6, 40, 170, 40, 60)] + [kasten(-30, 30, y, y + 4, 10, 17) for y in (92, 104, 116, 128)])
    schalen(k, 'weiss_bo', 14, [(-46, 21), (66, 21), (76, 27), (142, 27), (150, 33), (150, 44), (-46, 44), (-54, 38), (-54, 27)], 2.6, [(y, 31, 40) for y in (108, 116, 124, 132)], [(-46, 32.5), (100, 40)])
    for s in (-1, 1):
        objekt(k, prisma([(-44, 16), (60, 16), (64, 19), (-44, 19)], 'x', s * 14, s * 15.6), 'orange', .4)
    # Schiene mit zwei Führungsstangen, darauf liegt der Bolzen
    sch = objekt(k, kasten(-10, 10, 150, 372, 20, 38), 'stahl', 1.2, 3)
    ausschneiden(sch, [kasten(-5.4, 5.4, 140, 380, 33, 50)] + [kasten(-20, 20, y, y + 13, 25, 31) for y in range(236, 360, 24)])
    for s in (-1, 1):
        objekt(k, drehkoerper([(3.6, 140), (3.6, 378)], 24, 'y', (s * 12.4, 0, 47)), 'blank')
    ko = objekt(k, prisma([(-19, 22), (-13, 14), (13, 14), (19, 22), (19, 54), (13, 62), (-13, 62), (-19, 54)], 'y', 370, 396), 'stahl', 1.6, 3)
    ausschneiden(ko, [prisma(kreis(0, 46, 8.2), 'y', 360, 410), kasten(-30, 30, 380, 386, 56, 70)])
    objekt(k, reif([(8.4, 390), (12, 390), (12, 400), (8.4, 400)], 40, (0, 0, 46)), 'orange')
    for s in (-1, 1):
        schraube(k, s * 18.8, 383, 38, 3)
    objekt(k, kasten(-.9, .9, 384, 388, 61, 68), 'leuchtgruen')
    # Druckflasche unter der Schiene, Leitung nach hinten
    objekt(k, drehkoerper([(4, 246), (12, 248), (15.5, 254), (15.5, 346), (12, 356), (6, 359), (6, 366), (4, 367)], 48, 'y', (0, 0, 3)), 'orange')
    for y in (262, 330):
        objekt(k, reif([(15.2, y), (17.6, y + .6), (17.6, y + 7.4), (15.2, y + 8)], 48, (0, 0, 3)), 'stahl')
        objekt(k, kasten(-5, 5, y + 1, y + 7, 16, 22), 'stahl', .5)
    rohr(k, 'gummi', [(0, 364, 3), (-12, 372, 8), (-21, 352, 18), (-21, 300, 20), (-20, 200, 20), (-19, 158, 26), (-12, 148, 30)], 3)
    # Manometer oben links
    objekt(k, drehkoerper([(9, -4), (9, 3), (8, 4), (7.4, 3), (7.2, 2)], 36, 'y', (-20.5, 6, 57)), 'stahl')
    for v in teile_letztes(k).data.vertices:                 # nach hinten zum Spieler schauen
        v.co.y = 12 - v.co.y
    objekt(k, kasten(-20, -12, 3, 9, 48, 54), 'stahl', .6)
    # Visier
    objekt(k, prisma([(-44, 51), (24, 51), (24, 55), (18, 59), (-38, 59), (-44, 56)], 'x', -12, 12), 'polymer', 1, 3)
    r = objekt(k, prisma([(-17, 58), (17, 58), (18, 61), (18, 84), (13, 90), (-13, 90), (-18, 84), (-18, 61)], 'y', -8, 14), 'polymer', 1, 3)
    ausschneiden(r, [prisma([(-14, 61), (14, 61), (14.8, 63), (14.8, 82), (11.6, 86.4), (-11.6, 86.4), (-14.8, 82), (-14.8, 63)], 'y', -40, 40)])
    schraube(k, 16, 3, 66, 2); schraube(k, -16, 3, 66, 2)
    anzeige(k, -74, 33); griffstueck(k, 'bo_abzug', False); haltegriff(k, HALT['bolzen'][1], 22)
    # Spannstück: fährt beim Schuss zurück und holt den nächsten Bolzen
    sp = objekt('bo_spanner', prisma([(-9, 44), (9, 44), (9, 54), (5, 58), (-5, 58), (-9, 54)], 'y', 128, 158), 'stahl', 1, 3)
    ausschneiden(sp, [kasten(-20, 20, y, y + 2.4, 54, 70) for y in (133, 139, 145, 151)])
    for s in (-1, 1):
        objekt('bo_spanner', kasten(min(s * 8, s * 24), max(s * 8, s * 24), 138, 147, 47, 52), 'stahl', 1, 3)
        objekt('bo_spanner', drehkoerper([(5, 134), (6, 135), (6, 150), (5, 151)], 24, 'y', (s * 24, 0, 49.5)), 'orange')
    # Halter für vier Bolzen
    for y in (12, 88):
        h = objekt('bo_halter', prisma([(-17, 14), (-31, 14), (-33, 17), (-33, 50), (-30, 53), (-17, 53)], 'y', y, y + 13), 'polymer', 1, 3)
        ausschneiden(h, [prisma(kreis(-26, z, 4.7, 20), 'y', y - 5, y + 20) for z in (20, 29, 38, 47)])
    objekt('bo_halter', kasten(-19.5, -17, 8, 106, 17, 50), 'stahl', .6)
    # Bolzen: Ursprung in der Mitte
    b = 'bolzen'
    objekt(b, drehkoerper([(3, -62), (3.9, -61), (3.9, 40), (4.6, 41), (4.6, 46), (3.4, 52), (.4, 74)], 24, 'y'), 'blank')
    objekt(b, drehkoerper([(4.4, -64), (4.5, -63), (4.5, -44), (4.1, -43)], 24, 'y'), 'orange')
    for i in range(2):
        objekt(b, prisma([(4 * (1 if i else -1), 30), (6.4 * (1 if i else -1), 33), (3.6 * (1 if i else -1), 46)], 'z', -.7, .7), 'stahl')


# ---------- Schneidbrenner als Flammenwerfer ----------
def brenner():
    k = 'br_koerper'
    g = objekt(k, prisma([(-58, 12), (124, 12), (140, 24), (140, 54), (120, 64), (-46, 64), (-72, 50), (-72, 20)], 'x', -16, 16), 'polymer', 2, 3)
    ausschneiden(g, [kasten(-7, 7, y, y + 6, 60, 70) for y in range(-4, 100, 14)])
    schalen(k, 'weiss_br', 15.6, [(-44, 20), (70, 20), (80, 28), (124, 28), (130, 34), (130, 50), (112, 58), (-38, 58), (-54, 48), (-54, 27)], 2.8, [(y, 34, 48) for y in (92, 101, 110)], [(-45, 38), (72, 52)])
    objekt(k, prisma([(-40, 14), (64, 14), (70, 18), (-40, 18)], 'x', -17, 17), 'orange', .5)
    # Lanze mit gelochtem Hitzeschild
    objekt(k, drehkoerper([(10, 130), (10, 352), (12, 353), (12, 360), (10, 361)], 40, 'y', (0, 0, 40)), 'stahl')
    for y in (140, 322):
        objekt(k, reif([(9, y), (22, y), (22.6, y + 1), (22.6, y + 13), (22, y + 14), (9, y + 14)], 48, (0, 0, 40)), 'stahl')
    sch = objekt(k, reif([(19, 152), (21, 152), (21, 324), (19, 324)], 48, (0, 0, 40)), 'blank')
    loch = []
    for i in range(8):
        w = i * math.pi / 4 + .39; c, s = math.cos(w), math.sin(w)
        for y in range(166, 316, 30):
            y += 15 * (i % 2); l = 22
            if y + l > 322:
                continue
            bm = prisma([(-4.4, y + 4), (0, y), (4.4, y + 4), (4.4, y + l - 4), (0, y + l), (-4.4, y + l - 4)], 'z', 14, 27)
            for v in bm.verts:
                a, b, r = v.co; v.co = (c * r + s * a, b, 40 + s * r - c * a)
            loch.append(bm)
    ausschneiden(sch, loch)
    # Düse mit glühendem Kranz
    objekt(k, reif([(9, 356), (15, 356), (17, 362), (18, 392), (21, 400), (19, 401), (15, 392), (12, 372), (9, 370)], 48, (0, 0, 40)), 'stahl')
    objekt(k, reif([(12.4, 373), (14.8, 390), (14.4, 390.4), (11.6, 374)], 48, (0, 0, 40)), 'leuchtring')
    # Zündflamme
    rohr(k, 'blank', [(0, 150, 66), (0, 220, 68), (0, 320, 68), (0, 376, 66), (0, 392, 60)], 2.6)
    for y in (200, 330):
        objekt(k, kasten(-4, 4, y, y + 7, 58, 71), 'stahl', .7)
    objekt(k, drehkoerper([(4, 385), (4, 395), (2.6, 396)], 20, 'y', (0, 0, 60)), 'blank')
    # Ventil und Schlauch von der Flasche
    rohr(k, 'gummi', [(-45, 146, 38), (-45, 166, 38), (-38, 186, 36), (-24, 178, 32), (-16, 150, 30), (-10, 136, 32)], 4.6)
    objekt(k, drehkoerper([(8, -23), (10, -22), (10, -16), (8, -15)], 32, 'z', (0, 118, 86)), 'orange')
    objekt(k, drehkoerper([(3, 60), (3, 72)], 20, 'z', (0, 118, 0)), 'stahl')
    # Wiege für die Flasche
    for y in (6, 92):
        objekt(k, prisma([(-17, 18), (-30, 10), (-50, 10), (-50, 13.5), (-32, 14), (-24, 22), (-24, 52), (-17, 52)], 'y', y, y + 12), 'stahl', .8)
    anzeige(k, -72, 36); griffstueck(k, 'br_abzug', False); haltegriff(k, HALT['brenner'][1], 22)
    objekt(k, kasten(-3, 3, HALT['brenner'][1] - 14, HALT['brenner'][1] + 14, 14, 24), 'stahl', .7)
    pult(k, -26, 63)
    # Flasche: liegt links, Ursprung wie die Waffe
    f = 'br_flasche'
    objekt(f, drehkoerper([(8, -36), (18, -34), (23, -26), (23, 108), (19, 120), (10, 126), (10, 132), (7, 133)], 56, 'y', (-45, 0, 38)), 'orange')
    for y in (-14, 84):
        objekt(f, reif([(22.7, y), (24.4, y + .6), (24.4, y + 6.4), (22.7, y + 7)], 56, (-45, 0, 38)), 'stahl')
    objekt(f, reif([(22.8, 30), (23.5, 30.4), (23.5, 53.6), (22.8, 54)], 56, (-45, 0, 38)), 'weiss')
    objekt(f, drehkoerper([(9, 131), (11, 132), (11, 143), (6, 145), (6, 150)], 6, 'y', (-45, 0, 38)), 'messing')
    rohr(f, 'stahl', [(-45, -30, 50), (-45, -48, 50), (-45, -54, 38), (-45, -48, 26), (-45, -30, 26)], 2.8)


# ---------- Schallwerfer: Echolot der Lumen ----------
def schallwerfer():
    k = 'sc_koerper'
    objekt(k, prisma([(-56, 10), (128, 10), (140, 20), (140, 60), (126, 70), (-40, 70), (-70, 54), (-70, 20)], 'x', -20, 20), 'polymer', 2.2, 3)
    schalen(k, 'weiss_sc', 19.6, [(-40, 20), (112, 20), (124, 28), (124, 54), (112, 63), (40, 63), (32, 58), (-34, 58), (-52, 48), (-52, 27)], 3, [], [(-43, 38), (112, 34)])
    for i in range(7):                                       # Kühlrippen
        objekt(k, prisma([(-15, 69), (15, 69), (12, 79), (-12, 79)], 'y', 44 + i * 11, 48.5 + i * 11), 'stahl', .5)
    objekt(k, kasten(-13, 13, 40, 122, 66, 72), 'blank')
    for s in (-1, 1):
        objekt(k, prisma([(-46, 13), (96, 13), (102, 17), (-46, 17)], 'x', s * 19.6, s * 21.6), 'orange', .4)
    # Kern in der Mitte, drei Streben tragen die Ringe
    objekt(k, drehkoerper([(24, 136), (24, 146), (15, 152), (12, 200), (15, 204), (15, 214), (9, 220), (9, 252), (4, 268)], 48, 'y', (0, 0, 40)), 'stahl')
    for y in (160, 176, 192, 228, 242):
        objekt(k, reif([(8, y), (15.6, y + .4), (15.6, y + 4.6), (8, y + 5)], 48, (0, 0, 40)), 'messing')
    objekt(k, reif([(9.2, 206), (15.8, 206), (15.8, 211), (9.2, 211)], 48, (0, 0, 40)), 'leuchtkalt')
    for i in range(3):
        w = math.pi / 2 + i * 2 * math.pi / 3; c, s = math.cos(w), math.sin(w)
        bm = prisma([(134, 20), (150, 26), (278, 55), (286, 55), (286, 60), (276, 61), (146, 33), (134, 33)], 'x', -3.4, 3.4)
        for v in bm.verts:
            a, b, r = v.co; v.co = (c * r + s * a, b, 40 + s * r - c * a)
        objekt(k, bm, 'stahl', .8)
    for i, (r, y) in enumerate(((31, 158), (39, 206), (47, 254))):
        t = f'sc_ring{i + 1}'; m = (0, 0, 40)
        objekt(t, reif([(r - 6, y), (r + 2, y - 2), (r + 5, y + 2), (r + 5, y + 15), (r + 2, y + 19), (r - 6, y + 17)], 64, m), 'stahl')
        objekt(t, reif([(r - 7, y + 5), (r - 5.8, y + 4), (r - 5.8, y + 13), (r - 7, y + 12)], 64, m), 'leuchtkalt')
        objekt(t, reif([(r + 4.6, y + 6), (r + 5.9, y + 6.4), (r + 5.9, y + 10.6), (r + 4.6, y + 11)], 64, m), 'orange')
    rohr(k, 'gummi', [(-14, 126, 62), (-22, 150, 74), (-20, 180, 82), (-10, 206, 86)], 3); rohr(k, 'gummi', [(14, 126, 62), (22, 150, 74), (20, 180, 82), (10, 206, 86)], 3)
    anzeige(k, -70, 38, 15); griffstueck(k, 'sc_abzug', False); haltegriff(k, HALT['schall'][1], 14)
    objekt(k, kasten(-2, 2, 24, 30, 69, 72), 'leuchtgruen'); pult(k, -14, 69)
    # Energiezellen: drei Stäbe in einem Rahmen links
    z = 'sc_zelle'
    r = objekt(z, prisma([(-8, 18), (70, 18), (76, 24), (76, 52), (70, 58), (-8, 58), (-14, 52), (-14, 24)], 'x', -38, -23), 'polymer', 1.6, 3)
    ausschneiden(r, [kasten(-60, -29, -6, 68, q - 4.6, q + 4.6) for q in (27, 38, 49)])
    for q in (27, 38, 49):
        objekt(z, drehkoerper([(3.9, -5), (3.9, 4), (3.2, 5), (3.2, 57), (3.9, 58), (3.9, 67)], 24, 'y', (-33, 0, q)), 'stahl')
        objekt(z, drehkoerper([(3.7, 7), (3.7, 55)], 24, 'y', (-33, 0, q)), 'leuchtkalt')
    objekt(z, prisma([(-14, 32), (-24, 34), (-24, 42), (-14, 44)], 'x', -34, -27), 'orange', 1)


def alles():
    bolzenwerfer(); brenner(); schallwerfer()
