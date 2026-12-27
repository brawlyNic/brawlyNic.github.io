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
STIMME = {'kaja': (2, .8), 'lotse': (8, .87)}       # Sprecher im Modell, Tempo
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


ARTEN = {'funk': funk, 'rekorder': rekorder}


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
        a = tts.generate(satz, g); x = schneiden(np.array(a.samples, dtype=np.float64)); assert a.sample_rate == RATE
        x = ARTEN.get(art, bordrechner)(x, np.random.default_rng(zlib.crc32(k.encode()))); x *= .8 / np.abs(x).max()
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-ar', '32000', '-b:a', '56k', str(ziel / f'{k}.mp3')], input=x.astype('<f4').tobytes(), check=True)
        dauer[k] = round(len(x) / RATE, 2); print(k, dauer[k], satz)
    liste.write_text(json.dumps(dauer, indent=1) + '\n')


main()
