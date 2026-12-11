#!/usr/bin/env bash
# Baut die Astro-Seite und bereitet sie fuer den Pfad /astro/ auf.
# Nur fuer die Vorschau auf dem eigenen Server; im Betrieb steht die Seite an
# der Wurzel und dieser Schritt entfaellt.
set -euo pipefail
cd "$(dirname "$0")/.."

node scripts/fetch-releases.mjs || true
npx astro build

rm -rf dist-preview
cp -a dist dist-preview
node scripts/prefix-paths.mjs dist-preview /astro/ --index

echo "dist-preview ist fertig"
