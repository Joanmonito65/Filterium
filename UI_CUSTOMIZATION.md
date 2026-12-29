# Filterium UI customization

Filterium keeps its existing theme, accent, density, motion, popup section, logger, dashboard, and per-page modern/classic controls in Settings → Appearance. The Custom CSS editor extends those controls when you want to style an individual interface component.

## Custom CSS

Custom CSS is saved with Filterium's local user settings and included in settings backups. It applies only inside Filterium extension pages. It does not style websites you visit or alter filtering, lists, rules, or protection settings.

CSS is limited to 16,384 characters. Imports, URL functions, `image-set()`, remote URL schemes, CSS escapes, `expression()`, and legacy binding or behavior properties are rejected so custom styles do not load remote resources. Invalid CSS is not saved. Use **Clear custom CSS** to remove the saved override.

The document root includes `data-filterium-ui-surface` so rules can be scoped to one extension surface:

| Value | Surface |
| --- | --- |
| `popup` | Modern and classic popup |
| `settings` | Settings page |
| `dashboard` | Dashboard shell |
| `filter-lists` | Filter list page |
| `my-filters` | My Filters editor |
| `rules` | Dynamic rules page |
| `trusted-sites` | Trusted sites page |
| `support` | Support page |
| `about` | About page |
| `logger` | Request logger |
| `statistics` | Statistics page |
| `compatibility` | Website compatibility assistant |
| `advanced-settings` | Advanced settings |
| `asset-viewer` | Filter-list asset viewer |
| `code-viewer` | Source and code viewer |
| `devtools` | Developer tools |
| `blocked-page` | Filterium blocked-page explanation |
| `no-dashboard` | Dashboard unavailable page |

Example:

```css
:root[data-filterium-ui-surface="popup"] #site-heading {
    font-size: 1.1rem;
}

:root[data-filterium-ui-surface="settings"] .filterium-appearance {
    border-radius: 8px;
}
```

Custom filter rules and files already use uBlock Origin's My Filters editor, which has Import and Export controls. Custom subscription URLs are managed through the existing filter-list page. Imported rules remain a draft until you apply them in My Filters.
