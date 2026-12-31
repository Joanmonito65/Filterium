# Global protection control

Filterium adds a separate global protection switch to its modern popup. It complements the upstream current-site protection control. The global switch is stored as the Filterium setting `filteriumGlobalProtectionEnabled` and defaults to on.

## Scope

- **Global protection** pauses or resumes Filterium's filtering behavior across supported sites through Filterium's background integration.
- **Current-site protection** controls protection for the active site using the original uBlock Origin trusted-site mechanism.

The two controls are independent. Turning global protection back on does not remove a current-site exception. Turning current-site protection off for one site does not pause filtering on other sites. The classic popup continues to expose the upstream interface; the additional Filterium-wide switch is provided by Filterium Modern.

While global protection is paused, the compatibility assistant does not offer site-switch adjustments. The current-site keyboard command also does nothing in this state. Browser-internal pages remain outside extension filtering regardless of either setting.

The global setting is not a new filtering mode and does not rewrite filter lists, user rules, trusted sites, or appearance preferences. It can be changed from the Filterium Modern popup and is stored in the browser's extension settings. For the upstream site-level switch, rules, and trusted-site behavior, see the [uBlock Origin wiki](https://github.com/gorhill/uBlock/wiki).
