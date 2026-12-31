# Configuration backup and restore

Filterium adds category selection and a change preview around uBlock Origin's existing backup and restore APIs. This does not replace the upstream configuration format for a full backup, and does not add browsing-history or request-history export.

## Export categories

The Filterium backup page lets the user select which areas to export:

| Category | Data included |
| --- | --- |
| Settings | General user settings, including Filterium appearance preferences stored in those settings. |
| Filter lists | Selected subscription keys. Filter contents are not copied into the backup. |
| My filters | The user's custom static filter text. |
| Rules | Dynamic filtering, URL filtering, and hostname-switch rule text. |
| Trusted sites | The trusted-site allowlist. |
| Advanced settings | Hidden/advanced setting values in the format returned by the upstream backup API. |

Selecting all categories downloads the full upstream-compatible user-data shape. A partial export uses a Filterium wrapper that declares `formatVersion`, export time, and category names around the selected user data. It does not contain filter-list cache files or browsing history.

## Import review

Filterium validates a selected JSON backup and determines which known categories are present. The import is limited to 16 MiB. Before applying, it displays the file name, recorded backup date when present, and a category-level summary of what would change. Only categories both available in the file and selected by the user can be applied. The user must confirm the preview.

For a partial import, Filterium merges only selected categories into a fresh current backup before handing the result to the upstream restore path. The summary includes counts or replacement behavior, such as list additions/removals or the number of rule areas changed. Import may restart the extension as part of upstream restore behavior.

## Format and safety boundaries

- Full backups remain shaped for compatibility with uBlock Origin's existing user-data backup workflow.
- Partial Filterium backups declare their categories so missing areas are not mistaken for intentional empty data.
- The restore preview is required before the restore call is made.
- A backup is not a full copy of cached filter assets; subscriptions update through the upstream system after restore.
- No request log or browsing history is added to these exports.
- Treat backup files as private because they can contain user rules, trusted sites, and personal configuration.

The original upstream backup/restore workflow remains available in the dashboard. For its native format and controls, see the [uBlock Origin wiki](https://github.com/gorhill/uBlock/wiki).
