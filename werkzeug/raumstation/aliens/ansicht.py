"""Lehmansicht eines Körpers zum Formen: python ansicht.py jaeger aus.png [Raster] [Ansichten] [Ausschnitt x y z Weite]"""
import sys
import numpy as np
import bpy
import sdf
import formen

art, aus = sys.argv[1:3]; u = int(sys.argv[3]) if len(sys.argv) > 3 else 8; winkel = [float(w) for w in (sys.argv[4] if len(sys.argv) > 4 else '25,200').split(',')]
formen.alle(); k = formen.ARTEN[art](); G = sdf.Gitter(k.fertig(), formen.GITTER[art]); v, t = G.netz(u)
for p, r, _, stoff, s, _ in k.dornen:
    a, b = formen.schlauch(p, r, s); t = np.vstack([t, b + len(v)]); v = np.vstack([v, a])
print(len(k.formen), 'Formen', len(t), 'Dreiecke', v.min(0).round(2), v.max(0).round(2))
bpy.ops.wm.read_factory_settings(use_empty=True); sz = bpy.context.scene
me = bpy.data.meshes.new('k'); me.from_pydata(np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1), [], t); me.polygons.foreach_set('use_smooth', np.ones(len(t), bool)); o = bpy.data.objects.new('k', me); sz.collection.objects.link(o)
m = bpy.data.materials.new('m'); b = m.node_tree.nodes['Principled BSDF'] if m.node_tree else None
if b: b.inputs['Base Color'].default_value = (.42, .38, .36, 1); b.inputs['Roughness'].default_value = .38
me.materials.append(m)
mi, gr = (v.min(0) + v.max(0)) / 2, (v.max(0) - v.min(0)).max() * 1.06
if len(sys.argv) > 5: mi = np.array([float(x) for x in sys.argv[5:8]]); gr = float(sys.argv[8])
from mathutils import Vector, Euler
sz.world = bpy.data.worlds.new('w'); sz.world.color = (.05, .06, .075)
piv = bpy.data.objects.new('p', None); sz.collection.objects.link(piv); piv.location = (mi[0], -mi[2], mi[1])
def licht(ort, w, f, gro):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = w * gr * gr; l.color = f; l.size = gro * gr; q = bpy.data.objects.new('l', l); sz.collection.objects.link(q); q.parent = piv
    q.location = Vector(ort) * gr; q.rotation_euler = Vector(ort).to_track_quat('Z', 'Y').to_euler()
licht((-1.1, -.9, 1.3), 38, (1, .95, .9), .5); licht((1.4, .8, .5), 45, (.6, .8, 1), .4)
ka = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sz.collection.objects.link(ka); ka.parent = piv; sz.camera = ka
ka.data.lens = 70; ab = gr * 70 / 36 * 1.05; ka.location = (0, -ab, .04 * gr); ka.rotation_euler = (np.pi / 2 - .04 * gr / ab, 0, 0)
sz.render.engine = 'CYCLES'; sz.cycles.samples = 20; sz.cycles.use_denoising = True; sz.cycles.max_bounces = 2
sz.render.resolution_x = sz.render.resolution_y = 760; sz.view_settings.view_transform = 'Standard'
from PIL import Image
teile = []
for i, w in enumerate(winkel):
    piv.rotation_euler = (0, 0, np.radians(w)); sz.render.filepath = f'{aus}.{i}.png'; bpy.ops.render.render(write_still=True); teile.append(Image.open(f'{aus}.{i}.png').convert('RGB'))
B = Image.new('RGB', (760 * len(teile), 760))
for i, q in enumerate(teile): B.paste(q, (760 * i, 0))
B.save(aus)
