"""Lädt die Raumdatei raeume/<Name>.py nach dem ersten Kommandozeilenargument und ergänzt fehlende Angaben."""
import importlib
import json
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HIER, 'raeume'))
name = sys.argv[1]
raum = importlib.import_module(name)
x0, x1, z0, z1 = raum.GRENZEN
for k, v in dict(PUNKTE={}, BODEN=[], TUEREN={}, STRAHLEN=None, LICHTER=[], SPIEGEL=[[x0, 0, z0], [x1, 4, z1]], SONDE=[(x0 + x1) / 2, 1.9, (z0 + z1) / 2],
                 LEITLICHT=[0, 1, .15], DUNST=[.035, .06, .075, .0055], BELICHTUNG=2, WEITE=40, SCHNEE=0, HIMMEL=None, GELAENDE=None, INNEN=None).items():
    if not hasattr(raum, k):
        setattr(raum, k, v)

# Eigene Aufkleber- und Schirmtafel eines Raums, sonst gelten die gemeinsamen
TAFELORT = getattr(raum, 'TAFEL', name)         # TAFEL = 'eis': gemeinsame Tafel aller Gebäude der offenen Eiswelt (daten/eis)
_eigen = os.path.join(HIER, 'raeume', TAFELORT + '.atlas.json')
GEMEINSAM = json.load(open(os.path.join(HIER, 'atlas.json'))); ATLAS = {**GEMEINSAM, **(json.load(open(_eigen)) if os.path.exists(_eigen) else {})}
TAFELN = [t for t in ('kleber', 'schirme') if ATLAS[t] is not GEMEINSAM[t]]


def kopf():
    """Alles, was ohne neues Licht geändert werden kann"""
    import geo
    return dict(kollision=[[*k, True] for k in geo.kollision], punkte=raum.PUNKTE, tueren={**geo.tueren, **raum.TUEREN}, beweglich=geo.bewegliche, kasten=geo.kasten_namen, tafeln=TAFELN, **({'tafelort': TAFELORT} if TAFELORT != name else {}), grenzen=raum.GRENZEN, boden=raum.BODEN,
                spiegel=raum.SPIEGEL, sonde=raum.SONDE, leitlicht=raum.LEITLICHT, dunst=raum.DUNST, belichtung=raum.BELICHTUNG, strahlen=raum.STRAHLEN,
                weite=raum.WEITE, schnee=raum.SCHNEE, **(dict(hoehen=raum.GELAENDE.daten()) if raum.GELAENDE else {}))


def lichtproben(ordner):
    import base64
    import numpy as np
    d = np.load(f'{ordner}/proben.npz'); hoch = float(max(np.percentile(d['werte'], 99.9), .01))
    return dict(von=np.round(d['von'], 3).tolist(), zahl=d['zahl'].tolist(), schritt=np.round(d['schritt'], 4).tolist(), max=hoch,
                werte=base64.b64encode((np.clip(d['werte'] / hoch, 0, 1) ** (1 / 3) * 255 + .5).astype('u1').tobytes()).decode())
