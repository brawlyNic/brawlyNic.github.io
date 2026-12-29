"""Bäckt Pistole, Granate und Handschuhe: python waffen.py <Zielordner> [Texturgröße] [Samples]
NUR=hand (oder waffe, geo) bäckt nur diese Texturen neu, die Geometrie entsteht immer.
SATZ=griff bäckt die bewegliche Hand für Aufgaben (haende.js) in griff.bin und griff_*.webp, 1024 und 24 Samples reichen.
SATZ=wache bäckt Impulsgewehr und Schienengewehr (waffen_wache_modell.py) in wache.bin und wache_*.webp, 1024 reicht.
SATZ=planet bäckt die Waffen des Planeten (waffen_planet_modell.py) in planet.bin und planet_*.webp, die Hände gehören zum ersten Satz.
Ergebnis: waffen.bin (Geometrie), waffe_*.webp und hand_*.webp mit f = Farbe, m = Verdeckung/Rauheit/Metall, n = Normalen.
Braucht wie backen.py Python mit bpy, dazu scikit-image."""
import gzip
import json
import math
import os
import sys
import tempfile
import bpy
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import waffen_modell as W
import waffen_planet_modell as P
import waffen_wache_modell as WM

AUS = sys.argv[1]; GR = int(sys.argv[2]) if len(sys.argv) > 2 else 2048; SA = int(sys.argv[3]) if len(sys.argv) > 3 else 24
bpy.ops.wm.read_factory_settings(use_empty=True)
SATZ = os.environ.get('SATZ'); WACHE = SATZ == 'wache'; PLANET = SATZ == 'planet' or WACHE
if WACHE:
    WM.alles()
elif PLANET:
    P.alles()
elif SATZ == 'griff':
    W.hand_offen()
else:
    W.pistole(); W.magazin(); W.huelse(); W.granate(); W.haende()
TMP = tempfile.mkdtemp()

# Farbe, Rauheit, Metall, Abrieb (Stärke), Farbe darunter, Körnung (Tiefe mm, Größe mm)
STOFFE = {
    'stahl': ((.055, .06, .066), .40, 1, .9, (.42, .42, .41), .012, .5),
    'blank': ((.42, .42, .41), .24, 1, 0, (.5, .5, .5), .006, .5),
    'weiss': ((.50, .51, .49), .46, 0, 1., (.13, .135, .14), .02, .7),
    'orange': ((.62, .105, .012), .5, 0, .9, (.13, .13, .135), .02, .7),
    'oliv': ((.125, .150, .085), .52, 0, 1., (.10, .105, .11), .03, .7), 'rot': ((.46, .022, .014), .45, 0, .8, (.10, .10, .105), .02, .7),
    'polymer': ((.030, .033, .038), .58, 0, .45, (.11, .115, .12), .05, .8),
    'griff': ((.017, .018, .020), .82, 0, .3, (.06, .06, .06), .35, 2.2),
    'gummi': ((.014, .014, .015), .9, 0, .2, (.05, .05, .05), .06, .9),
    'messing': ((.62, .40, .13), .26, 1, 0, (.6, .4, .13), .01, .6),
    'handschuh': ((.040, .045, .053), .78, 0, .25, (.10, .105, .11), .16, 1.7),
    'stoff': ((.125, .135, .145), .92, 0, .2, (.2, .2, .2), .28, 2.0),
    'glas': ((.6, .7, .8), .06, 0, 0, (1, 1, 1), 0, 1),
    'leuchtgruen': ((.10, 1., .45), .4, 0, 0, (1, 1, 1), 0, 1), 'leuchtring': ((1., .16, .03), .4, 0, 0, (1, 1, 1), 0, 1),
    'leuchtkalt': ((.12, .62, 1.), .4, 0, 0, (1, 1, 1), 0, 1),
}

if PLANET:                                              # die großen Flächen sieht man von oben im Schatten: etwas heller
    STOFFE['polymer'] = ((.062, .068, .078), *STOFFE['polymer'][1:]); STOFFE['stahl'] = ((.105, .112, .122), *STOFFE['stahl'][1:])

# Beschriftung der hellen Schalen
def schrift(g):
    return ImageFont.truetype(os.path.join(TMP, 'saira.ttf'), g)
