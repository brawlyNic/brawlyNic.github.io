"""Macht aus einem Körper ein sparsames Spielnetz und backt Haut, Falten und Adern in Texturen:
python backen.py <art> <Zielordner> [Texturgröße] [Dreiecke]"""
import gzip
import json
import sys
import numpy as np
from numba import njit, prange
from scipy.ndimage import distance_transform_edt, gaussian_filter
import fast_simplification
import xatlas
from PIL import Image
import sdf
from sdf import feld, form, FLEISCH, KERN, ZAHN, GEWAECHS
import formen
formen.alle()

ART, ZIEL = sys.argv[1:3]; VOR = dict(jaeger=(2048, 15000, 9, 1.), kriecher=(1024, 7000, 8, .8), brutmutter=(2048, 26000, 7, 2.3),
    laeufer=(2048, 14000, 9, 1.), speier=(2048, 16000, 9, 1.15), graeber=(2048, 17000, 8, 1.35), koloss=(2048, 24000, 8, 2.4), koloss_befallen=(2048, 30000, 8, 2.4))[ART]
PLANET = ART in ('laeufer', 'speier', 'graeber', 'koloss', 'koloss_befallen')
GR = int(sys.argv[3]) if len(sys.argv) > 3 else VOR[0]; ZIELZAHL = int(sys.argv[4]) if len(sys.argv) > 4 else VOR[1]; MASS = VOR[3]
k = formen.ARTEN[ART](); F = k.fertig(); G = sdf.Gitter(F, formen.GITTER[ART]); STREIF = 1 / 16

# ---------- Netz ----------
v, t = G.netz(VOR[2]); n0 = len(t)
import scipy.sparse as sp
from scipy.sparse.csgraph import connected_components
def teile(t, n): return connected_components(sp.coo_matrix((np.ones(len(t) * 2), (np.r_[t[:, 0], t[:, 1]], np.r_[t[:, 1], t[:, 2]])), (n, n)))[1]
l = teile(t, len(v)); z = np.bincount(l[t[:, 0]]); t = t[z[l[t[:, 0]]] > max(300, len(t) * .002)]
u, t = np.unique(t, return_inverse=True); v = v[u]; t = t.reshape(-1, 3)
while len(t) > ZIELZAHL * 1.02: v, t = fast_simplification.simplify(v.astype('f4'), t.astype('i4'), target_count=max(ZIELZAHL, len(t) // 6), agg=3)
v = v.astype('f8'); t = t.astype('i8')


def ecknormalen(v, t):
    f = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); n = np.zeros_like(v)
    for i in range(3): np.add.at(n, t[:, i], f)
    return n / (np.linalg.norm(n, axis=1)[:, None] + 1e-12)


nrm = ecknormalen(v, t); print(n0, '->', len(t), 'Dreiecke')

# ---------- Gewichte ----------
NK = len(k.knochen); eltern = np.array([b['eltern'] for b in k.knochen])


@njit(cache=True, parallel=True)
def knochenabstand(F, v, nk):
    D = np.full((len(v), nk), 9.)
    for i in prange(len(v)):
        for f in F:
            if f[21] == 0:
                d = form(f, v[i, 0], v[i, 1], v[i, 2]); b = int(f[10])
                if d < D[i, b]: D[i, b] = d
    return D


D = knochenabstand(F, v, NK); haupt = D.argmin(1); nah = np.eye(NK, dtype=bool)
for i, e in enumerate(eltern):
    if e >= 0: nah[i, e] = nah[e, i] = True; nah[i, eltern == e] = True
W = np.exp(-(D - D.min(1)[:, None]) / (.010 * MASS)) * nah[haupt]; W /= W.sum(1)[:, None]
if hasattr(k, 'nachgewicht'): W = k.nachgewicht(v, W)
A = sp.coo_matrix((np.ones(len(t) * 6), (np.r_[t[:, 0], t[:, 1], t[:, 2], t[:, 1], t[:, 2], t[:, 0]], np.r_[t[:, 1], t[:, 2], t[:, 0], t[:, 0], t[:, 1], t[:, 2]])), (len(v),) * 2).tocsr(); A.data[:] = 1
A = sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
for _ in range(3): W = W * .5 + (A @ W) * .5


def vier(W):
    i = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, i, 1); w = np.round(w / w.sum(1)[:, None] * 255).astype('i4'); w[:, 0] += 255 - w.sum(1); return i.astype('u1'), w.astype('u1')


