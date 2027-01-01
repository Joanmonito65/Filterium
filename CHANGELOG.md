# Filterium changes

## Filterium 1.4.1x1.78.2 — Popup layout patch — stable

- Constrained expanded popup action-card copy to the available flex width so increasing the popup size no longer causes descriptions to clip, push icons out of alignment, or create horizontal overflow.
- Added a regression test for large-popup flex sizing and single-line description ellipsis behavior.
- Rebuilt and verified the Chromium ZIP and Firefox XPI from the same stable uBlock Origin 1.78.2 baseline.
- This is the stable release of the same tested code as the beta patch. The GitHub stable release is published and the Firefox XPI plus reproducible source archive are submitted to Mozilla Add-ons for review.

## Filterium 1.4.0bx1.78.2 — Cross-platform parity — local beta

- Rebuild the runtime asset registry from the packaged uBlock Origin asset catalog and merge cached or administrator-provided entries over it. Partial registry caches no longer hide the upstream filter subscriptions bundled with Filterium.
- Recover uBlock Origin's default filter-list selection only when a saved empty selection coincides with an incomplete saved catalog. A deliberate empty selection remains intact when the complete core catalog is present.
- Keep every bundled upstream subscription available and retain Filterium's optional AI interface list as disabled by default. The package includes 71 upstream filter sources and one Filterium optional source; nine upstream sources are enabled by default.
- Set this local build to beta (`1.4.0b` Filterium version, upstream base `1.78.2`, package revision `22`). No GitHub release was created.
- Kept the complete shared uBlock Origin filter catalog in both platform packages and added the Filterium statistics and site-protection shortcuts to the Firefox manifest, where the common command handler already supports them.
- Added platform-parity checks for the shared catalog, Firefox-only permissions, Chromium's unsupported-permission boundary, and the modern logger appearance switch. Both package builds completed; the preceding alpha package remains the live Waterfox smoke-test reference.

## Filterium 1.4.0x1.78.2 — Firefox edition — 2026-12-31

- Added a Firefox edition assembled from the official stable uBlock Origin Firefox Manifest V2 implementation, using its Firefox manifest, platform adapters, shared filtering engine, and Filterium-specific interface additions. The Chromium package is not repackaged for Firefox.
- Added a distinct Gecko extension ID and Filterium product name, version metadata, homepage/support links, and toolbar/sidebar icons. The packaging script verifies the Firefox MV2 source and that the permission list remains identical to the upstream Firefox manifest.
- Added a Firefox build target, build and distribution notes, and an AMO reviewer-note draft explaining the inherited permissions and their existing uBlock Origin functions.
- Firefox's numeric manifest version is `1.4.0.20` for update ordering. Firefox does not implement Chromium's `version_name`, so the complete `1.4.0x1.78.2` label is embedded in Filterium's popup, About, Statistics, and upstream app-version metadata. The upstream baseline remains stable uBlock Origin `1.78.2`.
- Built the Chromium MV2 package with version name `1.4.0x1.78.2` and numeric version `1.78.2.20`, and the Firefox MV2 XPI with numeric version `1.4.0.20`. Both builds use the same verified upstream base.
- Checked the Firefox XPI's archive integrity, manifest, Filterium icons and ID, and exact permission parity with the official Firefox manifest. Removed the unreferenced upstream toolbar logo from the packaged Firefox UI resources.
- `web-ext lint` reported 0 errors and 9 warnings. The warnings are from inherited upstream Firefox compatibility metadata and scriptlet code; the upstream Firefox minimum versions and filtering implementation were preserved. `npm test` passed all 27 tests, Python syntax compilation passed, and `git diff --check` passed.
- Full `npm run lint` still reports 82 existing findings in upstream and unrelated platform files; no finding points to the new Firefox metadata script or edited release-metadata test.
- Changed the Firefox popup manifest to use Filterium's shared popup router. The temporary XPI was reloaded in Waterfox and opened the modern Filterium popup with site protection on.
- Added startup recovery for an incomplete cached upstream filter-list registry. The built XPI contains 72 upstream list sources, but the Waterfox profile still exposes only two lists and zero active network/cosmetic filters; restoring upstream defaults still fails. Waterfox filtering remains unresolved and this build is not release-ready.
- The XPI was tested as a temporary Waterfox add-on, not certified in Firefox or submitted to AMO. Mozilla signing and reviewer approval are not claimed. See [PROJECT_STATUS.md](PROJECT_STATUS.md) and [AMO_REVIEWER_NOTE.md](AMO_REVIEWER_NOTE.md).

## Website — Browser compatibility guide and complete Filterium wiki

- Added theme-aware contrast for monochrome browser marks: dark-mode logos render light, light-mode logos render dark, and multicolor logos keep their original colors. Added a light backing tile for the Tor mark so its dark details stay visible.
- Reworked the download site around a searchable, selectable directory covering 61 desktop and mobile browser entries, with locally bundled brand marks instead of text monograms. Added explicit asset source and license notes; catch-all entries use a neutral browser symbol.
- Added an interactive device directory for desktops, laptops, tablets, Windows and Linux handhelds, phones, VR/AR headsets, TVs, consoles, and embedded devices, with clear notes about where Filterium’s desktop-only package can and cannot be installed.
- Researched and sourced Manifest V2 status for 31 of the 61 browser entries. Each result distinguishes browser MV2 policy from whether the desktop Filterium package itself was tested; unresearched entries are marked as such.
- Clarified that Brave supports local unpacked extension loading through Developer mode and `brave://extensions`; distinguished that path from Brave's hosted MV2 catalog and kept the MV2 caveat tied to the installed Brave build.
- Added the Helium extensions-page path and recorded an actual Helium check on this computer: Filterium 1.3.2x1.78.2 loaded, the popup reported live request counts, and the inline logger displayed request/rule rows after reloading Wikipedia. This confirms those UI paths in the tested Helium build; the page did not produce blocked requests.
- Expanded the manual install walkthrough and linked the existing latest-release ZIP without changing the extension version.
- Added the complete ten-page Filterium GitHub wiki to the site with search and page navigation. The Markdown source is bundled for static hosting and local `file://` viewing; upstream uBlock Origin guidance still links to its original wiki.
- Verified the latest release tag and both published Chromium ZIP asset names against GitHub Releases.

## Filterium 1.3.2x1.78.2 — Keep expanded popup descriptions visible — 2026-12-30

- Corrected the 1.3.1 constrained-height popup fit so the expanded popup keeps its shortcut descriptions visible while still fitting the compact controls and footer in the tested Brave popup viewport.
- Added a regression assertion that prevents the expanded shortcut descriptions from being hidden by the short-viewport rule.
- Tested the built `1.3.2x1.78.2` extension in Brave on FiveFilters at compact, medium, and expanded sizes. All three views fit without a scrollbar; expanded descriptions and site controls remain visible. The page reported ad blocking enabled, with 1 blocked and 15 allowed requests in the live popup.
- `npm test` passed all 27 tests, targeted ESLint and `git diff --check` passed, and the Chromium MV2 package built with manifest version `1.78.2.19`. This is a popup layout patch and does not change filtering behavior.

## Filterium 1.3.1x1.78.2 — Popup fit and release metadata QA — 2026-12-30

- Fixed stale release-version references in the project status, upstream record, README, and download page.
- Fixed the expanded popup's short-viewport layout in Brave. The compact, medium, and expanded sizes now show their footer and controls without a vertical scrollbar at the tested popup viewport. Expanded-button names remain visible while secondary descriptions collapse at the constrained height.
- Added a regression test that checks the package, lockfile, upstream base, README, upstream record, project status, download page, and latest changelog heading agree on the current Filterium version.
- Verified the installed Chromium MV2 build in Brave on FiveFilters' public ad-block check. Its page reported “Ad blocking enabled!”; Filterium showed protection on, 1 blocked and 15 allowed requests on the page (6% using blocked ÷ total), and the logger recorded live requests including an Outbrain block. Other installed browser extensions can also affect a public site check.
- Verified the inline logger opened beside the popup, recorded requests after the page was reloaded from the logger, and the detached full logger also populated after reloading the selected page. Brave's extension Errors panel showed only the browser's Manifest V2 deprecation warning, with no runtime extension error.
- `npm test`: 27 passed. Targeted ESLint and `git diff --check` passed. Built and validated the Chromium Manifest V2 ZIP: `version_name` `1.3.1x1.78.2`, numeric version `1.78.2.18`, 707 entries, archive integrity passed.
- Full `npm run lint` still fails with 82 findings in upstream/platform files; the changed test files pass targeted ESLint, and no files flagged by the full run were modified in this pass.
- No filtering-engine code changed. Phase 14 remains in progress: full browser-restart persistence, backup restore, logger export/preferences persistence, advanced-rule edits, page-console coverage, and performance benchmarking still need separate verification.

## Filterium 1.3.0x1.78.2 — Parsed filter-rule scope comparisons — 2026-12-30

- Added a conservative structural similarity signal for parser-accepted, host-anchored network rules that have the same pattern and blocking/exception decision, contain no other modifiers, and differ only in request-type filters.
- Added pair and selected-list report counts. The UI calls these results estimates and does not claim that rules have equivalent effects.
- Kept exact-line, shared-host-pattern, and exact block/exception counterpart counts separate.
- `npm test`: 25 passed; targeted ESLint passed for the changed JavaScript and test files.
- Built and validated the Chromium Manifest V2 package: version_name `1.3.0x1.78.2`, numeric version `1.78.2.17`, and 707 ZIP entries.
- In Brave, verified the extension reload and Filterium version, the 73-list explorer and all ten category counters, plus a live comparison of 9 enabled cached lists with Stevo's AI Blocklist fetched once for preview. It reported 185,399 accepted lines and 221 parser-rejected non-comment lines. The preview said it was not saved or selected; the list selection was not applied.
- Brave's extension Errors panel showed the expected Manifest V2 deprecation warning and no runtime extension error.

## Filterium 1.2.3x1.78.2 — Filter-list comparison preview — 2026-12-30

- Added an explicit comparison preview for one additional registered list, including disabled optional lists. An uncached source is fetched once only after the user runs Analyze and is not written to the subscription cache or enabled.
- Kept exact parsed rule matches distinct from exact host-anchored pattern estimates and exact block/exception counterparts. The UI explains that these counts do not prove equal behavior or real compatibility problems.
- Added focused parser/comparison tests. `npm test`: 23 passed; targeted ESLint passed for the changed JavaScript and test files.
- Rebuilt the Chromium Manifest V2 package. Verified Manifest V2, `version_name` `1.2.3x1.78.2`, numeric update key `1.78.2.16`, and the versioned ZIP's 707 entries.
- In Brave, the picker exposed the registered filters. A live comparison analyzed 9 enabled cached lists and Stevo's AI Blocklist fetched once for preview (185,399 parser-accepted lines total). The preview reported 2,302 rule lines not exactly matched by the enabled baseline and showed the list as not saved or selected; Apply remained disabled. The report made no semantic equivalence or breakage claim.

## Filterium 1.2.2x1.78.2 — Desktop Chromium download site — 2026-12-29

- Added a responsive Filterium download site with the canonical project mark, theme switch, download link, install steps, compatibility details, feature overview, and upstream credit.
- Stated the current platform limit clearly: desktop Chromium with Manifest V2 support only. Linked Chrome's official Manifest V2 support timeline and noted that other Chromium browser policies vary.
- Added a GitHub Pages deployment workflow and linked the site from the extension About page, README, and project status.
- Fixed release automation to normalize the existing `v`-prefixed Git tag before validating and packaging the canonical version.
- Added a stable `Filterium-Chromium-MV2.zip` alias alongside the versioned ZIP so the download button always points at the latest release.
- Changed Filterium's short description to call it a modern, lightweight content blocker, and expanded the wiki to document Filterium-specific additions and their limits.
- Strengthened the stable-upstream PowerShell updater with dry-run planning, stricter repository and release checks, full lint/tests, validated versioned ZIP output, run logs, and a clear success/failure report. Its managed version-record checks support both LF and CRLF files.
- Upstream baseline remains stable uBlock Origin `1.78.2`; the filtering engine is unchanged.

