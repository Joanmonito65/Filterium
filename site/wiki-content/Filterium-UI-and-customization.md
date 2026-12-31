# Filterium UI and customization

This page describes Filterium's interface layer and controls added around the upstream UI. The actual filtering controls and the original uBlock Origin layouts remain upstream; see the [uBlock Origin wiki](https://github.com/gorhill/uBlock/wiki).

## Filterium identity

Filterium supplies its own name, shield-and-F mark, toolbar icon variants, page titles, and project links. These identify the fork; they do not replace upstream copyright notices or imply that Filterium is an official uBlock Origin build. The About page retains links and credit for uBlock Origin, Raymond Hill, contributors, and the applicable license.

## Popup choices

The popup has a retained upstream classic interface and a Filterium modern interface. The selected popup mode is stored with extension settings. Switching modes changes the interface entry point only: both views use the same background engine, filter subscriptions, user rules, trusted-site data, and protection state.

Filterium Modern adds:

- Separate global and current-site protection controls. The additional global control is documented on [[Global protection control]].
- Current-page blocked and allowed counters when the page store provides them, plus cumulative counters reported by the engine.
- Three popup presentation levels (`small`, `medium`, and `large`) that reveal progressively more controls and labels. They do not create additional filtering modes.
- Optional visibility for site identity, current-page activity, cumulative totals, and quick links. The protection controls remain available.
- Shortcuts to the logger, statistics, dashboard/settings, rules, site troubleshooting, and upstream element tools where the current page supports them.
- An inline logger panel that sits beside the popup. The logger page can still be opened separately from its detach control.

These features are in the modern popup; the classic popup remains the upstream interface. Density and motion preferences affect appearance only. Popup counters are not estimates: when request counts are unavailable, the UI reports that state instead of manufacturing values.

## Independent interface styles

Settings → Appearance offers a global modern/classic preset and independent choices for these surfaces:

- Popup.
- Settings page.
- Filter lists.
- My filters.
- Rules.
- Trusted sites.
- Support.
- About.
- Statistics.
- Logger.
- Dashboard shell.

The global preset sets the applicable surfaces to one style. Users can then choose a different style for an individual surface; the preset displays a mixed state when they differ. The modern/classic selection is stored in the extension's local settings or local browser storage and does not change filter behavior. Some tools, such as the statistics page, are Filterium additions even when their classic visual treatment resembles the upstream dashboard.

## Shared visual controls

Filterium exposes visual settings in addition to the upstream theme and accent controls:

| Control | Choices or effect |
| --- | --- |
| Theme | System, light, or dark, using the existing theme system. |
| Accent | Existing custom accent color controls. |
| Popup density | Compact, standard, or comfortable spacing. |
| Interface scale | Compact, standard, or large. |
| Corner style | Rounded, soft, or square. |
| Surface style | Raised cards, flat, or solid. |
| Contrast | Standard or high. |
| Motion | Enable or disable Filterium's subtle popup/interface motion where supported. |

Settings also include popup-section visibility, logger options, statistics-specific visibility and layout, and the CSS editor below. Availability is surface-specific; this is not a claim that every control in every upstream page can be individually rearranged.

## Custom CSS for extension pages

The custom CSS editor stores a local user stylesheet and applies it to Filterium extension surfaces. The stylesheet is limited to 16,384 characters. The editor rejects imports, URL functions, `image-set()`, remote URL schemes, CSS escapes, `expression()`, and legacy binding/behavior properties. These checks prevent the editor from loading remote resources through those constructs; they are not a general-purpose CSS security sandbox. CSS applies to extension pages only, not websites visited in browser tabs, and cannot alter filter rules or protection settings.

Each supported page marks its surface on the document root with `data-filterium-ui-surface`:

| Surface value | Page |
| --- | --- |
| `popup` | Popup |
| `settings` | Settings |
| `dashboard` | Dashboard shell |
| `filter-lists` | Filter-list page |
| `my-filters` | My Filters |
| `rules` | Rules |
| `trusted-sites` | Trusted sites |
| `support` | Support |
| `about` | About |
| `logger` | Logger |
| `statistics` | Statistics |
| `compatibility` | Compatibility assistant |
| `advanced-settings` | Advanced settings |
| `asset-viewer` | Filter-list asset viewer |
| `code-viewer` | Code/source viewer |
| `devtools` | Developer tools |
| `blocked-page` | Blocked-page explanation |
| `no-dashboard` | Dashboard-unavailable page |

Example scoped rules:

```css
:root[data-filterium-ui-surface="popup"] #site-heading {
    font-size: 1.1rem;
}

:root[data-filterium-ui-surface="settings"] .filterium-appearance {
    border-radius: 8px;
}
```

Custom filter rules and custom list URLs use the upstream My Filters and filter-list workflows. The CSS editor is not a custom-rule editor. For those upstream workflows, see the [uBlock Origin wiki](https://github.com/gorhill/uBlock/wiki).
