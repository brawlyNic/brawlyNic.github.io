"""Kachelbare Oberflächen und Planet: python texturen.py <Zielordner>
*_n.webp: Normale (RG) + Rauheit (B), *_m.webp: Helligkeit (R), Abrieb (G), Schmutz (B)"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

AUS = sys.argv[1]; N = 1024; rng = np.random.default_rng(5)


def rauschen(n, a, lo=0, hi=1e9, sx=1, sy=1):
    f = np.fft.rfft2(rng.standard_normal((n, n))); ky = np.fft.fftfreq(n)[:, None] * n * sy; kx = np.fft.rfftfreq(n)[None] * n * sx
    k = np.hypot(kx, ky); k[0, 0] = 1; f *= k ** -a * (k >= lo) * (k <= hi); f[0, 0] = 0
    r = np.fft.irfft2(f, (n, n)); return r / r.std()


def kratzer(n, zahl, laenge, breite=1, winkel=None, krumm=.15):
    im = Image.new('L', (n, n)); d = ImageDraw.Draw(im)
    for _ in range(zahl):
        x, y = rng.uniform(0, n, 2); w = rng.uniform(0, np.pi) if winkel is None else rng.normal(winkel, .06); l = rng.exponential(laenge) + 8
        p = []
        for _ in range(6):
            p.append((x, y)); x += np.cos(w) * l / 5; y += np.sin(w) * l / 5; w += rng.normal(0, krumm)
        h = int(rng.uniform(50, 255))
        for ox in (-n, 0, n):
            for oy in (-n, 0, n):
                d.line([(a + ox, b + oy) for a, b in p], fill=h, width=breite)
    return nd.gaussian_filter(np.asarray(im, 'f4') / 255, .6, mode='wrap')


def speichern(name, hoehe, rau, hell, abrieb, schmutz, staerke, n=N):
    gx = (np.roll(hoehe, -1, 1) - np.roll(hoehe, 1, 1)) * staerke; gy = (np.roll(hoehe, -1, 0) - np.roll(hoehe, 1, 0)) * staerke
    l = np.sqrt(gx ** 2 + gy ** 2 + 1); q = lambda *k: Image.fromarray((np.clip(np.stack(k, -1), 0, 1) * 255 + .5).astype('u1'))
    q(-gx / l * .5 + .5, gy / l * .5 + .5, rau).save(f'{AUS}/{name}_n.webp', quality=88, method=6)
    q(hell, abrieb, schmutz).save(f'{AUS}/{name}_m.webp', quality=82, method=6)


stufe = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
wolke = rauschen(N, 1.7, 1); fein = rauschen(N, .6, 60); mittel = rauschen(N, 1.3, 8)
fleck = stufe(-1.5, 2.2, rauschen(N, 1.5, 2)); laeufer = stufe(-.5, 2.4, rauschen(N, 1.4, 3, sy=.12))

# Lack
kr = np.maximum(kratzer(N, 70, 90, krumm=.03), kratzer(N, 26, 40, 2, krumm=.05)); delle = nd.gaussian_filter(rauschen(N, 1.6, 3, 24), 3, mode='wrap')
abr = np.clip(.5 + mittel * .17 + rauschen(N, .9, 30) * .09, 0, 1)
speichern('lack', delle * .28 + fein * .03 - kr * 1.1, np.clip(.5 + wolke * .06 + mittel * .035 + kr * .18, 0, 1),
          np.clip(.5 + wolke * .03 + mittel * .014 + fein * .012 - kr * .1, 0, 1), np.clip(abr + kr * .25, 0, 1), np.clip(fleck * .55 + laeufer * .6, 0, 1), .55)
# Metall, gebürstet
b = rauschen(N, .5, 4, sx=.035, sy=1); kr = kratzer(N, 170, 90)
speichern('metall', b * .16 + delle * .35 - kr * .9, np.clip(.5 + b * .045 + wolke * .1 + kr * .12, 0, 1), np.clip(.5 + b * .035 + wolke * .06 + kr * .12, 0, 1),
          abr, np.clip(fleck * .8 + laeufer * .3, 0, 1), .5)
# Boden: Tränenblech
y, x = np.mgrid[:N, :N] / N * 16; h = np.zeros((N, N))
for v in (0, .5):
    for s in (0, 1):
        u = (x + v + s * .5) % 1 - .5; w = (y + v) % 1 - .5; g = 1 if s else -1
        a = (u + g * w) * .7071; c_ = (u - g * w) * .7071; h = np.maximum(h, stufe(1, .72, np.hypot(a / .27, c_ / .075)))
kr = np.maximum(kratzer(N, 260, 110), kratzer(N, 50, 50, 2))
speichern('boden', h * 2.6 + fein * .05 - kr * .6 + delle * .3, np.clip(.56 + wolke * .09 + mittel * .05 - h * .16 + kr * .1, 0, 1),
          np.clip(.46 + wolke * .05 + h * .07 + kr * .1 + mittel * .02, 0, 1), np.clip(abr * .75 + h * .22 + kr * .3, 0, 1), np.clip((fleck * .9 + laeufer * .2) * (1 - h * .5), 0, 1), .8)
# Weich: Gummi, Polster, Harz
M = 512; f = rauschen(M, .8, 20); w = rauschen(M, 1.6, 2)
speichern('weich', f * .16 + w * .5, np.clip(.5 + f * .04 + w * .05, 0, 1), np.clip(.5 + w * .05 + f * .02, 0, 1), np.clip(.4 + w * .1, 0, 1), stufe(-1, 2.5, w), .7)

# Eisriese (Plattkarte): Bänder, die von Wirbeln verzogen werden
B, H = 2048, 1024
def glatt(b, h, a, lo, sx, sy):
    f = np.fft.rfft2(rng.standard_normal((2 * h, b))); k = np.hypot(np.fft.rfftfreq(b)[None] * b * sx, np.fft.fftfreq(2 * h)[:, None] * 2 * h * sy); k[0, 0] = 1
    r = np.fft.irfft2(f * k ** -a * (k > lo), (2 * h, b))[:h]; return r / r.std()
yy, xx = np.mgrid[:H, :B].astype('f4'); v1 = glatt(B, H, 2.3, 3, 1, 1); v2 = glatt(B, H, 1.9, 8, .6, 1.4)
band = np.interp(np.arange(H), np.linspace(0, H, 40), rng.uniform(0, 1, 40)) ; band = nd.gaussian_filter1d(band + rauschen(H, 1., 6)[:, 0] * .07, 3)
t = band[np.clip(yy + v1 * 5 + v2 * 5, 0, H - 1).astype(int)] + v2 * .05 + glatt(B, H, 1.3, 14, .25, 1.6) * .035
t = nd.map_coordinates(t, [yy + v2 * 3, xx + v1 * 3], order=1, mode='wrap')
farben = np.array([[38, 84, 112], [58, 114, 142], [98, 154, 174], [150, 190, 198], [204, 214, 204]], 'f4')
bild = np.stack([np.interp(np.clip(t, 0, 1), np.linspace(0, 1, 5), farben[:, i]) for i in range(3)], -1)
for cx, cy, r in ((610, 590, 46), (1400, 400, 24), (1500, 415, 13), (300, 380, 17)):    # Stürme
    d = np.hypot((xx - cx) / 1.8, yy - cy) / r; w = np.exp(-d ** 2 * 1.4)[..., None]; s = .5 + .5 * np.sin(d * 9 + np.arctan2(yy - cy, (xx - cx) / 1.8) * 2)[..., None]
    bild = bild * (1 - w * .85) + (np.array([214, 226, 222]) * (.72 + .28 * s)) * w * .85
Image.fromarray(np.clip(bild, 0, 255).astype('u1')).save(f'{AUS}/planet.webp', quality=84, method=6)