# ---------- Texturraum: unten ein Streifen für Zähne, Krallen und Sehnen ----------
at = xatlas.Atlas(); at.add_mesh(v.astype('f4'), t.astype('u4'), nrm.astype('f4')); po = xatlas.PackOptions(); po.resolution = GR; po.padding = 5; po.bilinear = True; at.generate(pack_options=po)
vm, ti, uv = at[0]; ti = ti.astype('i8'); uv = uv * np.array([1, 1 - STREIF]); print('Atlas', at.width, at.height, 'Inseln', at.chart_count, 'Ecken', len(vm))
P, N = v[vm], nrm[vm]; SI, SW = vier(W[vm])


@njit(cache=True)
def fuellen(uv, t, gx, gy):
    T = np.full((gy, gx), -1, np.int32); B = np.zeros((gy, gx, 2), np.float32)
    for rand in (0., 1.8):                      # zweiter Durchgang: Saum um jede Insel
        for i in range(len(t)):
            ax, ay = uv[t[i, 0]] ; bx, by = uv[t[i, 1]]; cx, cy = uv[t[i, 2]]
            ax *= gx; bx *= gx; cx *= gx; ay *= gy; by *= gy; cy *= gy; d = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
            if abs(d) < 1e-9: continue
            for y in range(max(0, int(min(ay, by, cy) - rand - 1)), min(gy, int(max(ay, by, cy) + rand + 2))):
                for x in range(max(0, int(min(ax, bx, cx) - rand - 1)), min(gx, int(max(ax, bx, cx) + rand + 2))):
                    if T[y, x] >= 0: continue
                    px, py = x + .5, y + .5; q = ((px - ax) * (cy - ay) - (cx - ax) * (py - ay)) / d; r = ((bx - ax) * (py - ay) - (px - ax) * (by - ay)) / d
                    s = 1 - q - r; e = 0.
                    if rand > 0: e = rand * max(abs(cy - ay) + abs(cx - ax), abs(by - ay) + abs(bx - ax), abs(cx - bx) + abs(cy - by)) / abs(d)
                    if q >= -e and r >= -e and s >= -e: T[y, x] = i; B[y, x, 0] = q; B[y, x, 1] = r
    return T, B


T, B = fuellen(uv, ti, GR, GR); yy, xx = np.where(T >= 0); q = B[yy, xx].astype('f8'); e = ti[T[yy, xx]]
w3 = np.column_stack([1 - q.sum(1), q]); X = np.einsum('ij,ijk->ik', w3, P[e]); XN = np.einsum('ij,ijk->ik', w3, N[e]); XN /= np.linalg.norm(XN, axis=1)[:, None] + 1e-12
print('Texel', len(X), 'belegt', round(len(X) / GR ** 2, 2))

# ---------- Verschattung aus einem groben Abstandsgitter ----------
g = G.g / 4; R = sdf.raster(F, G.ur, G.g, G.nz, G.zahl, G.L, 4); innen = R < 0
# Zellen ganz im Inneren haben keinen Eintrag am Rand; sie zählen über das Vorzeichen der Umgebung
from scipy.ndimage import binary_fill_holes
AB = distance_transform_edt(np.pad(~innen, 24, constant_values=True)).astype('f4') * g; AO0 = G.ur - 24 * g


@njit(cache=True, fastmath=True)
def h3(x, y, z):
    n = (x * 374761393 + y * 668265263 + z * 1274126177) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 0xffff) / 65535.


@njit(cache=True, fastmath=True)
def rau(x, y, z):
    a, b, c = int(np.floor(x)), int(np.floor(y)), int(np.floor(z)); u, v, w = x - a, y - b, z - c
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); s = 0.
    for i in range(2):
        for j in range(2):
            for l in range(2): s += h3(a + i, b + j, c + l) * (u if i else 1 - u) * (v if j else 1 - v) * (w if l else 1 - w)
    return s


