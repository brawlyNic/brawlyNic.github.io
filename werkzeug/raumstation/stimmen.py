"""Sprecherstimmen der Zwischenszenen erzeugen: python3 stimmen.py <Modellordner> [Kennung ...]

Die Stimmen sind künstlich (Supertonic 3, Lizenz OpenRAIL-M, läuft lokal über "pip install sherpa-onnx numpy").
Modellordner: duration_predictor.onnx, text_encoder.onnx, vector_estimator.onnx, vocoder.onnx, tts.json, unicode_indexer.bin, voice.bin.
Texte stehen in spiele/raumstation/film/texte.js. Braucht außerdem node und ffmpeg.
"""
import json, re, subprocess, sys, zlib
from pathlib import Path
import numpy as np
import sherpa_onnx as so

HIER = Path(__file__).resolve().parent
FILM = HIER.parent.parent / 'spiele/raumstation/film'
STIMME = {'kaja': (2, .8), 'lotse': (8, .87), 'okoye': (3, .84), 'wilk': (6, .82), 'echo': (2, .78), 'chor': (2, .74)}       # Sprecher im Modell, Tempo
CHOR = [(2, 0, 1), (6, -3, .8), (3, -1, .8), (9, -5, .7), (0, 2, .6), (7, -8, .7), (4, -12, .8)]       # Sprecher, Halbtöne, Lautstärke
RATE = 44100


def band(x, unten, oben):
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / RATE)
    return np.fft.irfft(f / np.sqrt(1 + (unten / np.maximum(q, 1)) ** 6) / np.sqrt(1 + (q / oben) ** 6), len(x))


def schneiden(x, rand=.03):
    laut = np.flatnonzero(np.abs(x) > .012); r = int(rand * RATE)
    return x[max(0, laut[0] - r):laut[-1] + r * 3]


def bordrechner(x, z):
    y = band(x, 130, 7000); d = int(.0085 * RATE); y[d:] += .28 * y[:-d].copy()      # feine Doppelung: klingt nach Lautsprecher
    return np.tanh(y * 1.7)


