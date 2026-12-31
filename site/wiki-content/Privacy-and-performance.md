# Privacy and performance

This page records Filterium-specific privacy and runtime behavior. It does not restate uBlock Origin's full privacy model; see the [uBlock Origin wiki](https://github.com/gorhill/uBlock/wiki) and Filterium's [privacy record](https://github.com/Joanmonito65/Filterium/blob/main/PRIVACY.md) for the relevant implementation and upstream context.

## Filterium additions

Filterium does not add a Filterium telemetry service, analytics endpoint, account system, advertising, or a browsing-history database. Filterium-specific settings, interface preferences, profile snapshots, and backups are handled locally in the browser by default. Request details remain in the extension's existing engine/logger paths; Filterium does not send them to a Filterium server.

The custom CSS editor applies styles to extension pages, not websites. Its URL/import checks prevent the documented remote-resource constructs from being used in that editor. These checks do not change network filtering or make the rest of the browser's CSS a general-purpose security sandbox.

## Upstream sync and subscriptions

The existing uBlock Origin cloud-storage option remains available and is off by default. If a user enables it, the upstream dashboard's user-initiated Push/Pull uses the browser's sync storage and the browser's configured sync behavior. This is an upstream capability, not a Filterium cloud account or service.

Filter lists and other configured upstream assets may contact their selected source URLs to retrieve or update content. A custom subscription can contact the URL the user entered. Those source requests are part of the existing subscription workflow; Filterium's local comparison feature does not initiate downloads.

## Manual Filterium update link

Filterium's About page links to the latest GitHub release ZIP. This is a user-initiated download path, not an automatic in-extension updater. Filterium adds no recurring background polling for release updates. For an unpacked Chromium/Brave installation, users extract the ZIP over the existing extension folder and click **Reload** on the extensions page; Chromium does not let an extension replace its own installed files.

## Runtime scope

Filterium preserves the upstream filtering engine and its ordinary list/cache maintenance. The Filterium additions do not add analytics, a remote backend, extra runtime dependencies, or recurring update-check tasks. Availability of browser sync and filter-source requests is controlled by upstream settings and the user's selected subscriptions.