@njit(cache=True, fastmath=True)
def adern(x, y, z, f):
    a = rau(x * f * .6 + 7, y * f * .6, z * f * .6) * 1.6; r = abs(rau(x * f + a, y * f + a * .7, z * f - a) - .5) * 2; s = abs(rau(x * f * 2.3 + 31, y * f * 2.3 - a, z * f * 2.3) - .5) * 2
    return max(1 - r / .10, 0.), max(1 - s / .12, 0.) * .6


@njit(cache=True, fastmath=True)
def relief(x, y, z, m, a0, a1, a2, fest, M, HART):
    """Höhe der feinen Struktur in Metern; a = Knochenachse, fest = wie eindeutig der Knochen ist"""
    l = x * a0 + y * a1 + z * a2; qx, qy, qz = x - l * a0, y - l * a1, z - l * a2; s = 1 / M
    quer = rau(qx * 26 * s + l * a0 * 210 * s, qy * 26 * s + l * a1 * 210 * s, qz * 26 * s + l * a2 * 210 * s); laengs = rau(qx * 230 * s + l * a0 * 14 * s, qy * 230 * s + l * a1 * 14 * s, qz * 230 * s + l * a2 * 14 * s)
    w1 = rau(x * 34 * s, y * 34 * s, z * 34 * s); n1 = rau(x * 95 * s + w1 * 3, y * 95 * s, z * 95 * s); n2 = rau(x * 260 * s, y * 260 * s + 9, z * 260 * s); A, C = adern(x, y, z, 11 * s)
    haut = .0010 * quer * fest + .0009 * laengs * fest + .0011 * n1 + .00055 * n2 + .0021 * A ** .7 + .0009 * C ** .7
    ge = .0042 * (1 - abs(2 * w1 - 1)) + .0030 * (1 - abs(2 * n1 - 1)) + .0010 * n2; fl = .0022 * laengs * fest + .0016 * n1 + .0007 * n2 + .0012 * A
    if HART:                                         # Panzer: Poren, feine Rillen und Sprünge statt Geflecht
        pa = .0016 * n1 + .0010 * laengs + .0005 * n2 - .0036 * max(A - .35, 0.) - .0020 * max(C - .3, 0.) + .0012 * w1
    else: pa = ge
    return M ** .8 * (m[0] * haut + m[1] * pa + m[5] * ge + m[2] * fl + m[3] * .0004 * n2 + m[4] * (.003 * n1 + .0012 * n2))


@njit(cache=True, fastmath=True)
def tast(AB, o, g, x, y, z):
    a, b, c = (x - o[0]) / g, (y - o[1]) / g, (z - o[2]) / g; i, j, l = int(a), int(b), int(c)
    if i < 0 or j < 0 or l < 0 or i >= AB.shape[0] - 1 or j >= AB.shape[1] - 1 or l >= AB.shape[2] - 1: return 1.
    a -= i; b -= j; c -= l; s = 0.
    for p in range(2):
        for q in range(2):
            for r in range(2): s += AB[i + p, j + q, l + r] * (a if p else 1 - a) * (b if q else 1 - b) * (c if r else 1 - c)
    return s


