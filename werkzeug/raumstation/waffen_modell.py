"""Pistole, Granate und Handschuhe als Blender-Objekte. Maße in Millimetern: x rechts, y nach vorn (Lauf), z oben.
Ursprung der Pistole: Griff oben. Seelenachse bei z = 38."""
import math
import bmesh
import bpy
import numpy as np
from skimage import measure

MM = .001
teile = {}                    # Teilname -> Liste von (Objekt)


def objekt(teil, bm, stoff, fase=0., segmente=2, glatt=35):
    me = bpy.data.meshes.new(teil); bm.normal_update(); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(teil, me); bpy.context.scene.collection.objects.link(ob)
    ob['stoff'] = stoff; ob['fase'] = fase; ob['seg'] = segmente; ob['glatt'] = glatt
    teile.setdefault(teil, []).append(ob); return ob


def prisma(punkte, achse, a, b, unten=1., mitte=None):
    """Vieleck in der Ebene senkrecht zu achse, von a bis b gezogen. unten skaliert das zweite Ende."""
    bm = bmesh.new(); m = np.mean(punkte, 0) if mitte is None else np.array(mitte)
    def ort(p, t):
        return {'x': (t, p[0], p[1]), 'y': (p[0], t, p[1]), 'z': (p[0], p[1], t)}[achse]
    u = [bm.verts.new(ort(p, a)) for p in punkte]; o = [bm.verts.new(ort(m + (np.array(p) - m) * unten, b)) for p in punkte]
    bm.faces.new(u); bm.faces.new(o[::-1]); n = len(punkte)
    for i in range(n):
        bm.faces.new((u[i], o[i], o[(i + 1) % n], u[(i + 1) % n]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm


def kasten(x0, x1, y0, y1, z0, z1):
    return prisma([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], 'y', y0, y1)


def kreis(cx, cy, r, n=32, w0=0.):
    return [(cx + r * math.cos(w0 + i * 2 * math.pi / n), cy + r * math.sin(w0 + i * 2 * math.pi / n)) for i in range(n)]


def drehkoerper(profil, n=48, achse='z', mitte=(0, 0, 0)):
    """profil: Liste (radius, höhe)"""
    bm = bmesh.new(); ringe = []
    for r, h in profil:
        ring = []
        for i in range(n):
            w = i * 2 * math.pi / n; c, s = r * math.cos(w), r * math.sin(w)
            p = (c, s, h) if achse == 'z' else (c, h, s)
            ring.append(bm.verts.new((p[0] + mitte[0], p[1] + mitte[1], p[2] + mitte[2])))
        ringe.append(ring)
    for a, b in zip(ringe, ringe[1:]):
        for i in range(n):
            bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bm.faces.new(ringe[0]); bm.faces.new(ringe[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm


def ausschneiden(ob, werkzeuge):
    bm = bmesh.new()
    for w in werkzeuge:
        me = bpy.data.meshes.new('w'); w.to_mesh(me); w.free(); bm.from_mesh(me); bpy.data.meshes.remove(me)
    me = bpy.data.meshes.new('schnitt'); bm.to_mesh(me); bm.free(); s = bpy.data.objects.new('schnitt', me); bpy.context.scene.collection.objects.link(s)
    m = ob.modifiers.new('b', 'BOOLEAN'); m.object = s; m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; m.use_self = True
    anwenden(ob); bpy.data.objects.remove(s)


def anwenden(ob):
    d = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(d)); ob.modifiers.clear(); alt = ob.data; ob.data = me; bpy.data.meshes.remove(alt)


def schraube(teil, x, y, z, r=2.6):
    s = 1 if x > 0 else -1
    bm = drehkoerper([(r, 0), (r, .7), (r * .72, 1.0)], 20); ob = objekt(teil, bm, 'stahl')
    for v in ob.data.vertices:
        a, b, c = v.co; v.co = (x + s * c, y + a, z + b)
    if s < 0:
        ob.data.flip_normals()
    ausschneiden(ob, [prisma(kreis(y, z, r * .5, 6), 'x', x + s * .35, x + s * 3)])


# ---------- Griff mit Abzug, bei allen Waffen gleich: die rechte Hand passt überall ----------
def griffstueck(teil, abzug, schacht=True):
    g = objekt(teil, prisma([(24, 10), (20, -10), (17, -22), (12, -50), (5, -86), (-44, -86), (-38, -62), (-33, -38), (-30, -16), (-33, -2), (-40, 12), (-40, 16), (24, 16)], 'x', -12.6, 12.6), 'polymer', 3.4, 4)
    if schacht:
        ausschneiden(g, [prisma([(-9, -92), (9, -92), (9, 0), (-9, 0)], 'y', -33, 0)])
    for x in (-1, 1):
        q = objekt(teil, prisma([(17, -4), (13, -28), (4, -80), (-37, -80), (-31, -56), (-26, -34), (-24, -12), (-26, -3)], 'x', x * 11, x * 14.6), 'griff', 1.6, 3)
        schraube(teil, x * 14.2, -10, -11, 2.8); schraube(teil, x * 14.2, -20, -73, 2.8)
    objekt(teil, prisma([(6, -84), (3, -91), (-46, -91), (-45, -84)], 'x', -14, 14), 'stahl', 1.2, 3)
    if schacht:
        ausschneiden(teile[teil][-1], [kasten(-9.4, 9.4, -36, -2, -99, -70)])
    # Abzugsbügel
    b = objekt(teil, prisma([(15, 13), (74, 13), (72, -8), (64, -21), (56, -25), (24, -25), (14, -19)], 'x', -5.5, 5.5), 'polymer', 1.6, 3)
    ausschneiden(b, [prisma([(21, 9), (67.5, 9), (66, -7), (60, -17), (54, -20.4), (27, -20.4), (21, -15)], 'x', -20, 20)])
    objekt(abzug, prisma([(33, 14), (41, 14), (41.5, 4), (39, -4), (40.5, -12), (37, -13), (34, -4), (34.5, 4)], 'x', -3.2, 3.2), 'orange', .9, 3)


# ---------- Pistole ----------
def pistole():
    # Schlitten: dunkler Kern, helle Schalen an den Seiten
    quer = [(-11.5, 24), (11.5, 24), (13, 26), (13, 44), (8.5, 52), (-8.5, 52), (-13, 44), (-13, 26)]
    s = objekt('schlitten', prisma(quer, 'y', -44, 140), 'stahl', .9, 3)
    schnitt = [kasten(1, 20, 38, 76, 40, 60), prisma(kreis(0, 38, 7.6), 'y', 100, 150), kasten(-3.2, 3.2, 84, 134, 50.2, 60)]
    for i in range(6):                                  # Griffrillen hinten
        y = -37 + i * 5.2
        for x in (-1, 1):
            schnitt.append(prisma([(y, 25), (y + 2.4, 25), (y + 7.4, 46), (y + 5, 46)], 'x', x * 11.9, x * 20))
    ausschneiden(s, schnitt)
    for x in (-1, 1):
        a, b = x * 12.2, x * 14.6
        p = objekt('schlitten', prisma([(2, 27.5), (82, 27.5), (94, 33), (132, 33), (136, 37), (136, 42.5), (80, 42.5), (78, 39), (35, 39), (31, 42.5), (9, 42.5)], 'x', a, b), 'weiss', .8, 3)
        ausschneiden(p, [prisma([(y, 34.5), (y + 3, 34.5), (y + 5, 41), (y + 2, 41)], 'x', x * 13.6, x * 20) for y in (100, 107, 114, 121)] + [prisma([(40, 31), (72, 31), (72, 33), (40, 33)], 'x', x * 13.9, x * 20)])
        objekt('schlitten', prisma([(86, 28), (126, 28), (128, 31), (95, 31)], 'x', x * 12.4, x * 13.9), 'orange', .4)
        schraube('schlitten', x * 14.3, 13, 31.5, 2); schraube('schlitten', x * 14.3, 90, 38.5, 1.8)
    objekt('schlitten', kasten(-1.6, 1.6, 126, 133, 51, 57), 'stahl', .4)
    objekt('schlitten', kasten(-.9, .9, 125.8, 126.2, 53.6, 55.8), 'leuchtgruen')
    # Lauf, bleibt beim Schuss stehen
    l = objekt('rahmen', drehkoerper([(6.2, 20), (6.2, 136), (7.2, 137), (7.2, 146), (6.6, 147), (4.6, 147), (4.4, 120)], 40, 'y', (0, 0, 38)), 'blank', 0)
    objekt('rahmen', kasten(-9, 9.6, 34, 79, 33, 45.5), 'blank', 1)
    # Visier: Rahmen mit Glas, dahinter liegt der Leuchtpunkt
    objekt('schlitten', prisma([(-41, 51), (4, 51), (4, 55), (-1, 58.5), (-36, 58.5), (-41, 56)], 'x', -13, 13), 'polymer', 1, 3)
    r = objekt('schlitten', prisma([(-16, 57), (16, 57), (16.8, 60), (16.8, 78), (12.5, 83), (-12.5, 83), (-16.8, 78), (-16.8, 60)], 'y', -13, -3), 'polymer', 1, 3)
    ausschneiden(r, [prisma([(-13, 60), (13, 60), (13.6, 62), (13.6, 76.6), (11, 79.8), (-11, 79.8), (-13.6, 76.6), (-13.6, 62)], 'y', -30, 30)])
    objekt('schlitten', kasten(-7, 7, -34, -22, 58, 60.4), 'gummi', .7)
    objekt('schlitten', drehkoerper([(4.5, 0), (4.5, 1.6), (3.8, 2.4)], 24, 'z', (-0, -28, 59.5)), 'stahl')
    schraube('schlitten', 12.8, -30, 54.6, 1.9); schraube('schlitten', -12.8, -30, 54.6, 1.9)
    # Rückplatte mit Munitionsanzeige (Anzeige selbst zeichnet das Spiel)
    rp = objekt('schlitten', prisma([(-11, 25.5), (11, 25.5), (11.8, 27), (11.8, 43.5), (8, 50), (-8, 50), (-11.8, 43.5), (-11.8, 27)], 'y', -47.5, -43), 'polymer', .9, 3)
    ausschneiden(rp, [kasten(-9, 9, -50, -46.3, 29, 43)])
    # Rahmen
    ra = objekt('rahmen', prisma([(-46, 24), (134, 24), (134, 15), (128, 9), (72, 9), (66, 12), (24, 12), (20, 4), (-24, 4), (-38, 14), (-47, 18)], 'x', -12, 12), 'polymer', 1.2, 3)
    ausschneiden(ra, [kasten(-20, 20, y, y + 5, 5, 11.6) for y in (84, 95, 106, 117)] + [kasten(x, x + 3, 34, 70, 17, 20) for x in (-13.4, 10.4)])
    griffstueck('rahmen', 'abzug')
    # Bedienteile
    objekt('rahmen', prisma([(-2, 17), (26, 17), (28, 20), (24, 23), (0, 23)], 'x', -14.6, -11), 'stahl', .7)
    objekt('rahmen', drehkoerper([(4.2, 0), (4.2, 3.4), (3.5, 4)], 24), 'stahl')
    for v in teile['rahmen'][-1].data.vertices:
        p, q, h = v.co; v.co = (-10.8 - h, 17 + p, -5 + q)
    teile['rahmen'][-1].data.flip_normals()
    objekt('rahmen', prisma([(-36, 15), (-18, 15), (-16, 19), (-22, 23), (-36, 22)], 'x', -14.8, 14.8), 'stahl', .8)
    # Lampe unter dem Lauf
    objekt('rahmen', prisma([(-10, -9), (10, -9), (13, -5), (13, 9), (-13, 9), (-13, -5)], 'y', 80, 122), 'polymer', 1.6, 3)
    objekt('rahmen', drehkoerper([(9.6, 118), (9.6, 130), (10.4, 131), (10.4, 136), (9.4, 137), (8.2, 137), (7.4, 131)], 36, 'y', (0, 0, -.5)), 'stahl')
    objekt('rahmen', drehkoerper([(8, 131), (8, 132.4), (5, 133.4)], 30, 'y', (0, 0, -.5)), 'glas')
    for x in (-1, 1):
        objekt('rahmen', kasten(min(x * 12.6, x * 14), max(x * 12.6, x * 14), 88, 112, -2.5, 2.5), 'orange', .4)
    objekt('rahmen', kasten(-14.2, -12.6, 89, 93, 4, 6.4), 'leuchtgruen')


def magazin():
    m = objekt('magazin', prisma([(-8.2, -33), (8.2, -33), (8.2, -4), (-8.2, -4)], 'z', -92, -10), 'stahl', 1, 3)
    for v in m.data.vertices:                           # Neigung des Griffs
        v.co.y += (v.co.z + 86) * .17
    ausschneiden(m, [prisma(kreis(-20 + (z + 86) * .17, z, 2.2, 16), 'x', x * 7.6, x * 12) for z in (-72, -60, -48, -36, -24) for x in (-1, 1)])
    objekt('magazin', prisma([(6, -90), (6, -97), (2, -100), (-46, -100), (-48, -97), (-47, -90)], 'x', -13.4, 13.4), 'gummi', 1.8, 3)
    objekt('magazin', kasten(-10, 10, -46, 3, -92.2, -90), 'orange', .4)
    for z in (-7,):
        objekt('magazin', drehkoerper([(4.4, -28), (4.4, -14), (3.6, -10), (1.6, -6)], 24, 'y', (0, 6, z)), 'messing')


def huelse():
    objekt('huelse', drehkoerper([(3.9, -9.5), (4.7, -9), (4.7, -8), (4.1, -7.6), (4.1, -7), (4.7, -6.4), (4.7, 9.5), (4.0, 9.5), (3.9, -6)], 16, 'y'), 'messing')


# ---------- Granate (stehend, Ursprung in der Mitte) ----------
def granate():
    objekt('granate', drehkoerper([(16, -45), (21, -44), (23.5, -41), (23.5, -36), (21.5, -35), (21.5, 28), (23.5, 29), (23.5, 34), (20, 39), (13, 41), (12, 41)], 56), 'stahl')
    for ring in range(3):                               # Splitterkörper: Reihen heller Segmente
        for i in range(8):
            w = i / 8 * 2 * math.pi; d = .33; z0, z1 = -33 + ring * 21, -14.5 + ring * 21
            if ring == 1:
                z1 -= 4; z0 += 4
            pr = [(r * math.cos(w + k * d / 2 * 1.0), r * math.sin(w + k * d / 2)) for r, ks in ((20.5, (-2, -1, 0, 1, 2)), (26, (2, 1, 0, -1, -2))) for k in ks]
            objekt('granate', prisma(pr, 'z', z0, z1), 'weiss' if ring != 1 else 'orange', 1.1, 3)
    objekt('granate', drehkoerper([(22.6, -4 - 14.6), (22.6, -4 - 13.2)], 56, 'z', (0, 0, 5.6)), 'leuchtring')
    objekt('granate', drehkoerper([(22.6, 0), (22.6, 1.4)], 56, 'z', (0, 0, 7.2)), 'leuchtring')
    objekt('granate', drehkoerper([(12, 40), (12, 47), (9.5, 49), (9.5, 57), (8, 59)], 36), 'polymer')
    k = objekt('granate', kasten(-8, 8, -9, 14, 50, 62), 'stahl', 1.2, 3)
    # Bügel und Ring sind eigene Teile, sie fliegen beim Wurf weg
    objekt('buegel', prisma([(6, 63), (20, 63), (28, 55), (30.5, 40), (30.5, -14), (33, -22), (31.6, -23), (28.6, -15), (28.6, 39), (26.4, 53), (19, 60.6), (6, 60.6)], 'x', -6.5, 6.5), 'stahl', .5)
    bm = bmesh.new(); n, m = 40, 10; R, r = 12, 1.2; v = []
    for i in range(n):
        a = i / n * 2 * math.pi
        v.append([bm.verts.new((-24 + (R + r * math.cos(b)) * math.cos(a), 2 + r * math.sin(b), 56 + (R + r * math.cos(b)) * math.sin(a))) for b in [j / m * 2 * math.pi for j in range(m)]])
    for i in range(n):
        for j in range(m):
            bm.faces.new((v[i][j], v[(i + 1) % n][j], v[(i + 1) % n][(j + 1) % m], v[i][(j + 1) % m]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); objekt('stift', bm, 'stahl')
    st = objekt('stift', drehkoerper([(1.3, -13), (1.3, 11)], 12, 'y', (0, 0, 56)), 'stahl')
    for q in st.data.vertices:
        x, y, z = q.co; q.co = (y, x + 2, z)
    st.data.flip_normals()


# ---------- Handschuhe: weiche Formen aus Abstandsfeldern ----------
def kapsel(P, a, b, ra, rb):
    a, b = np.array(a, 'f4'), np.array(b, 'f4'); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1)
    return np.linalg.norm(P - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)


def weich(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)


def hand(teil, finger, ballen, arm, platten=(), naehte=()):
    """finger: Listen (x, y, z, r); ballen: Kapseln (a, b, ra, rb); arm: (Handgelenk, Ellbogen)"""
    pts = np.array([p[:3] for f in finger for p in f] + [q for b in ballen for q in b[:2]] + [arm[0]])
    v_ = np.array(arm[1], 'f4') - arm[0]; pts = np.vstack([pts, np.array(arm[0]) + v_ / np.linalg.norm(v_) * 30])
    lo, hi = pts.min(0) - 30, pts.max(0) + 30; h = 1.15
    ax = [np.arange(l, u, h, dtype='f4') for l, u in zip(lo, hi)]; P = np.stack(np.meshgrid(*ax, indexing='ij'), -1)
    d = None
    for a, b, ra, rb in ballen:
        k = kapsel(P, a, b, ra, rb); d = k if d is None else weich(d, k, 14)
    w, e = np.array(arm[0], 'f4'), np.array(arm[1], 'f4'); richt = (e - w) / np.linalg.norm(e - w)
    d = weich(d, kapsel(P, w - richt * 6, w + richt * 30, 25, 27), 16)
    f_ = None
    for f in finger:
        s = None
        for p, q in zip(f, f[1:]):
            k = kapsel(P, p[:3], q[:3], p[3], q[3]); s = k if s is None else weich(s, k, 3.5)
        for p in f[1:-1]:                               # Polster zwischen den Gelenken: leichte Falte am Gelenk
            r = np.linalg.norm(P - np.array(p[:3], 'f4'), axis=-1) - p[3]; s = s + .7 * np.exp(-(r + 1.) ** 2 / 9) * np.exp(-np.minimum(np.abs((P - np.array(p[:3], 'f4')) @ (np.array(q[:3]) - np.array(f[0][:3]))) / 60, 9) ** 2 / 4)
        d = weich(d, s, 5)
    for a, b, tief in naehte:                           # eingezogene Nähte: Kurve aus zwei Punkten auf der Oberfläche
        r = kapsel(P, a, b, 0, 0); d = d + tief * np.exp(-(r / 1.5) ** 2) * (d < 6)
    # Verstärkte Bündchen am Handgelenk
    s_ = (P - w) @ richt
    for q in (3, 8.5):
        d = d - .9 * np.exp(-((s_ - q) / 1.8) ** 4) * (np.linalg.norm(P - w - s_[..., None] * richt, axis=-1) < 45)
    v, t, n, _ = measure.marching_cubes(d, 0, spacing=(h,) * 3); v += lo
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in v]
    for a, b, c in t:
        try:
            bm.faces.new((vs[a], vs[c], vs[b]))
        except ValueError:
            pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = objekt(teil, bm, 'handschuh', 0, 0, 180); m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, 7000 / len(t)); anwenden(ob)
    # Manschette und Ärmel entlang des Unterarms
    from mathutils import Matrix, Vector
    z = Vector(richt.tolist()); x = Vector((0, 0, 1)).cross(z).normalized(); y = z.cross(x)
    M = Matrix((x, y, z)).transposed().to_4x4(); M.translation = Vector([float(q) for q in w])
    L = float(np.linalg.norm(e - w))
    def am_arm(bm, stoff, *a):
        bm.transform(M); return objekt(teil, bm, stoff, *a)
    am_arm(drehkoerper([(27, 14), (30, 13), (32, 15), (33.5, 34), (32.5, 38), (30, 39)], 40), 'polymer')
    am_arm(drehkoerper([(33, 20), (34.2, 21), (34.6, 26), (33.6, 27)], 40), 'orange')
    falten = [(29, 34)]
    for i in range(1, 44):
        s = 36 + (L - 36) * i / 43; falten.append((31.5 + 14 * i / 43 + 1.7 * math.sin(i * 1.5) * math.exp(-i / 16) + .8 * math.sin(i * 2.3 + 1), s))
    am_arm(drehkoerper(falten, 36), 'stoff', 0, 0, 180)
    # Schale auf dem Unterarm (Oberseite)
    for a0, a1, r, s0, s1, st in ((-.75, .75, 40, 48, 118, 'weiss'), (-.5, .5, 45, 124, 205, 'weiss')):
        pr = [(q * math.sin(a0 + (a1 - a0) * i / 10), q * -math.cos(a0 + (a1 - a0) * i / 10) * (-1 if y.z > 0 else 1)) for q, rr in ((r, range(11)), (r - 5, range(10, -1, -1))) for i in rr]
        am_arm(prisma(pr, 'z', s0, s1, 1.05, (0, 0)), st, 1.6, 3)
    # Panzerplatten auf Fingern und Handrücken: (Mitte, Richtung entlang, Normale, Länge, Breite, Dicke, Stoff)
    for c, l, n, la, br, di, st in platten:
        l, n = Vector(l).normalized(), Vector(n).normalized(); n = (n - l * n.dot(l)).normalized(); q = l.cross(n)
        bm = prisma([(-la / 2, -br * .36), (-la * .36, -br / 2), (la * .36, -br / 2), (la / 2, -br * .36), (la / 2, br * .36), (la * .36, br / 2), (-la * .36, br / 2), (-la / 2, br * .36)], 'z', -di, di * .5, .82, (0, 0))
        R = Matrix((l, q, n)).transposed().to_4x4(); R.translation = Vector(c) + n * (2.2 if di < 4 else 1); bm.transform(R)
        if R.determinant() < 0:
            bmesh.ops.reverse_faces(bm, faces=bm.faces)
        objekt(teil, bm, st, .9, 3)


def haende():
    # Rechts: umfasst den Griff, Zeigefinger am Abzug
    f = []; pl = []
    for i, (z, dy, r) in enumerate(((-17, 0, 9.2), (-37, -4, 9), (-55, -9, 8.2))):
        f.append([(31, -28 + dy, z + 6, r + 1.5), (29, 8 + dy, z + 1, r), (15, 30 + dy, z - 1, r - .4), (-10, 30 + dy, z - 1, r - .8), (-22, 12 + dy, z, r - 1.6)])
        pl.append(((38.4, -9 + dy, z + 3.6), (0, 1, -.12), (1, .06, 0), 21, 13.5, 2.6, 'polymer'))
        pl.append(((28.5, 27 + dy, z), (-.62, .78, 0), (.78, .62, 0), 15, 12.5, 2.2, 'polymer'))
    f.append([(31, -26, 10, 10.6), (27, 12, 6, 9.3), (17, 35, 0, 8.4), (3, 45, -3, 7.6)])
    pl.append(((36.4, -5, 9), (-.1, 1, -.1), (1, .1, .1), 24, 14, 2.6, 'polymer'))
    f.append([(6, -52, 4, 12), (-19, -34, 12, 10.6), (-23, 0, 11, 9.4), (-23, 22, 12, 8)])
    hand('hand_r', f, [((29, -34, 4), (24, -46, -52), 13, 13), ((18, -52, 0), (18, -60, -44), 15, 16), ((22, -58, -30), (30, -92, -58), 18, 23)],
         ((32, -98, -62), (112, -345, -215)),
         pl + [((41, -47, -20), (.1, .35, .9), (1, -.35, .1), 46, 30, 4, 'weiss'), ((41.4, -34, 4), (0, .3, 1), (1, -.2, .1), 14, 26, 3, 'orange'),
               ((-10, -51, 13), (-.85, .5, .2), (-.35, -.75, .7), 24, 15, 3, 'polymer'), ((-29, -22, 15), (-.1, 1, 0), (-.7, -.1, .75), 26, 13, 2.4, 'polymer'), ((-27.5, 12, 16), (0, 1, .04), (-.7, 0, .75), 17, 11, 2, 'orange'),
               ((23, -76, -14), (.15, -.55, -.8), (0, -.85, .55), 34, 26, 3, 'weiss')])
    # Links stützend: von vorn über die rechten Finger
    f = []; pl = []
    for i, (z, dy, r) in enumerate(((-19, 6, 9.2), (-38, 2, 9.2), (-56, -3, 9), (-73, -8, 8.2))):
        f.append([(-41, 6 + dy, z + 5, r + 1.5), (-33, 36 + dy, z + 2, r), (-8, 49 + dy, z, r - .4), (20, 45 + dy, z, r - .8), (40, 24 + dy, z + 1, r - 1.6)])
        pl.append(((-45.2, 23 + dy, z + 3.6), (.26, 1, -.1), (-1, .26, 0), 21, 13.5, 2.6, 'polymer')); pl.append(((-22.5, 51 + dy, z + 1), (.88, .46, 0), (-.46, .88, 0), 18, 12.5, 2.2, 'polymer'))
    f.append([(-36, -24, -14, 12), (-35, 6, 4, 10.4), (-26, 36, 9, 9.2), (-20, 56, 11, 8)])
    hand('hand_l', f, [((-42, 0, -14), (-42, -6, -66), 13, 13), ((-37, -20, -22), (-40, -26, -64), 14, 15), ((-42, -24, -46), (-56, -62, -66), 18, 23)],
         ((-60, -68, -70), (-205, -290, -210)),
         pl + [((-57.4, -14, -44), (.12, 1, .1), (-1, .25, 0), 34, 46, 4, 'weiss'), ((-56, 4, -40), (0, .1, 1), (-1, .1, 0), 44, 12, 3, 'orange'),
               ((-42.5, -9, .5), (.06, 1, .55), (-.75, -.35, .65), 24, 15, 3, 'polymer'), ((-37.5, 21, 14), (.28, 1, .16), (-.6, 0, .8), 26, 13, 2.4, 'polymer'), ((-27, 46, 17.5), (.3, 1, .1), (-.55, .1, .8), 15, 11, 2, 'orange'),
               ((-52, -46, -34), (-.4, -.8, -.4), (-.6, -.2, .8), 32, 26, 3, 'weiss')])
    # Links greifend (Granate, Magazin): Zylinder um den Ursprung, Achse z
    f = []; pl = []
    for i, z in enumerate((27, 9, -9, -26)):
        r = (9.2, 9.2, 9, 8.2)[i]; f.append([(-38 + abs(i - 1.2) * 2, -8, z, r + 1.5), (-29, 27, z, r), (0, 38, z - 1, r - .4), (28, 24, z - 1, r - .8), (33, 4, z, r - 1.6)])
        pl.append(((-42.5 + abs(i - 1.2), 14, z), (.25, 1, 0), (-1, .25, 0), 21, 13.5, 2.6, 'polymer')); pl.append(((-18, 40.5, z), (.93, .36, 0), (-.36, .93, 0), 18, 12.5, 2.2, 'polymer'))
    f.append([(-24, -38, 6, 12), (4, -42, 20, 10.6), (22, -30, 28, 9.4), (30, -15, 32, 8)])
    hand('hand_greif', f, [((-39, -12, 22), (-39, -14, -22), 13, 13), ((-34, -32, 12), (-34, -34, -18), 14, 15), ((-38, -36, -4), (-46, -74, -20), 18, 23)],
         ((-48, -80, -23), (-120, -320, -150)),
         pl + [((-53, -28, 0), (.1, 1, .1), (-1, .2, 0), 34, 46, 4, 'weiss'), ((-51.6, -9, 0), (0, .1, 1), (-1, .1, 0), 44, 12, 3, 'orange')])


def hand_offen():
    """Rechte Hand mit langem Ärmel, flach ausgestreckt: Finger nach +y, Handfläche nach unten, Handgelenk im Ursprung.
    Das Spiel biegt sie über Knochen (spiele/raumstation/haende.js), die linke Hand ist das Spiegelbild. Gelenke stehen auch dort."""
    f = []; pl = []
    for x, y, r, l, sp in ((-31, 92, 9.2, (42, 25, 19), -.07), (-10, 96, 9.3, (46, 28, 20), -.02), (11, 92, 9.1, (43, 26, 19), .03), (31, 83, 8.3, (34, 20, 17), .09)):
        q = [(x, y)]
        for d in l:
            q.append((q[-1][0] + d * math.sin(sp), q[-1][1] + d * math.cos(sp)))
        f.append([(*q[0], 0, r + 1.5), (*q[1], 0, r), (*q[2], 0, r - .5), (*q[3], -.5, r - 1.3)]); ri = (math.sin(sp), math.cos(sp), 0)
        pl.append((((q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2 + 3, r + .4), ri, (0, 0, 1), 23, 13.5, 2.6, 'polymer'))
        pl.append((((q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2 + 1, r - .3), ri, (0, 0, 1), 16, 12.5, 2.2, 'polymer'))
    f.append([(-27, 30, -8, 13), (-50, 58, -13, 10.8), (-61, 85, -14, 9.5), (-67, 107, -14, 8)])
    pl.append(((-57, 72, -3.4), (-.38, .92, 0), (-.25, -.1, 1), 23, 14, 2.4, 'polymer')); pl.append(((-39, 44, 1.5), (-.62, .76, 0), (-.35, -.1, 1), 24, 15, 3, 'polymer'))
    hand('hand_offen', f, [((-28, 86, 0), (-17, 22, -2), 12.5, 14), ((-9, 88, 0), (-5, 20, -2), 12.5, 15), ((11, 86, 0), (7, 20, -2), 12.5, 15), ((29, 78, -1), (17, 22, -3), 12, 14), ((0, 30, -2), (0, -4, 0), 21, 23), ((-24, 34, -10), (-12, 14, -6), 15, 16)],
         ((0, -8, 0), (0, -640, 0)),
         pl + [((0, 56, 13.6), (0, 1, .02), (0, 0, 1), 44, 52, 4, 'weiss'), ((0, 87, 13), (1, 0, 0), (0, .1, 1), 62, 11, 3, 'orange')])


def fertig(ob):
    """Fase, Glättung und Dreiecke anwenden"""
    if ob['fase']:
        m = ob.modifiers.new('f', 'BEVEL'); m.width = ob['fase']; m.segments = ob['seg']; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(28); m.use_clamp_overlap = True; m.harden_normals = False; m.miter_outer = 'MITER_ARC'
        m = ob.modifiers.new('w', 'WEIGHTED_NORMAL'); m.keep_sharp = True; m.weight = 90
    ob.data.polygons.foreach_set('use_smooth', [True] * len(ob.data.polygons))
    if ob['glatt'] < 180:
        ob.data.set_sharp_from_angle(angle=math.radians(ob['glatt'] if not ob['fase'] else 80))
    anwenden(ob)
