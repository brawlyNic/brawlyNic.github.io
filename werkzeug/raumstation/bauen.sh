#!/bin/sh
# Alles neu bauen: ./bauen.sh [Lightmap-Größe] [Samples]
# Braucht Python 3.13 mit "pip install bpy pillow scipy" (Pfad in PY) und Node mit playwright (nur für bilder.js).
set -e
cd "$(dirname "$0")"
PY=${PY:-python3}; GR=${1:-3072}; SA=${2:-28}; ZW=${ZW:-/tmp/raumstation}; Z=../../spiele/raumstation/daten
mkdir -p "$ZW" "$Z"
[ -n "$NUR_LICHT" ] || $PY texturen.py "$Z"
[ -n "$NUR_LICHT" ] || node bilder.js "$Z"
$PY backen.py "$ZW" "$GR" "$SA"
$PY export.py "$ZW" "$Z" "$GR"