@njit(cache=True, parallel=True, fastmath=True)
def backen(X, XN, F, ur, g, nz, zahl, L, achse, AB, ao0, gA, M, RI, HART):
    n = len(X); NO = np.zeros((n, 3), np.float32); AO = np.ones(n, np.float32); ST = np.zeros((n, 6), np.float32); Q = np.zeros((n, 3))
    for i in prange(n):
        x, y, z = X[i]; nx, ny, nz_ = XN[i]; m = np.zeros(6); liste = L[0]; za = 0
        for s in range(7):                       # auf die genaue Oberfläche
            a, b, c = int((x - ur[0]) / g), int((y - ur[1]) / g), int((z - ur[2]) / g)
            if a < 0 or b < 0 or c < 0 or a >= nz[0] or b >= nz[1] or c >= nz[2]: break
            j = (a * nz[1] + b) * nz[2] + c
            if zahl[j] == 0: break
            liste = L[j]; za = zahl[j]; d = feld(F, liste, za, x, y, z); d = min(max(d, -.012 * M), .012 * M)
            if s < 4: x -= nx * d; y -= ny * d; z -= nz_ * d
            else:
                q = sdf_neigung(F, liste, za, x, y, z, .002 * M); x -= q[0] * d; y -= q[1] * d; z -= q[2] * d
        Q[i, 0] = x; Q[i, 1] = y; Q[i, 2] = z
        if za == 0: NO[i, 0] = nx; NO[i, 1] = ny; NO[i, 2] = nz_; m[0] = 1; ST[i] = m; continue
        # Stoff und Knochen der nächsten Formen
        d1 = 9.; d2 = 9.; b1 = 0; su = 0.
        for j in range(za):
            f = F[liste[j]]; d = form(f, x, y, z)
            if f[21] > 0: d = -d if d < 0 else d; d += .0012 * M
            else:
                if d < d1:
                    if int(f[10]) != b1: d2 = d1
                    d1 = d; b1 = int(f[10])
                elif d < d2 and int(f[10]) != b1: d2 = d
            w = np.exp(-max(d, 0.) / (.0032 * M)); m[int(f[11])] += w; su += w
        m /= su + 1e-9; m = m ** 1.6; m /= m.sum() + 1e-9; fest = min(max((d2 - d1) / (.02 * M), 0.), 1.); a = achse[b1]
        e = .0011 * M ** .7; G3 = np.zeros(3)
        for s in range(3):
            dx, dy, dz = e * (s == 0), e * (s == 1), e * (s == 2)
            G3[s] = (feld(F, liste, za, x + dx, y + dy, z + dz) - feld(F, liste, za, x - dx, y - dy, z - dz)) - (relief(x + dx, y + dy, z + dz, m, a[0], a[1], a[2], fest, M, HART) - relief(x - dx, y - dy, z - dz, m, a[0], a[1], a[2], fest, M, HART))
        l = np.sqrt((G3 ** 2).sum()) + 1e-12; G3 /= l
        if G3[0] * nx + G3[1] * ny + G3[2] * nz_ < -.1: G3[0] = nx; G3[1] = ny; G3[2] = nz_
        NO[i, 0] = G3[0]; NO[i, 1] = G3[1]; NO[i, 2] = G3[2]; su = 0.; ge = 0.
        for j in range(len(RI)):
            c = RI[j, 0] * G3[0] + RI[j, 1] * G3[1] + RI[j, 2] * G3[2]; r = RI[j] * (1. if c > 0 else -1.); c = abs(c) + .05; frei = 1.
            for h in (.018 * M, .045 * M, .10 * M):
                frei = min(frei, (tast(AB, ao0, gA, x + G3[0] * .004 * M + r[0] * h, y + G3[1] * .004 * M + r[1] * h, z + G3[2] * .004 * M + r[2] * h) + gA * .5) / (h * .42))
            su += c * min(max(frei, 0.), 1.); ge += c
        AO[i] = su / ge
        for j in range(6): ST[i, j] = m[j]
    return NO, AO, ST, Q


sdf_neigung = sdf.neigung
ac = np.zeros((NK, 3)); orte = np.array([b['ort'] for b in k.knochen])
for i, b in enumerate(k.knochen):
    ki = np.where(eltern == i)[0]; z_ = np.array(b['spitze']) if b['spitze'] else orte[ki].mean(0) if len(ki) else orte[i] + (orte[i] - orte[eltern[i]] if i else [0, 1, 0]); d = z_ - orte[i]; ac[i] = d / (np.linalg.norm(d) + 1e-9); b['spitze'] = z_.round(4).tolist()
rng = np.random.default_rng(1); RI = np.array([[np.cos(i * 2.39996) * np.sqrt(1 - (1 - (2 * i + 1) / 26) ** 2), 1 - (2 * i + 1) / 26, np.sin(i * 2.39996) * np.sqrt(1 - (1 - (2 * i + 1) / 26) ** 2)] for i in range(26)])
NO, AO, ST, Q = backen(X, XN, F, G.ur, G.g, G.nz, G.zahl, G.L, ac, AB, AO0, g, MASS, RI, PLANET); print('Verschattung', np.percentile(AO, (5, 25, 50, 75, 95)).round(2)); AO = np.clip(AO / np.percentile(AO, 88), 0, 1)


