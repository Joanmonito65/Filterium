# Filterium 1.4.0bx1.78.2 — beta

Filterium 1.4.0 beta is the cross-platform parity build based on the stable uBlock Origin 1.78.2 upstream baseline.

## Highlights

- Firefox and Chromium builds use the complete shared Filterium/uBlock Origin filter catalog.
- The Firefox package is built from the upstream Firefox Manifest V2 platform implementation, not from the Chromium package.
- Modern and classic appearance modes are available across the popup, logger, dashboard, settings, and statistics surfaces.
- The popup includes the existing uBlock Origin picker, zapper, site controls, real request counts, and an adjacent inline logger route where supported.
- Filter-list comparison reports exact matches, cautious host-coverage estimates, and possible conflicts without rewriting third-party rules.
- Firefox-specific commands and permissions remain within the capabilities of the Firefox MV2 platform.

## Verification

- `npm test`: 33 passed.
- Chromium ZIP and Firefox XPI archive integrity checks: passed.
- Waterfox temporary-install smoke test: modern Filterium popup opened, version `1.4.0bx1.78.2` displayed, and AdBlock Tester reported `100/100`.
- The Firefox package was not store-signed; Mozilla signing and review remain required before an AMO listing can be published.

Filterium is an independent fork and is not the official uBlock Origin extension. It credits Raymond Hill, uBlock Origin contributors, and third-party filter-list authors under GPL-3.0-or-later.
