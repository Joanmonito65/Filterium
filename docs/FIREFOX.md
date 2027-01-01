# Filterium for Firefox

Filterium's Firefox edition is assembled from the full Firefox implementation in the official uBlock Origin stable source, not from the Chromium package. The shared `src/` tree contains Filterium's interface additions; `platform/firefox/` supplies Firefox's own Manifest V2 manifest and platform adapters.

## Source baseline

- Upstream: [uBlock Origin](https://github.com/gorhill/uBlock)
- Stable tag: `1.78.2`
- Exact upstream commit: `6e0acf8de00de87d8982f14ae58a4fdcab258b19`
- Firefox source: `platform/firefox/` plus the shared upstream source tree
- Manifest generation: upstream `tools/make-firefox.sh`, followed by `tools/make-filterium-firefox-meta.py`

See [UPSTREAM.md](../UPSTREAM.md) for the release record and the separation between upstream code and Filterium-specific changes.

## Build

On a system with GNU Make, Bash, Python 3, the upstream filter assets, and the repository's normal build prerequisites, run:

```sh
make firefox
```

The local beta build creates an unpacked directory at `dist/build/Filterium.firefox` and an XPI at `dist/build/Filterium_1.4.0bx1.78.2.firefox.xpi`.

The Firefox manifest version is the numeric Filterium version plus the packaging revision (`1.4.0.22` for this build), so AMO can order updates. Firefox does not implement Chromium's `version_name` manifest field. The build embeds the complete `1.4.0bx1.78.2` label in the Filterium popup and upstream app-version metadata. Firefox's Add-ons Manager displays the numeric manifest version. This follows [VERSIONING.md](../VERSIONING.md). The Gecko extension ID is `filterium@joanmonito65.github.io`, which is distinct from the upstream extension ID.

## Permissions and review

The Firefox build retains the permissions declared by the stable upstream Firefox manifest. It does not add permissions for Filterium's interface or list-comparison features. See [AMO_REVIEWER_NOTE.md](../AMO_REVIEWER_NOTE.md) for a reviewer-note draft that maps the permissions to the inherited filtering and browser integration functionality.

Mozilla must sign add-ons before they can be installed in ordinary Firefox Release and Beta builds. A locally generated XPI is suitable for structural validation and temporary development testing; it is not a Mozilla-signed public installer. AMO listing, signing, and approval are controlled by Mozilla and are not guaranteed.

## Verification status

Build, manifest, permissions-parity, archive-integrity, and lint results are recorded in `PROJECT_STATUS.md` and `CHANGELOG.md`. A successful package build alone does not establish that every Firefox UI and filtering path has been tested in a live Firefox browser.
