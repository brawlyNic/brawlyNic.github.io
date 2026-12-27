"""Pflanzen aus Blattstreifen. Jedes Blatt ist ein gebogener Streifen, die Form (Farn, Halm, Blüte ...) schneidet der Shader aus.
Das Licht rechnet backen.py je Ecke, Stämme und Ranken kommen aus geo.schlauch."""
import math
import random
import numpy as np
import geo
from geo import lage, verschiebe, drehe, schlauch, hexfarbe

BREIT, FARN, HALM, BLUETE, KRAUS = range(5)
ecken = dict(pos=[], nrm=[], uv=[], art=[], farbe=[], schwung=[], glut=[])      # je Blatt ein Feld
vierecke = []
_n = [0]
rnd = random.Random(8)
HOLZ = dict(kind='weich', farbe='#43352a', rau=.88)
STIEL = dict(kind='weich', farbe='#3f5a2c', rau=.6, dichte=.4)


def streuen(farbe, s=.16):
    f = hexfarbe(farbe) if isinstance(farbe, str) else farbe; k = rnd.uniform(1 - s, 1 + s)
    return tuple(min(1, max(0, v * k * rnd.uniform(1 - s * .4, 1 + s * .4))) for v in f)


def blatt(basis, winkel, steil, laenge, breite, art=BREIT, farbe='#4d7a35', hang=1.0, seg=4, schwung=.5, glut=0., kipp=0.):
    """winkel: Himmelsrichtung, steil: Anstieg am Ansatz (beides in Grad), hang: wie stark es sich nach unten biegt"""
    a = math.radians(winkel); r = np.array([math.cos(a), 0, math.sin(a)]); q = np.array([-math.sin(a), 0, math.cos(a)]); p = np.array(basis, float); w = math.radians(steil)
    if kipp:
        k = math.radians(kipp); q = q * math.cos(k) + np.array([0, 1, 0]) * math.sin(k)
    P = []; N = []; U = []; W = []
    for i in range(seg + 1):
        v = i / seg; t = r * math.cos(w) + np.array([0, math.sin(w), 0]); n = np.cross(q, t); n = n if n[1] > 0 or abs(w) > 1.6 else -n
        for s in (-1, 1):
            P.append(p + q * s * breite / 2 + n * breite * .12); N.append(n + q * s * .35); U.append(((s + 1) / 2, v)); W.append(schwung * v * v)
        P[-1] = P[-1]; p = p + t * laenge / seg; w -= hang / seg * (1 + v)
    m = geo._stapel[-1]; P = np.array(P) @ m[:3, :3].T + m[:3, 3]; N = np.array(N) @ m[:3, :3].T; N /= np.linalg.norm(N, axis=1, keepdims=True)
    k = len(P); ecken['pos'].append(P); ecken['nrm'].append(N); ecken['uv'].append(np.array(U)); ecken['art'].append(np.full(k, art)); ecken['farbe'].append(np.tile(farbe if not isinstance(farbe, str) else hexfarbe(farbe), (k, 1)))
    ecken['schwung'].append(np.array(W)); ecken['glut'].append(np.full(k, glut))
    for i in range(seg):
        o = _n[0] + i * 2; vierecke.append((o, o + 1, o + 3, o + 2))
    _n[0] += k


def farn(g=1., zahl=11, farbe='#4f8038'):
    d = rnd.uniform(0, 360)
    for k in range(zahl):
        l = g * rnd.uniform(.65, 1.1); blatt((0, .02, 0), d + k * 360 / zahl * 1.0 + rnd.uniform(-14, 14), rnd.uniform(48, 74), l, l * .34, FARN, streuen(farbe), rnd.uniform(1.5, 2.1), 6, .5)


