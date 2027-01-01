# Filterium

![Filterium logo](src/img/filterium-mark.svg)

Filterium is a modern, lightweight content blocker inspired by uBlock Origin, designed for low CPU and memory use. It is an independent Chromium and Firefox fork that retains the full upstream Manifest V2 filtering engine and each browser's platform-specific implementation while adding an independently branded interface. Filterium is not an official uBlock Origin release.

> Developers and AI coding agents: consult [VERSIONING.md](VERSIONING.md) before changing, generating, displaying, or documenting any version number.

## Versioning System

Filterium uses its own versioning system that also identifies the upstream uBlock Origin version it is based on.

Version format: 1.0.0x1.78.2

The version consists of two parts:

Filterium version (1.0.0):
- First number: Major release number.
- Second number: Smaller release number within that major release.
- Third number: Bug-fix number or tiny feature number within that smaller release.
Separator (x):
- Separates the Filterium version from the upstream uBlock Origin version.
Upstream version (1.78.2):
- Identifies the uBlock Origin version that this Filterium version is forked from.
Release stage identifiers:
- a = Alpha version.
- b = Beta version.
- p = Pre-release version.
- No letter = Stable release version.
Examples:
- 1.1.0ax1.78.2 = Alpha.
- 1.1.0bx1.78.2 = Beta.
- 1.1.0px1.78.2 = Pre-release.
- 1.1.0x1.78.2 = Stable release.

Packaging note: Browser manifest update fields use numeric components. The Chromium build writes the complete Filterium version to `version_name` and uses the numeric upstream version plus a packaging revision for Chromium update ordering. Firefox uses the numeric Filterium version plus a packaging revision for update ordering. Firefox does not implement Chromium's `version_name` field, so its build embeds the complete canonical version in Filterium's interface and upstream app-version metadata; Firefox's Add-ons Manager shows the numeric manifest version. `filteriumBuild` in `package.json` is the packaging revision; increase it for another package based on the same Filterium and upstream versions. `package.json`'s `version` is the Filterium numeric version, `filteriumStage` is its optional stage letter, and `dist/version` is the verified upstream version. Do not edit generated manifests by hand.

## Upstream credit

