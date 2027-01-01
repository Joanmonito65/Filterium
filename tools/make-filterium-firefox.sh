#!/usr/bin/env bash
#
# Build Filterium with uBlock Origin's full Firefox MV2 platform source.

set -euo pipefail

echo "*** Filterium.firefox: assembling upstream Firefox platform"
bash ./tools/make-firefox.sh

echo "*** Filterium.firefox: applying Filterium package metadata"
rm -rf dist/build/Filterium.firefox
mv dist/build/uBlock0.firefox dist/build/Filterium.firefox
python3 ./tools/make-filterium-firefox-meta.py dist/build/Filterium.firefox

echo "*** Filterium.firefox: package done"
