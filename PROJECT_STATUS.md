# Filterium project status

## Current baseline

- Primary platform: Chromium Manifest V2.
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
| 2. Modern popup | Implemented; restart check pending | On the stable 1.78.2 build in Brave, verified modern to classic switching, the persisted Classic setting, classic to modern switching through Settings, and reopening the modern popup. Verified the popup uses real per-page and global counts on a normal web page. A full Brave restart has not yet been checked. |
| 3. Appearance customization | Implementation complete; Brave visual check pending | Reuses uBO's light, dark, system, and custom accent controls. Added saved compact, standard, and comfortable popup density plus an animation toggle. Compact is the default and is designed to fit the full popup in one view. These settings only affect presentation. |
| 4. Filter list explorer | In progress | Added category navigation over the upstream list tree, details from real list metadata/cache state, staged default restoration, and bounded uBO-parser comparison of locally cached enabled lists. Added one reviewed, optional, disabled third-party list with source/license/trusted-filter notes. Exact rule-line overlap is not semantic overlap or conflict detection; broader vetted catalog and browser verification remain incomplete. |
| 5. Improved logger | Implemented; live browser check blocked | Added persistent domain, request type, and decision filters; timestamp, domain, and type sorting; domain grouping; selected-request copy; full column visibility; density, text size, motion, and decision-color preferences. Existing expression filters, request detail panes, reverse lookup, export, DOM inspector, and virtualized rendering remain in place. Targeted ESLint, syntax, locale JSON, Chromium MV2 build, and package structure checks passed. Computer Use could not read the Brave window after the Load unpacked action, so live controls are unverified. |
| 6. Protection profiles | Implemented; Brave interaction check incomplete | Added Balanced, Strict, Minimal, and Custom profile flows. Balanced follows the current upstream default lists; Strict offers the available bundled ad, privacy, malware/security, and annoyance groups plus global script blocking; Minimal uses the core uBlock filter, badware-risk, unbreak, and quick-fix lists. Saved profiles snapshot only selected lists and global script blocking. Every apply opens a preview with exact list and switch changes and a compatibility note. |
| 7. Compatibility assistant | Not started | No assistant feature added yet. |
| 8. Filter explanations | Not started | Existing explanations remain available where upstream provides them. |
| 9. Backup and restore | Not started | Existing upstream import/export remains available. |
| 10. Statistics dashboard | Not started | No historical series has been added. |
| 11. Keyboard shortcuts | Not started | Existing shortcuts remain available. |
| 12. Branding and attribution | In progress | Filterium name, popup, icons, README, and fork attribution are present. More dashboard/about polish remains possible. |
| 13. Privacy and performance | Not started | Existing upstream behavior remains; audit is still needed. |
| 14. Testing and QA | In progress | Stable 1.78.2 Chromium MV2 build, changed-file ESLint, JavaScript syntax checks, locale JSON validation, and whitespace checks pass for Phase 6. Brave runtime testing remains incomplete: Computer Use opened the unpacked-folder picker but repeatedly failed the Select Folder action; no live control result is claimed. The repository-wide `npm run lint` previously reported 82 errors in unrelated upstream/platform files. Full project QA remains. |

## Known issues and next tasks

- Verify selection persistence across a full browser restart; switching and popup re-opening were confirmed in the current Brave session.
- Reopen the current Phase 3 build in Brave and verify the popup has no scrollbar at the default compact density; exercise the three density values, all themes, accent color, and animation preference.
- Test the updater's merge path when a later stable upstream release is available; the no-change stable check, build, lint, ZIP creation, and GitHub push were exercised.
- `npm test` at the repository root is not a usable test suite; targeted syntax/lint checks and the Chromium build are used until a project test harness is established.
- The current Filterium build uses uBlock Origin 1.78.2.
- The local signing key is intentionally kept outside this repository.
- Phase 6 global pause is a persistent filtering bypass; Chromium MV2 does not provide an extension API for an extension to disable itself. Site exceptions remain saved, and already-injected page effects can require tab reloads to disappear.
- Phase 4 explorer and popup launch-warning/switch fixes pass the Chromium MV2 build, targeted ESLint, and JavaScript syntax check. ZIP and locally signed CRX artifacts were created. Brave's extension page stopped returning state immediately after Load unpacked was clicked, so live behavior, warning display, switch persistence, and popup fit remain unverified. Exact-line overlap results are limited to enabled cached lists and do not establish semantic equivalence or conflicts.
- Rechecked the optional Stevo's AI Blocklist against the upstream EasyList AI Widgets snapshot using uBO's Chromium parser settings and default untrusted-list policy: 2,300 distinct accepted candidate lines (14 rejected), 301 accepted existing lines, and 36 exact shared lines (2,264 candidate-only; 265 existing-only). These counts describe source snapshots, not semantic coverage or compatibility; see `FILTERIUM_FILTER_LISTS.md`.
- Both user-provided specifications are saved under `project-specifications/`. The standing request for broad UI customization is being carried forward; Phase 5 starts with logger appearance and layout controls.
- Phase 6 live-test limitation: Computer Use captured the Brave window and opened the extension directory picker. Its click/refresh path failed at Select Folder; a fresh capture confirmed the picker was still open. The extension was not confirmed as loaded, so popup and profile behavior remain unverified in Brave.
