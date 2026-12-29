"""Die Lumen in Stücken: nimmt das Modell aus den Zwischenszenen (lumen.npz, aus film/draussen.js), reißt es an einer Ebene auseinander
und legt die Teile mit Lightmap ab. Ursprung und Achsen wie im Original: Bug zeigt nach -z, Boden innen bei y = BODEN."""
import math
import os
import random
import numpy as np
import geo
from geo import lage, verschiebe, drehe, schlauch, kasten, prisma, _karte
from bauteile import *
from gelaende import fbm

_d = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lumen.npz')); BODEN = -.92
P0 = _d['position'].reshape(-1, 3, 3).astype(float); N0 = _d['normal'].reshape(-1, 3, 3).astype(float); S0 = np.concatenate([_d['farbe'], _d['eig']], 1).reshape(-1, 3, 8)[:, 0]


def _teile(p, n, s, ebene, seite):
    """Dreiecke an der Ebene (Normale, Abstand) schneiden, seite: 1 oder -1 behalten"""
    e, d = np.array(ebene[:3], float), ebene[3]; aus = [[], [], []]
    for t, m, q in zip(p, n, s):
        w = (t @ e - d) * seite
        if (w >= 0).all():
            aus[0].append(t); aus[1].append(m); aus[2].append(q); continue
        if (w <= 0).all():
            continue
        poly = []
        for i in range(3):
            j = (i + 1) % 3
            if w[i] >= 0: poly.append((t[i], m[i]))
            if (w[i] > 0) != (w[j] > 0) and w[i] != w[j]:
                k = w[i] / (w[i] - w[j]); poly.append((t[i] + (t[j] - t[i]) * k, m[i] + (m[j] - m[i]) * k))
        for i in range(1, len(poly) - 1):
            aus[0].append(np.array([poly[0][0], poly[i][0], poly[i + 1][0]])); aus[1].append(np.array([poly[0][1], poly[i][1], poly[i + 1][1]])); aus[2].append(q)
    return [np.array(a).reshape(-1, *f) for a, f in zip(aus, ((3, 3), (3, 3), (8,)))]


def _fein(p, n, s, kante):
    """Lange Dreiecke halbieren, bis keine Kante länger ist"""
    while True:
        l = np.linalg.norm(p - np.roll(p, -1, 1), axis=2); k = l.argmax(1); lang = l.max(1) > kante
        if not lang.any():
            return p, n, s
        i = np.where(lang)[0]; a = k[i]; b = (a + 1) % 3; c = (a + 2) % 3; g = lambda q: (q[i, a], q[i, b], q[i, c], (q[i, a] + q[i, b]) / 2); pa, pb, pc, pm = g(p); na, nb, nc, nm = g(n)
        p = np.concatenate([p[~lang], np.stack([pa, pm, pc], 1), np.stack([pm, pb, pc], 1)]); n = np.concatenate([n[~lang], np.stack([na, nm, nc], 1), np.stack([nm, nb, nc], 1)]); s = np.concatenate([s[~lang], s[i], s[i]])