# ---------- Farben ----------
@njit(cache=True, parallel=True, fastmath=True)
def muster(Q, s):
    a = np.zeros((len(Q), 7), np.float32)
    for i in prange(len(Q)):
        x, y, z = Q[i] * s; A, C = adern(x, y, z, 11.)
        a[i] = np.array([rau(x * 3.1, y * 3.1, z * 3.1), rau(x * 11 + 5, y * 11, z * 11), rau(x * 48, y * 48 + 3, z * 48), rau(x * 190, y * 190, z * 190), A, C, rau(x * 6 + 50, y * 6, z * 6 - 9)])
    return a


m = muster(Q, 1 / MASS); lin = lambda h: np.array([(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)]); mix = lambda a, b, f: a + (b - a) * np.clip(f, 0, 1)[:, None]; st = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
eng = 1 - AO
if not PLANET:
    # Leichenblass, dann Blutergüsse, Flecken und schwarze Enden
    c = np.tile(lin('#7d786f'), (len(Q), 1)); c = mix(c, lin('#4d5558'), st(.38, .66, m[:, 0])); c = mix(c, lin('#5d3a37'), st(.50, .74, m[:, 1]) * .7); c = mix(c, lin('#2f2430'), st(.50, .72, m[:, 6]) * .85)
    c = mix(c, lin('#4a1715'), st(.25, .85, eng) * .8); c = mix(c, lin('#17141c'), m[:, 4] ** .6 * .82); c = mix(c, lin('#2a1c26'), m[:, 5] ** .7 * .6); c *= (.62 + .5 * m[:, 2] + .25 * m[:, 3])[:, None]
    x_, y_, z_ = np.abs(Q[:, 0]), Q[:, 1], Q[:, 2]; w_ = .5 * m[:, 1] + .5 * m[:, 2] - .5
    ende = {'jaeger': np.maximum(st(.55, .95, x_ + w_ * .35), 1 - st(.12, .55, y_ + w_ * .4)), 'kriecher': np.maximum(1 - st(.08, .34, y_ + w_ * .3), st(-.12, .30, -z_ - .25 + w_ * .3) * .6), 'brutmutter': st(1.0, 1.5, x_ + w_ * .6) * (y_ < 2.9)}[ART]
    c = mix(c, lin('#0f0d10'), ende * .88)
    # Blut und Speichel: um das Maul und den Spalt im Brustkorb
    blut = {'jaeger': np.maximum(np.exp(-(((Q[:, 1] - 2.20) / .075) ** 2 + ((z_ - .24) / .10) ** 2)), np.exp(-(x_ / .055) ** 2) * (z_ > .05) * st(1.35, 1.6, y_) * (1 - st(1.96, 2.02, y_))), 'kriecher': np.exp(-((z_ - .52) / .10) ** 2), 'brutmutter': np.exp(-(((y_ - 3.42) / .16) ** 2 + ((z_ - 1.35) / .28) ** 2 + (x_ / .3) ** 2))}[ART]
    blut = st(.30, .62, blut * (.45 + .9 * m[:, 2] * .6 + .5 * m[:, 1])); c = mix(c, lin('#2a0506'), blut * .85); haut = c
    ge = mix(np.tile(lin('#0d0c0e'), (len(Q), 1)), lin('#2b2426'), st(.35, .8, m[:, 2])); ge = mix(ge, lin('#3a1614'), st(.6, .85, m[:, 1]) * .6)
    fl = mix(np.tile(lin('#6a1512'), (len(Q), 1)), lin('#2c0708'), st(.3, .75, m[:, 1])); fl = mix(fl, lin('#a4584a'), st(.62, .85, m[:, 2]) * .6)
    za = np.tile(lin('#8d7c5c'), (len(Q), 1)); ke = mix(np.tile(lin('#ff5a1c'), (len(Q), 1)), lin('#5a0a04'), st(.45, .75, m[:, 2]) * .8 + m[:, 4] * .6)
    c = haut * ST[:, :1] + ge * ST[:, 1:2] + fl * ST[:, 2:3] + za * ST[:, 3:4] + ke * ST[:, 4:5]
    # Nekrose: das Schwarz zieht in die Haut um das Geflecht
    rh = .33 - .14 * blut + .16 * m[:, 2] - .10 * m[:, 4] + .10 * (m[:, 0] - .5); rauh = rh * ST[:, 0] + (.34 + .3 * m[:, 2]) * ST[:, 1] + (.16 + .12 * m[:, 2]) * ST[:, 2] + .25 * ST[:, 3] + .22 * ST[:, 4]
    hoehle = st(.3, .9, ST[:, 2]); ao = np.clip(AO * 1.12, 0, 1) ** 1.15; ao = ao * (1 - hoehle) + np.maximum(ao, .42) * hoehle
    glut = ST[:, 4] * (.35 + .65 * (1 - st(.4, .75, m[:, 2]))); durch = np.clip(ST[:, 0] * (.45 + .4 * m[:, 1]) + ST[:, 2] * .8, 0, 1) * .5   # B: 0-.5 Durchscheinen, .5-1 Glut
