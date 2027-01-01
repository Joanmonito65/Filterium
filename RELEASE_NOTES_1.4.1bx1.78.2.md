# Filterium 1.4.1bx1.78.2 — beta

Filterium 1.4.1 beta is a focused patch release based on stable uBlock Origin 1.78.2.

## Fix

- Fixed the expanded popup action-card layout. Tool descriptions now respect the available flex width, stay aligned with their icons, and truncate cleanly instead of overflowing when the popup is enlarged.
- Added a regression test covering the large-popup sizing and ellipsis rules.

## Preserved functionality

- Full uBlock Origin filtering engine and filter-list catalog.
- Filterium modern/classic interface modes, logger, dashboard, profiles, backup/restore, and appearance preferences.
- Separate Firefox MV2 build assembled from the official uBlock Origin Firefox source.

## Verification

- `npm test`: 34 passed, 0 failed.
- Targeted ESLint for the changed popup-layout test: passed.
- Chromium ZIP and Firefox XPI archive integrity checks: passed.
- `git diff --check`: passed.
- Waterfox live smoke test: the preceding alpha package showed the modern popup, real request counts, logger, and AdBlock Tester 100/100. This beta package was verified with automated tests and archive/manifest checks; it was not reloaded into Waterfox during this publication pass.

This is a beta package. Firefox Add-ons publication remains subject to Mozilla review and signing.
