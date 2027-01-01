# AMO reviewer note — Filterium Firefox

**Submission state:** reviewer-note draft for the Firefox package. It must be pasted into the AMO submission's “Notes for Reviewers” field; this repository file is not itself an AMO submission.

Filterium is an independent GPL-3.0-or-later fork of uBlock Origin. This Firefox build is based on the official full uBlock Origin Firefox Manifest V2 implementation at stable tag `1.78.2`, commit `6e0acf8de00de87d8982f14ae58a4fdcab258b19`:

- Upstream source: https://github.com/gorhill/uBlock/tree/1.78.2
- Upstream Firefox manifest: https://github.com/gorhill/uBlock/blob/1.78.2/platform/firefox/manifest.json
- Upstream license: https://github.com/gorhill/uBlock/blob/1.78.2/LICENSE.txt
- Filterium source repository: https://github.com/Joanmonito65/Filterium
- Filterium Firefox build notes: https://github.com/Joanmonito65/Filterium/blob/main/docs/FIREFOX.md

This package is generated from the upstream Firefox build path (`tools/make-firefox.sh`) and the shared source tree. It does not repackage the Chromium manifest or use the Manifest V3 / uBlock Origin Lite implementation. Filterium-specific UI features use the existing upstream background, settings, filtering, logger, storage, and browser APIs.

The permission set is broad because Filterium is a fork of uBlock Origin and retains its full Firefox filtering implementation. Every permission below is inherited from the official upstream Firefox manifest; Filterium's UI, appearance, statistics, and list-comparison additions do not request extra permissions:

- `alarms` — scheduled filter-list and maintenance tasks.
- `dns` — upstream network-filtering support.
- `menus` — the upstream browser context-menu controls.
- `privacy` — upstream browser integration controls.
- `publicSuffix` — upstream domain and site-boundary handling.
- `storage` and `unlimitedStorage` — persistent settings, rules, and filter-list data.
- `tabs` and `webNavigation` — current-tab, page, frame, popup, and logger integration.
- `webRequest` and `webRequestBlocking` — inspect and block or modify matching network requests using uBlock Origin's filtering engine.
- `<all_urls>` — apply filtering and cosmetic/scriptlet behavior across the websites the user visits.

The manifest declares no required data collection (`data_collection_permissions.required` is `none`). Filterium does not add telemetry, advertising, external analytics, or an account service. Its selected filter subscriptions still fetch their configured source lists as part of the inherited filtering functionality.

The listing, developer account, and permission rationale should be reviewed on their merits. Filterium is not an official uBlock Origin release and does not use the upstream add-on ID or branding.