def grossblatt(g=1., zahl=9, farbe='#3c6b34'):
    """Staude mit großen Blättern auf Stielen"""
    d = rnd.uniform(0, 360)
    for k in range(zahl):
        w = d + k * 137.5; h = g * rnd.uniform(.35, 1.0); a = math.radians(w); x, z = math.cos(a) * h * .45, math.sin(a) * h * .45
        schlauch([(0, 0, 0), (x * .3, h * .6, z * .3), (x, h, z)], [.014 * g, .011 * g, .007 * g], 5, 2, **STIEL)
        l = g * rnd.uniform(.5, .85); blatt((x, h, z), w + rnd.uniform(-20, 20), rnd.uniform(8, 38), l, l * .62, BREIT, streuen(farbe), rnd.uniform(.9, 1.6), 5, .35, kipp=rnd.uniform(-18, 18))


def gras(g=.5, zahl=16, farbe='#6a8a3c'):
    for _ in range(zahl):
        blatt((rnd.uniform(-.1, .1), 0, rnd.uniform(-.1, .1)), rnd.uniform(0, 360), rnd.uniform(60, 86), g * rnd.uniform(.6, 1.2), .022 * (.6 + g), HALM, streuen(farbe), rnd.uniform(.5, 1.5), 4, .7)


def salat(g=.22, farbe='#7da04a'):
    for ring, n, st in ((1, 7, 22), (.72, 6, 48), (.45, 5, 70)):
        for k in range(n):
            blatt((0, .01, 0), k * 360 / n + ring * 77 + rnd.uniform(-10, 10), st, g * ring * rnd.uniform(.9, 1.15), g * ring * .8, KRAUS, streuen(farbe, .12), .5, 2, .1)


def blume(h=.6, g=.16, farbe='#d9d2dd', glut=0., stiele=5):
    for _ in range(stiele):
        x, z = rnd.uniform(-.16, .16), rnd.uniform(-.16, .16); k = h * rnd.uniform(.7, 1.15); dx, dz = rnd.uniform(-.12, .12), rnd.uniform(-.12, .12)
        schlauch([(x, 0, z), (x + dx * .4, k * .55, z + dz * .4), (x + dx, k, z + dz)], .006, 4, 2, **STIEL)
        for q in range(3):
            t = rnd.uniform(.15, .6); blatt((x + dx * t * t, k * t, z + dz * t * t), rnd.uniform(0, 360), 40, .2, .055, BREIT, streuen('#55803d'), 1.2, 2, .3)
        for r, n, st in ((1, 7, 18), (.7, 6, 48)):
            for q in range(n):
                blatt((x + dx, k, z + dz), q * 360 / n + r * 50, st, g * r, g * r * .62, BLUETE, streuen(farbe, .08), .7, 2, .3, glut)


def tomate(h=1.7):
    """Kulturpflanze am Stab"""
    schlauch([(0, 0, 0), (.02, h, 0)], .008, 5, **dict(kind='metall', farbe='#8a8f92', rau=.4, met=1., dichte=.3))
    schlauch([(.02, 0, .02), (-.02, h * .35, .03), (.03, h * .7, -.02), (0, h * .96, .02)], .011, 5, 2, **STIEL)
    for k in range(int(h * 11)):
        y = .15 + (h - .2) * k / (h * 11); w = k * 137.5
        blatt((0, y, 0), w, rnd.uniform(15, 40), rnd.uniform(.26, .42), .2, FARN, streuen('#4c7a34'), 1.4, 3, .3)
        if k % 5 == 2:
            a = math.radians(w + 60)
            for q in range(3):
                with lage(verschiebe(math.cos(a) * (.09 + q * .03), y - .05 - q * .045, math.sin(a) * (.09 + q * .03))):
                    geo.dreh([(0, -.028), (.026, -.014), (.028, .008), (.016, .026), (0, .028)], 8, 80, kind='lack', farbe=['#b32a14', '#c8541b', '#7f9a35'][q % 3], rau=.22, dichte=.4)


