# Filterium project status

## Current baseline

- Primary platform: Chromium Manifest V2.
- Current Filterium release: `1.0.0x1.78.2`; see [VERSIONING.md](VERSIONING.md) before changing any version.
<!-- BEGIN FILTERIUM UPSTREAM BASELINE -->
- Upstream base: uBlock Origin 1.78.2, stable tag `1.78.2`.
- Exact upstream commit: `6e0acf8de00de87d8982f14ae58a4fdcab258b19`.
<!-- END FILTERIUM UPSTREAM BASELINE -->
- Current development branch: `filterium/stable`.
- Public fork: [Joanmonito65/Filterium](https://github.com/Joanmonito65/Filterium), with `main` as the stable default branch.
- Historical checkpoint: [filterium/phase-2-beta-checkpoint](https://github.com/Joanmonito65/Filterium/tree/filterium/phase-2-beta-checkpoint), retained for recovery and excluded from the default build baseline.
- Stable updater: `tools/Update-Filterium.ps1`; it was run successfully against the current official release and pushed to the fork.
- Upstream details: see [UPSTREAM.md](UPSTREAM.md).

## Phase progress

| Phase | Status | Notes |
| --- | --- | --- |
| 1. Repository inspection | Complete | Architecture and existing APIs were inspected before the popup changes. |
| 2. Modern popup | Implemented; restart check pending | On the build based on upstream stable 1.78.2 in Brave, verified modern to classic switching, the persisted Classic setting, classic to modern switching through Settings, and reopening the modern popup. Verified the popup uses real per-page and global counts. On the latest compact build, confirmed the popup controls, Site help link, and footer fit in one view without a visible scrollbar. A full Brave restart has not yet been checked. |
| 3. Appearance customization | Implemented; broader live review pending | Reuses uBO's light, dark, system, and custom accent controls. Added saved compact, standard, and comfortable popup density plus an animation toggle. Replaced the default blue accent scale with teal and unified Filterium dark surfaces on neutral charcoal. The modern popup and compatibility assistant follow the saved theme, density, and motion preference. Other appearance combinations remain to verify. |
| 4. Filter list explorer | In progress | Added category navigation over the upstream list tree, details from real list metadata/cache state, staged default restoration, and bounded uBO-parser comparison of locally cached enabled lists. Added one reviewed, optional, disabled third-party list with source/license/trusted-filter notes. Exact rule-line overlap is not semantic overlap or conflict detection; broader vetted catalog and browser verification remain incomplete. |
| 5. Improved logger | Implemented; live browser check pending | Added persistent domain, request type, and decision filters; timestamp, domain, and type sorting; domain grouping; selected-request copy; full column visibility; density, text size, motion, and decision-color preferences. Existing expression filters, request detail panes, reverse lookup, export, DOM inspector, and virtualized rendering remain in place. Targeted ESLint, syntax, locale JSON, Chromium MV2 build, and package structure checks passed. |
| 6. Protection profiles | Implemented; core Brave controls verified | Added Balanced, Privacy Focus, Security Focus, Low Distraction, Strict, and Minimal previews. Focus presets use actual upstream default selections plus named optional groups, preserve active custom URLs, and do not implicitly select the experimental list. Balanced was active in Brave; global pause/resume and per-site pause/resume both worked, and the site control was disabled during global pause. Custom profile CRUD, actual preset application, and restart persistence remain unverified live. |
| 7. Compatibility assistant | Implemented; Brave smoke check passed | Added current page counts, active site switches, returned dynamic firewall cells, and recent blocked requests only from the existing short-lived cache. Exact filter rules appear only when supplied by uBO; list attribution is explicitly unavailable when the cache lacks it. Confirmed a temporary site switch, verified its live state, and confirmed undo restored the prior state without changing permanent rules. More rule-cache and site scenarios remain to verify. |
| 8. Filter explanations | Implemented; Brave smoke check passed | Selected a live logger entry from an existing public test page. The summary showed the recorded scriptlet type, host, exact rule, and matched list, and correctly displayed “Not reported” where that entry had no decision code. In the modern popup, hid site identity and confirmed the site/global protection controls remained visible; restored the preference afterward. The three new profiles were not applied, and logger preference switching, full profile CRUD, and restart persistence remain unverified live. |
| 9. Backup and restore | Implemented; browser import preview verification pending | Added category-selected exports, uBO-compatible full backups, validated Filterium partial backups, a change preview, and category-preserving restore through uBO's existing restore path. In Brave, confirmed the new controls render and the Import and review button opens the browser file chooser. The accessibility bridge could not target that native chooser, so parsing, preview, and restore were not live-verified; no user configuration was exported or changed. |
| 10. Statistics dashboard | Implemented; Brave smoke check passed | In Brave, verified real cumulative counts and the 12% calculated blocking share, real filter counts and list cache/update status, a Google tab's current-site counts through the popup shortcut, and the unavailable state for `brave://extensions`. The page clearly reports that no historical request series is stored. |
| 11. Keyboard shortcuts | Not started | Existing shortcuts remain available. |
| 12. Branding and attribution | In progress | Filterium name, popup, icons, README, and fork attribution are present. More dashboard/about polish remains possible. |
| 13. Privacy and performance | Not started | Existing upstream behavior remains; audit is still needed. |
| 14. Testing and QA | In progress | Targeted ESLint, changed JavaScript syntax, locale JSON, Chromium MV2 build, generated manifest fields, ZIP contents, and CRX v3 header pass. In Brave, confirmed the extension lists and About page display `1.0.0x1.78.2`; About shows the Filterium repository and explicit uBlock Origin credit. The statistics page displays real global/current-site data and filter-list status, while browser-internal pages show site data as unavailable. Previous Phase 9 backup testing remains limited by the native file chooser; no user configuration was exported or changed. A repository-wide `npm run lint` still reports 82 errors in unrelated upstream/platform files. |

## Known issues and next tasks

- Verify selection persistence across a full browser restart; switching and popup re-opening were confirmed in the current Brave session.
- Exercise the popup's three density values, all themes, accent color, and animation preference in Brave; verify launch-warning fit and a full browser restart.
- Test the updater's merge path when a later stable upstream release is available; the no-change stable check, build, lint, ZIP creation, and GitHub push were exercised.
- `npm test` at the repository root is not a usable test suite; targeted syntax/lint checks and the Chromium build are used until a project test harness is established.
- The current Filterium build uses uBlock Origin 1.78.2.
- The local signing key is intentionally kept outside this repository.
- Phase 6 global pause is a persistent filtering bypass; Chromium MV2 does not provide an extension API for an extension to disable itself. Site exceptions remain saved, and already-injected page effects can require tab reloads to disappear.
- Phase 4 explorer and popup launch-warning/switch fixes pass the Chromium MV2 build, targeted ESLint, and JavaScript syntax check. The filter-list runtime workflows and broader list catalog remain to verify in Brave. Exact-line overlap results are limited to enabled cached lists and do not establish semantic equivalence or conflicts.
- Rechecked the optional Stevo's AI Blocklist against the upstream EasyList AI Widgets snapshot using uBO's Chromium parser settings and default untrusted-list policy: 2,300 distinct accepted candidate lines (14 rejected), 301 accepted existing lines, and 36 exact shared lines (2,264 candidate-only; 265 existing-only). These counts describe source snapshots, not semantic coverage or compatibility; see `FILTERIUM_FILTER_LISTS.md`.
- Both user-provided specifications are saved under `project-specifications/`. Popup classic/modern choice is independent of the Settings presentation. The Settings page can use Filterium styling or the original uBlock layout; modern popup site identity, request stats, totals, and shortcuts are independently configurable; Filterium logger additions can be hidden while upstream logger tools remain available. Per-widget visual customization across every dashboard page remains future work.
- The Filterium release label is `1.0.0x1.78.2`. Chromium packages use a numeric update key generated from the upstream base plus `filteriumBuild`; the human-readable label is placed in `manifest.version_name`. See [VERSIONING.md](VERSIONING.md).
- The current Phase 9 UI pass confirmed the six independent dashboard page selectors and backup controls in Brave. Native file selection prevented a live import-preview/restore check; the browser was left with no configuration changes.
- Phase 7 live-data limitation: the current Google tab had no matching dynamic firewall cells and no request URLs in the 15-second blocked-request cache at the time of review. The assistant displayed those as unavailable; a site with fresh cached requests and known dynamic rules remains to be checked.
