# Filterium privacy and data handling

Filterium is an independent uBlock Origin fork. Its Chromium edition keeps the upstream Manifest V2 filtering engine and runs without an account or a Filterium-operated service.

## Data kept in the browser

Filterium does not send browsing history, settings, rules, request counters, or interface preferences to a Filterium-operated server. Settings and rules use the browser's local extension storage by default. Request decisions are processed by the local filtering engine; the logger displays request information in the browser using the upstream logger. Filterium does not add a browsing-history database or a remote request log.

Filterium does not include telemetry, external analytics, advertising, or account features. The upstream uBlock Origin cloud-storage feature remains available in Settings and is off by default. If the user enables it, the upstream dashboard offers manual Push/Pull controls for selected configuration data such as filter subscriptions, user filters, dynamic rules, and trusted sites. uBlock Origin uses the browser's `storage.sync` API according to that browser's sync settings. This synchronization uses the browser's sync service, not a Filterium-operated server. Request counters and browsing history are not part of those cloud entries. Local configuration export and import also remain available and are initiated by the user.

## Network activity

Filterium has no Filterium-operated backend and adds no analytics or telemetry endpoints. uBlock Origin's normal subscription and asset handling remains intact: the browser can contact the source URLs for enabled filter lists and other configured upstream assets so they can be downloaded or updated. User-added subscriptions can contact the URLs the user entered. Those requests go to the selected source hosts, which receive the ordinary connection information required to serve a request.

Cloud settings synchronization and filter-list updates are separate. The former is opt-in and off by default, with user-initiated Push/Pull actions; enabled subscriptions continue to use their configured source URLs for updates.

## Browser permissions and runtime work

The Chromium package retains the upstream permissions needed for request filtering, tab and navigation context, local extension storage, scheduled upstream maintenance, context menus, and supported browser privacy controls. Phase 13 does not add permissions, runtime dependencies, background polling, or recurring Filterium jobs. Existing upstream filter-list and local cache maintenance continues to operate.

## Performance and upstream code

Phase 13 preserves the uBlock Origin filtering engine, subscription system, logger, local storage, and optional cloud-storage support. It adds no permissions, runtime dependencies, telemetry, or Filterium background polling. The Settings notice explains that sync is off by default and that the upstream Push/Pull controls are user initiated; this document describes the existing data flows and network behavior.

Filterium is an independent fork of [uBlock Origin](https://github.com/gorhill/uBlock), created by Raymond Hill (gorhill) with contributions from the wider project community. See the [upstream privacy policy](https://github.com/gorhill/uBlock/wiki/Privacy-policy), which describes the upstream project's own practices.
