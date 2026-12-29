"""Berechnet das Licht eines Raums mit Blender (Cycles) vor: python backen.py <Raum> <Ausgabeordner> [Größe] [Samples]
Ergebnis: licht0.npy (festes Licht), licht1.npy (flackernde Gruppe), proben.npy (Licht im freien Raum für bewegliche Dinge).
NUR_PROBEN=1 lässt die beiden Lightmaps aus."""
import os
import sys
import time
import numpy as np
import bpy
import geo
import pflanzen
from raumwahl import raum

AUS = sys.argv[2]; GR = int(sys.argv[3]) if len(sys.argv) > 3 else 3072; SAMPLES = int(sys.argv[4]) if len(sys.argv) > 4 else 28
raum.aufbauen()
for k in geo.karten:                            # sonst bricht erst export.py nach dem langen Backen ab
    assert k['st'].max() < 23.9, f"Karte länger als 24 m, bitte teilen: {k['farbe']} {k['kind']} Mitte {np.round(k['pos'].mean(0), 1)} Länge {k['st'].max():.1f}"
print('Texel je Meter', geo.packe(GR))
lin = lambda c: tuple(np.where(np.array(c) <= .04045, np.array(c) / 12.92, ((np.array(c) + .055) / 1.055) ** 2.4))

bpy.ops.wm.read_factory_settings(use_empty=True)
sz = bpy.context.scene
sz.render.engine = 'CYCLES'
cy = sz.cycles
cy.device = 'CPU'; cy.samples = SAMPLES; cy.use_adaptive_sampling = False
cy.max_bounces = 6; cy.diffuse_bounces = 6; cy.sample_clamp_indirect = 6; cy.use_light_tree = True
sz.world = bpy.data.worlds.new('w'); sz.world.color = (0, 0, 0); hg = None
if getattr(raum, 'HIMMEL', None):               # Tageslicht: [(Höhe von -1 bis 1, (r, g, b)), ...], linear
    sz.world.use_nodes = True; nt = sz.world.node_tree; hg = nt.nodes.get('Background') or nt.nodes.new('ShaderNodeBackground'); aus = nt.nodes.get('World Output') or nt.nodes.new('ShaderNodeOutputWorld'); nt.links.new(hg.outputs[0], aus.inputs[0])
    tc = nt.nodes.new('ShaderNodeTexCoord'); tr = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; ra = nt.nodes.new('ShaderNodeValToRGB'); el = ra.color_ramp.elements
    top = max(max(f) for _, f in raum.HIMMEL); hg.inputs[1].default_value = top
    while len(el) < len(raum.HIMMEL):
        el.new(.5)
    for e, (h, f) in zip(el, raum.HIMMEL):
        e.position = (h + 1) / 2; e.color = (*[c / top for c in f], 1)
    nt.links.new(tc.outputs['Generated'], tr.inputs[0]); nt.links.new(tr.outputs[2], mr.inputs[0]); nt.links.new(mr.outputs[0], ra.inputs[0]); nt.links.new(ra.outputs[0], hg.inputs[0])