else:
    # Tiere von Nyx: blasse Haut mit blauen Adern, dunkler Panzer mit hellen Kanten, Reif auf allem, was nach oben zeigt
    hell, mittel, tief, pan, kante = dict(laeufer=('#a9b4b3', '#66808a', '#2b3d52', '#1d282f', '#8fa3a4'), speier=('#8fa8a6', '#4c7276', '#1f3f4b', '#17262a', '#7d9a94'), graeber=('#8d8f9e', '#56566f', '#2a2742', '#14161f', '#6d7488'), koloss=('#7f8c93', '#4b5a66', '#242f3d', '#182026', '#7f9099'), koloss_befallen=('#77787a', '#4a4b50', '#2a2229', '#15181c', '#6d7378'))[ART]
    kalt = lin('#0b1b33'); c = np.tile(lin(hell), (len(Q), 1)); c = mix(c, lin(mittel), st(.36, .66, m[:, 0])); c = mix(c, lin(tief), st(.50, .74, m[:, 6]) * .75); c = mix(c, lin('#5b5a86'), st(.55, .75, m[:, 1]) * .35)
    c = mix(c, lin(tief) * .5, st(.22, .85, eng) * .85); c = mix(c, lin('#12324a'), m[:, 4] ** .6 * .75); c = mix(c, lin('#1a3f52'), m[:, 5] ** .7 * .5); c *= (.66 + .45 * m[:, 2] + .25 * m[:, 3])[:, None]; haut = c
    pa = mix(np.tile(lin(pan), (len(Q), 1)), lin(mittel) * .55, st(.40, .8, m[:, 0]) * .7); pa = mix(pa, lin(kante), st(.72, .98, AO) * st(.30, .62, m[:, 1]) * .62); pa = mix(pa, lin('#05080b'), np.maximum(m[:, 4], m[:, 5]) ** .8 * .8); pa = mix(pa, lin(tief) * .3, st(.3, .9, eng) * .9); pa *= (.6 + .55 * m[:, 2] + .3 * m[:, 3])[:, None]
    fl = mix(np.tile(lin('#24324f'), (len(Q), 1)), lin('#121327'), st(.3, .75, m[:, 1])); fl = mix(fl, lin('#7a7fa6'), st(.62, .85, m[:, 2]) * .55); fl = mix(fl, lin('#3d2350'), st(.45, .7, m[:, 6]) * .5)
    ge = mix(np.tile(lin('#0d0c0e'), (len(Q), 1)), lin('#2b2426'), st(.35, .8, m[:, 2])); ge = mix(ge, lin('#3a1614'), st(.6, .85, m[:, 1]) * .6); za = np.tile(lin('#9fb4b6'), (len(Q), 1))
    ke = mix(np.tile(lin('#7fe9dc'), (len(Q), 1)), lin('#0b3b4a'), st(.45, .75, m[:, 2]) * .7 + m[:, 4] * .6) if ART != 'koloss_befallen' else mix(np.tile(lin('#ff5a1c'), (len(Q), 1)), lin('#5a0a04'), st(.45, .75, m[:, 2]) * .8 + m[:, 4] * .6)
    c = haut * ST[:, :1] + pa * ST[:, 1:2] + fl * ST[:, 2:3] + za * ST[:, 3:4] + ke * ST[:, 4:5] + ge * ST[:, 5:]
    # Oben dunkel, unten hell wie bei Fischen: gegen den Himmel und gegen den Schnee schwer zu sehen, aus der Nähe umso härter
    if ART in ('laeufer', 'speier'): c = c * (1 - .62 * st(-.25, .65, NO[:, 1] * .7 + .5 * (m[:, 0] - .5) + .35 * (m[:, 2] - .5)))[:, None]
    # Reif: liegt oben auf, in den Poren länger
    reif = st(.25, .75, NO[:, 1] * .8 + .55 * m[:, 1] + .35 * m[:, 2] - .28) * (ST[:, 0] * .55 + ST[:, 1]) * st(.35, .8, AO) * dict(laeufer=.38, speier=.45, graeber=.35, koloss=.85, koloss_befallen=.45)[ART]
    c = mix(c, lin('#c3d2d6') * (.75 + .35 * m[:, 3:4]), reif * .8)
    rauh = (.36 + .16 * m[:, 2] - .10 * m[:, 4]) * ST[:, 0] + (.27 + .30 * m[:, 2]) * ST[:, 1] + (.15 + .12 * m[:, 2]) * ST[:, 2] + .12 * ST[:, 3] + .16 * ST[:, 4] + (.34 + .3 * m[:, 2]) * ST[:, 5]; rauh = rauh + (.85 - rauh) * reif * .8
    hoehle = st(.3, .9, ST[:, 2]); ao = np.clip(AO * 1.12, 0, 1) ** 1.15; ao = ao * (1 - hoehle) + np.maximum(ao, .42) * hoehle
    glut = ST[:, 4] * (.45 + .55 * (1 - st(.4, .75, m[:, 2]))); durch = np.clip(ST[:, 0] * (.55 + .4 * m[:, 1]) + ST[:, 2] * .8 + ST[:, 3] * .6, 0, 1) * .5