def baum(h=4.5, krone=1.7, blaetter=520, farbe='#557f36', stamm=.13, aeste=7, stil=HOLZ, neigung=.25):
    a0 = rnd.uniform(0, 6.28); kx, kz = math.cos(a0) * neigung, math.sin(a0) * neigung
    p = [(0, -.1, 0), (kx * .3, h * .3, kz * .5), (kx, h * .62, kz * .7), (kx * 1.3, h * .9, kz)]; schlauch(p, [stamm, stamm * .72, stamm * .5, stamm * .2], 9, 4, **stil)
    enden = []
    for k in range(aeste):
        a = k * 2.4 + rnd.uniform(-.3, .3); t = rnd.uniform(.5, .88); s = np.array([kx * t * 1.2, h * t, kz * t * .95]); l = krone * rnd.uniform(.6, 1.05)
        q = [s, s + [math.cos(a) * l * .5, l * .28, math.sin(a) * l * .5], s + [math.cos(a) * l, l * rnd.uniform(.2, .6), math.sin(a) * l]]
        schlauch(q, [stamm * .36, stamm * .22, stamm * .07], 6, 3, **stil); enden += [(q[1], .5), (q[2], .62)]
    enden.append((np.array(p[-1]), .6))
    for _ in range(blaetter):
        m, r = rnd.choice(enden); d = np.array([rnd.gauss(0, 1), rnd.gauss(0, .7), rnd.gauss(0, 1)]); d *= r * krone * .55 * rnd.random() ** .4 / np.linalg.norm(d)
        l = rnd.uniform(.16, .3); blatt(m + d, rnd.uniform(0, 360), rnd.uniform(-25, 40), l, l * .5, BREIT, streuen(farbe, .22), 1.0, 2, .25, kipp=rnd.uniform(-40, 40))


def ranke_blatt(punkte, dichte=14, farbe='#4b7434', r=.012):
    """Hängende oder kletternde Ranke mit Blättern"""
    schlauch(punkte, r, 5, 3, **STIEL); p = np.array(punkte, float); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    for k in range(int(l[-1] * dichte)):
        t = rnd.uniform(0, l[-1]); o = [np.interp(t, l, p[:, i]) for i in range(3)]; g = rnd.uniform(.09, .19)
        blatt(o, rnd.uniform(0, 360), rnd.uniform(-20, 35), g, g * .75, BREIT, streuen(farbe, .2), 1.2, 2, .4, kipp=rnd.uniform(-25, 25))


def erde(b, t, hoch=.12, n=10, farbe='#2b211a', runden=.25, h0=0.):
    """Hügelige Erdfläche in der xz-Ebene, Mitte im Ursprung"""
    w = [(rnd.uniform(1, 4), rnd.uniform(1, 4), rnd.uniform(0, 6)) for _ in range(5)]
    nx, nz = max(2, round(b / .3)), max(2, round(t / .3))
    f = lambda x, z: h0 + hoch * (.5 + sum(math.sin(x * a + z * c + e) for a, c, e in w) * .13) * min(1, (b / 2 - abs(x)) / runden + .15, (t / 2 - abs(z)) / runden + .15)
    X = np.linspace(-b / 2, b / 2, nx + 1); Z = np.linspace(-t / 2, t / 2, nz + 1); pos = []; nrm = []; st = []
    N = lambda x, z: (-(f(x + .02, z) - f(x - .02, z)) / .04, 1., -(f(x, z + .02) - f(x, z - .02)) / .04)
    for i in range(nx):
        for j in range(nz):
            e = [(X[i], Z[j + 1]), (X[i + 1], Z[j + 1]), (X[i + 1], Z[j]), (X[i], Z[j])]
            pos += geo._quad(*[(x, f(x, z), z) for x, z in e]); nrm += geo._quad(*[N(x, z) for x, z in e]); st += geo._quad(*e)
    geo._karte(pos, nrm, st, [0] * len(pos), dict(kind='weich', farbe=farbe, rau=.92))
    return f


def felder():
    """Alle Blätter als Felder für backen.py und export.py"""
    if not vierecke:
        return None
    d = {k: np.concatenate(v) for k, v in ecken.items()}; d['vierecke'] = np.array(vierecke, 'i4'); return d
