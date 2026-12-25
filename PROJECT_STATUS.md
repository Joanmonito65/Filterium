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
| 3. Appearance customization | Not started | Existing upstream theme support remains available. |
| 4. Filter list explorer | Not started | Existing subscription system is preserved. |
| 5. Improved logger | Not started | Existing logger is preserved. |
| 6. Protection profiles | Not started | No profile feature added yet. |
| 7. Compatibility assistant | Not started | No assistant feature added yet. |
| 8. Filter explanations | Not started | Existing explanations remain available where upstream provides them. |
| 9. Backup and restore | Not started | Existing upstream import/export remains available. |
| 10. Statistics dashboard | Not started | No historical series has been added. |
| 11. Keyboard shortcuts | Not started | Existing shortcuts remain available. |
| 12. Branding and attribution | In progress | Filterium name, popup, icons, README, and fork attribution are present. More dashboard/about polish remains possible. |
| 13. Privacy and performance | Not started | Existing upstream behavior remains; audit is still needed. |
| 14. Testing and QA | In progress | Stable 1.78.2 build, targeted lint and syntax checks, updater, ZIP, and Brave popup checks are complete. Full project-wide QA remains. |

## Known issues and next tasks

- Verify selection persistence across a full browser restart; switching and popup re-opening were confirmed in the current Brave session.
- Test the updater's merge path when a later stable upstream release is available; the no-change stable check, build, lint, ZIP creation, and GitHub push were exercised.
- `npm test` at the repository root is not a usable test suite; targeted syntax/lint checks and the Chromium build are used until a project test harness is established.
- The stable Phase 2 build uses uBlock Origin 1.78.2.
- The local signing key is intentionally kept outside this repository.