def funk(x, z):
    """Zwei Tage alter Funkspruch: schmales Band, übersteuert, mit Aussetzern und Störungen."""
    x = np.concatenate([np.zeros(int(.12 * RATE)), x, np.zeros(int(.2 * RATE))]); n = len(x)
    y = np.tanh(band(x / np.abs(x).max(), 420, 2900) * 5.5) * .6
    an = np.ones(n); t = .25
    while t * RATE < n:
        t += z.uniform(.09, .42); a = int(t * RATE); an[a:a + int(z.uniform(.012, .05) * RATE)] = z.uniform(0, .15)
    huelle = np.interp(np.arange(n), np.arange(0, n + 900, 900), np.convolve(z.random(n // 900 + 2), [.3, .4, .3], 'same'))
    rausch = band(z.normal(size=n), 700, 4200); knack = np.zeros(n)
    for a in z.integers(0, n - 400, int(n / RATE * 9)): knack[a:a + 300] += z.uniform(-.7, .7) * np.exp(-np.arange(300) / z.uniform(8, 50))
    y = y * np.convolve(an, np.ones(60) / 60, 'same') + rausch * (.05 + .12 * huelle ** 2 + .22 * (1 - an)) + band(knack, 300, 5000) * .5
    r = int(.05 * RATE); y[:r] *= np.linspace(0, 1, r); y[-r:] *= np.linspace(1, 0, r)
    return y


def rekorder(x, z):
    """Kleines Aufnahmegerät: warm, nah, mit etwas Bandrauschen."""
    x = np.concatenate([np.zeros(int(.15 * RATE)), x, np.zeros(int(.25 * RATE))]); y = np.tanh(band(x / np.abs(x).max(), 210, 4600) * 1.8) * .7 + band(z.normal(size=len(x)), 900, 6000) * .012
    r = int(.06 * RATE); y[:r] *= np.linspace(0, 1, r); y[-r:] *= np.linspace(1, 0, r)
    return y


def tiefer(x, halb):
    """Wie ein langsamer laufendes Band: tiefer und länger."""
    q = 2 ** (halb / 12); return np.interp(np.arange(0, len(x) - 1, q), np.arange(len(x)), x)


def nah(x, z):
    return np.tanh(band(x / np.abs(x).max(), 75, 12000) * 1.3) * .8


def tuer(x, z):
    """Durch Stahl gesprochen: dumpf, mit Eigenton der Platte."""
    x = np.concatenate([x / np.abs(x).max(), np.zeros(int(.5 * RATE))]); y = band(x, 160, 1500); aus = y.copy()
    for ms, a in ((11, .5), (17, .42), (29, .34), (43, .26), (71, .2), (113, .14)): d = int(ms / 1000 * RATE); aus[d:] += a * y[:-d]
    return np.tanh(aus * 1.2)


def kehle(x, z, tief=.5, flattern=27):
    """Fast die richtige Stimme. Darunter läuft etwas Tieferes mit, das nicht atmet."""
    x = x / np.abs(x).max(); n = len(x); t = np.arange(n) / RATE
    h = np.convolve(np.abs(x), np.ones(1200) / 1200, 'same'); brumm = np.sign(np.sin(2 * np.pi * flattern * t + 3 * np.sin(2 * np.pi * 2.3 * t))) * .5 + z.normal(size=n) * .35
    return np.tanh((x * (.86 + .14 * np.sin(2 * np.pi * flattern * t)) + band(brumm * h * 2.4, 60, 900) * tief) * 1.4) * .8


def echo(x, z):
    """Geborgte Schnipsel: harte Schnitte an beiden Enden, ein Stolperer mittendrin."""
    y = kehle(x, z, .32, 31); a = int(len(y) * z.uniform(.3, .4)); s = int(.055 * RATE); y = np.concatenate([y[:a], y[a - s:a], y[a - s:a], y[a:]]); r = 90
    y = y[int(.035 * RATE):-int(.09 * RATE)]; y[:r] *= np.linspace(0, 1, r); y[-r:] *= np.linspace(1, 0, r); return y


def brust(x, z):
    """Wilks Satz aus dem Brustkorb des Jägers."""
    y = tiefer(x, -2.5); y = kehle(y, z, .9, 23); d = int(.021 * RATE); y[d:] += .45 * y[:-d].copy(); return np.tanh(band(y, 55, 5200) * 1.5)


ARTEN = {'funk': funk, 'rekorder': rekorder, 'nah': nah, 'tuer': tuer, 'echo': echo, 'brust': brust}


def chor(satz, k, sprich_ein, z):
    """Viele Stimmen. In s10_1 reden sie durcheinander, danach finden sie denselben Takt."""
    saetze = re.findall(r'[^.?!]+[.?!]', satz); wirr = k == 's10_1'; teile = []
    for i, (sid, halb, laut) in enumerate(CHOR):
        x = tiefer(sprich_ein(sid, .8 * 2 ** (-halb / 24), saetze[i % len(saetze)].strip() if wirr else satz), halb); teile.append((x / np.abs(x).max() * laut, halb))
    ziel = int(np.median([len(x) for x, _ in teile])); n = int(ziel * (3.2 if wirr else 1) + .8 * RATE); aus = np.zeros(n)
    for i, (x, halb) in enumerate(teile):
        if wirr:
            for w in range(2): a = int(z.uniform(0, n - len(x) - 1)) if n > len(x) + 1 else 0; aus[a:a + len(x)] += x * z.uniform(.4, 1)
        else: x = np.interp(np.linspace(0, len(x) - 1, ziel), np.arange(len(x)), x); a = int(z.uniform(0, .035 if k == 's10_3' else .11) * RATE); aus[a:a + ziel] += x
    y = kehle(aus, z, .5, 19); d = int(.047 * RATE); y[d:] += .4 * y[:-d].copy(); return np.tanh(band(y, 50, 7000) * 1.3)


def main():
    m = Path(sys.argv[1]); nur = sys.argv[2:]
    js = subprocess.run(['node', '--input-type=module', '-e', f"import('{(FILM / 'texte.js').as_uri()}').then(m => console.log(JSON.stringify(m.TEXTE)))"], capture_output=True, text=True, check=True).stdout
    tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=4, supertonic=so.OfflineTtsSupertonicModelConfig(
        *[str(m / f) for f in ('duration_predictor.onnx', 'text_encoder.onnx', 'vector_estimator.onnx', 'vocoder.onnx', 'tts.json', 'unicode_indexer.bin', 'voice.bin')]))))
    ziel = FILM / 'stimmen'; ziel.mkdir(exist_ok=True); liste = ziel / 'dauer.json'; dauer = json.loads(liste.read_text()) if liste.exists() else {}
    for k, (wer, text, art, *sprich) in ((k, (*v, '')[:4] if len(v) < 4 else v) for k, v in json.loads(js).items()):
        if nur and k not in nur: continue
        g = so.GenerationConfig(); g.sid, g.speed = STIMME[wer]; g.num_steps = 24; g.extra = {'lang': 'de'}
        satz = re.sub(r'^\s*…\s*|\s*…\s*$', '', (sprich[0] if sprich and sprich[0] else text)).strip(); satz += '' if satz[-1] in '.!?' else '.'
        def sprich_ein(sid, tempo, text=satz):
            g.sid, g.speed = sid, tempo; a = tts.generate(text, g); assert a.sample_rate == RATE; return schneiden(np.array(a.samples, dtype=np.float64))
        z = np.random.default_rng(zlib.crc32(k.encode())); x = chor(satz, k, sprich_ein, z) if art == 'chor' else sprich_ein(*STIMME[wer])
        x = x if art == 'chor' else ARTEN.get(art, bordrechner)(x, z); x *= .8 / np.abs(x).max()
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-ar', '32000', '-b:a', '56k', str(ziel / f'{k}.mp3')], input=x.astype('<f4').tobytes(), check=True)
        dauer[k] = round(len(x) / RATE, 2); print(k, dauer[k], satz)
    liste.write_text(json.dumps(dauer, indent=1) + '\n')


main()