ks = [k for k in geo.karten if k['bake']]
pos = np.concatenate([k['pos'] for k in ks]); lm = np.concatenate([k['lm'] for k in ks]).copy()
lm[:, 1] = 1 - lm[:, 1]                         # Bildzeile 0 ist oben
n = len(pos); me = bpy.data.meshes.new('raum')
me.vertices.add(n); me.vertices.foreach_set('co', np.stack([pos[:, 0], -pos[:, 2], pos[:, 1]], 1).astype('f4').ravel())
me.loops.add(n); me.loops.foreach_set('vertex_index', np.arange(n, dtype='i4'))
me.polygons.add(n // 3); me.polygons.foreach_set('loop_start', np.arange(0, n, 3, dtype='i4'))
uv = me.uv_layers.new(name='lm'); uv.uv.foreach_set('vector', lm.astype('f4').ravel())
fa = me.color_attributes.new('farbe', 'FLOAT_COLOR', 'CORNER')
f = np.ones((n, 4), 'f4'); i = 0
mats = {}; mi = []
for k in ks:
    m = len(k['pos']); c = np.array(lin(k['farbe']))
    f[i:i + m, :3] = np.minimum(c * (.8 if k['met'] > .5 else 1) + (.06 if k['met'] > .5 else 0), .85) if 'albedo' not in k else k['albedo']; i += m
    s = (k['farbe'], k['em'], k['grp']) if k['em'] else None
    mi += [mats.setdefault(s, len(mats))] * (m // 3)
fa.data.foreach_set('color', f.ravel())
me.polygons.foreach_set('material_index', np.array(mi, 'i4'))
me.update()
ob = bpy.data.objects.new('raum', me); sz.collection.objects.link(ob)
bild = bpy.data.images.new('lm', GR, GR, float_buffer=True, alpha=True)
strahler = []
for s in mats:
    mat = bpy.data.materials.new('m'); mat.use_nodes = True; nt = mat.node_tree; nt.nodes.clear()
    aus = nt.nodes.new('ShaderNodeOutputMaterial'); d = nt.nodes.new('ShaderNodeBsdfDiffuse')
    a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'farbe'; nt.links.new(a.outputs[0], d.inputs[0])
    if s:
        e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*lin(s[0]), 1); add = nt.nodes.new('ShaderNodeAddShader')
        nt.links.new(d.outputs[0], add.inputs[0]); nt.links.new(e.outputs[0], add.inputs[1]); nt.links.new(add.outputs[0], aus.inputs[0])
        strahler.append((e, s))
    else:
        nt.links.new(d.outputs[0], aus.inputs[0])
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bild; nt.nodes.active = t
    me.materials.append(mat)


def licht(art, name, ort, ziel, **w):
    from mathutils import Vector
    l = bpy.data.lights.new(name, art); o = bpy.data.objects.new(name, l); sz.collection.objects.link(o)
    b = lambda p: Vector((p[0], -p[2], p[1]))
    o.location = b(ort); o.rotation_euler = (b(ziel) - b(ort)).to_track_quat('-Z', 'Y').to_euler()
    for k, v in w.items():
        setattr(l, k, v)
    return o


lampen = [(licht(l['art'], f'lampe{i}', l['ort'], l['ziel'], **{k: v for k, v in l.items() if k not in ('art', 'ort', 'ziel', 'grp')}), l.get('grp', 0)) for i, l in enumerate(raum.LICHTER)]


# Blätter werfen Schatten und bekommen ihr Licht je Ecke
gruen = pflanzen.felder(); go = None
if gruen:
    P = gruen['pos'].copy(); m = (P[0::2] + P[1::2]) / 2; P[0::2] = m + (P[0::2] - m) * .7; P[1::2] = m + (P[1::2] - m) * .7      # Streifen sind breiter als das sichtbare Blatt
    q = gruen['vierecke']; gm = bpy.data.meshes.new('blatt'); gm.vertices.add(len(P)); gm.vertices.foreach_set('co', np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1).astype('f4').ravel())
    gm.loops.add(q.size); gm.loops.foreach_set('vertex_index', q.ravel()); gm.polygons.add(len(q)); gm.polygons.foreach_set('loop_start', np.arange(0, q.size, 4, dtype='i4')); gm.update()
    gc = gm.color_attributes.new('farbe', 'FLOAT_COLOR', 'POINT'); f = np.ones((len(P), 4), 'f4'); f[:, :3] = lin(gruen['farbe']); gc.data.foreach_set('color', f.ravel())
    gl = gm.color_attributes.new('licht', 'FLOAT_COLOR', 'POINT'); gm.color_attributes.active_color = gl
    mat = bpy.data.materials.new('blatt'); mat.use_nodes = True; nt = mat.node_tree; nt.nodes.clear(); aus = nt.nodes.new('ShaderNodeOutputMaterial'); d = nt.nodes.new('ShaderNodeBsdfDiffuse')
    a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'farbe'; nt.links.new(a.outputs[0], d.inputs[0]); nt.links.new(d.outputs[0], aus.inputs[0]); gm.materials.append(mat)
    go = bpy.data.objects.new('blatt', gm); sz.collection.objects.link(go)

ob.select_set(True); bpy.context.view_layer.objects.active = ob


for g in () if os.environ.get('NUR_PROBEN') else (0, 1):
    cy.samples = SAMPLES if g == 0 else max(8, SAMPLES // 3)
    t = time.time()
    if hg:                                      # der Himmel gehört zum festen Licht
        hg.inputs[1].default_value = 0 if g else top
    for e, s in strahler:
        e.inputs[1].default_value = s[1] if s[2] == g else 0
    for l, lg in lampen:
        l.hide_render = lg != g
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=2, margin_type='EXTEND', use_clear=True, uv_layer='lm')
    p = np.empty(GR * GR * 4, 'f4'); bild.pixels.foreach_get(p); p = p.reshape(GR, GR, 4)[::-1]
    np.save(os.path.join(AUS, f'licht{g}.npy'), p.astype('f2'))
    print('Licht', g, round(time.time() - t), 's', 'Mittel', p[..., :3].mean((0, 1)), flush=True)

# ---------- Lichtproben: winzige Würfel im freien Raum, für andere Flächen unsichtbar ----------
t = time.time(); x0, x1, z0, z1 = raum.GRENZEN; hoch = raum.SPIEGEL[1][1]
if hg:
    hg.inputs[1].default_value = top
