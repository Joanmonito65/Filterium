# Filterium upstream record

## Verified baseline

<!-- BEGIN FILTERIUM UPSTREAM BASELINE -->
- Upstream repository: https://github.com/gorhill/uBlock
- Upstream project: uBlock Origin
- Upstream release: 1.78.2
- Stable tag: `1.78.2`
- Exact commit: `6e0acf8de00de87d8982f14ae58a4fdcab258b19`
- Release date: 2026-12-23
- Last synchronized: 2026-12-25
- Latest stable release re-verified: 2026-12-31
- Official release record: https://github.com/gorhill/uBlock/releases/tag/1.78.2
- Chromium manifest: Manifest V2, background page `background.html`, minimum Chromium 119.
<!-- END FILTERIUM UPSTREAM BASELINE -->

## Current Filterium version state

- Filterium stable version: `1.4.1x1.78.2` (the same tested code as the beta patch, fixing expanded-popup action-card overflow while retaining cross-platform command parity, the shared packaged filter catalog, Firefox Manifest V2 source path, and packaged filter-list recovery). The GitHub stable release is published; the Firefox package is submitted to Mozilla Add-ons and awaits review.
- Canonical format and release-stage rules: see [VERSIONING.md](VERSIONING.md).
- The Chromium manifest's numeric update key is generated separately; the user-facing version is stored in `version_name`.

At the time of this baseline correction, the official release page listed 1.78.2 as the latest stable release and marked 1.78.3b1 as a pre-release. The checkout before correction was at `c368c595c57f6de1ac6b80fbd664470d3357a075`, described locally as `1.78.3b0-5`; it was a development build, not a stable release. Filterium changes were saved on a checkpoint branch and applied to this stable tag with a three-way patch. The patch applied without conflicts.

## Firefox platform source

The Firefox edition uses the same verified upstream stable tag and exact commit recorded above. It is assembled through upstream `tools/make-firefox.sh` from the shared source tree and `platform/firefox/` Firefox-specific manifest and adapters. The Filterium packaging step changes the product identity, Gecko ID, icons, and Filterium version metadata; it checks that the generated Firefox permission list still matches the upstream Firefox manifest. The Chromium manifest and the Manifest V3 Firefox port are not used for this edition.

## Upstream functionality incorporated

Filterium uses the complete source tree from stable tag 1.78.2 as its upstream base. The official release notes list fixes for long static filter patterns containing uppercase characters, trusted status handling for `about:blank` and related pages, and an `Illegal invocation` regression.

All upstream filtering, settings, dashboard, logger, and browser integration files remain in the tree. Filterium-specific popup work does not replace the upstream filtering engine.

## Filterium-specific changes

- Added the modern popup, with persisted modern/classic selection through the existing settings and messaging path.
- Added a modern popup Page tools menu for uBlock Origin's existing element zapper and element picker. Eligibility follows the upstream popup rules and the actions use the existing `launchElementPicker` message; no second element-removal or filtering engine was added.
- Embedded the complete upstream logger page beside the modern popup by default, while retaining uBlock Origin's existing detached logger route through the inline logger's separate-window control.
- Kept the original popup available as the classic interface.
- Displayed per-page blocked and allowed counts, global counts, and the blocking rate calculated from the real per-page counts.
- Added original Filterium shield-and-F branding, generated toolbar and page icons, localized extension names, visible upstream fork attribution, and Filterium build documentation. Package, Chromium manifest author/homepage, build outputs, and release metadata use Filterium identity while retaining upstream credit.
- Added Filterium appearance preferences for popup density and optional motion, using the existing uBO theme and accent configuration without changing filtering behavior.
- Added an English fallback for Filterium interface strings in locale packs that do not yet include Filterium translations.
- Added a Filterium filter-list explorer around uBlock Origin's existing list subscription and apply workflow. It provides categories, metadata details, staged default restoration, and bounded parser-based comparisons. Enabled cached lists are compared locally; users can focus the report on any one registered list. An uncached focus list is fetched once without caching when needed. Results distinguish exact rule lines, shared exact host-anchored patterns as estimates, exact block/exception counterparts as possible conflicts, and a narrow same-pattern/same-other-conditions/different-request-types structural estimate. None establishes semantic equivalence or actual breakage, and the tool does not change list content or selection.
- Added a local custom CSS workbench for the popup and documented extension UI surfaces. Its validation blocks external resource loading, and the setting remains separate from filtering rules and protection behavior.
- Added the classic-popup launch warning and a persistent return control to the modern popup, with the same existing filtering engine and settings.
- Added `filterium-ai-interface` as a disabled optional source entry for Stevo's AI Blocklist, with its MIT license and a warning about trusted-filter rules. Expanded bounded parser-based list comparison with one-list previews and a narrow parsed request-type similarity signal. See `FILTERIUM_FILTER_LISTS.md` for provenance and analysis limits.
- Extended the existing logger UI with local quick filters, sort/group controls, selected-request copy, display preferences, and all request columns while retaining the upstream request pipeline, detail lookup, and virtualized rendering.
- Added Filterium protection profiles on top of uBO's existing list selection and global no-scripting switch. Presets and local custom snapshots show exact list and script-setting changes before applying; they leave site exceptions, advanced rules, appearance, and the global Filterium pause unchanged.
- Added shared presentation-only UI preferences for scale, corner shape, surface treatment, and contrast. These preferences are applied across Filterium-owned pages and the modern popup without changing the upstream engine or user protection settings.
- Added a separate persistent global filtering pause and retained the per-site trusted-site switch as a distinct control in both popup modes. The pause does not disable the extension itself or erase site exceptions.
- Applied a consistent Filterium card layout, typography, spacing, and theme-aware styling to the settings page while keeping all upstream settings controls and bindings.
- Added a toggle between the Filterium settings presentation and the original uBlock settings layout without removing upstream settings or changing their bindings. Added independent visibility controls for modern popup sections and for Filterium-specific logger controls.
- Added a logger explanation panel based only on the decision code, request type, target hostname, exact rule text, and existing reverse lookup. It marks unavailable rule/list data and does not infer a match reason.
- Changed Filterium's default primary accent palette from blue to teal and aligned custom dark surfaces to neutral charcoal. User-selected accent colors remain supported.
- Added Privacy Focus, Security Focus, and Low Distraction protection profile previews backed by real bundled upstream optional-list groups. The presets preserve active custom URLs and apply only after the existing review confirmation.
- Updated the Chromium build metadata step so development builds retain the product name `Filterium`.

These changes are separated from upstream history in the `filterium/stable` branch. The `filterium/phase-2-beta-checkpoint` branch preserves the earlier beta-based snapshot for history and recovery; it is a non-default checkpoint, not the active Filterium baseline.

## Deliberately not incorporated

Filterium does not use unverified beta or development commits, an unrelated fork, a Manifest V3 build, or a Firefox-specific build as its Chromium baseline. The desktop updater checks the official latest-release record and merges only a versioned, non-draft, non-prerelease release tag.
