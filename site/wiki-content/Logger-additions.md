# Logger additions

Filterium retains the original uBlock Origin logger implementation and adds an alternate presentation, a compact set of view controls, and popup navigation. The request capture, upstream filter lookup and inspection tools remain uBlock Origin functionality. For their details, see the [uBlock Origin wiki](https://github.com/gorhill/uBlock/wiki).

## Open beside the popup

In Filterium Modern, the Logger action opens an embedded logger panel beside the popup. It loads the existing logger interface in an extension iframe so the user can see the page controls and live request log together. Close hides the panel and restores the popup's previous size level. The detach control opens the same logger page separately. Users can also open the full logger from the dashboard or the browser shortcut.

The inline panel is a different presentation path, not a second logging engine. The separate full logger remains useful when more room is needed for advanced inspection.

## Filterium view controls

When Filterium logger tools are visible, the added controls include:

- Search/filter by domain text.
- Filter by request type.
- Filter by decision: blocked, allowed, modified/redirected, or all.
- Sort by newest, oldest, domain, or request type.
- Group displayed rows by domain.
- Copy the selected request's available details.
- Choose visible logger columns.
- Choose compact, standard, or comfortable row density and small, standard, or large text.
- Toggle hover motion and decision colors.
- Choose Filterium Modern or the classic logger appearance.

These are view controls. Filtering a displayed row does not change network decisions, list contents, or user rules. Preferences are local to the browser profile.

## Explanation limits

Filterium uses request and rule information returned by the engine. It displays a responsible rule or list source only if the relevant underlying response provides that information. It does not infer which filter list supplied a rule from matching text, and missing information is shown as unavailable. The upstream logger's syntax inspection, DOM inspector, lookup tools, and export functions remain available according to their original implementation.