The filtering engine and much of the extension architecture come from [uBlock Origin](https://github.com/gorhill/uBlock), created and maintained by Raymond Hill and its contributors. Filterium preserves the upstream copyright notices and is distributed under the GNU General Public License, version 3 or later. See [LICENSE.txt](LICENSE.txt).

Filterium uses its own name, mark, extension icons, and page branding. The About page links to the upstream repository, license, contributor list, and relevant third-party filter-list sources. The Windows PowerShell icon generator in `tools/generate-filterium-icons.ps1` keeps the Chromium PNG variants aligned with the SVG mark.

## Current development build

The current Filterium stable version is `1.4.1x1.78.2`. This patch build fixes expanded-popup action-card overflow and is published as a GitHub stable release; the matching Firefox package is submitted to Mozilla Add-ons and awaits review. The latest published Chromium release is `1.4.1x1.78.2`. The current upstream baseline is the latest verified stable uBlock Origin release. See [UPSTREAM.md](UPSTREAM.md) for its exact version, commit, and release record. The Chromium and Firefox MV2 editions share the same filtering engine, filter catalog, and configuration while using their respective platform implementations. Firefox-only APIs remain in the Firefox build; Chromium does not receive unsupported Gecko permissions.

Download the current Chromium ZIP from the [Filterium download site](https://joanmonito65.github.io/Filterium/) or [GitHub Releases](https://github.com/Joanmonito65/Filterium/releases/latest). The published ZIP targets desktop Chromium browsers that still permit unpacked Manifest V2 extensions. A separate Firefox edition is built from Firefox-specific upstream source, but it is not yet Mozilla-signed for normal Firefox Release/Beta installation. Current Google Chrome releases have disabled Manifest V2, and policies in other Chromium browsers vary; check your browser before installing.

Build the Chromium extension with `make chromium` in an environment with GNU Make, Bash, Python 3, and the required asset sources. The unpacked extension is created at `dist/build/Filterium.chromium`. The PowerShell updater is `tools/Update-Filterium.ps1`; on the maintainer's Windows desktop, the **Update Filterium** shortcut runs it. A normal run checks the exact GitHub remotes and clean working tree, verifies the official latest stable release and its Chromium MV2 manifest, runs the full lint and regression-test commands, builds and checks a versioned ZIP, then commits and pushes to Filterium's `main` branch. It refuses a downgrade, dirty tree, baseline mismatch, conflict, or remote branch that has moved ahead; it does not create a GitHub release. Use `-DryRun` to verify the release and preview a conflict-free merge without changing source files, building, committing, or pushing. Each run writes a log under `dist/build/update-logs`.

Build the Firefox edition with `make firefox`. This uses the stable upstream Firefox manifest and adapters in `platform/firefox`, then applies Filterium's Firefox-specific identity and creates `dist/build/Filterium_1.4.1x1.78.2.firefox.xpi`. See [docs/FIREFOX.md](docs/FIREFOX.md) and the [AMO reviewer-note draft](AMO_REVIEWER_NOTE.md).

For local testing, open Chromium's extensions page, enable Developer mode, choose **Load unpacked**, and select the generated directory. The About page links to the latest GitHub release ZIP. To update an unpacked install, extract the downloaded ZIP over its existing folder and click **Reload** on the extensions page; Chromium does not allow an extension to replace its own installed files. Brave's **Pack extension** control can also produce a locally signed CRX and a private PEM key. Keep that key private and reuse it for later CRX builds so the extension keeps the same identity. This local key is not a browser store signature.

## Privacy and scope

Filterium does not include telemetry, external analytics, advertising, accounts, or a browsing-history collection feature. Settings, rules, interface preferences, and available request counters stay in browser-local extension storage by default. The existing uBlock Origin cloud-storage option remains available in Settings and is off by default; if enabled, its dashboard offers user-initiated Push/Pull for configuration data using the browser's sync storage. Filter lists and other configured uBlock Origin assets may be fetched from their selected source URLs so subscriptions can update; these necessary requests are not analytics. Filterium adds no recurring background polling or runtime dependencies. See [PRIVACY.md](PRIVACY.md) for the data and network details.

Filterium targets the full Chromium and Firefox Manifest V2 implementations and preserves the upstream filtering engine. The Firefox package is built from the official Firefox-specific upstream platform source, not from the Chromium package.

## Appearance

The modern popup uses uBlock Origin's existing system, light, dark, and custom accent settings. Filterium adds compact, standard, and comfortable density choices, an optional motion toggle, and independent visibility controls for the site identity, page statistics, cumulative totals, and quick links. Settings can use the Filterium design or the original uBlock layout. The logger's Filterium controls and explanations can also be hidden while its original tools remain available. The Appearance page also has a local custom CSS editor that can target individual extension surfaces and components. See [UI_CUSTOMIZATION.md](UI_CUSTOMIZATION.md) for examples and custom filter workflows. Compact is the default and is designed to fit popup controls in one view. Appearance preferences do not change filtering or protection.

## Filter list explorer

The filter list dashboard keeps uBlock Origin's subscription controls, custom list URL support, updates, and Apply workflow. Filterium adds category navigation, source and cache details, a staged restore-to-defaults action, and an on-demand comparison of enabled cached lists. You can focus the report on any one registered list, enabled or disabled; if it is not cached, Analyze fetches it once without saving it or changing its selection. The uBO parser comparison reports exact rule-line matches, shared exact host-anchored patterns as a coverage estimate, exact block/exception counterparts as possible conflicts, and a narrowly defined structural similarity signal for host rules that differ only in request-type filters. These signals do not claim semantic equivalence, comprehensive domain coverage, or actual breakage. Filterium also catalogs Stevo's AI Blocklist as an optional disabled list. Its description, MIT license, source, and trusted-filter caveat are shown in list details. See [FILTERIUM_FILTER_LISTS.md](FILTERIUM_FILTER_LISTS.md) for the source record and comparison limits. No additional third-party lists are enabled automatically.

## Website compatibility assistant

The local compatibility assistant is available from the modern popup. It shows real current-page counts, active site switches, matching dynamic firewall cells, and blocked requests only while uBO's short-lived cache has them. It displays an exact filter rule only when the engine supplied one and does not guess filter-list attribution. Troubleshooting changes require confirmation, apply to the current hostname for the browser session, and have a matching undo action. They do not edit permanent rules or the trusted-sites list.

## Statistics

The Filterium Statistics page uses uBlock Origin's real cumulative request counters, current-tab counters when opened from the popup, filter-engine counts, and filter-list cache/update metadata. Blocking rate is blocked requests divided by all counted blocked and allowed requests. The extension does not store a historical request time series, so the page reports that daily and weekly history is unavailable instead of drawing estimated history. Statistics is a Filterium-only page; its default square layout is a Filterium-made recreation inspired by the uBlock Origin dashboard, not a page shown in the real uBlock Origin interface. The page has a collapsed advanced diagnostics panel and local controls for section visibility, layout, density, motion, and advanced-panel opening.

## Keyboard shortcuts

Filterium uses Chromium's extension command system. Suggested defaults open the popup (`Alt+Shift+U`), dashboard (`Alt+Shift+D`), and request logger (`Alt+Shift+L`), or toggle protection for the current website (`Alt+Shift+P`). The Statistics command can be assigned in the browser shortcut manager. Change or clear shortcuts from Settings → Appearance → Manage shortcuts or the browser's Extensions shortcuts page. These commands do not override upstream filtering controls; the site command follows the same trusted-site setting as the popup.

The [Filterium wiki](https://github.com/Joanmonito65/Filterium/wiki) documents Filterium additions only. For original uBlock Origin features and controls, use the [uBlock Origin wiki](https://github.com/gorhill/uBlock/wiki).

## Logger customization

The logger retains uBlock Origin's filtering expression, request details, filter-list lookup, DOM inspector, and export controls. Filterium adds saved domain, request-type, and decision filters; sorting and grouping by domain; copying the selected request's available details; and settings for all visible columns, row density, text size, hover motion, and decision colors. Logger preferences are stored locally in the browser and do not modify filtering rules. The current specifications are saved as the [initial project brief](project-specifications/initial-modernization-project.md) and [Filterium master specification](project-specifications/filterium-master-project.md).
