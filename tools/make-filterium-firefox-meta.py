#!/usr/bin/env python3

"""Apply Filterium identity and package a Firefox build from uBO's Firefox path."""

import json
import re
import sys
import zipfile
from pathlib import Path


PROJECT_DIR = Path(__file__).resolve().parent.parent
FILTERIUM_ID = "filterium@joanmonito65.github.io"
FILTERIUM_HOME = "https://github.com/Joanmonito65/Filterium"


def read_json(path: Path) -> dict:
    with path.open(encoding="utf-8") as source:
        return json.load(source)


def write_json(path: Path, value: dict) -> None:
    with path.open("w", encoding="utf-8", newline="\n") as destination:
        json.dump(value, destination, indent=2, sort_keys=True)
        destination.write("\n")


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("Usage: make-filterium-firefox-meta.py <build-directory>")

    build_dir = Path(sys.argv[1]).resolve()
    if not build_dir.is_dir():
        raise SystemExit(f"Firefox build directory not found: {build_dir}")

    package = read_json(PROJECT_DIR / "package.json")
    filterium_version = str(package.get("version", ""))
    stage = package.get("filteriumStage", "")
    build = package.get("filteriumBuild")
    upstream_version = (PROJECT_DIR / "dist" / "version").read_text(encoding="utf-8").strip()
    upstream_record = (PROJECT_DIR / "UPSTREAM.md").read_text(encoding="utf-8")
    version_record = re.search(r"^- Upstream release: ([0-9.]+)$", upstream_record, re.MULTILINE)

    if re.fullmatch(r"\d+\.\d+\.\d+", filterium_version) is None:
        raise SystemExit("package.json version must be a three-part numeric Filterium version.")
    if stage not in ("", "a", "b", "p"):
        raise SystemExit("package.json filteriumStage must be empty, a, b, or p.")
    if isinstance(build, int) is False or build < 1 or build > 65535:
        raise SystemExit("package.json filteriumBuild must be an integer from 1 to 65535.")
    if re.fullmatch(r"\d+\.\d+\.\d+", upstream_version) is None:
        raise SystemExit("dist/version must be a three-part upstream version.")
    if version_record is None or version_record.group(1) != upstream_version:
        raise SystemExit("UPSTREAM.md and dist/version do not identify the same upstream release.")

    manifest_path = build_dir / "manifest.json"
    manifest = read_json(manifest_path)
    source_manifest = read_json(PROJECT_DIR / "platform" / "firefox" / "manifest.json")
    if manifest.get("manifest_version") != 2 or source_manifest.get("manifest_version") != 2:
        raise SystemExit("The Filterium Firefox edition must use the full Manifest V2 source.")
    if manifest.get("permissions") != source_manifest.get("permissions"):
        raise SystemExit("Generated Firefox permissions differ from the upstream Firefox manifest.")

    version_name = f"{filterium_version}{stage}x{upstream_version}"
    manifest_version = f"{filterium_version}.{build}"
    icons = {
        "16": "img/filterium_16.png",
        "32": "img/filterium_32.png",
        "64": "img/filterium_64.png",
        "128": "img/filterium_128.png",
    }
    required_icons = set(icons.values()) | {"img/filterium_64.png"}
    missing_icons = sorted(icon for icon in required_icons if not (build_dir / icon).is_file())
    if missing_icons:
        raise SystemExit(f"Filterium Firefox icon files are missing: {', '.join(missing_icons)}")

    manifest["name"] = "Filterium"
    manifest["short_name"] = "Filterium"
    manifest["author"] = "Filterium maintainers; based on uBlock Origin by Raymond Hill and contributors"
    manifest["homepage_url"] = FILTERIUM_HOME
    # support_url is not part of Firefox's manifest schema; use the public
    # GitHub repository for help links in the UI and AMO listing metadata.
    manifest.pop("support_url", None)
    # Firefox does not implement Chromium's `version_name`. Keep a numeric
    # Filterium version for AMO update ordering and put the canonical label in
    # Filterium's UI and upstream's internal app metadata instead.
    manifest["version"] = manifest_version
    manifest.pop("version_name", None)
    manifest["icons"] = icons
    manifest["browser_action"]["default_title"] = "Filterium"
    manifest["browser_action"]["default_icon"] = {
        "16": "img/filterium_16.png",
        "32": "img/filterium_32.png",
        "64": "img/filterium_64.png",
    }
    firefox_id = manifest["browser_specific_settings"]["gecko"].get("id")
    if firefox_id != source_manifest["browser_specific_settings"]["gecko"].get("id"):
        raise SystemExit("Generated Firefox manifest does not retain the upstream Gecko settings baseline.")
    manifest["browser_specific_settings"]["gecko"]["id"] = FILTERIUM_ID
    if "sidebar_action" in manifest:
        manifest["sidebar_action"]["default_title"] = "Filterium"
        manifest["sidebar_action"]["default_icon"] = "img/filterium_64.png"
    write_json(manifest_path, manifest)

    version_script = build_dir / "js" / "filterium-version.js"
    version_script.write_text(
        f"globalThis.filteriumBuildVersion = {json.dumps(version_name)};\n",
        encoding="utf-8",
        newline="\n",
    )

    # Preserve uBO's internal upstream-version semantics while exposing the
    # complete Filterium label to its existing About and Statistics APIs.
    background_api = build_dir / "js" / "vapi-background.js"
    background_text = background_api.read_text(encoding="utf-8")
    background_text, version_count = re.subn(
        r"version: \(\( \) => \{.*?\n    \}\)\(\),\n    versionName: manifest\.version_name \|\| manifest\.version,",
        "version: " + json.dumps(upstream_version) + ",\n"
        "    versionName: " + json.dumps(version_name) + ",",
        background_text,
        count=1,
        flags=re.DOTALL,
    )
    if version_count != 1:
        raise SystemExit("Could not safely apply Firefox version metadata to vapi-background.js.")
    background_api.write_text(background_text, encoding="utf-8", newline="\n")

    # This upstream logo is not referenced by the Filterium Firefox manifest or UI.
    upstream_logo = build_dir / "img" / "ublock.svg"
    if upstream_logo.exists():
        upstream_logo.unlink()

    archive_path = PROJECT_DIR / "dist" / "build" / f"Filterium_{version_name}.firefox.xpi"
    archive_path.parent.mkdir(parents=True, exist_ok=True)
    if archive_path.exists():
        archive_path.unlink()
    with zipfile.ZipFile(archive_path, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for path in sorted(build_dir.rglob("*")):
            if path.is_file():
                archive.write(path, path.relative_to(build_dir).as_posix())

    print(f"Firefox manifest version: {manifest['version']}")
    print(f"Filterium display version: {version_name}")
    print(f"Firefox extension ID: {FILTERIUM_ID}")
    print(f"Inherited permissions: {', '.join(manifest['permissions'])}")
    print(f"Unpacked build: {build_dir}")
    print(f"XPI package: {archive_path}")


if __name__ == "__main__":
    main()
