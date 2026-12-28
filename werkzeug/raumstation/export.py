"""Schreibt Geometrie und Lightmaps fürs Spiel: python export.py <Raum> <Backordner> <Zielordner> [Größe]"""
import gzip
import json
import sys
import numpy as np
from PIL import Image
import geo
import bauteile
import pflanzen
from raumwahl import raum, kopf as raumkopf, lichtproben, ATLAS, GEMEINSAM
from entrauschen import entrausche

EIN, AUS = sys.argv[2:4]; GR = int(sys.argv[4]) if len(sys.argv) > 4 else 3072
LM_MAX = (12., 6.)
raum.aufbauen(); geo.packe(GR)
_g = pflanzen.felder(); ALLE = np.concatenate([k['pos'] for k in geo.karten] + ([_g['pos']] if _g else [])); URSPRUNG = np.floor(ALLE.min(0)); SPANNE = float(np.ceil((ALLE.max(0) - URSPRUNG).max()))
assert max(k['st'].max() for k in geo.karten) < 23.9, 'Karte länger als 24 m, bitte teilen'

for g in (0, 1):
    p = entrausche(np.load(f'{EIN}/licht{g}.npy').astype('f4')[..., :3])
    q = (np.clip(p / LM_MAX[g], 0, 1) ** (1 / 3) * 255 + .5).astype('u1')
    im = Image.fromarray(q)
    if g:
        im = im.resize((GR // 2, GR // 2), Image.BOX)
    im.save(f'{AUS}/licht{g}.webp', quality=90 if g == 0 else 80, method=6)

teile = []; daten = bytearray()


def lege(a):
    while len(daten) % 4:
        daten.append(0)
    o = len(daten); daten.extend(a.tobytes()); return o


def netz(name, d, felder, an=None):
    roh = np.zeros(len(d['pos']), np.dtype([(f, *t) for f, t in felder.items()]))
    for f in felder:
        roh[f] = d[f]
    # gleiche Ecken über eine Prüfsumme finden, viel schneller als Zeilen zu sortieren
    w = roh.view(np.dtype(('u4', roh.dtype.itemsize // 4))).reshape(len(roh), -1).astype('u8')
    b = (w * np.random.default_rng(1).integers(1, 2 ** 63, w.shape[1], dtype='u8')).sum(1); b ^= b >> 31; b *= np.uint64(0x9E3779B97F4A7C15)
    _, erst, inv = np.unique(b, return_index=True, return_inverse=True)
    ordn = np.argsort(erst); rang = np.empty_like(ordn); rang[ordn] = np.arange(len(ordn)); idx = rang[inv.ravel()].astype('u4')
    v = roh[erst[ordn]]
    # Differenzen lassen sich viel besser packen
    teile.append(dict(name=name, **({'an': an} if an else {}), ecken=len(v), index=lege(np.diff(idx.astype('i8'), prepend=0).astype('i4')), anzahl=len(idx),
                      felder={f: [lege(np.ascontiguousarray(v[f])), felder[f][0], felder[f][1][0]] for f in felder}))
    print(name, len(v), 'Ecken', len(idx) // 3, 'Dreiecke')


qpos = lambda p: np.pad(np.round((p - URSPRUNG) / SPANNE * 65535).astype('u2'), ((0, 0), (0, 1)))
qn = lambda n: np.pad(np.round(n * 127).astype('i1'), ((0, 0), (0, 1)))
qlm = lambda l: np.round(np.clip(l, 0, 1) * 65535).astype('u2')
F = dict(pos=('u2', (4,)), nrm=('i1', (4,)), lm=('u2', (2,)), uv=('i2', (2,)), farbe=('u1', (4,)), eig=('u1', (4,)))
for an, kind in [(a, k) for a in (None, *geo.bewegliche) for k in geo.KINDS]:
    ks = [k for k in geo.karten if k['kind'] == kind and 'schirm' not in k and k['an'] == an and not k['versteckt']]
    if not ks:
        continue
    c = {f: [] for f in F}
    for k in ks:
        n = len(k['pos'])
        c['pos'].append(k['pos']); c['nrm'].append(k['nrm']); c['lm'].append(k['lm']); c['uv'].append((k['st'] + k['versatz']) * 1024)
        c['farbe'].append(k['gewicht'] * 255 if 'gewicht' in k else np.column_stack([np.tile(np.array(k['farbe']) * 255, (n, 1)), k['wear'] * 255]))
        c['eig'].append(np.tile([k['rau'] * 255, k['met'] * 255, min(k['em'] / 32, 1) ** .5 * 255, k['grp'] * 100], (n, 1)))
        if raum.INNEN is not None:             # überdacht: kein Schnee, siehe material.js
            m = k['pos'].reshape(-1, 3, 3).mean(1); c['eig'][-1][np.repeat(raum.INNEN(m), 3), 3] += 40
    c = {f: np.concatenate(v) for f, v in c.items()}
    netz(kind, dict(pos=qpos(c['pos']), nrm=qn(c['nrm']), lm=qlm(c['lm']), uv=np.round(c['uv']).astype('i2'),
                    farbe=np.round(np.clip(c['farbe'], 0, 255)).astype('u1'), eig=np.round(c['eig']).astype('u1')), F, an)



def rechteck(tafel, name):
    x, y, b, h = ATLAS[tafel][name]; B, H = ATLAS[tafel + '_mass']
    u0, u1, v0, v1 = (x + .5) / B, (x + b - .5) / B, (y + .5) / H, (y + h - .5) / H
    return np.array([(u0, v1), (u1, v1), (u1, v0), (u0, v0)])


VQ = [0, 1, 2, 0, 2, 3]
c = [[], [], [], []]
for k in geo.karten:
    if 'schirm' in k:
        c[0].append(k['pos']); c[1].append(k['nrm']); c[2].append(rechteck('schirme', k['schirm'])[VQ])
        c[3].append(np.tile([(list(GEMEINSAM['schirme']).index(k['schirm']) if k['schirm'] in GEMEINSAM['schirme'] else 9) * 20, 0, k['em'] / 2 * 255, 0], (6, 1)))
if c[0]:
    c = [np.concatenate(v) for v in c]
    netz('schirm', dict(pos=qpos(c[0]), nrm=qn(c[1]), auv=qlm(c[2]), eig=c[3].astype('u1')),
         dict(pos=F['pos'], nrm=F['nrm'], auv=('u2', (2,)), eig=F['eig']))

# Aufkleber übernehmen das Licht der Karte, auf der sie sitzen
T = np.concatenate([k['pos'] for k in geo.karten]).reshape(-1, 3, 3); TL = np.concatenate([k['lm'] for k in geo.karten]).reshape(-1, 3, 2)
wem = np.repeat(np.arange(len(geo.karten)), [len(k['pos']) // 3 for k in geo.karten])
TN = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); FL = np.linalg.norm(TN, axis=1); TN /= FL[:, None] + 1e-12


def kandidaten(e, n):
    """Dreiecke, die unter dem Aufkleber mit den Ecken e liegen können"""
    ab = (e.mean(0) - T[:, 0]) @ n
    return np.where((TN @ n > .97) & (ab > -.03) & (ab < .09) & (FL > 1e-7) & (T.max(1) > e.min(0) - .1).all(1) & (T.min(1) < e.max(0) + .1).all(1))[0]


def licht_uv(p, n, kand):
    T_ = T[kand]
    ab = ((p - T_[:, 0]) * n).sum(1); ok = (ab > -.004) & (ab < .06)
    q = p - ab[:, None] * n
    for i in range(3):
        a, b = T_[:, i], T_[:, (i + 1) % 3]; ok &= (np.cross(b - a, q - a) * n).sum(1) >= -1e-9
    i = np.where(ok)[0]
    return kand[i[np.argmin(ab[i])]] if len(i) else None


gruppen = {}
for d in bauteile.aufkleber:
    c = gruppen.setdefault(d['an'], [[], [], [], [], []])
    # großflächige Aufkleber unterteilen, damit sie über mehrere Platten laufen können
    e = d['pos']; r = rechteck('kleber', d['name']); b, h = np.linalg.norm(e[1] - e[0]), np.linalg.norm(e[3] - e[0])
    nx, ny = max(1, int(b / .12)), max(1, int(h / .12)); kand = kandidaten(e, d['n']); treffer = 0; letzte = None
    for i in range(nx):
        for j in range(ny):
            s = [(i / nx, j / ny), ((i + 1) / nx, j / ny), ((i + 1) / nx, (j + 1) / ny), (i / nx, (j + 1) / ny)]
            P = np.array([e[0] + (e[1] - e[0]) * u + (e[3] - e[0]) * v for u, v in s])
            t = licht_uv(P.mean(0), d['n'], kand)
            if t is None:                       # Schrägen im Wellblech: Licht der Nachbarfläche
                if letzte is None or not d.get('luecken'):
                    continue
                t = letzte
            else:
                treffer += 1
            letzte = t; k = geo.karten[wem[t]]
            M = np.linalg.lstsq(np.column_stack([T[t] - T[t][0], np.ones(3)]), TL[t], rcond=None)[0]
            L = np.column_stack([P - T[t][0], np.ones(4)]) @ M; g = k['lm']; L = np.clip(L, g.min(0), g.max(0))
            U = np.array([r[0] + (r[1] - r[0]) * u + (r[3] - r[0]) * v for u, v in s])
            c[0].append(P[VQ]); c[1].append(np.tile(d['n'], (6, 1))); c[2].append(L[VQ]); c[3].append(U[VQ]); c[4].append(np.tile([d['s'] * 255, 0, 0, 0], (6, 1)))
    if treffer < nx * ny * .6:
        print('Aufkleber teilweise ohne Untergrund:', d['name'], np.round(e.mean(0), 2), treffer, '/', nx * ny)
for an, c in gruppen.items():
    if c[0]:
        c = [np.concatenate(v) for v in c]
        netz('kleber', dict(pos=qpos(c[0]), nrm=qn(c[1]), lm=qlm(c[2]), auv=qlm(c[3]), eig=c[4].astype('u1')),
             dict(pos=F['pos'], nrm=F['nrm'], lm=F['lm'], auv=('u2', (2,)), eig=F['eig']), an)

gruen = pflanzen.felder()
if gruen:       # Blätter: Licht je Ecke (dritte Wurzel, BLATT_MAX), Index als Dreiecke
    BLATT_MAX = 8.; l = np.load(f'{EIN}/blatt.npy'); q = gruen['vierecke']; idx = q[:, [0, 1, 2, 0, 2, 3]].ravel(); u1 = lambda a: np.round(np.clip(a, 0, 1) * 255)
    b = dict(pos=qpos(gruen['pos']), nrm=qn(gruen['nrm']), licht=np.column_stack([u1((np.maximum(l, 0) / BLATT_MAX) ** (1 / 3)), u1(gruen['schwung'])]).astype('u1'),
             farbe=np.column_stack([u1(gruen['farbe']), u1(gruen['glut'])]).astype('u1'), form=np.column_stack([u1(gruen['uv']), gruen['art'] * 40, u1(np.zeros(len(l)))]).astype('u1'))
    B = dict(pos=F['pos'], nrm=F['nrm'], licht=('u1', (4,)), farbe=('u1', (4,)), form=('u1', (4,)))
    teile.append(dict(name='blatt', ecken=len(l), index=lege(np.diff(idx.astype('i8'), prepend=0).astype('i4')), anzahl=len(idx), felder={f: [lege(np.ascontiguousarray(b[f])), *[B[f][0], B[f][1][0]]] for f in b}))
    print('blatt', len(l), 'Ecken', len(idx) // 3, 'Dreiecke')
while len(daten) % 4:
    daten.append(0)
kopf = json.dumps(dict(ursprung=URSPRUNG.tolist(), spanne=SPANNE, lichtMax=LM_MAX, teile=teile, proben=lichtproben(EIN), **raumkopf())).encode()
kopf += b' ' * (-len(kopf) % 4)
z = gzip.compress(len(kopf).to_bytes(4, 'little') + kopf + bytes(daten), 9)
open(f'{AUS}/raum.bin', 'wb').write(z)
print('raum.bin', len(z) // 1024, 'KB')
