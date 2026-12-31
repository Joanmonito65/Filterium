# Filterium additions

Filterium is an independent open-source Chromium Manifest V2 fork of uBlock Origin. This wiki documents **only features and interface additions made by Filterium**. The filtering engine, filter syntax, rule system, logger foundations, and many dashboard controls are inherited from uBlock Origin and are not re-described here. For those upstream features, use the [uBlock Origin wiki](https://github.com/gorhill/uBlock/wiki).

Filterium-specific pages explain what was added, where it appears, what data it uses, and where its limits are. A Filterium presentation around an upstream control does not make the underlying control a Filterium invention.

## Filterium-only feature guide

- [[Filterium UI and customization]] — Filterium identity, popup presentation, independent per-page modern/classic choices, shared visual preferences, and local CSS.
- [[Global protection control]] — the extra Filterium-wide pause control and how it differs from the upstream current-site control.
- [[Filter list explorer]] — category navigation, list metadata, the optional AI-interface list, and bounded exact-line comparison.
- [[Logger additions]] — the inline popup logger and Filterium-only search, grouping, copy, and display preferences.
- [[Compatibility assistant and profiles]] — page-context summaries, reversible session adjustments, profile presets, and custom profile snapshots.
- [[Configuration backup and restore]] — category-selected exports and a review step before imports.
- [[Statistics and advanced details]] — Filterium's extra statistics page, true counters, list status, disclosure, and per-page preferences.
- [[Keyboard shortcuts]] — Filterium commands exposed through Chromium's extension shortcut system.
- [[Privacy and performance]] — Filterium-specific data handling and boundaries around upstream sync and list updates.

## What this wiki intentionally leaves to upstream

Read the [uBlock Origin wiki](https://github.com/gorhill/uBlock/wiki) for the original popup switches, static and dynamic filtering, cosmetic filtering, scriptlets and redirects, custom filter syntax, trusted sites, element picker and zapper behavior, filter subscription controls, advanced settings, the native logger features, and browser integration. Filterium retains those upstream capabilities; this wiki covers only its additional layers.

## Project and attribution

Filterium is an independent fork, not an official uBlock Origin release. The filtering engine and much of the extension architecture come from [uBlock Origin](https://github.com/gorhill/uBlock), created by Raymond Hill (gorhill) with contributions from the project community. Filterium preserves applicable copyright and license notices and is distributed under GPL-3.0-or-later. See the [Filterium source repository](https://github.com/Joanmonito65/Filterium), its [license](https://github.com/Joanmonito65/Filterium/blob/main/LICENSE.txt), and the upstream [contributors](https://github.com/gorhill/uBlock/graphs/contributors).