## Filterium 1.2.1x1.78.2 — Release description and ZIP update path — 2026-12-29

- Shortened the GitHub repository, package, and extension descriptions to “A modern, lightweight ad blocker inspired by uBlock Origin, designed for low CPU and memory use.” Upstream credit and GPL notices remain in the About page and project documentation.
- Added an About page link to the latest GitHub release ZIP and concise instructions for updating an unpacked Chromium install. Chromium does not provide an extension API for self-replacing installed files; no background update polling or additional permissions were added.

## Filterium 1.2.0x1.78.2 — UI customization workbench — 2026-12-29

- Added a saved custom CSS editor for Filterium's popup, settings, dashboard, logger, statistics, compatibility, developer, and blocked-page interfaces. Styles can target individual extension surfaces, preview immediately, and travel with settings backups.
- Blocked CSS imports, URL functions, image-set resources, escaped CSS tokens, and remote URL schemes so custom styles do not load remote resources.
- Kept the existing My Filters file import/export and custom filter-list URL workflows. No filter engine or rule semantics changed.
- `npm test`: 19 passed. Targeted ESLint passed for changed JavaScript. The Chromium Manifest V2 build and version checks passed. In Brave, verified a custom style persisted after reloading Settings and applied to the modern popup; cleared the temporary test style afterward.
- Full-repository `npm run lint` still reports 82 findings in unchanged upstream/platform files. A full browser process restart and every individual page scope were not tested.

## Filterium 1.1.1x1.78.2 — Settings persistence — 2026-12-29

- Serialized user-setting writes and made the background wait for storage completion before acknowledging changes, so rapid settings changes cannot race each other.
- In Brave, changed Interface scale from Compact to Large, reloaded Filterium, and confirmed Large persisted. Restored Compact and confirmed it after another extension reload. Changed the popup from Large to Medium, confirmed Medium after reload, then restored and confirmed Large.
- `npm test` passed all 17 tests, targeted ESLint passed for the changed JavaScript files, and the Chromium Manifest V2 package built successfully. A full Brave process restart was not performed.

## Filterium 1.1.0x1.78.2 — Shared UI customization

- Added persistent interface scale, corner style, surface style, and contrast controls to the Appearance section.
- Applied those presentation preferences across the modern popup, logger, dashboard pages, settings, statistics, and compatibility assistant.
- Kept every preference presentation-only; the uBlock Origin filtering engine, lists, rules, and protection state are unchanged.

## Filterium 1.0.4x1.78.2 — Popup context and version label

- Show the current Filterium version next to the canonical Filterium mark in the modern popup header.
- Keep the compact popup concise while adding page counts in the medium view and a “blocked since install” context line in the large view.
- Build and verify the Chromium Manifest V2 package and the three live popup sizes in Brave.

## Filterium 1.0.2x1.78.2 — Compact labeled popup — 2026-12-28

- Refined the modern popup to keep the tall compact proportions of the upstream popup. The Filterium mark, site protection state, request counts, and action labels are visible without a large description block.
- Added short visible descriptions in the expanded views, with hover tooltips and accessibility labels available in the compact view. The plus control progressively reveals the rest of the shortcuts, then five labeled upstream per-site switches and labeled reload/save/revert actions.
- The Logger button opens uBlock Origin's existing detached logger popup by default; Shift-click retains uBlock Origin's window/tab preference toggle.
- Corrected the localization placeholders so each visible label appears once rather than twice.
- Set the popup width on the root document so Brave doesn't shrink the compact view to the intrinsic width of its icons.
- Wired these controls to uBlock Origin's existing popup messages for the element zapper and picker, logger, issue reporter, per-site switches, page reload, and dynamic firewall rules. Filtering engine behavior is unchanged.
- Added focused tests for size steps, request payloads, original popup control coverage, labels, and tooltips. Chromium build and live Brave size interaction are recorded in the project status.

## Filterium 1.0.1x1.78.2 — Popup tools and logger — 2026-12-28

- Added a compact Page tools menu to the modern popup with direct access to uBlock Origin's existing element zapper and element picker.
- The zapper is available only on supported, non-trusted web pages. The saved element picker appears only when the upstream user-filter capability is enabled. Both controls call the existing `launchElementPicker` message.
- Added labels that explain one-time zap versus a saved cosmetic filter, keyboard-operable menu dismissal, responsive menu styling, and automated tests for eligibility, message parameters, and popup wiring.
- Routed the modern Logger shortcut through uBlock Origin's existing detached logger window. Its existing Shift-click behavior still switches between a compact window and a tab.
- Built and validated the Chromium Manifest V2 package. In Brave, both Page tools opened the existing uBlock Origin zapper and picker and were canceled without changing the page or saving a rule. The modern Logger link opened the existing compact logger window. Switching Modern → Classic → Modern worked in both directions, and the popup fit on screen without a vertical scrollbar. All nine Node tests and targeted ESLint pass; the full repository lint still reports 82 errors in unmodified upstream/platform files.

## First Filterium release — 2026-12-28

- Filterium `1.0.0x1.78.2` is an independent Chromium Manifest V2 fork based on the stable full uBlock Origin 1.78.2 source. It preserves upstream attribution and GPL-3.0-or-later licensing.
- Includes the upstream filtering engine and classic interface alongside Filterium's modern popup, dashboard, list explorer, profiles, compatibility assistant, statistics, backup controls, branding, and local customization.
- Five focused Node tests pass. Targeted ESLint and JavaScript syntax checks pass. The Chromium Manifest V2 ZIP builds and passes archive, manifest, version, and required-module checks. Earlier Brave checks verified the popup modes, filtering controls, list update workflow, custom-list install/remove, logger rows, profiles, and statistics.
- Verification is incomplete: live backup restore, full browser-restart persistence, advanced rules, logger export and preference persistence, picker/zapper, page-console coverage, and performance benchmarking remain unchecked. The list overlap report compares exact parsed rules and does not claim semantic overlap or conflicts. This release does not claim that every feature is complete or that no bugs remain.

## Backup and restore test coverage — 2026-12-28

- Extracted backup import validation and category merging into a small pure module, then added regression tests for settings-only category isolation, preserving unselected settings and data, legacy filter-list selection parsing, and malformed backup rejection.
- Verified the temporary custom filter URL install, cached update details, and removal workflow in Brave; the explorer and counts returned to their previous state.
- Rebuilt the Chromium Manifest V2 ZIP. The archive integrity, manifest version, and new helper module were verified. Live application of backup restore and its extension restart remain unverified.

## Phase 14 testing and quality assurance — 2026-12-27

- Fixed Filterium optional-list registration so it is restored into the runtime registry after the upstream asset index refreshes. Rechecked that its metadata matches the packaged asset index and it remains disabled by default.
- Fixed the filter-list page so its queued message advances after the upstream `assetsUpdated` event and directs users to each list's own status. Reloaded the existing Brave test install and verified the completion message. The Errors page showed only Chromium's expected Manifest V2 deprecation warning.
- Fixed the website-specific category matcher so lists tagged for specific sites appear even when their upstream group is not Annoyances. Brave showed 73 available lists and one matching entry.
- Enabled the manual Update action when no checked list is currently marked stale. Added accessible localized feedback for queued, failed-to-start, and completed update cycles. In Brave, the manual action reached the completion event and Statistics showed 9 enabled lists, 9 cached, 0 missing, 0 due, and “Up to date.” This verifies the cycle and status path, not that every subscription fetched new data when no list was due.
- Ran the current optional list through the upstream 1.78.2 filter parser. It accepted 2,342 of 2,344 filter lines; one needs trusted-source status and one cosmetic rule was rejected. Added that limitation to the list details warning.
- Added a focused Node test for Filterium's optional list metadata and default-disabled state. Targeted ESLint and `npm test` passed.
- Compared both saved project specifications. They agree Phase 14 is testing and quality assurance; the master specification adds explicit checks for the element picker and zapper, advanced mode, deduplication analysis, compatibility assistant, and statistics.
- Rebuilt the Chromium Manifest V2 extension and validated the generated manifest, version fields, permissions against the recorded uBlock Origin 1.78.2 baseline, and ZIP contents.
- Fixed Chromium packaging so each ZIP is recreated from the current build folder and cannot retain files removed in an earlier build.
- In Brave, opened the modern popup and Settings. Statistics showed real cumulative counters and list-cache details; its advanced diagnostics were read-only. The filter-list page showed cached list counts and update status. Exact overlap analysis completed for 9 enabled cached lists and 182,143 parsed lines; it reported 204 rejected non-comment lines and only exact parsed-line overlap.
- The logger captured requests after reloading the existing Google search tab. Its rows showed blocked, allowed, modified, and scriptlet decisions, and filtering by `gstatic.com` narrowed the visible rows; clearing the search restored them. The extension Errors panel listed only the expected Manifest V2 deprecation warning, with no runtime extension error. Earlier Brave checks cover both popup modes, interface switching, compatibility assistant, and the latest Settings and Trusted sites UI.
- On the latest Brave build, tested the modern popup's per-site pause and resume and confirmed protection ended on. Opened the logger's settings dialog without changing preferences, selected a test page, and confirmed live request rows appeared after using the logger's reload action. Fixed and visually rechecked the modern My Rules action layout so Save, Export, Revert, Commit, and Import remain inside the card at the tested window size.
- Replaced the upstream logo in the logger's popup-panel toolbar control with the canonical Filterium mark. Rebuilt and reloaded the exact unpacked folder used by Brave, then visually confirmed the logger shows Filterium branding. The uBlock Origin wiki attribution link remains text and is not a logo.
- Repository-wide lint still reports 82 existing findings across upstream and other platform files; targeted ESLint passes for the changed JavaScript. The root `npm test` now passes its focused Filterium asset-metadata regression test. The separate upstream Node test harness cannot run here because Mocha and esm-world are absent.
- In Brave, tested custom profile create, duplicate, rename, update, and delete. Reviewed and applied Privacy Focus, restored Balanced, removed the temporary profiles, and verified global plus per-site pause/resume returned to on. A synthetic settings-only backup preview reported one setting change; canceled it without importing or exporting configuration.
- Rebuilt the Phase 14 Chromium MV2 ZIP. Manifest/version/required-file and ZIP integrity checks, profile and backup JavaScript syntax, and targeted ESLint passed. Full live regression coverage remains incomplete for custom-list installation and updates, advanced rules, logger export/settings, picker/zapper actions, backup restore, browser-restart persistence, page-console errors, and performance benchmarks. No release was created.

## Phase 13 privacy and performance — 2026-12-27

- Matched every Filterium brand mark and Chromium toolbar icon to the exact SVG shown in the README. Corrected the icon renderer's viewBox scaling and made active, inactive, and loading variants retain the same artwork; existing badge text and status colors still communicate protection state.
- Replaced the cloud-sync explanation card with a compact accessible info button that expands the same explanation and links to upstream cloud-storage documentation. Cloud sync remains opt-in and filter-list updates remain available.
- Replaced remaining custom-page F tiles and upstream logo assets on Filterium-branded pages with the canonical mark. Refined the modern Trusted sites action row and editor spacing, gutter, and text readability.
- Confirmed Settings is using the default System theme with its custom accent disabled. The green-teal accent is the built-in Filterium palette, so no user preference was changed.

- Preserved uBlock Origin's Chromium cloud-storage adapter and Settings control. Cloud sync support remains off by default, with user-initiated Push/Pull actions; local configuration backup and restore remain available.
- Added a Settings note and `PRIVACY.md`, linked from About. Updated the README and Filterium additions wiki to distinguish local storage and optional browser sync from the network requests required for enabled filter-list subscriptions and configured upstream assets.
- Kept the upstream filter engine, list update path, permissions, and scheduled maintenance behavior. Added no runtime dependencies, telemetry, or Filterium background polling.

## Phase 12 branding and attribution — 2026-12-26

