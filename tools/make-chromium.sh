#!/usr/bin/env bash
#
# This script assumes a linux environment

set -e

echo "*** Filterium.chromium: Creating Chromium MV2 package"

DES=dist/build/Filterium.chromium
rm -rf $DES
mkdir -p $DES

echo "*** Filterium.chromium: Copying common files"
bash ./tools/copy-common-files.sh $DES

# Chromium-specific
echo "*** Filterium.chromium: Copying Chromium-specific files"
cp platform/chromium/*.js   $DES/js/
cp platform/chromium/*.html $DES/
cp platform/chromium/*.json $DES/

# Chrome store-specific
cp -R $DES/_locales/nb $DES/_locales/no

echo "*** Filterium.chromium: Generating metadata..."
python3 tools/make-chromium-meta.py $DES/

make_zip() {
    archive_name="$1"
    folder_name="$2"
    pushd "$(dirname "$DES")" > /dev/null
    # Rebuild the archive from the current folder instead of retaining entries
    # that may have been removed from the previous build.
    rm -f "$archive_name"
    if command -v zip > /dev/null 2>&1; then
        zip "$archive_name" -qr "$folder_name"/*
    else
        python3 - "$archive_name" "$folder_name" <<'PY'
from pathlib import Path
import sys
import zipfile

archive = Path(sys.argv[1])
root = Path(sys.argv[2])
with zipfile.ZipFile(archive, 'w', compression=zipfile.ZIP_DEFLATED) as bundle:
    for path in root.rglob('*'):
        if path.is_file():
            bundle.write(path, path.relative_to(root).as_posix())
PY
    fi
    popd > /dev/null
}

if [ "$1" = all ]; then
    echo "*** Filterium.chromium: Creating plain package..."
    make_zip Filterium.chromium.zip "$(basename "$DES")"
elif [ -n "$1" ]; then
    echo "*** Filterium.chromium: Creating versioned package..."
    make_zip "Filterium_$1.chromium.zip" "$(basename "$DES")"
fi

echo "*** Filterium.chromium: Package done."
