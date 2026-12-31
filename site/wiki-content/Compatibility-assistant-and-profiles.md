# Compatibility assistant and profiles

This page covers Filterium's troubleshooting assistant and named profile layer. The underlying filter lists, site switches, dynamic rules, trusted-site behavior, and filtering decisions are uBlock Origin features; this page explains how Filterium presents or stages actions around them.

## Website compatibility assistant

Open the assistant from Filterium's modern popup for the current web page. When the upstream page store is available, the assistant can present:

- The current hostname and page URL.
- Real blocked and allowed counts and their calculated blocking rate.
- The current state of relevant site-level switches (scripts, cosmetic filtering, remote fonts, large media, and popups).
- Dynamic firewall cells returned for the page.
- Recently blocked request URLs in the upstream engine's short-lived cache.
- Exact filter-rule text only when the engine supplied it.

The assistant does not claim that an empty cache means nothing was blocked, does not infer a responsible list, and does not manufacture an explanation for a rule. Availability depends on the active page, the page store, and what data the engine currently returns.

Suggested troubleshooting actions are reversible session adjustments to supported switches for the current hostname. Selecting an action opens a confirmation step explaining its effect. The assistant provides an undo action for its temporary changes. It does not silently disable global protection, add a permanent trusted site, or edit the permanent advanced-rule editors. The upstream rules pages remain the place to make permanent rule changes.

## Protection profiles

Filterium adds named presets that preview a proposed combination of upstream list selections and, for Strict, the global no-scripting setting. Built-ins are:

| Profile | Filterium target |
| --- | --- |
| Balanced | The upstream default list selection; global scripting remains allowed as configured by the upstream default. |
| Privacy Focus | Upstream defaults plus the available `privacy` list group. |
| Security Focus | Upstream defaults plus the available `malware` group. These lists are not a guarantee that every harmful site is blocked. |
| Low Distraction | Upstream defaults plus the available `annoyances` group, which can hide site features or affect compatibility. |
| Strict | Adds available `ads`, `privacy`, `malware`, and `annoyances` groups and enables global script blocking. Website breakage is more likely; review the preview. |
| Minimal | Selects available core `ublock-filters`, `ublock-badware`, `ublock-unbreak`, and `ublock-quick-fixes` lists. Coverage may be lower than upstream defaults. |

Actual group membership can change with the bundled upstream list registry. Before applying, Filterium computes and displays the actual list additions/removals and the script setting change for this build. A user must confirm the preview. Applying can reload filters; open pages may need reloading for page-level effects.

Profile application preserves active external/custom subscriptions and does not modify trusted sites, advanced rules, appearance settings, or Filterium's global pause. It changes only the listed built-in list selection and global script setting shown in the preview.

## User profiles

The profile page can save the current list selection and global script-blocking value as a named snapshot. Custom snapshots can be updated from current settings, renamed, duplicated, and deleted. Built-in presets can be reviewed and applied but are not edited in place. Saved profiles are stored in the browser's local extension-page storage. A profile is a saved configuration snapshot, not a separate browser identity or guaranteed protection level.
