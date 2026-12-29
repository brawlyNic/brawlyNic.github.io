#!/bin/sh
# Einen Raum bauen: ./bauen.sh <Raum> [Lightmap-Größe] [Samples], z. B. ./bauen.sh deck
# Ergebnis: spiele/raumstation/daten/<Raum>/. Raumdateien liegen in raeume/, das Gerüst beschreibt spiele/raumstation/SCHNITTSTELLEN.md.
# NUR_KOPF=1    nur Punkte, Kollision, Türen und Grenzen erneuern (Geometrie unverändert)
# NUR_PROBEN=1  dazu die Lichtproben für bewegliche Dinge
# BILDER=1      auch die gemeinsamen Texturen, Aufkleber und Bildschirme (braucht Node mit playwright)
# Eigene Tafel je Raum: raeume/<Raum>.atlas.json (Aufbau wie atlas.json) und raeume/<Raum>.bilder.js mit Object.assign(K, {...}) und Object.assign(S, {...})
# Gebäude der Eiswelt (TAFEL = 'eis') teilen sich eine Tafel: node bilder.js ../../spiele/raumstation/daten/eis eis
# Braucht Python 3.13 mit "pip install bpy pillow scipy" (Pfad in PY).
set -e
export OPENBLAS_NUM_THREADS=${OPENBLAS_NUM_THREADS:-1}
cd "$(dirname "$0")"
RAUM=${1:?Raumname fehlt}; GR=${2:-3072}; SA=${3:-28}; PY=${PY:-python3}; ZW=${ZW:-/tmp/raumstation}/$RAUM; D=../../spiele/raumstation/daten; Z=$D/$RAUM
mkdir -p "$ZW" "$Z"
[ -z "$BILDER" ] || { $PY texturen.py "$D"; node bilder.js "$D"; }
[ ! -f "raeume/$RAUM.atlas.json" ] || [ -n "$OHNE_TAFEL" ] || node bilder.js "$Z" "$RAUM"
if [ -n "$NUR_KOPF$NUR_PROBEN" ]; then
  [ -z "$NUR_PROBEN" ] || $PY backen.py "$RAUM" "$ZW" 1024 "$SA"
  $PY kopf.py "$RAUM" "$ZW" "$Z"
else
  $PY backen.py "$RAUM" "$ZW" "$GR" "$SA"
  $PY export.py "$RAUM" "$ZW" "$Z" "$GR"
fi
