#!/bin/bash
# Recreate all data layers from the December 2026 snapshot.
set -euo pipefail
cd "$(dirname "$0")"
export MAPS="${MAPS:-/mnt/newvolume/Map/Downloads-Map}"
export VAULT="${VAULT:-$HOME/Documents/Lore/Lore}"
test -d "$VAULT/World/Nations" || { echo "Point VAULT to the directory containing World/Nations." >&2; exit 1; }
test -f "$MAPS/centralerisdarmap updated.png" || { echo "Set MAPS to the folder containing the three PNGs and the Wonderdraft projects." >&2; exit 1; }
mkdir -p tiles app/data
g++ -std=c++17 -O3 -shared -fPIC src/lib.cpp -o lib.so
python3 src/decode.py
python3 src/reg.py
cp cland.png app/data/central-land.png
python3 src/export.py
python3 src/layers.py
python3 src/build.py
python3 src/plate.py
node src/plate.cjs
cp tiles/layout.json app/data/central-placement.json
node - <<'JS'
const sharp=require('sharp')
Promise.all(['g','w'].map(t=>sharp(t+'base.png').webp({quality:t==='w'?82:92,effort:4}).toFile('app/data/'+(t==='w'?'world':'grimmel')+'.webp'))).catch(err=>{console.error(err);process.exit(1)})
JS
python3 src/atlas.py
python3 src/context.py
python3 src/palette.py