von = np.array([x0 + .3, .35, z0 + .3]); bis = np.array([x1 - .3, max(1.6, hoch - .5), z1 - .3])
zahl = np.maximum(2, np.round((bis - von) / getattr(raum, 'PROBENRASTER', [1.5, 1.15, 1.5])).astype(int) + 1); schritt = (bis - von) / (zahl - 1)
gz, gy, gx = np.meshgrid(*[np.arange(zahl[i]) for i in (2, 1, 0)], indexing='ij')
mitte = von + np.stack([gx, gy, gz], -1).reshape(-1, 3) * schritt; N = len(mitte); S = 4; reihe = int(np.ceil(np.sqrt(N * 6))); PG = reihe * S
P = []; U = []; r = .02
for i, m in enumerate(mitte):
    for f, (ax, sg) in enumerate(((0, 1), (0, -1), (1, 1), (1, -1), (2, 1), (2, -1))):
        a, b = ((ax + 1) % 3, (ax + 2) % 3)[::sg]; o = np.zeros(3); o[ax] = sg * r; A = np.zeros(3); B = np.zeros(3); A[a] = r; B[b] = r
        P += [m + o - A - B, m + o + A - B, m + o + A + B, m + o - A + B]
        q = i * 6 + f; u, v = q % reihe, q // reihe; U += [(u, v), (u + 1, v), (u + 1, v + 1), (u, v + 1)]
P = np.array(P); U = np.array(U, float) / reihe; n = len(P); pm = bpy.data.meshes.new('proben')
pm.vertices.add(n); pm.vertices.foreach_set('co', np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1).astype('f4').ravel())
pm.loops.add(n); pm.loops.foreach_set('vertex_index', np.arange(n, dtype='i4')); pm.polygons.add(n // 4); pm.polygons.foreach_set('loop_start', np.arange(0, n, 4, dtype='i4'))
pm.uv_layers.new(name='lm').uv.foreach_set('vector', U.astype('f4').ravel()); pm.update()
po = bpy.data.objects.new('proben', pm); sz.collection.objects.link(po)
for a in ('visible_diffuse', 'visible_glossy', 'visible_shadow', 'visible_transmission', 'visible_volume_scatter'):
    setattr(po, a, False)
pb = bpy.data.images.new('proben', PG, PG, float_buffer=True, alpha=True); mat = bpy.data.materials.new('p'); mat.use_nodes = True; nt = mat.node_tree; nt.nodes.clear()
d = nt.nodes.new('ShaderNodeBsdfDiffuse'); aus = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(d.outputs[0], aus.inputs[0]); ti = nt.nodes.new('ShaderNodeTexImage'); ti.image = pb; nt.nodes.active = ti; pm.materials.append(mat)
for e, s in strahler:
    e.inputs[1].default_value = s[1] if s[2] < 2 else 0
for l, lg in lampen:
    l.hide_render = False
if go:
    ob.select_set(False); go.select_set(True); bpy.context.view_layer.objects.active = go; cy.samples = min(96, 3 * SAMPLES)
    po.hide_render = True
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS', use_clear=True); po.hide_render = False
    f = np.empty(len(gm.vertices) * 4, 'f4'); gl.data.foreach_get('color', f); np.save(os.path.join(AUS, 'blatt.npy'), f.reshape(-1, 4)[:, :3]); go.select_set(False)
    print('Blätter', len(gruen['vierecke']), 'Licht', f.reshape(-1, 4)[:, :3].mean(0), flush=True)
ob.select_set(False); po.select_set(True); bpy.context.view_layer.objects.active = po; cy.samples = min(96, 3 * SAMPLES)
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=0, use_clear=True, uv_layer='lm')
p = np.empty(PG * PG * 4, 'f4'); pb.pixels.foreach_get(p); p = p.reshape(reihe, S, reihe, S, 4).mean((1, 3))[..., :3].reshape(-1, 3)[:N * 6].reshape(N, 18)
# Proben in Möbeln und Wänden durch Nachbarn ersetzen
gut = np.ones(N, bool)
for k in geo.kollision:
    c, s = np.cos(k[4]), np.sin(k[4]); dx, dz = mitte[:, 0] - k[0], mitte[:, 2] - k[1]
    gut &= ~((abs(dx * c - dz * s) < k[2]) & (abs(dx * s + dz * c) < k[3]) & (mitte[:, 1] < k[5]))
if getattr(raum, 'GELAENDE', None):              # Proben unter dem Schnee zählen nicht
    gut &= mitte[:, 1] > raum.GELAENDE(mitte[:, 0], mitte[:, 2]) + .12
gut &= p.max(1) > 1e-5
for i in np.where(~gut)[0]:
    e = ((mitte[gut] - mitte[i]) ** 2).sum(1); q = np.argsort(e)[:4]; w = 1 / (e[q] + .01); p[i] = (p[gut][q] * w[:, None]).sum(0) / w.sum()
np.savez(os.path.join(AUS, 'proben.npz'), werte=p.astype('f4'), von=von, zahl=zahl, schritt=schritt)
print('Proben', N, 'davon brauchbar', gut.sum(), round(time.time() - t), 's', flush=True)