- Replaced the flat blue F tile with a Filterium shield-and-F mark in the extension icon sizes, popup, dashboard, and About page. Added a PowerShell asset generator for consistent icon variants.
- Updated package metadata and Chromium's author/homepage fields for Filterium while retaining clear uBlock Origin and Raymond Hill attribution in the About page and source notices.
- Added repository, wiki, changelog, license, upstream contributor, filter-list source record, and optional third-party list links to About.
- Removed the repeated Statistics attribution banner and changed its style selector to “Classic dashboard.” The explanation remains in About and the Filterium wiki.
- Updated README branding and logo. No GitHub release was created; releases remain deferred until every project phase is complete.
- Added a Python standard-library ZIP fallback to the Chromium packager for environments without a `zip` executable. Built a versioned ZIP and CRX v3 with the existing local development key; the CRX is not signed by an extension store.
- Live inspection in Brave found and fixed About localization placeholders that duplicated section headings or placed the CDN note inside its heading.

## Phase 11 keyboard shortcuts and advanced statistics — 2026-12-26

- Added suggested Chromium shortcuts for the Filterium popup, dashboard, request logger, and current-site protection. Added an assignable Statistics command and a Settings link to the browser shortcut manager; the commands use Chromium's native `commands` API.
- Added a current-site protection command that follows the existing per-site trusted-status path and does nothing on browser-internal pages or while global protection is paused.
- Reworked Statistics into a square, uBlock Origin-inspired dashboard presentation by default, with a selectable Filterium modern style. Clearly labels the page and presentation as Filterium additions, not a UI shown in real uBlock Origin.
- Added collapsed advanced runtime/list-cache diagnostics plus local display preferences for section visibility, rate formula, density, motion, and advanced-details opening. These preferences do not change filtering settings.
- Improved About page spacing and wording, kept upstream attribution and dependency credits, and added links to the Filterium additions wiki and the upstream user wiki.
- Published the initial wiki Home page and seven Filterium-only topic pages. Original upstream features link to the uBlock Origin wiki.

## Phase 10 statistics dashboard and version convention — 2026-12-26

- Established the canonical Filterium release label `1.0.0x1.78.2` in `VERSIONING.md` and the README's Versioning System section. Added build inputs for the Filterium version, optional stage, and Chromium packaging revision.
- The Chromium build now emits the full label in `manifest.version_name`, while the required numeric `manifest.version` remains suitable for browser install and update ordering. Internal upstream compatibility checks continue to use the verified uBlock Origin base version.
- Added a statistics dashboard with real cumulative request counts, optional current-tab counts opened from the modern popup, blocking rates, active filter counts, cache/update status, and last successful update time from the existing uBO interfaces.
- Explicitly reported that historical request timeseries are not stored; no history collection, telemetry, or background polling was added.
- In Brave, verified the extension details and About page display `1.0.0x1.78.2`; About shows the Filterium source repository and the upstream credit. The Statistics shortcut passed the active Google tab ID and showed its real counts. Confirmed cumulative and filter-list data, and confirmed browser-internal pages display site counts as unavailable.
- Targeted ESLint, JavaScript syntax, locale JSON, Chromium MV2 build, canonical text equality, ZIP contents, and CRX v3 header checks passed. The ZIP and locally signed CRX are available under `dist/build/`; the CRX is not an official store signature.

## Phase 9 configuration backup and per-page design — 2026-12-26

- Added category-selected configuration export for general settings and appearance, filter-list selections, My filters, dynamic and URL rules, trusted sites, and advanced settings. Selecting every category produces the existing uBlock-compatible backup shape; selected exports use a versioned Filterium wrapper.
- Added import validation and a category-by-category change review before restore. Partial imports merge only the selected categories into the current backup and use uBlock Origin's existing restore path. Backups exclude browsing history.
- Added independent saved Filterium modern/original uBlock design selectors for Filter lists, My filters, My rules, Trusted sites, Support, and About.
- Shortened the modern popup's advanced shortcut to “Rules”, updated About source and project links to the Filterium GitHub repository, and expanded visible credit to uBlock Origin, Raymond Hill, and upstream contributors.
- Added Filterium-branded loading and paused toolbar icon variants to eliminate missing-icon errors after browser reload.
- In Brave, reloaded the rebuilt extension, inspected the modern popup and Settings, and confirmed all six page-style controls and backup controls render. The import button opened the native file chooser, which the Computer Use bridge could not target; import parsing, preview, and restore remain unverified in the live browser. No real configuration was exported or modified.
- Added no further third-party filter list: the reviewed candidate had unclear redistribution terms. The existing verified list catalog and optional-list controls remain available.
- Targeted ESLint, JavaScript syntax checks, locale JSON parsing, and Chromium MV2 build passed. The full repository lint remains blocked by 82 errors in unrelated upstream/platform files.

## Phase 8 filter explanations and UI customization — 2026-12-25

- Added a plain-language logger summary based on uBO's recorded decision code, request type, target hostname, exact rule text, and reverse-lookup list results. Missing rule or list data is labeled unavailable; the explanation does not guess why a rule matched.
- In Brave, checked the summary against a live scriptlet logger entry: its rule and list were shown, while its missing decision was labeled “Not reported.”
- Added independent Settings presentation choice (Filterium modern or original uBlock layout), per-section modern popup visibility, and a switch for Filterium logger filters and explanations. Site/global protection controls remain visible.
- Replaced the default blue accent scale with a teal palette and changed Filterium dark surfaces to neutral charcoal across Settings, the modern popup, and the compatibility assistant. Existing user-defined accent colors remain supported.
- Kept the Filterium profile cards styled when the original settings layout is selected, without replacing the upstream settings controls.
- Added Privacy Focus, Security Focus, and Low Distraction profile previews using only real bundled upstream filter groups. They remain user-applied and never enable lists without showing the exact change preview; the default experimental list is not added by these presets.
- Saved the current project specifications under `project-specifications/`.
- Rebuilt the Chromium Manifest V2 package and validated a ZIP plus a locally signed CRX v3 for manual testing.

## Phase 7 compatibility assistant — 2026-12-25

- Added a local website compatibility page linked from the modern popup. It reads the current tab's real page counters, active site switches, dynamic firewall cells, and the short-lived blocked-request cache.
- Shows a blocked request's original rule only when uBO cached that rule. It does not invent filter-list attribution, filter explanations, or request history when the engine has no data.
- Added confirmed, session-only troubleshooting changes for scripts, cosmetic filtering, remote fonts, and large media. The assistant records the prior switch values and offers a confirmed undo that leaves separately changed settings alone.
- Added a compact Site help popup shortcut and tightened the default compact popup so its controls fit in one view without a visible scrollbar. The assistant follows the saved theme, density, and animation preferences.
- In Brave, verified the assistant opened for the current Google tab, displayed real counters and active settings, and honestly showed empty states for unavailable dynamic rules and short-lived request URLs. Applied and undid a cosmetic-filtering session change; the setting returned to Off and permanent rules stayed unchanged.
- Chromium MV2 build, targeted ESLint, JavaScript syntax, locale JSON, and whitespace checks passed.

## Phase 6 protection profiles and settings — 2026-12-25

- Added Balanced, Strict, and Minimal presets based on the available upstream filter-list metadata, plus a Custom workflow for saving, updating, renaming, duplicating, and deleting local profile snapshots.
- Profiles manage only selected filter lists and uBO's global no-scripting switch. Each application shows a list-by-list preview and compatibility note before changing protection settings; appearance, site exceptions, advanced rules, and Filterium's global pause remain untouched.
- Added a separate persistent global filtering pause to the modern and classic popups. It pauses new Filterium filtering across websites, updates open toolbar indicators, and retains saved site exceptions; Chromium MV2 cannot have an extension disable itself through an extension API.
- Fixed the modern per-site protection button to send the opposite trusted state, so pausing or resuming the current site changes the existing uBO trusted-site configuration.
- Restyled the settings page with Filterium branding, theme-aware cards, clearer spacing and typography, responsive profile cards, and a change-review dialog while preserving the upstream settings controls.
- Targeted JavaScript syntax checks, ESLint, locale JSON validation, whitespace checks, and the Chromium MV2 build passed. In Brave, verified global pause/resume and per-site pause/resume, including that the site control is disabled while global filtering is paused. Confirmed Balanced was active and inspected the Strict profile's 23-list preview and script-blocking warning; canceled the preview without applying the profile. Custom profile CRUD and restart persistence remain unverified live.

## Phase 5 logger customization — 2026-12-25

- Added persistent domain, request-type, and blocked/allowed/modified filters; newest/oldest, domain, and type sorting; and optional domain grouping.
- Added one-click copy for the selected request's available URL, rule, decision, type, method, initiator, and domain details. Upstream detail panes continue to show list attribution when available.
- Expanded logger settings to control every request column, row density, text size, hover motion, and decision colors. Preferences stay in browser-local storage and do not change filter rules.
- Kept the upstream logger's expression filters, static and dynamic rule tools, reverse lookup, export, DOM inspector, and virtualized request display.
- Saved both user-provided project specifications under `project-specifications/`.

## Phase 4 filter list explorer and popup fixes — 2026-12-25

- Added category navigation for the existing upstream list inventory, with counts based on available list metadata.
- Added list details for description, source/support links, active selection, last cached update, filter count, and coverage tags where upstream metadata provides them.
- Added a staged restore-to-upstream-defaults action that still requires the existing Apply changes control.
- Added an on-demand bounded comparison of identical trimmed rule lines in enabled cached subscriptions. It does not fetch list data or claim semantic overlap or conflict detection.
- The overlap comparison parses candidates with uBO's Chromium parser configuration and reports per-list exact-line proportions, skipped lists, and source snapshot differences.
- Added the third-party Stevo's AI Blocklist as a disabled optional subscription with source, MIT license, description, and trusted-filter warning. Under the default untrusted-list policy, one source snapshot parsed as 2,300 distinct valid lines (14 rejected), against EasyList AI Widgets' 301, with 36 identical lines; no semantic overlap or compatibility claim is made.
- Added cached source text size and filter rules currently used to list details where the local data can provide them.
- Added the existing browser-launch filtering warning to the modern popup, including Reload and Dismiss actions using uBO's existing messages.
- Added a persistent switch from the classic popup back to Filterium Modern.
- Chromium MV2 build, targeted ESLint, Node syntax check, ZIP creation, and local CRX signing passed. Brave's extension page became unavailable to Computer Use immediately after Load unpacked was clicked, so the feature behavior and popup fit were not verified live.

## Phase 3 appearance customization — 2026-12-25

- Added persistent compact, standard, and comfortable density settings for the modern popup; compact is the default.
- Added a saved option to turn subtle popup animations off.
- Organized the appearance controls and clarified that visual preferences do not affect filtering or protection.
- Added a fallback path so Filterium labels and status text remain readable in locale packs without Filterium translations.
- Kept uBlock Origin's existing system, light, dark, and custom accent settings as the theme source.
- Tightened default popup spacing with the goal of fitting site protection, page counts, shortcuts, and interface switching in one view.
- Built the Chromium MV2 extension and passed targeted lint, JavaScript syntax, locale JSON, and whitespace checks. Brave's UI capture failed during the visual check, so popup fit and settings persistence remain unverified.

## Stable base and Phase 2 popup — 2026-12-25

- Rebased the Filterium-specific Phase 2 changes onto the verified stable upstream tag 1.78.2.
- Added a branded modern popup with site status, real blocked/allowed counts, an explicitly defined blocking rate, settings, logger, and advanced-rules links.
- Added persistent selection between the modern and original popup interfaces.
- Added Filterium extension icons, locale branding, and visible fork attribution.
- Recorded the exact upstream commit and project status in `UPSTREAM.md` and `PROJECT_STATUS.md`.
- Verified both popup switch directions in Brave on the stable build and corrected duplicated interface selector labels.
- Created the public Filterium fork on GitHub, set the stable `main` branch as default, and added a guarded PowerShell stable-release updater.

----------

