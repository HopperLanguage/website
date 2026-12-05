#!/bin/sh
set -eu
site=$(cd "$(dirname "$0")/.." && pwd)
compiler=$(cd "${1:-../hopper}" && pwd)
stage="$site/.build/playground"
mkdir -p "$stage" "$site/public/compiler"
cd "$compiler"
sh scripts/build-playground.sh
cp playground/generated/host.js playground/generated/host_bg.wasm "$site/public/compiler/"
cp playground/*.mjs playground/package*.json "$stage/"
cp -R playground/generated "$stage/"
cp "$site/scripts/playground-run.mjs" "$stage/"
sed 's|src="./main.mjs"|src="./playground-run.mjs"|' playground/index.html > "$stage/index.html"

cd "$stage"
npm ci
npm run build -- --base /editor/
cp node_modules/monaco-editor/LICENSE dist/monaco-LICENSE.txt
cp node_modules/monaco-editor/ThirdPartyNotices.txt dist/monaco-ThirdPartyNotices.txt
rm -rf "$site/public/editor"
mkdir -p "$site/public/editor"
cp -R dist/. "$site/public/editor/"
