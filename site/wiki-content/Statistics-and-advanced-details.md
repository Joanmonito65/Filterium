# Statistics and advanced details

Statistics is a Filterium-added dashboard page. The page does not exist in the real uBlock Origin interface. Its classic appearance is a Filterium recreation inspired by the visual language of the upstream dashboard; its modern appearance uses Filterium styling. The data shown is drawn from uBlock Origin's actual runtime values where available.

## Data and calculations

The page can display cumulative blocked and allowed request counters, current-tab counters when opened from the popup with a supported web page, network and cosmetic filter counts, enabled filter-list count, list cache/update state, and the latest successful cached-list timestamp available from the engine.

The blocking rate is calculated as:

```text
blocked ÷ (blocked + allowed) × 100
```

The page rounds down to a whole percentage. When the total is zero or a source is unavailable, it shows a dash/unavailable state instead of estimating a value. Current-tab counters are only included when Statistics is opened with a tab context from the popup; opening the dashboard directly may have no active-site data.

The extension does not store a daily or weekly request time series. The history area explains that historical data is unavailable rather than creating a chart from invented or retained browsing history.

## Advanced details disclosure

The collapsed **Advanced details** section provides implementation-oriented information for users who want to inspect the source context behind the summary:

- Filterium release name.
- Numeric Chromium manifest version and Manifest V2 identifier.
- Counter-source and last-read notes.
- Enabled-list cache state, entry count where the source provides it, and last cache-write time where available.

List URLs are not included in this panel. Cache state is an observation of the data returned when the page loaded; it is not a substitute for the upstream list manager's update controls.

## Page preferences

**Customize this page** stores local preferences for visibility of site/global/history/list sections, whether to show the rate formula, compact spacing, motion, modern/classic appearance, and whether advanced details start open. The reset control restores the Filterium page's default preferences. Hiding or restyling a section changes only presentation, not the underlying filtering state or request counters.

The section identifying Statistics as a Filterium addition remains present so the custom page is not confused with an upstream uBlock Origin page.
