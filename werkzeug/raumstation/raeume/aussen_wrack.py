"""Schildwerk unter dem Wrack: Ein Ringstück der Raumstation ist auf das alte Werk gestürzt und ragt schräg aus dem Schnee. Darunter der freigegrabene Eingang."""
from aussen import *

random.seed(71)
PUNKTE = dict(fest=FEST)
GRENZEN = [-40, 40, -40, 40]
C = np.array([6., -1., 30.]); R = 41.            # Mitte und Halbmesser des Rings
KIPP = drehe('z', -23) @ drehe('x', 9)
W0, W1, N = 196, 318, 34                         # Winkel, von dem das Stück übrig ist
QUER = [(-3.2, -3.8), (3.2, -3.8), (4.6, -2.2), (4.6, 2.2), (3.2, 3.8), (-3.2, 3.8), (-4.6, 2.2), (-4.6, -2.2)]


def punkt_(w, q, aus=0.):
    """Punkt auf der Ringhaut: Winkel in Grad, Querschnitt (radial, hoch)"""
    a = math.radians(w); l = math.hypot(*q) or 1.; r, h = q[0] * (1 + aus / l), q[1] * (1 + aus / l); p = np.array([math.cos(a) * (R + r), h, math.sin(a) * (R + r), 0]); return (KIPP @ p)[:3] + C


def aus_flaeche(p, mitte, **st):
    n = np.cross(p[1] - p[0], p[2] - p[0]); flaeche(*(p if n @ (sum(p) / 4 - mitte) > 0 else p[::-1]), **st)


def ring():
    d = (W1 - W0) / N; T_ = ['#b9b8ae', '#a9aaa3', '#c4c2b7', '#8f9592']
    for k in range(N):
        a, b = W0 + k * d, W0 + (k + 1) * d; riss = max(0, 1 - k / 4, 1 - (N - 1 - k) / 4); M = punkt_((a + b) / 2, (.001, 0))
        for i in range(8):
            q0, q1 = QUER[i], QUER[(i + 1) % 8]; L = math.hypot(q1[0] - q0[0], q1[1] - q0[1])
            aus_flaeche([punkt_(a, q0), punkt_(b, q0), punkt_(b, q1), punkt_(a, q1)], M, **dict(DUNKEL, farbe='#1a1e21', dichte=.2)) if riss < .7 or random.random() < .4 else None
            st = 3 if L > 6 else 2 if L > 3 else 1
            for j in range(st):                  # Hüllenplatten mit Fugen, zum Riss hin immer weniger
                if random.random() < riss * .9 or random.random() < .05:
                    continue
                u0, u1 = j / st + .012, (j + 1) / st - .012; g = lambda u: (q0[0] + (q1[0] - q0[0]) * u, q0[1] + (q1[1] - q0[1]) * u); f = random.choice(T_); e = .10 + random.uniform(0, .05); russ = .35 + .65 * min(1, k / 9, (N - k) / 9); st_ = dict(kind='lack', rau=.6, dichte=.45, farbe=tuple(c * russ for c in hexfarbe('#c0571f' if i in (2, 6) and j == 0 and k % 5 == 2 else f)))
                A, B = a + .10, b - .10; aus_flaeche([punkt_(A, g(u0), e), punkt_(B, g(u0), e), punkt_(B, g(u1), e), punkt_(A, g(u1), e)], M, **st_)
                for w, s in ((A, -1), (B, 1)):
                    p = [punkt_(w, g(u0), e), punkt_(w, g(u1), e), punkt_(w, g(u1), 0), punkt_(w, g(u0), 0)]; flaeche(*(p if s < 0 else p[::-1]), **dict(DUNKEL, dichte=.2))
            if i in (2, 6) and riss < .5 and k % 2:      # Fensterband
                for s in (.28, .72):
                    g = lambda u: (q0[0], q0[1] + (q1[1] - q0[1]) * u); p = [punkt_(a + d * (s - .14), g(.40), .19), punkt_(a + d * (s + .14), g(.40), .19), punkt_(a + d * (s + .14), g(.62), .19), punkt_(a + d * (s - .14), g(.62), .19)]
                    aus_flaeche(p, M, **(LICHT('#ff5a2a', 2.2, 1) if (k * 7 + i) % 11 == 0 else dict(kind='lack', farbe='#0a1015', rau=.08, dichte=.3)))
        if k % 3 == 0:                          # Spanten
            schlauch([punkt_(a, q, .16) for q in QUER + QUER[:1]], .20, 6, **dict(GRAU, dichte=.35))
    for e, s in ((W0, -1), (W1, 1)):             # offene Enden: Decks, Rohre, Kabel
        for h in (-1.6, 1.0):
            for t in range(3):
                x0, x1 = -4.2 + t * 2.8, -1.4 + t * 2.8; w = e - s * 1.0; o = e + s * random.uniform(.2, 1.8); p = [punkt_(w - s * 3, (x0, h)), punkt_(o, (x0, h)), punkt_(o, (x1, h)), punkt_(w - s * 3, (x1, h))]; n = np.cross(p[1] - p[0], p[2] - p[0]); flaeche(*(p if n[1] > 0 else p[::-1]), **dict(PLATTE, dichte=.4)); flaeche(*(p if n[1] < 0 else p[::-1]), **dict(DUNKEL, dichte=.3))
        for t in range(16):
            x, h = random.uniform(-3.8, 3.8), random.uniform(-3, 3.2); a, l = e - s * 1.5, random.uniform(.6, 3.0); p = [punkt_(a, (x, h)), punkt_(e + s * l * .5, (x + random.uniform(-.3, .3), h - .1)), punkt_(e + s * l, (x + random.uniform(-.9, .9), h - random.uniform(.2, 1.8)))]
            schlauch(p, random.choice([.05, .08, .16]), 6, 3, enden=True, **random.choice([dict(ORANGE, dichte=.4), dict(GUMMI, dichte=.4), dict(STAHL, dichte=.4)]))
    # Verdeckung am Boden für Kollision: überall, wo der Ring tiefer als 3 m hängt
    for k in range(0, N, 2):
        w = W0 + (k + 1) * d; u = min(punkt_(w, q)[1] for q in QUER)
        if u < 2.4:
            p = punkt_(w, (0, 0)); t = punkt_(w + 1, (0, 0)) - p
            with lage(verschiebe(p[0], 0, p[2]), drehe('y', -math.degrees(math.atan2(t[2], t[0])))):
                block(0, 0, 2 * d * math.radians(1) * R + .5, 8.6, 9)