nb = NO * .5 + .5


def bild(werte, grund):
    b = np.empty((GR, GR, 3), 'u1'); b[:] = np.round(np.array(grund) * 255); b[yy, xx] = np.round(np.clip(werte, 0, 1) * 255); return b


# Lücken mit weich verlaufender Umgebung füllen, damit kleine Mip-Stufen keine Ränder zeigen
def auffuellen(b):
    leer = T < 0; leer[int(GR * (1 - STREIF)):] = False; i = distance_transform_edt(T < 0, return_distances=False, return_indices=True); f = b[i[0], i[1]]; b[leer] = f[leer]; return b


F1 = auffuellen(bild(np.clip(c, 0, 1) ** (1 / 2.2), (.2, .2, .2))); F2 = auffuellen(bild(np.column_stack([ao, rauh, np.where(glut > .08, .5 + glut * .5, durch)]), (1, .5, 0))); F3 = auffuellen(bild(nb, (.5, .5, 1)))
# Streifen: vier Felder (Haut, Geflecht, Fleisch, Zahn), v läuft von der Wurzel zur Spitze
h = GR - int(GR * (1 - STREIF)); y0 = GR - h; b4 = GR // 4; vv, uu = np.mgrid[0:h, 0:b4]; vv = vv / h; uu = uu / b4; r = np.random.default_rng(2); gr = gaussian_filter(r.random((h, b4)), (6, 1.2), mode='wrap'); gr = (gr - gr.min()) / np.ptp(gr)
for i, (wurzel, spitze, ra) in enumerate((('#7d8f92', '#7d8f92', .4), ('#10171b', '#6f8488', .24), ('#1c2540', '#6a74a0', .12), ('#2c4650', '#c4dadb', .1)) if PLANET else (('#5d5750', '#5d5750', .4), ('#0c0b0d', '#4d423c', .28), ('#5c1512', '#8c3a30', .12), ('#3a2216', '#a8956f', .2))):
    f = lin(wurzel)[None, None] * (1 - vv[..., None] ** .7) + lin(spitze)[None, None] * vv[..., None] ** .7; f = f * (.62 + .6 * gr[..., None]); F1[y0:, i * b4:(i + 1) * b4] = np.round(np.clip(f, 0, 1) ** (1 / 2.2) * 255)
    F2[y0:, i * b4:(i + 1) * b4] = np.stack([255 * np.clip(.35 + vv * 1.6, 0, 1), 255 * (ra + .25 * gr), np.full_like(vv, 60 if i in (2, 3) else 0)], -1)