from fontTools.ttLib import TTFont
f = TTFont(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../schrift/saira-condensed.woff2')); f.flavor = None; f.save(os.path.join(TMP, 'saira.ttf'))
def schild(name, breite, hoehe, *worte, balken=None):
    """Beschriftung in Grau, 20 Punkte je mm. worte: (x, y, Text, Größe, Helligkeit)"""
    b = Image.new('L', (breite * 20, hoehe * 20), 0); z = ImageDraw.Draw(b)
    for x, y, t, g, h in worte:
        z.text((x, y), t, font=schrift(g), fill=h, anchor='lm')
    if balken:
        z.rectangle(balken, fill=190)
    b.save(os.path.join(TMP, name + '.png')); q = bpy.data.images.load(os.path.join(TMP, name + '.png')); q.colorspace_settings.name = 'Non-Color'; return q
# Stoff: Bild, dann y und z der unteren hinteren Ecke, Breite, Höhe in mm
SCHILDER = {
    'weiss_bo': (schild('bo', 90, 16, (60, 160, 'BOLZEN 12', 190, 255), (980, 110, 'LUMEN  BERGUNG', 84, 200), (980, 212, 'MAX. 240 BAR', 84, 200), balken=(900, 70, 916, 250)), -36, 24, 90, 16),
    'weiss_br': (schild('br', 100, 24, (60, 170, 'BRENNER', 210, 255), (60, 350, 'LUMEN  BERGUNG', 90, 200), (960, 350, 'HEISS', 90, 255), balken=(60, 262, 1300, 272)), -34, 28, 100, 24),
    'weiss_sc': (schild('sc', 100, 24, (60, 170, 'ECHOLOT 3', 200, 255), (60, 350, 'LUMEN  VERMESSUNG', 90, 200), balken=(60, 262, 1300, 272)), 0, 26, 100, 24),
} if SATZ == 'planet' else {
    'oliv_sa': (schild('sa', 100, 20, (60, 130, 'IMPULS 30', 190, 230), (60, 300, 'WACHE NYX', 90, 180), balken=(60, 216, 1100, 224)), -44, 24, 100, 20),
    'oliv_si': (schild('si', 110, 26, (60, 170, 'SCHIENE', 220, 230), (60, 370, 'WACHE NYX', 100, 180), (900, 370, 'NICHT FÜR INNENRÄUME', 80, 200), balken=(60, 276, 1500, 286)), -40, 24, 110, 26),
} if WACHE else {'weiss': (schild('waffe', 94, 16, (1180, 114, 'KESTREL 9', 84, 255), (620, 116, 'EREBOS  C-07', 66, 190), balken=(1090, 82, 1104, 150)), 2, 27, 94, 16)}


def material(name, ziel):
    """Ein Material mit drei möglichen Ausgängen: Farbe und Werte als Emission, Normale über den BSDF"""
    voll, name = name, name.split('_')[0]; farbe, rau, met, ab, unter, tiefe, gr = STOFFE[name]
    m = bpy.data.materials.new(voll); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; K = nt.links.new
    def rech(op, *e, klemm=False):
        n = N('ShaderNodeMath'); n.operation = op; n.use_clamp = klemm
        for i, w in enumerate(e):
            if isinstance(w, (int, float)):
                n.inputs[i].default_value = w
            else:
                K(w, n.inputs[i])
        return n.outputs[0]
    def stufe(x, a, b):
        return rech('MULTIPLY_ADD', x, 1 / (b - a), -a / (b - a), klemm=True)
    def misch(t, a, b):
        n = N('ShaderNodeMix'); n.data_type = 'RGBA'; K(t, n.inputs[0]) if not isinstance(t, float) else setattr(n.inputs[0], 'default_value', t)
        for s, w in ((6, a), (7, b)):
            if isinstance(w, tuple):
                n.inputs[s].default_value = (*w, 1)
            else:
                K(w, n.inputs[s])
        return n.outputs[2]
    ort = N('ShaderNodeTexCoord').outputs['Object']
    def rauschen(groesse, stufen=4., dehnung=None):
        n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1 / groesse; n.inputs['Detail'].default_value = stufen; v = ort
        if dehnung:
            p = N('ShaderNodeVectorMath'); p.operation = 'MULTIPLY'; p.inputs[1].default_value = dehnung; K(ort, p.inputs[0]); v = p.outputs[0]
        K(v, n.inputs['Vector']); return n.outputs[0]
    # Kante: Normale über 1,2 mm gemittelt gegen echte Normale
    fase = N('ShaderNodeBevel'); fase.samples = 6; fase.inputs[0].default_value = 1.3; geo = N('ShaderNodeNewGeometry'); punkt = N('ShaderNodeVectorMath'); punkt.operation = 'DOT_PRODUCT'
    K(fase.outputs[0], punkt.inputs[0]); K(geo.outputs['Normal'], punkt.inputs[1]); kante = stufe(rech('SUBTRACT', 1., punkt.outputs['Value']), .015, .16)
    ao = N('ShaderNodeAmbientOcclusion'); ao.samples = 8; ao.inputs['Distance'].default_value = 26; offen = ao.outputs['AO']
    fleck, kratz = rauschen(9), rauschen(2.2, 3., (1, .12, 1)); grob = rauschen(26, 5.)
    abrieb = rech('MULTIPLY', stufe(rech('ADD', rech('MULTIPLY', kante, .55), rech('MULTIPLY', fleck, .75)), .60, .72), ab, klemm=True)
    if name in ('stahl', 'weiss', 'orange', 'oliv', 'rot'):            # feine Kratzer auf den Flächen
        abrieb = rech('MAXIMUM', abrieb, rech('MULTIPLY', stufe(kratz, .70, .76), .55))
    schmutz = rech('MULTIPLY', rech('MAXIMUM', stufe(offen, .75, .25), stufe(grob, .52, .75)), .5 if name in ('weiss', 'orange', 'stoff') else .3)
    dunkel = tuple(q * w for q, w in zip(farbe, (.32, .29, .25)))
    hell = misch(rech('MULTIPLY', grob, 1.), tuple(q * .78 for q in farbe), tuple(min(q * 1.22, 1) for q in farbe))
    c = misch(abrieb, misch(schmutz, hell, dunkel), unter)
    if voll in SCHILDER and ziel != 'hand':
        bild_schild, y0, z0, breite, hoch = SCHILDER[voll]
        t = N('ShaderNodeSeparateXYZ'); K(ort, t.inputs[0]); x, y, h = t.outputs
        rechts = rech('GREATER_THAN', x, 0.); u = rech('MULTIPLY_ADD', y, 1 / breite, -y0 / breite)
        ul = rech('SUBTRACT', 1. if PLANET else 1.05, u)  # linke Seite: Schrift läuft andersherum und rückt mit
        u = rech('ADD', rech('MULTIPLY', rechts, rech('ADD', u, 0. if PLANET else .02)), rech('MULTIPLY', rech('SUBTRACT', 1., rechts), ul))
        cb = N('ShaderNodeCombineXYZ'); K(u, cb.inputs[0]); K(rech('MULTIPLY_ADD', h, 1 / hoch, -z0 / hoch), cb.inputs[1])
        b = N('ShaderNodeTexImage'); b.image = bild_schild; b.extension = 'CLIP'; K(cb.outputs[0], b.inputs[0])
        c = misch(rech('MULTIPLY', b.outputs[0], rech('SUBTRACT', .92, abrieb, klemm=True)), c, (.02, .021, .023))
    if name.startswith('leucht') or name == 'glas':
        c = misch(0., farbe, farbe); schmutz = 0.; abrieb = 0.
    r = rech('ADD', rech('MULTIPLY_ADD', rech('SUBTRACT', fleck, .5), .30, rau), rech('MULTIPLY', schmutz, .25))
    r = rech('MULTIPLY_ADD', abrieb, .36 - rau if ab else 0., r, klemm=True) if ab else r
    mt = rech('MAXIMUM', float(met), rech('MULTIPLY', abrieb, .8 if name in ('stahl', 'weiss', 'orange') else 0.))
    werte = N('ShaderNodeCombineColor'); K(offen, werte.inputs[0]); K(r, werte.inputs[1]); K(mt, werte.inputs[2])
    # Oberflächenstruktur
    bu = N('ShaderNodeBump'); bu.inputs['Strength'].default_value = 1; bu.inputs['Distance'].default_value = 1
    if name == 'griff':
        v = N('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = 1 / gr; v.inputs['Randomness'].default_value = .25; K(ort, v.inputs['Vector']); hoehe = stufe(v.outputs[0], .04, .22)
    elif name == 'stoff':
        t = N('ShaderNodeSeparateXYZ'); K(ort, t.inputs[0]); hoehe = rech('MULTIPLY_ADD', rech('SINE', rech('MULTIPLY', rech('ADD', t.outputs[1], t.outputs[2]), 2 * math.pi / gr)), .5, rauschen(1.4))
    else:
        hoehe = rauschen(gr, 2.)
    hoehe = rech('MULTIPLY', hoehe, tiefe * (1 if name != 'handschuh' else 1.3))
    if name == 'handschuh':                             # Falten im Material
        hoehe = rech('ADD', hoehe, rech('MULTIPLY', rauschen(7, 2.), 1.5))
    hoehe = rech('SUBTRACT', hoehe, rech('MULTIPLY', abrieb, .05)); K(hoehe, bu.inputs['Height'])
    aus = N('ShaderNodeOutputMaterial'); em = N('ShaderNodeEmission'); bs = N('ShaderNodeBsdfDiffuse'); K(bu.outputs[0], bs.inputs['Normal'])
    bi = N('ShaderNodeTexImage'); nt.nodes.active = bi
    def schalte(was, bild):
        bi.image = bild; nt.nodes.active = bi
        if was == 'n':
            K(bs.outputs[0], aus.inputs[0])
        else:
            K(c if was == 'f' else werte.outputs[0], em.inputs[0]); K(em.outputs[0], aus.inputs[0])
    return m, schalte


sz = bpy.context.scene; sz.render.engine = 'CYCLES'; sz.cycles.device = 'CPU'; sz.cycles.samples = SA; sz.cycles.use_denoising = False
sz.render.bake.margin = max(4, GR // 256); sz.render.bake.use_selected_to_active = False
ATLAS = {'waffe': ['schlitten', 'rahmen', 'abzug', 'magazin', 'huelse', 'granate', 'buegel', 'stift'], 'hand': ['hand_r', 'hand_l', 'hand_greif']}
NEBEN = {'magazin': (300, 0, 0), 'huelse': (0, 0, 300), 'granate': (0, 0, -900), 'buegel': (0, 0, -900), 'stift': (0, 0, -900), 'hand_greif': (0, 2000, 0)}
if PLANET:                                              # weit auseinander, damit sich nichts verdeckt. Bewegliche Teile stehen für sich
    ATLAS = {SATZ: list(W.teile)}; NEBEN = {t: ({'bo': 0, 'br': 1500, 'sc': 3000, 'si': 1500}.get(t[:2], 0), 0, 0) for t in W.teile}
    NEBEN.update(sa_block=(0, 1500, 0), si_magazin=(1500, 1500, 0), si_oben=(1500, 0, 1500), si_unten=(1500, 0, -1500))
    NEBEN.update(bolzen=(0, 0, 1500), bo_halter=(0, 1500, 0), br_flasche=(1500, 1500, 0), sc_zelle=(3000, 1500, 0))
if SATZ == 'griff':
    ATLAS = {'griff': ['hand_offen']}
for t, obs in W.teile.items():
    for o in obs:
        W.fertig(o); o.location = NEBEN.get(t, (0, 0, 0))
teile = []; daten = bytearray()


def lege(a):
    while len(daten) % 4:
        daten.append(0)
    o = len(daten); daten.extend(a.tobytes()); return o


for atlas, namen in ATLAS.items():
    obs = [o for t in namen for o in W.teile[t]]; mats = {}
    for o in obs:
        st = o['stoff']; mats.setdefault(st, material(st, atlas)); o.data.materials.clear(); o.data.materials.append(mats[st][0])
        for u in list(o.data.uv_layers):
            o.data.uv_layers.remove(u)
        o.data.uv_layers.new(name='uv')
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=0, area_weight=.6)
    bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode='OBJECT')               # Ärmel und Leuchtringe sieht man kaum: weniger Platz
    for o in obs:
        k = {'stoff': .5, 'leuchtring': .15}.get(o['stoff'], 1)
        if k < 1:
            q = np.empty(len(o.data.loops) * 2, 'f4'); o.data.uv_layers[0].uv.foreach_get('vector', q); o.data.uv_layers[0].uv.foreach_set('vector', q * k)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, margin=.0022, margin_method='FRACTION', shape_method='CONCAVE' if GR > 1100 else 'AABB')
    bpy.ops.object.mode_set(mode='OBJECT')
    # Die zweite Hand darf bei der ersten keinen Schatten werfen
    for was in 'fmn' if os.environ.get('NUR', atlas) == atlas else '':
        b = bpy.data.images.new(atlas + was, GR, GR, float_buffer=True); b.colorspace_settings.name = 'Non-Color'
        for _, s in mats.values():
            s(was, b)
        for t in ('hand_l',):
            for o in W.teile.get(t, ()):
                o.hide_render = atlas == 'waffe'
        bpy.ops.object.bake(type='NORMAL' if was == 'n' else 'EMIT', use_clear=True)
        a = np.empty(GR * GR * 4, 'f4'); b.pixels.foreach_get(a); a = np.clip(a.reshape(GR, GR, 4)[::-1, :, :3], 0, 1)
        if was == 'f':
            a = a ** (1 / 2.2)
        im = Image.fromarray((a * 255 + .5).astype('u1'))
        if was == 'm' and GR > 1024:
            im = im.resize((GR // 2, GR // 2), Image.BOX)
        im.save(f'{AUS}/{atlas}_{was}.webp', quality=84 if was != 'n' else 88, method=6); print(atlas, was, os.path.getsize(f'{AUS}/{atlas}_{was}.webp') // 1024, 'KB', flush=True)
    for t in namen:
        c = [[], [], [], []]
        for o in W.teile[t]:
            me = o.data; me.calc_loop_triangles(); n = len(me.loop_triangles); l = np.empty(n * 3, 'i4'); me.loop_triangles.foreach_get('loops', l); v = np.empty(n * 3, 'i4'); me.loop_triangles.foreach_get('vertices', v)
            co = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', co); no = np.empty(len(me.loops) * 3, 'f4'); me.corner_normals.foreach_get('vector', no); uv = np.empty(len(me.loops) * 2, 'f4'); me.uv_layers[0].uv.foreach_get('vector', uv)
            p, q = co.reshape(-1, 3)[v], no.reshape(-1, 3)[l]
            c[0].append(np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1)); c[1].append(np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1)); c[2].append(uv.reshape(-1, 2)[l] * [1, -1] + [0, 1])
            c[3].append(np.full(n * 3, {'leuchtgruen': 255, 'leuchtkalt': 170, 'leuchtring': 128}.get(o['stoff'], 0) if SATZ != 'griff' else 0 if o['stoff'] in ('handschuh', 'stoff') else 1 + W.teile[t].index(o)))      # Hand: starre Platten durchgezählt
        c = [np.concatenate(x) for x in c]; roh = np.zeros(len(c[0]), np.dtype([('position', 'i2', 4), ('normal', 'i2', 4), ('uv', 'u2', 2)]))
        roh['position'][:, :3] = np.round(c[0] / (1000 if SATZ == 'griff' else 500) * 32767); roh['position'][:, 3] = np.round(c[3] / 255 * 32767); roh['normal'][:, :3] = np.round(c[1] * 32767); roh['uv'] = np.round(np.clip(c[2], 0, 1) * 65535)
        _, erst, inv = np.unique(roh.view(np.dtype((np.void, roh.dtype.itemsize))), return_index=True, return_inverse=True)
        ordn = np.argsort(erst); rang = np.empty_like(ordn); rang[ordn] = np.arange(len(ordn)); idx = rang[inv.ravel()].astype('i8'); g = roh[erst[ordn]]
        teile.append(dict(name=t, stoff=atlas, ecken=len(g), anzahl=len(idx), index=lege(np.diff(idx, prepend=0).astype('i4')), felder={f: lege(np.ascontiguousarray(g[f])) for f in g.dtype.names}))
        print(t, len(g), 'Ecken', len(idx) // 3, 'Dreiecke')
while len(daten) % 4:
    daten.append(0)
kopf = json.dumps(dict(teile=teile)).encode(); kopf += b' ' * (-len(kopf) % 4)
name = {'planet': 'planet.bin', 'wache': 'wache.bin', 'griff': 'griff.bin'}.get(SATZ, 'waffen.bin')
z = gzip.compress(len(kopf).to_bytes(4, 'little') + kopf + bytes(daten), 9); open(f'{AUS}/{name}', 'wb').write(z); print(name, len(z) // 1024, 'KB')
