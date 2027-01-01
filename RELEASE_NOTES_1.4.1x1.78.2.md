# Filterium 1.4.1x1.78.2 — stable

Filterium 1.4.1 is the stable release of the same tested code as `1.4.1bx1.78.2`, based on stable uBlock Origin 1.78.2.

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
- Chromium ZIP, Firefox XPI, and source archive integrity checks: passed.
- `git diff --check`: passed.

The Firefox package is submitted to Mozilla Add-ons and awaits review and signing. It is not yet a Mozilla-approved public installer.