pp, nn, uvv, si, sw, tt = [P], [N], [uv], [SI], [SW], [ti]; ab = len(P)
for p, r_, kn, stoff, s, kn2 in k.dornen:
    a, d = formen.schlauch(p, r_, s); q = np.repeat(np.linspace(0, 1, len(p)), s); no = ecknormalen(a, d); feldn = {1: 1, 2: 2, 3: 3}.get(stoff, 0)
    j = np.tile(np.arange(s), len(p)) / s; pp.append(a); nn.append(no); uvv.append(np.column_stack([(feldn + .08 + .84 * np.abs(j * 2 - 1)) / 4, 1 - STREIF + STREIF * (.06 + .88 * (np.abs(q * 2 - 1) if kn2 >= 0 else q))]))
    i_ = np.zeros((len(a), 4), 'u1'); w_ = np.zeros((len(a), 4), 'u1'); i_[:, 0] = kn; w_[:, 0] = 255
    if kn2 >= 0: i_[:, 1] = kn2; w_[:, 1] = np.round(q * 255); w_[:, 0] = 255 - w_[:, 1]
    si.append(i_); sw.append(w_); tt.append(d + ab); ab += len(a)
P, N, uv, SI, SW, ti = map(np.concatenate, (pp, nn, uvv, si, sw, tt))
# Trefferkapseln: Halbmesser je Knochen aus dem Netz
dom = haupt; radien = []
for i in range(NK):
    a, b = orte[i], np.array(k.knochen[i]['spitze']); q = v[dom == i]
    if len(q) < 4: radien.append(0.); continue
    s_ = np.clip(((q - a) @ (b - a)) / (((b - a) ** 2).sum() + 1e-9), 0, 1); radien.append(round(float(np.percentile(np.linalg.norm(q - a - s_[:, None] * (b - a), axis=1), 72)), 4))
lo, sp_ = P.min(0) - .01, float(np.ptp(P, axis=0).max() + .02); daten = bytearray(); felder = {}
def lege(name, a):
    while len(daten) % 4: daten.append(0)
    felder[name] = [len(daten), a.size]; daten.extend(a.tobytes())
# Reihenfolge der Ecken nach erster Benutzung, das packt besser und zeichnet schneller
u, erst, inv = np.unique(ti.ravel(), return_index=True, return_inverse=True); o = np.argsort(erst); rang = np.empty_like(o); rang[o] = np.arange(len(o)); ti = rang[inv.ravel()].reshape(-1, 3); u = u[o]; P, N, uv, SI, SW = (a[u] for a in (P, N, uv, SI, SW))
lege('index', ti.ravel().astype('u2' if len(P) < 65536 else 'u4')); lege('pos', np.pad(np.round((P - lo) / sp_ * 65535).astype('u2'), ((0, 0), (0, 1)))); lege('nrm', np.pad(np.round(N * 127).astype('i1'), ((0, 0), (0, 1)))); lege('uv', np.round(np.clip(uv, 0, 1) * 65535).astype('u2')); lege('knochen', SI); lege('gewicht', SW)
while len(daten) % 4: daten.append(0)
kopf = json.dumps(dict(art=ART, ecken=len(P), gross=len(P) >= 65536, ur=lo.tolist(), spanne=sp_, felder=felder, knochen=[dict(n=b['name'], e=b['eltern'], o=[round(x, 4) for x in b['ort']], s=b['spitze'], r=radien[i]) for i, b in enumerate(k.knochen)])).encode(); kopf += b' ' * (-len(kopf) % 4)
import os
os.makedirs(ZIEL, exist_ok=True); roh = gzip.compress(len(kopf).to_bytes(4, 'little') + kopf + bytes(daten), 9); open(f'{ZIEL}/{ART}.bin', 'wb').write(roh)
for n, b, gü in (('f', F1, 84), ('e', F2, 80), ('n', F3, 86)): Image.fromarray(b).save(f'{ZIEL}/{ART}_{n}.webp', quality=gü, method=5)
print(ART, len(P), 'Ecken', len(ti), 'Dreiecke', NK, 'Knochen', len(roh) // 1024, 'KB', [os.path.getsize(f'{ZIEL}/{ART}_{n}.webp') // 1024 for n in 'fen'])
