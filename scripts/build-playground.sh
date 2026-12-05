#!/bin/sh
set -eu
site=$(cd "$(dirname "$0")/.." && pwd)
compiler=$(cd "${1:-../hopper}" && pwd)
cd "$compiler"
sh scripts/build-playground.sh
cp playground/generated/host.js playground/generated/host_bg.wasm "$site/public/compiler/"
