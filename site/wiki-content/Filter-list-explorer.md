# Filter list explorer

Filterium adds a category-oriented explorer and extra list metadata around uBlock Origin's existing subscription system. Selecting, enabling, disabling, updating, restoring defaults, adding a custom URL, and applying filter lists continue to use the upstream subscription and filtering engine. This page documents the Filterium additions, not the original subscription controls.

## Categories and details

The explorer can group the lists already present in the upstream registry or added by the user into categories such as advertising, privacy/tracking, annoyances, cookie notices, social media, website-specific annoyances, security, regional, and custom lists. Category labels are a navigation layer over available list metadata; they are not new filters and do not guarantee that every list in a category has the same purpose or effect.

When metadata is available, list details expose its description, source, selection state, cache/update status, and filter count. Missing upstream metadata remains missing rather than being filled with an invented description or count. The explorer does not automatically enable aggressive lists. Restoring defaults is staged so the user can review the selection before applying it.

## Optional additional list

Filterium catalogs Stevo's AI Blocklist as an optional, disabled-by-default list for AI-interface annoyances:

| Detail | Value |
| --- | --- |
| Name | Stevo's AI Blocklist |
| Internal key | `filterium-ai-interface` |
| Source file | [GenAI-Blocklist.txt](https://raw.githubusercontent.com/Stevoisiak/Stevos-AI-Blocklist/refs/heads/main/GenAI-Blocklist.txt) |
| Project and support | [Stevoisiak/Stevos-AI-Blocklist](https://github.com/Stevoisiak/Stevos-AI-Blocklist) |
| License recorded by Filterium | [MIT](https://github.com/Stevoisiak/Stevos-AI-Blocklist/blob/main/LICENSE.txt) |
| Default | Off; the user chooses whether to subscribe. |

This third-party source is not an upstream uBlock Origin list and is not modified by Filterium. Review its source and documentation before enabling it. Its content and availability can change at the source.

## On-demand overlap report

The explorer can compare exact parsed rule lines among enabled lists whose content is already cached locally. The user starts the analysis; it does not fetch list content. The report can show matching exact lines, per-list unique lines, and lists skipped because they are uncached or over a resource limit.

The comparison applies the uBlock Origin filter parser and environment preprocessing, joins continued lines, and compares trimmed accepted rule text. It is deliberately narrower than semantic analysis:

- Two identical lines are counted as exact text matches, not proof that two lists have equivalent behavior.
- Similar-looking lines, shared hostnames, exceptions, resource types, contextual options, and interactions are not declared equivalent by this report.
- It does not determine unique website coverage, compatibility, safety, or conflicts.
- It does not rewrite, merge, or remove rules, and it does not change subscriptions.
- User filters are not included in the list comparison.

The analysis is bounded: at most 64 candidate lists, 32 analyzed lists, 300,000 filter lines, and 32 MiB per cached source in a run. Skipped sources are disclosed. Results describe only the cached snapshot and parser settings used for that run; they are not a promise about future source versions.

## Source record

The repository's [filter-list catalog record](https://github.com/Joanmonito65/Filterium/blob/main/FILTERIUM_FILTER_LISTS.md) records the source/license and a dated parser comparison. Counts in that record describe the checked snapshot, not guaranteed current list contents. The upstream subscriptions and update workflow remain documented by the [uBlock Origin wiki](https://github.com/gorhill/uBlock/wiki).