def _ablegen(p, n, s, ruß=lambda q: 0 * q[:, 0], an=False, dichte=.7):
    """Dreiecke nach Ebene und Farbe zu Karten zusammenfassen"""
    f = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]); l = np.linalg.norm(f, axis=1); ok = l > 1e-7; p, n, s, f = p[ok], n[ok], s[ok], f[ok] / l[ok, None]
    f = np.where((f * n.sum(1)).sum(1, keepdims=True) < 0, -f, f); mitte = p.mean(1); r = ruß(mitte); g = {}
    for i in range(len(p)):
        g.setdefault((*np.round(f[i], 1), round(float(f[i] @ p[i, 0]), 1), *np.round(s[i], 2), int(r[i] * 4), int(mitte[i, 2] // 3), int(mitte[i, 0] > 0)), []).append(i)
    for i in g.values():
        m, st = f[i[0]], s[i[0]]; u = np.cross((0, 1, 0) if abs(m[1]) < .9 else (0, 0, 1), m); u /= np.linalg.norm(u); v = np.cross(m, u); q = p[i].reshape(-1, 3)
        c = np.clip(st[:3], 0, 1) ** (1 / 2.2); k = r[i].mean(); em = st[3]
        if em > 0 and not an: c = np.array([.05, .06, .07]); em = 0
        c = c * (1 - .86 * k); metall = st[5] > .55 and k < .5
        _karte(q, n[i].reshape(-1, 3), np.stack([q @ u, q @ v], 1), [0] * len(q), dict(kind='metall' if metall else 'lack', met=1. if metall else 0., farbe=tuple(np.clip(c * (1.5 if metall else 1), 0, 1)), rau=float(min(.9, max(st[4], .25) + .3 * k)), em=float(em), dichte=dichte))


def stueck(wahl, schnitte=(), ruß=0., delle=0., saat=1, an=False, dichte=.7):
    """wahl(Mittelpunkte) sagt, welche Dreiecke dazugehören. schnitte: [(Normale x, y, z, Abstand, Seite)], dort reißt das Blech gezackt ab"""
    p, n, s = P0, N0, S0
    for e in schnitte:                          # grob abtrennen, am Riss fein teilen
        weit = (*e[:3], e[3] + 1.0 * -e[4]); p, n, s = _teile(p, n, s, weit, e[4]); rand = (*e[:3], e[3] + 1.4 * e[4])
        a = _teile(p, n, s, rand, e[4]); b = _fein(*_teile(p, n, s, rand, -e[4]), .34); m = b[0].mean(1); w = (m @ np.array(e[:3]) - e[3]) * e[4]; z = fbm(m * [1.1, 1.1, .3] + saat, 3, saat) * .9 + fbm(m * 3.1, 2, saat + 5) * .3; b = [q[w > z] for q in b]
        q = b[0].reshape(-1, 3); w = np.clip(1 - ((q @ np.array(e[:3]) - e[3]) * e[4] + .4) / 1.5, 0, 1); k = q.copy(); r = fbm(q * 1.3 + 7, 3, saat + 2); aus = q * [1, 1, 0]; aus /= np.linalg.norm(aus, axis=1, keepdims=True) + 1e-9; k += aus * (r * .55 * w ** 1.6)[:, None]
        b[0] = k.reshape(-1, 3, 3); p, n, s = [np.concatenate([x, y]) for x, y in zip(a, b)]
    m = wahl(p.mean(1)); p, n, s = p[m], n[m], s[m]
    if delle:                                   # Eindruck vom Aufprall
        q = p.reshape(-1, 3); p = (q + np.stack([fbm(q / 1.9 + o, 2, saat + o) for o in (1, 2, 3)], -1) * delle * np.abs(q[:, :1]).clip(.2, 1)).reshape(-1, 3, 3)
    _ablegen(p, n, s, (lambda q: np.clip(ruß * 1.4 * (.5 + .7 * fbm(q / 1.4, 3, saat + 8)), 0, 1)) if ruß else (lambda q: 0 * q[:, 0]), an, dichte)


ACHT = lambda b, h, f: [(-b + f, -h), (b - f, -h), (b, -h + f), (b, h - f), (b - f, h), (-b + f, h), (-b, h - f), (-b, -h + f)]


def innen(z0, z1, zacke=.5, licht=True, saat=3):
    """Innenraum zwischen z0 (vorn, Schott) und z1 (offen): Boden, Spanten, Verkleidung, hängende Kabel"""
    q = random.Random(saat); I = dict(HELL, farbe='#8e938f', dichte=.9); r = ACHT(1.5, 1.15, .45)
    n = max(2, round((z1 - z0) / 1.0)); d = (z1 - z0) / n
    for k in range(n):                          # Verkleidung je Feld, zum Riss hin fehlt immer mehr
        a, b = z0 + k * d + .06, z0 + (k + 1) * d - .06; t = (k + 1) / n
        for i in range(1, 8):
            (x0, y0), (x1, y1) = r[i], r[(i + 1) % 8]
            if q.random() < t ** 3 * .75:
                continue
            m = np.array([(x0 + x1) / 2, (y0 + y1) / 2 + .1, (a + b) / 2]); u = np.array([x1 - x0, y1 - y0, 0]); L = np.linalg.norm(u); u /= L; w = np.cross(u, (0, 0, 1.)); w = -w if w @ [m[0], m[1] - .1, 0] > 0 else w; v = np.cross(w, u)
            with lage(geo.rahmen(m, u, v, w), drehe('z', q.uniform(-1, 1) * 9 * t ** 4)):
                kasten((0, 0, 0), (L - .05, b - a, .04), .012, **(I if i in (2, 6, 4) else GRAU))
                if i in (2, 6):
                    kasten((0, 0, .03), (L - .5, b - a - .3, .03), .01, 'h', **DUNKEL)
        for i in range(8):                      # Spant
            (x0, y0), (x1, y1) = r[i], r[(i + 1) % 8]; schlauch([(x0 * 1.02, y0 * 1.02 + .1, b + .06), (x1 * 1.02, y1 * 1.02 + .1, b + .06)], .05, 6, **DUNKEL)
        x = 1.12; kasten((0, BODEN - .02, (a + b) / 2), (2 * x, .05, b - a + .08), .008, **dict(PLATTE, farbe='#666d70')); kasten((-x - .08, BODEN, (a + b) / 2), (.1, .04, b - a), .008, **GELB); kasten((x + .08, BODEN, (a + b) / 2), (.1, .04, b - a), .008, **GELB)
    with lage(verschiebe(0, .1, z0)):           # Schott zum Cockpit
        prisma([(x, y) for x, y in r], .08, .02, **GRAU); prisma([(-.55, -1.0), (.55, -1.0), (.55, .72), (.35, .92), (-.35, .92), (-.55, .72)], .13, .02, **HELL); kasten((.38, -.1, .15), (.06, .34, .05), .01, **ORANGE); kasten((0, .3, .14), (.42, .2, .02), .01, **dict(kind='lack', farbe='#0a1016', rau=.1))
    for _ in range(7):                          # Kabel
        x, z = q.uniform(-1.0, 1.0), q.uniform(z0 + (z1 - z0) * .45, z1); l = q.uniform(.35, 1.0); schlauch([(x, 1.2, z), (x + q.uniform(-.2, .2), 1.2 - l * .6, z + q.uniform(0, .25)), (x + q.uniform(-.3, .3), 1.2 - l, z + q.uniform(0, .4))], q.choice([.012, .02, .03]), 6, 4, enden=True, **q.choice([GUMMI, GUMMI, dict(GUMMI, farbe='#8a2a14'), KUPFER]))
    if licht:
        for s in (-1, 1):
            kasten((s * .95, 1.02, z0 + (z1 - z0) * .3), (.1, .04, (z1 - z0) * .42), .01, **(LICHT('#ffd9a8', 9) if s < 0 else dict(kind='lack', farbe='#8b979b', rau=.2)))
        kasten((0, 1.0, z0 + .2), (.5, .05, .06), .01, **LICHT(ROT, 6))


def aussen(z0, z1, riss=0, saat=7, ruß=0.):
    """Hüllenplatten auf dem Rumpf mit Fugen, Nieten und Farbstreifen. riss: 1 reißt bei z1, -1 bei z0"""
    q = random.Random(saat); r = ACHT(1.6, 1.25, .5); n = max(1, round((z1 - z0) / 1.3)); d = (z1 - z0) / n
    for k in range(n):
        a, b = z0 + k * d + .012, z0 + (k + 1) * d - .012; t = (k + 1) / n if riss > 0 else 1 - k / n if riss < 0 else 0
        for i in range(8):
            (x0, y0), (x1, y1) = r[i], r[(i + 1) % 8]; L = math.hypot(x1 - x0, y1 - y0); u = np.array([x1 - x0, y1 - y0, 0]) / L; w = np.array([u[1], -u[0], 0]); w = w if w @ [x0 + x1, y0 + y1, 0] > 0 else -w; v = np.cross(w, u); st = 2 if L > 1.4 else 1
            for j in range(st):
                if t > .6 and q.random() < t ** 4 * .6:
                    continue
                g = q.uniform(.86, 1.06) * (1 - ruß * q.uniform(.2, 1)); m = np.array([x0, y0 + .1, (a + b) / 2]) + u * L * (j + .5) / st + w * .006; f = tuple(min(1, c * g) for c in hexfarbe('#d2591b' if i in (2, 6) and j == st - 1 and k % 3 == 0 else '#cbc7bc'))
                with lage(geo.rahmen(m, u, v, w), drehe('x', q.uniform(-1, 1) * 7 * t ** 5)):
                    kasten((0, 0, 0), (L / st - .024, b - a, .022), .007, 'h', kind='lack', farbe=f, rau=.48, dichte=.8)
                    if q.random() < .4:
                        rechteck_schrauben(0, 0, L / st - .03, b - a, .011, .06, .011)
                    if q.random() < .16:
                        kasten((0, 0, .02), (L / st * .5, (b - a) * .45, .03), .01, 'h', **GRAU)


def fremd(name, an=True, dichte=.7, wahl=None):
    """Anderes Schiff aus <name>.npz ablegen (siehe lumenmodell.mjs), z. B. fremd('faehre')"""
    d = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), name + '.npz')); p, n = (d[k].reshape(-1, 3, 3).astype(float) for k in ('position', 'normal')); s = np.concatenate([d['farbe'], d['eig']], 1).reshape(-1, 3, 8)[:, 0]
    if wahl is not None:
        m = wahl(p.mean(1), s); p, n, s = p[m], n[m], s[m]
    _ablegen(p, n, s, an=an, dichte=dichte)
