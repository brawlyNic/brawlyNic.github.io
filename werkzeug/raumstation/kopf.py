"""Erneuert in daten/<Raum>/raum.bin nur Punkte, Kollision, Türen, Grenzen und (falls vorhanden) Lichtproben: python kopf.py <Raum> <Backordner> <Zielordner>"""
import gzip
import json
import os
import sys
from raumwahl import raum, kopf, lichtproben

EIN, AUS = sys.argv[2:4]; raum.aufbauen()
roh = gzip.decompress(open(f'{AUS}/raum.bin', 'rb').read()); l = int.from_bytes(roh[:4], 'little')
k = json.loads(roh[4:4 + l]); k.update(kopf())
if os.path.exists(f'{EIN}/proben.npz'):
    k['proben'] = lichtproben(EIN)
t = json.dumps(k).encode(); t += b' ' * (-len(t) % 4)
open(f'{AUS}/raum.bin', 'wb').write(gzip.compress(len(t).to_bytes(4, 'little') + t + roh[4 + l:], 9))
