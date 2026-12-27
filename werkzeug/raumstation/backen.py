"""Berechnet das Licht mit Blender (Cycles) vor: python backen.py <Ausgabeordner> [Größe] [Samples]
Ergebnis: licht0.npy (festes Licht) und licht1.npy (flackernde Lampe), Strahldichte je Texel."""
import os
import sys
import time
import numpy as np
import bpy
import geo
import raum

AUS = sys.argv[1]; GR = int(sys.argv[2]) if len(sys.argv) > 2 else 3072; SAMPLES = int(sys.argv[3]) if len(sys.argv) > 3 else 256
raum.aufbauen()
print('Texel je Meter', geo.packe(GR))
lin = lambda c: tuple(np.where(np.array(c) <= .04045, np.array(c) / 12.92, ((np.array(c) + .055) / 1.055) ** 2.4))

bpy.ops.wm.read_factory_settings(use_empty=True)
sz = bpy.context.scene
sz.render.engine = 'CYCLES'
cy = sz.cycles
cy.device = 'CPU'; cy.samples = SAMPLES; cy.use_adaptive_sampling = False
cy.max_bounces = 6; cy.diffuse_bounces = 6; cy.sample_clamp_indirect = 6; cy.use_light_tree = True
sz.world = bpy.data.worlds.new('w'); sz.world.color = (0, 0, 0)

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
    f[i:i + m, :3] = np.minimum(c * (.8 if k['met'] > .5 else 1) + (.06 if k['met'] > .5 else 0), .85); i += m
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


sonne = licht('SUN', 'sonne', (0, 0, 0), raum.SONNE, energy=19, color=(1, .93, .84), angle=.02)
planet = licht('AREA', 'planet', (0, 2.6, -9.75), (0, 2.2, 0), shape='RECTANGLE', size=9.6, size_y=3.2, energy=1500, color=(.42, .68, 1))

ob.select_set(True); bpy.context.view_layer.objects.active = ob


def entrauschen(p):
    """Intel Open Image Denoise über den Compositor-Knoten"""
    q = bpy.data.images.new('roh', GR, GR, float_buffer=True); q.pixels.foreach_set(p.ravel())
    pfad = os.path.join(AUS, 'roh.exr'); q.file_format = 'OPEN_EXR'; q.filepath_raw = pfad; q.save()
    return pfad


for g in (0, 1):
    cy.samples = SAMPLES if g == 0 else max(8, SAMPLES // 3)
    t = time.time()
    for e, s in strahler:
        e.inputs[1].default_value = s[1] if s[2] == g else 0
    sonne.hide_render = planet.hide_render = g != 0
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=2, margin_type='EXTEND', use_clear=True, uv_layer='lm')
    p = np.empty(GR * GR * 4, 'f4'); bild.pixels.foreach_get(p); p = p.reshape(GR, GR, 4)[::-1]
    np.save(os.path.join(AUS, f'licht{g}.npy'), p.astype('f2'))
    print('Licht', g, round(time.time() - t), 's', 'Mittel', p[..., :3].mean((0, 1)), flush=True)