- [[chromium] Set minimum version of Chromium to 119](https://github.com/gorhill/uBlock/commit/cdc7727376)
- [Add `zee-media-video` scriptlet](https://github.com/gorhill/uBlock/commit/0fd4494c7a)
- [Add new static filter class for long patterns](https://github.com/gorhill/uBlock/commit/60517b083b)
- [Do not replace `contentWindow` of cross-origin frames in `trusted-prevent-dom-bypass`](https://github.com/gorhill/uBlock/commit/7a4d125899) by @rigaz29 <https://github.com/rigaz29>
- [Handle frames nested in the inserted nodes in `trusted-prevent-dom-bypass`](https://github.com/gorhill/uBlock/commit/8e6674c2c1) by @rigaz29 <https://github.com/rigaz29>
- [Drop WASM support](https://github.com/gorhill/uBlock/commit/c94e50410b)
- [Improve `trusted-prevent-dom-bypass` scriptlet](https://github.com/gorhill/uBlock/commit/159ee0accd)
- [[security] Ensure usage of untainted BroadcastChannel.prototype.postMessage](https://github.com/gorhill/uBlock/commit/97889a5679)
- [Improve `trusted-replace-argument` scriptlet](https://github.com/gorhill/uBlock/commit/551e3cd834)
- [Dynamically import modules which may not be needed](https://github.com/gorhill/uBlock/commit/9224d3b163)
- [[picker] Do not use `self.crypto.raondomUUID()` for random attribute name](https://github.com/gorhill/uBlock/commit/fbdfcc8524)
- [Use Pi-hole version for "Phishing URL Blocklist"](https://github.com/gorhill/uBlock/commit/0dced17d5f)
- [Use Pi-hole version for "Online Malicious URL Blocklist"](https://github.com/gorhill/uBlock/commit/b39658cd91)
- [[firefox][perf] Do not serialize selfies saved to `storage.local`](https://github.com/gorhill/uBlock/commit/91f2b01437) by @steven-se <https://github.com/steven-se>
- [[perf] Only collect request headers where `requestheader=` filters can match](https://github.com/gorhill/uBlock/commit/d940598b88) by @dumbmoron <https://github.com/dumbmoron>
- [[css-tree] Update css-tree library to version 3.2.1 (from 2.2.1)](https://github.com/gorhill/uBlock/commit/386fff42e5)
- [[no-scripting] Increase block count when inline scripts are blocked](https://github.com/gorhill/uBlock/commit/dc97fe32a8)
- [Only own 1st-party allow rule can disable scriptlets](https://github.com/gorhill/uBlock/commit/96806cd126)
- [Use built-in methods to compute checksums](https://github.com/gorhill/uBlock/commit/586d9510b1)
- [Rewrite toolbar icon-related code](https://github.com/gorhill/uBlock/commit/d2f893efc0)
- [Add ability to create multiple instances of static network filtering engine](https://github.com/gorhill/uBlock/commit/8cb80e47ca)
- [[scriptlets] Fix packaging unused functions in generated content scripts](https://github.com/gorhill/uBlock/commit/3ca43cae85)
- [[diff updater] Terminate if worker is not responding](https://github.com/gorhill/uBlock/commit/a9f52eed1f)
- [Refactor network-related code](https://github.com/gorhill/uBlock/commit/045b643dd0)
- [[shims] Add `fundingchoices-reject.js` and `transcend-reject.js` resources](https://github.com/gorhill/uBlock/commit/32a67660da) by @ryanbr <https://github.com/ryanbr>
- [Refactor messaging-related code](https://github.com/gorhill/uBlock/commit/88c8238bb6)
- [[picker] Improve pairing logic and ensure dependencies are present](https://github.com/gorhill/uBlock/commit/1d70d4a1c6)
- [Remove per-tab network request journaling](https://github.com/gorhill/uBlock/commit/080ecbd3d6)
- [Refactor contexts (tabs/frames) management](https://github.com/gorhill/uBlock/commit/0b5d131ea7)
- [[picker] Improve reliability of element picker launch](https://github.com/gorhill/uBlock/commit/73b2bb6e29)
- [[firefox] Set minimum version of Firefox to 128.0](https://github.com/gorhill/uBlock/commit/7abf6543c0)

----------

# 1.77.4

- [[picker] Fix element picker for older browser versions](https://github.com/gorhill/uBlock/commit/640660d5a4)

----------

# 1.77.2

- [[regression] Restore behavior of injecting content scripts at launch](https://github.com/gorhill/uBlock/commit/d793535453)
- [[regression] Use JSON.stringify() to eliminate undefined values](https://github.com/gorhill/uBlock/commit/75a94edb58)
- [[shim] Fix recursion in optimizely.js url-change wrapper](https://github.com/gorhill/uBlock/commit/72421a192f) by @ryanbr <https://github.com/ryanbr>

----------

# 1.77.0

- [[security] Disallow non-HTTP URLs in click2load resource](https://github.com/gorhill/uBlock/commit/5934db2a04)
- [Fix text color of code in `prevent-clipboard-write` scriptlet](https://github.com/gorhill/uBlock/commit/e1aa62030d)
- [[regression] Fix broken DOM inspector](https://github.com/gorhill/uBlock/commit/3028a92bdb)
- [Use `structuredClone(...)` instead of `JSON.parse(JSON.stringify(...))`](https://github.com/gorhill/uBlock/commit/2e7c2d4e52)
- [[shim] Add optimizely.js redirect resource](https://github.com/gorhill/uBlock/commit/e68e05cde0) by @ryanbr <https://github.com/ryanbr>

----------

# 1.76.6

- [[scriptlets] Add (back) support for path-based targets](https://github.com/gorhill/uBlock/commit/a23b117141)
- [[picker] Fix unpleasant flickering of mouse cursor in picking mode](https://github.com/gorhill/uBlock/commit/765c51daa1)
- [[security] Use shadow DOM when programmatically injecting scriptlets](https://github.com/gorhill/uBlock/commit/e743ee760f)
- [[security] Conceal DOM of overlay-based tools inside a shadow DOM](https://github.com/gorhill/uBlock/commit/1765528bec)

----------

# 1.76.4

- [[security] Address remaining reported security issues](https://github.com/gorhill/uBlock/commit/5466554104)
- [[generic cosmetic filtering] Fix extraneous function argument](https://github.com/gorhill/uBlock/commit/e8efba123b)
- [[filter parser] Non-leading tag names must be preceded by whitespace](https://github.com/gorhill/uBlock/commit/a63712e39c)
- [[security] Removed no longer used warOrigin/warSecret](https://github.com/gorhill/uBlock/commit/73ef1b23f7)

----------

# 1.76.2

- [[diff updater] Use canonical patch URL to prevent duplicate fetches](https://github.com/gorhill/uBlock/commit/736ef4d100)
- [[element picker] Increase delay before establishing communication](https://github.com/gorhill/uBlock/commit/f00b8ae693)
- [[firefox] Update fallback version extraction to 128](https://github.com/gorhill/uBlock/commit/3a0c64184d)
- [Improve `json-edit` scriptlet](https://github.com/gorhill/uBlock/commit/d4d6e75001)

----------

# 1.76.0

- [[security] "Universal XSS from website-driven element picker"](https://github.com/gorhill/uBlock/commit/cbb22a5eee)
- [Prevent `war:`-related filters for the time being](https://github.com/gorhill/uBlock/commit/150df125fd)
- [Validate about to be created filter in element picker](https://github.com/gorhill/uBlock/commit/b1f7d27c87)
- [Prevent re-entrancy with recursive operator in JSONPath](https://github.com/gorhill/uBlock/commit/b6fec9089f)
- [Improve `[trusted-]edit-inbound-object` scriptlet](https://github.com/gorhill/uBlock/commit/a20cfcebd8)
- [Add support for iso-8850-2 in response body filtering code](https://github.com/gorhill/uBlock/commit/ca7aa6c55f)
- [Improve `trusted-prevent-dom-bypass` scriptlet](https://github.com/gorhill/uBlock/commit/1492d7f979)
- [Improve `JSONPath`](https://github.com/gorhill/uBlock/commit/006dfc4da9)
- [Improve `googletagservices_gpt.js` shim](https://github.com/gorhill/uBlock/commit/f609ebc5e9)
- [Add `freestar_pubfig.js` shim](https://github.com/gorhill/uBlock/commit/341f23df9c)
- [Fix parsing of `permissions` filter option](https://github.com/gorhill/uBlock/commit/bb2e13b3c6)
- [Improve `googlesyndication_adsbygoogle.js` shim](https://github.com/gorhill/uBlock/commit/4dddc2adb0)
- [Use new `publicSuffix` API when available](https://github.com/gorhill/uBlock/commit/a67ea6acdd)
- [Add `trusted-edit-inbound-element` sriptlet](https://github.com/gorhill/uBlock/commit/1afbde2e7a)
- [Refactor scriptlet injection code](https://github.com/gorhill/uBlock/commit/9af8ef4c6b)
- [Improve jsonl-edit-fetch-response/jsonl-edit-xhr-response scriptlets](https://github.com/gorhill/uBlock/commit/42bcca027b)
- [Export "My filters" content as an array in JSON backup file](https://github.com/gorhill/uBlock/commit/80f5a99fe4)
- [Improve `prevent-clipboard-write` scriptlet](https://github.com/gorhill/uBlock/commit/e530864c46)

----------

# 1.75.4

- [Launch element picker only with a verified secret token](https://github.com/gorhill/uBlock/commit/9859477ebc)

----------

# 1.75.2

- [Avoid use of potentially tainted XHR methods in scriptlets](https://github.com/gorhill/uBlock/commit/9a083e7e54)

----------

# 1.75.0

- [Improve `remove-attr` scriptlet](https://github.com/gorhill/uBlock/commit/bd98bcace0)
- [Fix parsing of invalid regex-like domain in static extended filters](https://github.com/gorhill/uBlock/commit/bfbd7f609e)
- [Improve `remove-node-text`/`replace-node-text` scriptlets](https://github.com/gorhill/uBlock/commit/71faa0b23f)
- [Improve `prevent-clipboard-write` scriptlet](https://github.com/gorhill/uBlock/commit/457c510093)
- [Address multiple static filter parser issues](https://github.com/gorhill/uBlock/commit/3ab731942e)
- [Treat resources with data as redirectable](https://github.com/gorhill/uBlock/commit/c9eb5b276d)
- [Add `mpegdash-prune` scriptlet](https://github.com/gorhill/uBlock/commit/323b4ce279)
- [Improve `xmlPrune` scriptlet](https://github.com/gorhill/uBlock/commit/1235e4dd27)
- [Improve procedural operator `:matches-path()`](https://github.com/gorhill/uBlock/commit/43d3c74ce7)

----------

# 1.74.0

- [Fix possible injection of scriptlets requiring trust from non-trusted sources](https://github.com/gorhill/uBlock/commit/a46d5c8e75)
- [Import `google-ima-dai` shim from AdGuard shims](https://github.com/gorhill/uBlock/commit/933efff4dd)
- [Replace List-KR with filterslists-KO](https://github.com/gorhill/uBlock/commit/20d3c5b9d0)
- [Remove support for `cap_user_stylesheet`](https://github.com/gorhill/uBlock/commit/fb09b0947d)
- [Improve scriptlets framework](https://github.com/gorhill/uBlock/commit/57ade5f484)
- [Add `env_brave` preparser token](https://github.com/gorhill/uBlock/commit/0c56103a40) by @ryanbr <https://github.com/ryanbr>
- [Add set/unset/given cookie values](https://github.com/gorhill/uBlock/commit/a796fd7daf) by @ryanbr <https://github.com/ryanbr>
- [Add procedural operator `content(...)`, to lookup elements inside `template` tags](https://github.com/gorhill/uBlock/commit/25d413803d)
- [Improve `prevent-clipboard-write` scriptlet](https://github.com/gorhill/uBlock/commit/8a85e04907)
- [Improve `json-edit` scriptlet](https://github.com/gorhill/uBlock/commit/0fdbfdb2b5)
- [Revisit scriptlets' `getExtraArgs` implementation](https://github.com/gorhill/uBlock/commit/505fbc7a75)

----------

# 1.73.0

- [[logger] Preserve whitespace characters](https://github.com/gorhill/uBlock/commit/ef981d09b5)
- [Improve `proxy-apply` utility scriptlet](https://github.com/gorhill/uBlock/commit/be3bb05fce)
- [Improve `abort-current-script` scriptlet](https://github.com/gorhill/uBlock/commit/84e4bd7659)
- [Improve `prevent-addEventListener` scriptlet](https://github.com/gorhill/uBlock/commit/89fe40d73f)
- [Add shim for `piano-analytics.js`](https://github.com/gorhill/uBlock/commit/5dab3cbd24)
- [Improve `trusted-click-element` scriptlet](https://github.com/gorhill/uBlock/commit/bdd39fe606)
- [Add `prevent-clipboard-write` scriptlet](https://github.com/gorhill/uBlock/commit/735f61b8a4)
- [Improve `prevent-bab` scriptlet](https://github.com/gorhill/uBlock/commit/6772215c35)
- [[jsonpath] Increase RFC9535 compliance](https://github.com/gorhill/uBlock/commit/b123c23a4f)
- [Dot notation before bracket notation is not valid](https://github.com/gorhill/uBlock/commit/028ffdbea3)

----------

# 1.72.2

- [Add missing test against `null` object](https://github.com/gorhill/uBlock/commit/74e6c8fe3f)

----------

# 1.72.0

- [Fix broken rendering of final URL in strict-block page](https://github.com/gorhill/uBlock/commit/fe8ce9804c)
- [Fix potential exception in set-attribute scriptlet](https://github.com/gorhill/uBlock/commit/37fe5d9cbe)
- [Improve parsing/interpretation of consecutive `$$` in network filters](https://github.com/gorhill/uBlock/commit/347f9f7fda)
- [Improve `googlesyndication_adsbygoogle` shim](https://github.com/gorhill/uBlock/commit/f5be2bbed0)
- [Add `edit-object-on-[getter|setter]` scriptlets](https://github.com/gorhill/uBlock/commit/99e622831b)
- [JSONPath: Test presence/absence of property w/ quantifier extension](https://github.com/gorhill/uBlock/commit/b901692d57)
- [Prefix JSONPath queries with `v2:` to benefit increased rfc9535 conformance](https://github.com/gorhill/uBlock/commit/5d9ac5d0bf)
- [Add regex-based selectors to JSONPath](https://github.com/gorhill/uBlock/commit/cfc3b05c93)
- [Improve JSONPath; add `[trusted-]edit-element-object` scriptlets](https://github.com/gorhill/uBlock/commit/fdc1a4e743)
- [Improve JSONPath: add support for double quote for names](https://github.com/gorhill/uBlock/commit/fe45329032)
- [Add `edit-this-object`/`trusted-edit-this-object` scriptlets](https://github.com/gorhill/uBlock/commit/2695b9f7d6)
- [Minor improvement to `trusted-replace-argument` scriptlet](https://github.com/gorhill/uBlock/commit/da9287257d)
- [Fix test for header matching when using negated value](https://github.com/gorhill/uBlock/commit/09e46b744e)
- [Improve `trusted-click-element` scriptlet](https://github.com/gorhill/uBlock/commit/32a4d640fb)
    - <https://github.com/gorhill/uBlock/commit/aa028eacd0>
- [Improve `google-ima` shim](https://github.com/gorhill/uBlock/commit/9e5299e7f4)
- [Add ISO-8859-2 as alias of Windows-1250 in text encoder](https://github.com/gorhill/uBlock/commit/3f0c4e1110)

----------

# 1.71.0

- [Improve `freeze-element-property` scriptlet](https://github.com/gorhill/uBlock/commit/b91798c6f4)
- [Add support for network filter option `top=`](https://github.com/gorhill/uBlock/commit/aebc108e36)
- [Fix JS code extraction from web accessible resources](https://github.com/gorhill/uBlock/commit/a8bbd1a466)
- [Add `freeze-element-property` scriptlet](https://github.com/gorhill/uBlock/commit/05f01f6be4)
- [chromium][Categorize `.svg` resources as image type](https://github.com/gorhill/uBlock/commit/b862b73134)
- [Add `prevent-navigation` scriptlet](https://github.com/gorhill/uBlock/commit/60f57594bf)
- [Fix editor's autocomplete for first filter option](https://github.com/gorhill/uBlock/commit/ab8baaf833)
- [Add new filter option: `requestheader`](https://github.com/gorhill/uBlock/commit/e871d6e673)
- [Minor improvement of `trusted-create-html` scriptlet](https://github.com/gorhill/uBlock/commit/527939854d)

----------

# 1.70.0

- [Improve `json-edit`-related scriptlets](https://github.com/gorhill/uBlock/commit/98d3e9500a)
- [Improve `trusted-create-html` scriptlet](https://github.com/gorhill/uBlock/commit/baffd32dab)
- [Improve `prevent-fetch` scriptlet](https://github.com/gorhill/uBlock/commit/2ce376cf1d)
- [Fix handling of `extraMatch` parameter in `trusted-click-element` scriptlet](https://github.com/gorhill/uBlock/commit/a8ad95394d)
- [Improve `generateContentFn` helper scriptlet](https://github.com/gorhill/uBlock/commit/7d95c58408)
- [Improve `prevent-xhr` scriptlet](https://github.com/gorhill/uBlock/commit/168394440c)
- [Improve `proxyApplyFn` helper scriptlet](https://github.com/gorhill/uBlock/commit/18a8fc7675)

----------

# 1.69.0

- [Add `adthrive` shim](https://github.com/gorhill/uBlock/commit/b8bf0bbab4)
- [Add `elem.shadowRoot` fallback in `getShadowRoot`](https://github.com/gorhill/uBlock/commit/c8b42ea819) by @antonok-edm <https://github.com/antonok-edm>
- [Fix merging of uncommitted filters](https://github.com/gorhill/uBlock/commit/c8004c4b02)
- [Improve `urlskip` implementation](https://github.com/gorhill/uBlock/commit/41ced43f03)
- [Improve `set-attr`/`trusted-set-attr` scriptlets](https://github.com/gorhill/uBlock/commit/3f3d4768b6)
- [Improve `trusted-create-html` scriptlet](https://github.com/gorhill/uBlock/commit/3c7eb3497d)
- [Add Anti-AI Suggestions list](https://github.com/gorhill/uBlock/commit/a0a7a99675) by @ryanbr <https://github.com/ryanbr>
- [Unescape unduly escaped `|` in regex-based domain options](https://github.com/gorhill/uBlock/commit/bb34a4b83b)
- [Mind id/class changes in generic cosmetic filtering surveyor](https://github.com/gorhill/uBlock/commit/c053361d30)
- [Fix `specifichide` option](https://github.com/gorhill/uBlock/commit/024019094f)
- [Improve `prevent-addEventListener` scriptlet](https://github.com/gorhill/uBlock/commit/1977196abe)
- [Add `nitropay_ads.js` shim](https://github.com/gorhill/uBlock/commit/6af8a457ed)
- [Improve scriptlets proxying `fetch`](https://github.com/gorhill/uBlock/commit/13612d1d29)
- [Improve google-ima shim](https://github.com/gorhill/uBlock/commit/3fc281adf1)
- [[firefox] [Change minimum required version to 115](https://github.com/gorhill/uBlock/commit/d5793b83f2)
- [Fix regression in `prevent-fetch` scriptlet](https://github.com/gorhill/uBlock/commit/be78200c2f)
- [Add `prevent-dialog` scriptlet](https://github.com/gorhill/uBlock/commit/fd12d01928)

----------

# 1.68.0

- [Improve `prevent-fetch` scriptlet](https://github.com/gorhill/uBlock/commit/b46572e938)
- [Fix regression in `trusted-replace-argument` scriptlet](https://github.com/gorhill/uBlock/commit/2e509d42fc)
- [Add web-accessible resource for sensors analytics](https://github.com/gorhill/uBlock/commit/cd0f5be12c)
- [Fix custom prefixes unduly assigning trust to external lists](https://github.com/gorhill/uBlock/commit/b5f74456a4)
- [Improve `m3u-prune` scriptlet](https://github.com/gorhill/uBlock/commit/53d60ac36c)
- [Improve `prevent-fetch` scriptlet](https://github.com/gorhill/uBlock/commit/60e15cb6e1)
- [Fix regex-matching in `JSONPath`](https://github.com/gorhill/uBlock/commit/8491e9c476)
- [Ignore negated request types when validating `redirect` option](https://github.com/gorhill/uBlock/commit/50e898b847)

----------

# 1.67.0

- [Improve `href-sanitizer` scriptlet](https://github.com/gorhill/uBlock/commit/a43d1d8c42)
- [Fix `editInboundObjectFn` utility scriptlet](https://github.com/gorhill/uBlock/commit/d376adaae8)
- [Improve `trusted-replace-argument` scriptlet](https://github.com/gorhill/uBlock/commit/52bc354bce)
- [Add ability to test against regex in JSONPath expressions](https://github.com/gorhill/uBlock/commit/f36d2b8496)
- [Improve `proxy-apply` utility scriptlet](https://github.com/gorhill/uBlock/commit/dd4f764920)
- [Fix `removeparam` for multiple query parameters with same name](https://github.com/gorhill/uBlock/commit/3e5ea3b03f)
- [Improve `trusted-click-element` scriptlet](https://github.com/gorhill/uBlock/commit/9aa91ba111)
- [Improve `google-ima` shim](https://github.com/gorhill/uBlock/commit/8de47f250d)
- [Add back a uBO-specific version of "CERT.PL's Warning List"](https://github.com/gorhill/uBlock/commit/87dddb7d78)

----------

# 1.66.4

- [Fix potential  infinite loop when scanning for `$` anchor](https://github.com/gorhill/uBlock/commit/889c0eb208)
- [Allow generic exception for `replace=` option](https://github.com/gorhill/uBlock/commit/52dba4116e)

----------

# 1.66.2

- [Fix version snafu](https://github.com/gorhill/uBlock/commit/50cb780107)

----------

# 1.66.0

- [Improve `prevent-fetch` scriptlet](https://github.com/gorhill/uBlock/commit/d2bce26e7d)
- [Add support to strict-block from `ipaddress=` option](https://github.com/gorhill/uBlock/commit/6327aae56c)
- [Improve rendering with high-contrast theme](https://github.com/gorhill/uBlock/commit/5d7e5ee3a0) (fix suggested by @emv33)
- [Fix undue fetch from remote server at first install](https://github.com/gorhill/uBlock/commit/9327e19233)
- [Improve compatibility of `uritransform=` with DNR syntax](https://github.com/gorhill/uBlock/commit/aaf35d9d71)
- [Allow usage of `csp=`/`permissions=` with resource type object](https://github.com/gorhill/uBlock/commit/07e9f805bb)
- [JSONPath: Add ability to select root node for appending/modifying](https://github.com/gorhill/uBlock/commit/faff035203)
- [JSONPath: Add ability to substitute a pattern within a string value](https://github.com/gorhill/uBlock/commit/38ca6d41ff)
- [Remove "CERT.PL's Warning List" from stock lists](https://github.com/gorhill/uBlock/commit/e713e133eb)
- [Fix incorrect CNAME-related test in advanced settings](https://github.com/gorhill/uBlock/commit/171ddd3e06)
- [Remove "AdGuard Tracking Protection"from stock list](https://github.com/gorhill/uBlock/commit/14a9572c86)
- [Add filter list for experimental filters](https://github.com/gorhill/uBlock/commit/d88814bc12)
- [Improve `fingerprint2.js` shim](https://github.com/gorhill/uBlock/commit/7d9317bb17)
- [Make `google-ima` a valid injectable scriptlet](https://github.com/gorhill/uBlock/commit/47cbb43a0e)
- [Improve `abort-current-script` scriptlet](https://github.com/gorhill/uBlock/commit/fef50e59f2)
- [Fix potential exception in procedural operator `:matches-attr`](https://github.com/gorhill/uBlock/commit/e07e7bbd09)
- [Improve reporting of `reason` option in strict-blocked pages](https://github.com/gorhill/uBlock/commit/b7510eee61)
- [Improve `prevent-innerHTML` scriptlet](https://github.com/gorhill/uBlock/commit/b0396029bd)

----------

# 1.65.0

## Fixes / changes

- [Reset `important` option flag at `header` evaluation time](https://github.com/gorhill/uBlock/commit/66b68b4442)
- [Fix broken reverse lookup of filter lists](https://github.com/gorhill/uBlock/commit/527b4a201f)
- [Add `[trusted-]edit-inbound-object` scriptlets](https://github.com/gorhill/uBlock/commit/6e466cf945)
- [Improve `remove-cookie` scriptlet](https://github.com/gorhill/uBlock/commit/0a8ea58bb7)
- [Add `json-edit`-related scriptlets](https://github.com/gorhill/uBlock/commit/87e0434c90)
- [Improve `trusted-set-cookie` scriptlet](https://github.com/gorhill/uBlock/commit/3a2bb62519)
- [Force cache bypass reload when no-scripting switch is toggled](https://github.com/gorhill/uBlock/commit/4affe343dd)
- [Improve `jsonl[...]` suite of scriptlets](https://github.com/gorhill/uBlock/commit/ed9999efd6)
- [Add support for network filter option `message`](https://github.com/gorhill/uBlock/commit/d8298bb067)
    - [Complete support for reporing strict-block messages](https://github.com/gorhill/uBlock/commit/253ef7ade3)
- [Make `header=` syntax compatible with DNR rules](https://github.com/gorhill/uBlock/commit/408b538e75)
- [Counter CodeMirror's `pointer-events: none` on scrollbars](https://github.com/gorhill/uBlock/commit/c44f043ed3)
- [Fix element picker issue with explicit dark theme](https://github.com/gorhill/uBlock/commit/0130fdf4a1)

----------

# 1.64.0

## Fixes / changes

- [Use custom blank page for embedded iframe in dashboard](https://github.com/gorhill/uBlock/commit/8cd6212867)
- [Use `color-scheme` `meta` tag, as suggested](https://github.com/gorhill/uBlock/commit/5c029b3532)
- [Bring zapper look in line with uBO Lite's zapper](https://github.com/gorhill/uBlock/commit/3f59f94b60)
- [Ignore `start_page` transition for popup-blocking purpose](https://github.com/gorhill/uBlock/commit/0243a141a7)
- [Exclude `chrome:` as valid openers for popup candidates](https://github.com/gorhill/uBlock/commit/59f4aca010)
- [Fetch diff patches from "reliable" servers only](https://github.com/gorhill/uBlock/commit/8b964a8c54)
- [Add `trusted-create-html` scriptlet](https://github.com/gorhill/uBlock/commit/20dd606504)
- [Mind potential race condition when dynamically registering scriptlets](https://github.com/gorhill/uBlock/commit/15e832da8a)
- [Fix undue unchecking of setting in "My filters"](https://github.com/gorhill/uBlock/commit/2bb6999e3f)
- [Add path support as target option in static extended filtering](https://github.com/gorhill/uBlock/commit/8b696a691a)
- [Add `trusted-prevent-fetch` scriptlet](https://github.com/gorhill/uBlock/commit/4ce26b63ff)
- [Code viewer shouldn't be maximizable](https://github.com/gorhill/uBlock/commit/97e740bd2c)
- [Add `json-edit` suite of scriptlets; extend `replace=` option](https://github.com/gorhill/uBlock/commit/b18daa53aa)
- [Improve `trusted-prevent-dom-bypass` scriptlet](https://github.com/gorhill/uBlock/commit/68a256bdde)
- [Add `jsonl-prune-xhr-response`/`jsonl-prune-fetch-response` scriptlets](https://github.com/gorhill/uBlock/commit/95a3be9d56)
- [Improve `[json-prune|trusted-replace]-fetch-response` scriptlets](https://github.com/gorhill/uBlock/commit/88fa550a96)

----------

# 1.63.2

## Fixes / changes

- [Fix TypedArray overflow](https://github.com/gorhill/uBlock/commit/76b80baaea)
- [Add prevent-innerHTML scriptlet](https://github.com/gorhill/uBlock/commit/fe744816f1)

----------

# 1.63.0

## Fixes / changes

- [Improve `prevent-set[Timeout|Interval]` scriptlets](https://github.com/gorhill/uBlock/commit/d36ea89a02)
- [Add quit button to element zapper mode](https://github.com/gorhill/uBlock/commit/4aebdbb0a9)
- [Improve `trusted-override-element-method` scriptlet](https://github.com/gorhill/uBlock/commit/9e946ce0c3)
- [Disable obsolete cache-control workaround for Firefox](https://github.com/gorhill/uBlock/commit/34cea70924)
- [Improve `overlay-buster` scriptlet](https://github.com/gorhill/uBlock/commit/fc231998b9)
- [Add ability to inject scriptlets according to origin of ancestor contexts](https://github.com/gorhill/uBlock/commit/a483f7955f)
- [Fix range parser in prevent-setTimeout scriptlet](https://github.com/gorhill/uBlock/commit/e636c32f2a)
- [Add filter option synonyms for `strict1p`/`strict3p`](https://github.com/gorhill/uBlock/commit/34df044808)
- [Increase URL buffer size to 8192 (from 2048)](https://github.com/gorhill/uBlock/commit/36404543e4)
- [Use onmessage/postMessage instead of BroadcastChannel in diff updater](https://github.com/gorhill/uBlock/commit/ea8853cda3)
- [Improve `disable-newtab-links` scriptlet](https://github.com/gorhill/uBlock/commit/d41989e62a)
- [Improve `prevent-addEventListener` scriptlet](https://github.com/gorhill/uBlock/commit/9c26a07b53)
- [Fix reverse lookup of `##^responseheader(...)` filters](https://github.com/gorhill/uBlock/commit/5921e50e03)
- [Improve `evaldata-prune` scriptlet](https://github.com/gorhill/uBlock/commit/9bb1a2baaf)
- [Comply with Mozilla's "User Consent and Control"](https://github.com/gorhill/uBlock/commit/344539d793)
- [Improve `noeval-if` scriptlet](https://github.com/gorhill/uBlock/commit/0df7faffac)
- [Add "closed","next", "mandatory", "agree/disagree" values to `set-cookie` scriptlet](https://github.com/gorhill/uBlock/commit/35a47d674b) by @ryanbr <https://github.com/ryanbr>
- [Add `decline` value to `set-cookie` scriptlet](https://github.com/gorhill/uBlock/commit/4b12247da1)
- [Improve `abort-on-stack-trace` scriptlet](https://github.com/gorhill/uBlock/commit/b617926c1c)
- [Improve `href-sanitizer` scriptlet](https://github.com/gorhill/uBlock/commit/551c6bc6eb)

----------

# 1.62.0

## Fixes / changes

- [Fix deserialization of ArrayBuffer shared by multiple TypedArrays](https://github.com/gorhill/uBlock/commit/c92a518218)
- [Improve `trusted-suppress-native-method` scriptlet](https://github.com/gorhill/uBlock/commit/cb6c11ab6f)
- [Improve `urlskip=` filter option](https://github.com/gorhill/uBlock/commit/a7aa755f18)
- [Improve `parse-properties-to-match` scriptlet helper](https://github.com/gorhill/uBlock/commit/7494eaf621)
- [Improve `href-sanitizer` scriptlet](https://github.com/gorhill/uBlock/commit/9bf8d53ebe)
- [Improve quote usage in filter options and scriptlets](https://github.com/gorhill/uBlock/commit/8ba71f09d7)
- [Improve `trusted-suppress-native-method` scriptlet](https://github.com/gorhill/uBlock/commit/7ed3470844)
- [Improve `trusted-replace-argument` scriptlet](https://github.com/gorhill/uBlock/commit/3417fe3d5d)
- [Block media elements unconditionally when max size is set to 0](https://github.com/gorhill/uBlock/commit/36db7f8327)
    - Regression from <https://github.com/gorhill/uBlock/commit/73ce4e6bcf>
- [Visually separate scriptlet parameters in active line](https://github.com/gorhill/uBlock/commit/076e9fa73e)
- [Mitigate potentially delayed execution of scriptlets in Firefox](https://github.com/gorhill/uBlock/commit/b1a00145bd)
- [Improve `prevent-setTimeout`/`prevent-setInterval` scriptlets](https://github.com/gorhill/uBlock/commit/3b7fa79a68)
- [Improve `trusted-replace-argument` scriptlet](https://github.com/gorhill/uBlock/commit/adced29b5b)
- [Add `-safebase64` directive to `urlskip=` option](https://github.com/gorhill/uBlock/commit/bcc058eba7)
- [Improve `urlskip=` filter option](https://github.com/gorhill/uBlock/commit/77ed83ff2f)
- [Improve `spoof-css` scriptlet](https://github.com/gorhill/uBlock/commit/5f5e3d730f)
- [Improve `trusted-set-attr` scriptlet](https://github.com/gorhill/uBlock/commit/c8174d6032)
- [Add support for EasyList `{ remove: true }` cosmetic filter syntax](https://github.com/gorhill/uBlock/commit/ff5fc61753)
- [Keep moving related scriptlets into separate files](https://github.com/gorhill/uBlock/commit/e5a088738d)
- [Improve `prevent-xhr` scriptlet](https://github.com/gorhill/uBlock/commit/ce4908b341)
- [Improve `trusted-suppress-native-method` scriptlet](https://github.com/gorhill/uBlock/commit/41616df866)
- [Improve `set-cookie` scriptlet](https://github.com/gorhill/uBlock/commit/e613282698)

----------

# 1.61.2

## Fixes / changes

- [Better handle unexpected conditions when deserializing](https://github.com/gorhill/uBlock/commit/4c299bfca9)
- [Fix potential infinite async loop](https://github.com/gorhill/uBlock/commit/335d947c10) (issue found by [@Rob--W](https://github.com/Rob--W))

----------

# 1.61.0

## Fixes / changes

- [Improve `prevent-refresh` scriptlet](https://github.com/gorhill/uBlock/commit/8884f259c1)
- [Improve `googlesyndication_adsbygoogle.js` scriptlet](https://github.com/gorhill/uBlock/commit/f645e8f0d2)
- [Offer ability to skip redirects in strict-blocked page](https://github.com/gorhill/uBlock/commit/20b54185fa)
- [Add `-blocked` directive to `urlskip=` option](https://github.com/gorhill/uBlock/commit/d04dc4c767)
- [Add `trusted-set-attr` scriptlet](https://github.com/gorhill/uBlock/commit/11ca4a3923)
- [Remove `64:ff9b:` as private network block](https://github.com/gorhill/uBlock/commit/2621c908c3)
- [Ensure `urlskip=` redirects only to `https:`](https://github.com/gorhill/uBlock/commit/32f27c5131)
- [Add support to `urlskip=` media resources](https://github.com/gorhill/uBlock/commit/ce9fc5dc14)
- [Add `-uricomponent` to `urlskip=` option](https://github.com/gorhill/uBlock/commit/01eebffc1f)
- [Add `forbidden`/`forever` as safe cookie values](https://github.com/gorhill/uBlock/commit/4d982d9972) by @ryanbr <https://github.com/ryanbr>
- [Add regex extraction transformation step to `urlskip=` option](https://github.com/gorhill/uBlock/commit/c86ed5287b)
- [Improve `prevent-window-open` scriptlet](https://github.com/gorhill/uBlock/commit/85877b12ed)
- [Add support to parse Adguard's `[$domain=/.../]` regex-based modifier](https://github.com/gorhill/uBlock/commit/58bfe4c846)
- [Validate result type of XPath expressions](https://github.com/gorhill/uBlock/commit/c746633693)
- [Fix npm test suite](https://github.com/gorhill/uBlock/commit/818cb2d801)
- [Add ability to lookup parameter name in `urlskip=`](https://github.com/gorhill/uBlock/commit/64b2086ba4)
- [Mind that BroadcastChannel contructor can throw in Firefox](https://github.com/gorhill/uBlock/commit/6d2b3375f8)
- [Add `trusted-override-element-method` scriptlet](https://github.com/gorhill/uBlock/commit/95b0ce5e3a)
- [Add `trusted-prevent-dom-bypass` scriptlet](https://github.com/gorhill/uBlock/commit/1abc864742)
- [Improve `prevent-xhr` scriptlet; add `trusted-prevent-xhr` scriptlet](https://github.com/gorhill/uBlock/commit/fe49ced2ac)
- [Skip dns resolution when requests are proxied through http](https://github.com/gorhill/uBlock/commit/4305bfbdb1)
- [Blocking large media elements also prevents autoplay, regardless of size](https://github.com/gorhill/uBlock/commit/73ce4e6bcf)
- [Do not discard `!#else` block for unknown preprocessor tokens](https://github.com/gorhill/uBlock/commit/6cac645830)
- [Add ability to decode base64 in `urlskip=`](https://github.com/gorhill/uBlock/commit/e81e70937f)
- [Fix images not properly downloading on click](https://github.com/gorhill/uBlock/commit/aec0bd39e3)

----------

# 1.60.0

## Fixes / changes

- [Add advanced setting `dnsResolveEnabled`](https://github.com/gorhill/uBlock/commit/760b2ffce6)
- [Fix contextual menu quirks](https://github.com/gorhill/uBlock/commit/0a6dc47a72)
- [Fix exception thrown in `spoof-css` in Firefox](https://github.com/gorhill/uBlock/commit/11c3a16036)
- [Throttle down repeated scriptlet logging information](https://github.com/gorhill/uBlock/commit/e8f6f3ddff)
- [Improve scriptlet helper `proxy-apply`](https://github.com/gorhill/uBlock/commit/547fae4842)
- [Add an entry in _Report_ page for badware/phishing category](https://github.com/gorhill/uBlock/commit/e18a3707c7)
- [New static network filter option `urlskip=`](https://github.com/gorhill/uBlock/commit/266ec4894b)
- [Rewrite cname uncloaking code to account for new `ipaddress=` option](https://github.com/gorhill/uBlock/commit/6acf97bf51)
- [Avoid using dns.resolve() for proxied DNS resolution](https://github.com/gorhill/uBlock/commit/d5f14ffa32)
- [Add support for `lan`/`loopback` values to `ipaddress=` option](https://github.com/gorhill/uBlock/commit/030d7334e4)
- [New static network filter option `ipaddress=`](https://github.com/gorhill/uBlock/commit/c6dedd253f)
- [Add ability to quote static network option values](https://github.com/gorhill/uBlock/commit/20115697e5)
- [Improve `prevent-fetch` scriptlet](https://github.com/gorhill/uBlock/commit/e8202af11d)
- [Apply CSP/PP injections to `object` resources](https://github.com/gorhill/uBlock/commit/89f02098fd)
- [Improve `xml-prune` scriptlet](https://github.com/gorhill/uBlock/commit/c8307f58a3)
- [Add support for `application/dash+xml` in `replace=` option](https://github.com/gorhill/uBlock/commit/91125d29cf)
- [Add ability to directly evaluate static network filtering engine](https://github.com/gorhill/uBlock/commit/b7ed3b45ed)
- [Fix `prevent-window-open` for when logger is open](https://github.com/gorhill/uBlock/commit/f552f655cb)
- [Improve `prevent-window-open` scriptlet](https://github.com/gorhill/uBlock/commit/7f11d6216e)
- [Improve `validate-constant` scriptlet helper](https://github.com/gorhill/uBlock/commit/ae5dc6299e)
- [Improve `trusted-replace-outbound-text` scriptlet](https://github.com/gorhill/uBlock/commit/0dcb985601)
- [Improve `prevent-xhr` scriptlet](https://github.com/gorhill/uBlock/commit/3a249f395c)
- [Add noop resources for redirect purpose](https://github.com/gorhill/uBlock/commit/59a9a43a83)
- [Use helper function to lookup safe cookie values](https://github.com/gorhill/uBlock/commit/79e10323ad)
- [Add `checked`/`unchecked` to `set-cookie`](https://github.com/gorhill/uBlock/commit/3e2171f550) by @ryanbr <https://github.com/ryanbr>
- [Add `allowed`/`denied` to `set-local-storage-item`](https://github.com/gorhill/uBlock/commit/41c2258f91) by @ryanbr <https://github.com/ryanbr>
- [Fix plain exceptions not overriding block filters using `header=` option](https://github.com/gorhill/uBlock/commit/1cb660b94e)
- [Improve various scriptlets](https://github.com/gorhill/uBlock/commit/56dfdd2568)
- [Improve `href-sanitizer` scriptlet](https://github.com/gorhill/uBlock/commit/db3dc69bcc)
- [Improve `remove-attr.js` scriptlet](https://github.com/gorhill/uBlock/commit/fb037e97d0)
- [Improve `trusted-replace-node-text` scriptlet](https://github.com/gorhill/uBlock/commit/4f0d1301ab)

----------

# 1.59.0

## Fixes / changes

- [Improve `href-sanitizer` scriptlet](https://github.com/gorhill/uBlock/commit/84be9cde6d)
- [Improve `trusted-replace-node-text` scriptlet](https://github.com/gorhill/uBlock/commit/8afd9e233d)
- [Improve `set-constant` scriptlet](https://github.com/gorhill/uBlock/commit/77feb25c4d)
- [Improve `prevent-fetch` scriptlet](https://github.com/gorhill/uBlock/commit/e785b99338)
- [Improve `href-sanitizer` scriptlet](https://github.com/gorhill/uBlock/commit/66e3a1ad47)
- [Fix CSP/PP header injection in non-document resources](https://github.com/gorhill/uBlock/commit/c90f4933df)
- [Add `trusted-suppress-native-method` scriptlet](https://github.com/gorhill/uBlock/commit/97d11c03c2)
- [Add support for `$currentISODate$` in `trusted-set-cookie` scriptlet](https://github.com/gorhill/uBlock/commit/a3576ea651)
- [Add `essential` and `nonessential` to set-cookie](https://github.com/gorhill/uBlock/commit/37d31a82d8) by @ryanbr <https://github.com/ryanbr>
- [Fix distance calculation in picker](https://github.com/gorhill/uBlock/commit/9569969b55)
- [Fix bad serialization of Date objects](https://github.com/gorhill/uBlock/commit/c154aaa69c)
- [Fix race condition when loading redirect/scriptlet resources](https://github.com/gorhill/uBlock/commit/896737d098)
- [Improve logging in `prevent-addEventListener` scriptlet](https://github.com/gorhill/uBlock/commit/8eb3b19c69)
- [Add `:matches-prop()` pseudo CSS operator](https://github.com/gorhill/uBlock/commit/aca7674bac)
- [Improve `set-cookie` scriptlet](https://github.com/gorhill/uBlock/commit/b4d8750f44)
- [Improve `trusted-replace-node-text` scriptlet](https://github.com/gorhill/uBlock/commit/cb0f65e035)
- [Improve `trusted-replace-(fetch|xhr)-response` scriptlets](https://github.com/gorhill/uBlock/commit/9072772f61)
- [Improve `prevent-addEventListener` scriptlet](https://github.com/gorhill/uBlock/commit/91ee5bdeae)
- [Add `isodate` as available placeholder for auto-comment](https://github.com/gorhill/uBlock/commit/d5208ee5dd)
- [Improve `trusted-replace-outbound-text` scriptlet](https://github.com/gorhill/uBlock/commit/fa6740a059)
- [Classify generic cosmetic filters with comma as highly generic](https://github.com/gorhill/uBlock/commit/8f81833efc)
- [Raise max buffer size for response body filtering](https://github.com/gorhill/uBlock/commit/82a3992896)
- [Trim end of class tokens in generic cosmetic filtering's surveyor](https://github.com/gorhill/uBlock/commit/8ea1bac80b)
- [Improve `trusted-set-cookie` scriptlet](https://github.com/gorhill/uBlock/commit/0e1e4b82c5)

----------

# 1.58.0

## Fixes / changes

- [Fallback to `requestAnimationFrame` when `requestIdleCallback` is not available](https://github.com/gorhill/uBlock/commit/59ffc96e89)
- [Improve `trusted-click-element` scriptlet](https://github.com/gorhill/uBlock/commit/ee67cd6284)
- [Replace EasyDutch with AdGuard Dutch](https://github.com/gorhill/uBlock/commit/ca7d2ad61d)
- [Add checksum validation when loading trie buffers in selfie](https://github.com/gorhill/uBlock/commit/0e6d607484)
- [Catch exceptions in API calls for the sake of old Chromium versions](https://github.com/gorhill/uBlock/commit/bb479b0a66)
- [Add `accept`/`reject` to `set-local-storage-item`](https://github.com/gorhill/uBlock/commit/363ad6795c) by @ryanbr <https://github.com/ryanbr>
- [Use raw string for regex patterns in python scripts](https://github.com/gorhill/uBlock/commit/923452b788)
- [Improve `noeval-if` scriptlet](https://github.com/gorhill/uBlock/commit/4d8ee35ef7)
- [Improve `trusted-set-local-storage-item` scriptlet](https://github.com/gorhill/uBlock/commit/2ccc3135c1)
- [Fix potential corruption when reading serialized data](https://github.com/gorhill/uBlock/commit/c098eb8625)
- [Improve `remove-[attr|class]` scriptlets](https://github.com/gorhill/uBlock/commit/91dfcbef2a)
- [Improve dashboard layout at high zoom factor](https://github.com/gorhill/uBlock/commit/6152f5269e)
- [Add a console pane to the logger](https://github.com/gorhill/uBlock/commit/3b4f02db21)
- [Improve `spoof-css` scriptlet](https://github.com/gorhill/uBlock/commit/277e90a4a7)
- [Fix bad date computation in auto-comment feature](https://github.com/gorhill/uBlock/commit/a5f6c35bb0)
- [Fix regression breaking import of `file://` lists](https://github.com/gorhill/uBlock/commit/c223a8cd39)
- [Add `trusted-replace-outbound-text` scriptlet](https://github.com/gorhill/uBlock/commit/21e1ee30ee)
- [Improve `[trusted-]set-cookie` scriptlets](https://github.com/gorhill/uBlock/commit/49ff7cffb1)

----------

# 1.57.2

## Fixes / changes

- [Fix stray lists in redesigned cache storage](https://github.com/gorhill/uBlock/commit/defd68ef7d)

----------

# 1.57.0

## Fixes / changes

- [Do not block large media resources when loaded as top-level document](https://github.com/gorhill/uBlock/commit/3919a16bb8)
- [Properly manage cache storage regarding managed user filters](https://github.com/gorhill/uBlock/commit/90ab1a76ab)
- [Improve `[trusted-]set-cookie` scriptlets](https://github.com/gorhill/uBlock/commit/11a48561e0)
- [Fixed Belgian and Nepali flags for Windows Chromium users](https://github.com/gorhill/uBlock/commit/499c80bd8a) by @DandelionSprout <https://github.com/DandelionSprout>
- [Mind that `tabs.sendMessage` can throw](https://github.com/gorhill/uBlock/commit/3f7374c1f1)
- [Improve `set-cookie` scriptlet](https://github.com/gorhill/uBlock/commit/9146134874)
- [Append wildcard character only when filter starts & ends with `/`](https://github.com/gorhill/uBlock/commit/1cb190e102)
- [Fix failure to create popup logger window sometimes](https://github.com/gorhill/uBlock/commit/c8762945d9)
- [Improve json-prune-related scriptlets](https://github.com/gorhill/uBlock/commit/e7a0f8c781)
- [Support maximizing editor to viewport size](https://github.com/gorhill/uBlock/commit/664dd95700)
- [Add advanced setting to force popup panel orientation](https://github.com/gorhill/uBlock/commit/0d77ccded7)
- [Add checkboxes to "My filters" pane](https://github.com/gorhill/uBlock/commit/46ea5519c1)
- [Assume UTF-8 when no encoding can be looked up](https://github.com/gorhill/uBlock/commit/63acdcbdeb)
- [Fix issue with "My filters" pane on mobile](https://github.com/gorhill/uBlock/commit/24d94e559d)
- [Support aborting "Pick" mode in element picker](https://github.com/gorhill/uBlock/commit/a557f62112)
- [Remove sections with no lists in "Filter lists" pane](https://github.com/gorhill/uBlock/commit/0f4e50db07)
- [Add "Social widgets", "Cookie notices" sections in "Filter lists" pane](https://github.com/gorhill/uBlock/commit/21a76e32a1)
- [No longer disable generic cosmetic filters by default on mobile](https://github.com/gorhill/uBlock/commit/7a768e7b1a)
- [Improve `spoof-css` scriptlet](https://github.com/gorhill/uBlock/commit/603239970d)
- [Make asset updater compatible with non-persistent background page](https://github.com/gorhill/uBlock/commit/96704f2fda)
- [Move dragbar to the top of element picker dialog](https://github.com/gorhill/uBlock/commit/953c978d59)
    - [Move "Quit" button to top bar in element picker](https://github.com/gorhill/uBlock/commit/6266c4718d)
- [Add advanced setting `requestStatsDisabled`](https://github.com/gorhill/uBlock/commit/e02ea69c86)
- [First lookup matching stock lists when importing URLs](https://github.com/gorhill/uBlock/commit/2b16a10b82)
- [Reset filter lists in worker when creating filters via "Block element"](https://github.com/gorhill/uBlock/commit/b0067b79d5)
- [Remove trusted-source requirement when using `badfilter`](https://github.com/gorhill/uBlock/commit/3c299b8632)
- [Redesign cache storage](https://github.com/gorhill/uBlock/commit/086766a924)
- [Don't match network filter-derived regexes against non-network URIs](https://github.com/gorhill/uBlock/commit/2262a129ec)
- [Remove obsolete trusted directives](https://github.com/gorhill/uBlock/commit/439a059cca)
- [Support logging details of calls to `json-prune-fetch-response`](https://github.com/gorhill/uBlock/commit/e527a8f9af)
- [Escape special whitespace characters in attribute values](https://github.com/gorhill/uBlock/commit/be3e366019)

----------

# 1.56.0

## Fixes / changes

- [Mind that multiple `uritransform` may apply to a single request](https://github.com/gorhill/uBlock/commit/2a5a444482)
- [Fix incorrect built-in filtering expression in logger](https://github.com/gorhill/uBlock/commit/9bff0c2f94)
- [Fix improper invalidation of valid `uritransform` exception filters](https://github.com/gorhill/uBlock/commit/21ec5a277c)
- [Improve `prevent-addEventListener` scriptlet](https://github.com/gorhill/uBlock/commit/b22b3d729b)
- [Fix Chartbeat flicker control `div`'s](https://github.com/gorhill/uBlock/commit/397d6d47b9) (by @ryanbr)
- [Fix potential exfiltration of browsing history by a rogue list author through `permissions=`](https://github.com/gorhill/uBlock/commit/7b138b58c6)
- [Ignore event handler-related attributes in `set-attr` scriptlet](https://github.com/gorhill/uBlock/commit/3037ae5f04) (suggested by @distinctmondaylilac)
- [Fix potential exfiltration of browsing history by a rogue list author through `csp=`](https://github.com/gorhill/uBlock/commit/db5656f607) (reported by @distinctmondaylilac)
- [Output scriptlet logging information to the logger](https://github.com/gorhill/uBlock/commit/869a653fdf)
- [Fix decompiling of scriptlet parameters](https://github.com/gorhill/uBlock/commit/49dd68ef3d)
- [Add support for `extraMatch` in `trusted-click-element` scriptlet](https://github.com/gorhill/uBlock/commit/45e62c939f)
- [Remove minimum height constraint from "My filters" pane](https://github.com/gorhill/uBlock/commit/f624c835c2)
- [Unregister all scriptlets when disabling uBO on a specific site](https://github.com/gorhill/uBlock/commit/13dcd844a7)
- [Allow `uritransform` to process the hash part of a URL](https://github.com/gorhill/uBlock/commit/b19094339f)
- [Remember presentation state of "My rules" pane](https://github.com/gorhill/uBlock/commit/3d1b100646)
- [Fix improperly assembled `!#include` sublists](https://github.com/gorhill/uBlock/commit/0e00010b91)
- [Mark procedural filters with pseudo-elements selector as invalid](https://github.com/gorhill/uBlock/commit/757b8be9cd)
- [Prevent access to picker when "My filters" is not enabled](https://github.com/gorhill/uBlock/commit/bc641fc024)
- [Provide visual feedback when applying changes in "Filter lists" pane](https://github.com/gorhill/uBlock/commit/c4bb8a0f64)
- [Empty query parameters must still use `=`](https://github.com/gorhill/uBlock/commit/1cac61a9a4)
- [Add support to toggle no-scripting switch with keyboard shortcut](https://github.com/gorhill/uBlock/commit/936444883f)
- [Do not exceed rate-limited calls to `handlerBehaviorChanged()`](https://github.com/gorhill/uBlock/commit/63fe18a761)
- [Shield some code paths against potentially tampered global properties](https://github.com/gorhill/uBlock/commit/534d877e95) (in scriptlets)
- [Do not prevent applying changes when lists are updating](https://github.com/gorhill/uBlock/commit/f6b726136c)
- [Add `elements` vararg to `prevent-addEventListener` scriptlet](https://github.com/gorhill/uBlock/commit/060f9d68fc)
- [Do not use tab character as field separator](https://github.com/gorhill/uBlock/commit/a9eb9630cf) (in logger)
- [Prevent `:others()` from hiding `html` tag](https://github.com/gorhill/uBlock/commit/9a104bcbd2)

----------

# 1.55.0

## Fixes / changes

- [Discard repeating adjacent entries in the logger](https://github.com/gorhill/uBlock/commit/55e4cee6e8)
- [Mind drop events in filter expression field of logger](https://github.com/gorhill/uBlock/commit/c8b7d1a526)
- [Improve `xml-prune` scriptlet](https://github.com/gorhill/uBlock/commit/d7063a052f)
- [Fix message entries overflowing in logger](https://github.com/gorhill/uBlock/commit/49c8310e22)
- [Add support for `application/x-javascript` in `replace=` option](https://github.com/gorhill/uBlock/commit/abeadf18eb)
- [Extend support for differential updates to imported lists](https://github.com/gorhill/uBlock/commit/443c1f81e1)
- [Add detection of mismatched `!#if`-`!#endif` in linter](https://github.com/gorhill/uBlock/commit/9f4b31a96f)
- [Support links to update lists which are differential update-friendly](https://github.com/gorhill/uBlock/commit/5e3f9695b4)
- [Remove "Purge all caches" button from "Filter lists" pane](https://github.com/gorhill/uBlock/commit/bd7ce41224)
- [Add support for `all` list token in updater-link feature](https://github.com/gorhill/uBlock/commit/14926913f7)
- [Fix logging of broad exception filter `#@#+js()`](https://github.com/gorhill/uBlock/commit/4305ea9c0c)
- [Improve `no-xhr-if` scriptlet](https://github.com/gorhill/uBlock/commit/d01ad24291)
- [Ensure cache storage backend is selected before access](https://github.com/gorhill/uBlock/commit/bfa28b960e)
- [Fix popup panel rendering when embedded in logger](https://github.com/gorhill/uBlock/commit/4183ce477a)
- [Add visual hint in support information re. differential update](https://github.com/gorhill/uBlock/commit/7e44db763e)
- [Remove obsolete web accessible resources](https://github.com/gorhill/uBlock/commit/310bfec6a1)
- [Rename `urltransform` to `uritransform`](https://github.com/gorhill/uBlock/commit/cdc5e89f52)
- [Vertically expand/collapse in steps in dom inspector](https://github.com/gorhill/uBlock/commit/885bc3875b)
- [Reset the DOM inspector when URL in top context changes](https://github.com/gorhill/uBlock/commit/c744c87607)
- [Support shadow-piercing combinator `>>>` in `trusted-click-element`](https://github.com/gorhill/uBlock/commit/941077a25c)
- [Isolate DOM inspector layers from page context](https://github.com/gorhill/uBlock/commit/ee83a4304a)
- [Refactoring: Replace DOM events with broadcast channels](https://github.com/gorhill/uBlock/commit/67fb969572)
- [Support non-default sticky lists](https://github.com/gorhill/uBlock/commit/ea7d411bc2)
- [Add enableLazyLoad function](https://github.com/gorhill/uBlock/commit/a8cf08325d) (by @spazmodius )
- [Change frequency of save-to-storage blocking stats](https://github.com/gorhill/uBlock/commit/5a338b7210)
- [Improve `prevent-fetch` scriptlet](https://github.com/gorhill/uBlock/commit/6aeab2adbc)
- [Catch cases of `! Expires:` field with no value](https://github.com/gorhill/uBlock/commit/9ce958432d)

----------

# 1.54.0

## New

Differential update of filter lists, as a result of discussions at <https://github.com/AdguardTeam/FiltersCompiler/issues/192>. Resulting spec is [here](https://github.com/ameshkov/diffupdates).

![inkscape](https://github.com/gorhill/uBlock/assets/585534/3ee3567b-e24f-4d39-90e2-915b39a114fb)

The goal is to **NOT** be ranked among the "most popular projects" by bandwidth usage (as per [jsDelivr's public stats](https://www.jsdelivr.com/statistics)):

![jsDelivr stats](https://github.com/gorhill/uBlock/assets/585534/96c7e0fa-ffcc-4879-a01e-e340b4f0fa9e)

It is expected that differential updates will lower both requests and bandwidth usage.

To benefit the much shorter update period enabled by differential updates, you must let uBO auto-update the filter lists. Forcing a manual update will prevent differential updates until the next time a list auto-update.

## Fixes / changes

- [Enable path for native `has()` selector in Firefox](https://github.com/gorhill/uBlock/commit/c5724c1cce)
- [Allow scriptlets to be injected in `about:blank`](https://github.com/gorhill/uBlock/commit/3fd2588650)
- [Fix faulty `as` vararg in `set-constant` scriptlet](https://github.com/gorhill/uBlock/commit/c292a90b90)
- [Add support to redirect to `noop.json`](https://github.com/gorhill/uBlock/commit/bd8a91ed3a)
- [More improvements to the `google-ima` shim script](https://github.com/gorhill/uBlock/commit/c1d8f5908d) (by @kzar)
- [All exceptions filters are exempt from requiring a trusted source](https://github.com/gorhill/uBlock/commit/d2b8d990e6)
- [Add `trusted-set-session-storage-item` scriptlet](https://github.com/gorhill/uBlock/commit/f3d6a21e7a)
- [Allow the use of quotes in `set-cookie` scriptlet ](https://github.com/gorhill/uBlock/commit/7c562d0c5c)
- [Allow the use of quotes in `set-(local|session)-storage-item`](https://github.com/gorhill/uBlock/commit/decafc5cbf)
- [Add ability to trigger cookie removal on specific events](https://github.com/gorhill/uBlock/commit/ef311ddbec)
- [Ensure CSSTree does not hold a reference onto last parsed string](https://github.com/gorhill/uBlock/commit/1dba557c9a)
- [Lower minimum Expires value to 4h](https://github.com/gorhill/uBlock/commit/2360bc02f3)
- [Properly reset needle length in unserialized buffer](https://github.com/gorhill/uBlock/commit/8ed1ad9c9d)
- [Add additional flags to regional lists](https://github.com/gorhill/uBlock/commit/0962366524) (by @DandelionSprout)
- [Harden scriptlets which need to serialize function code into string](https://github.com/gorhill/uBlock/commit/7823d98070)
- [Reset `g` regexes before use in `rmnt`/`rpnt`  scriptlets](https://github.com/gorhill/uBlock/commit/cdc3f66a6b)
- [Apply response filtering according to mime type](https://github.com/gorhill/uBlock/commit/6417f54299)
- [Add t/f to set-cookie](https://github.com/gorhill/uBlock/commit/4ab1c36ac9) (by @ryanbr)
- [Have `urltransform=` use the same syntax as `replace=`](https://github.com/gorhill/uBlock/commit/d7c99b46e6)
- [Implement network filter option `replace=`](https://github.com/gorhill/uBlock/commit/7c3e060c01) (Firefox only because [filterResponseData](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/webRequest/filterResponseData#browser_compatibility))
- [Prevent evaluating the SNFE until fully loaded](https://github.com/gorhill/uBlock/commit/89b272775a)
- [Add support for differential update of filter lists](https://github.com/gorhill/uBlock/commit/d05ff8ffeb)

----------
