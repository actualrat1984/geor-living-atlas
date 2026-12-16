#!/bin/bash
# No command here modifies any original PNG, vault note or Wonderdraft project.
set -euo pipefail
cd "$(dirname "$0")"
export MAPS="${MAPS:-/mnt/newvolume/Map/Downloads-Map}"
mkdir -p build app/compiled
if [[ "${1:-}" == '--native' ]]; then
 bash rebuild-native.sh
else
 g++ -std=c++17 -O3 -shared -fPIC src/lib.cpp -o lib.so
 python3 src/decode.py w
fi
python3 src/survey.py
python3 src/extend.py
python3 src/swatch.py
node src/plain.cjs
python3 src/frontiers.py
g++ -std=c++17 -O3 src/relax.cpp -o build/relax
build/relax
python3 src/pigment.py
python3 src/joined.py
g++ -std=c++17 -O3 -fopenmp src/paint.cpp -o build/paint
OMP_NUM_THREADS="${OMP_NUM_THREADS:-6}" build/paint
node src/publish.cjs
python3 src/wd_labels.py "$MAPS/Central erisdar map/Beta 4.wonderdraft_map" app/data/central-labels.json
python3 src/relabel.py
python3 tests/topology.py
python3 tests/geometry.py
python3 src/world_labels.py
python3 src/world.py
python3 src/library.py "${VAULT:-$HOME/Documents/Lore/Lore}"
python3 src/world_owners.py
python3 src/title_layout.py
node tests/render.cjs
python3 app/pack.py Geor-Atlas-10.0.html
python3 tests/release.py Geor-Atlas-10.0.html
node tests/living.cjs
cp build/Erisdar.webp Erisdar-Refined.webp
