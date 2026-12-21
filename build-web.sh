#!/bin/sh
# docs/ klasörünü (GitHub Pages) ve send/words.mjs dosyasını yeniden üretir.
set -e
rm -rf .web && npx expo export --platform web --output-dir .web
mkdir -p docs && cp web/* docs/ && cp .web/_expo/static/js/web/*.js docs/app.js && touch docs/.nojekyll && rm -rf .web
npx --yes esbuild send/entry.ts --bundle --format=esm --outfile=send/words.mjs