def aufbauen():
    ring(); platte(-4.5, 4.5, 9.4, 21)
    huelle(-8, 8, -1, 9, 4.4, dict(GRAU, farbe='#6a767a'), 'flach', {'+z': [(-5.4, 2.6, 2.4, .8, True, 1.3, 3), (5.4, 2.6, 2.4, .8, False, 0, 3)]}, schnee=.5)
    with lage(wandrahmen(0, 9, '+z')):
        PUNKTE['tuer'] = eingang('sperr', b=2.2, h=2.6, breit=5.0, vor=1.0)
        kasten((3.4, 1.7, .2), (.72, 1.36, .1), .02, **DUNKEL); kleber('schildwerk', 3.4, 1.7, .55, 1.17, .2515)
    schildmast(-17, 15, 15.5, 30); PUNKTE['mast'] = [-17, 15.5, 15]
    for x, z, w in ((-6.6, 19, 150), (6.8, 13.5, -120), (-13, 6, 60)):
        laterne(x, z, 5.6, w)
    # Trümmer: Platten, Spanten, ein Stück Korridor
    Q = random.Random(4)
    for _ in range(46):
        a, l = Q.uniform(0, 6.283), Q.uniform(13, 36); x, z = math.cos(a) * l, math.sin(a) * l; s = Q.uniform(.3, 1.7)
        if abs(x) < 6 and z > 6 or math.hypot(x + 17, z - 15) < 6:
            continue
        with lage(verschiebe(x, s * .1, z), drehe('y', Q.uniform(0, 360)), drehe('x', Q.uniform(-60, 60))):
            kasten((0, 0, 0), (s * Q.uniform(.8, 2.2), .09, s * Q.uniform(.7, 1.5)), .02, **dict(Q.choice([dict(HELL, farbe='#a9a99f'), DUNKEL, GRAU, ORANGE]), dichte=.4))
        if s > 1.2:
            block(x, z, s, s, .8)
    for x, z, w, k in ((21, 12, 30, 28), (-24, 24, -50, 40), (15, 24, 80, 20)):
        with lage(verschiebe(x, -.3, z), drehe('y', w), drehe('z', k)):
            for t in range(3):
                schlauch([(-3.4, t * .1, t * 1.3), (-2.4, 2.4, t * 1.3), (0, 3.1, t * 1.3), (2.4, 2.4, t * 1.3), (3.4, 0, t * 1.3)], .16, 6, **dict(GRAU, dichte=.4))
            for t in range(4):
                p = [(-3.4, 0), (-2.4, 2.4), (0, 3.1), (2.4, 2.4), (3.4, 0)]; (x0, y0), (x1, y1) = p[t], p[t + 1]
                if t != 2:
                    flaeche((x0, y0, 2.7), (x1, y1, 2.7), (x1, y1, 0), (x0, y0, 0), **dict(HELL, farbe='#9fa099', dichte=.45)); flaeche((x0, y0, 0), (x1, y1, 0), (x1, y1, 2.7), (x0, y0, 2.7), **dict(DUNKEL, dichte=.3))
        block(x, z, 4.5, 3.5, 2)
    kistenhaufen(8.6, 17, 4); kistenhaufen(-9.4, 11.4, 6)
    for i, q in enumerate(((0, -2.4, 18, 5, 2.4, 0), (9.6, 4, 10, 4, 1.8, 90), (-9.6, 3, 9, 4, 1.6, 90), (-22, 2, 16, 7, 2.2, 60), (26, 6, 18, 7, 2.6, -50), (20, -10, 16, 7, 2.4, 30), (-12, 27, 12, 5, 1.4, 20))):
        wehe(*q, saat=i + 3)
    punktlicht(0, 6, 14, 500); PUNKTE.update(rauch=[float(v) for v in np.round(punkt_(W1, (0, 2)), 1)])


gemeinsam(globals())
