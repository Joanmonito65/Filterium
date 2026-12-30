# Filterium filter list catalog record

## Added optional source

| Field | Value |
| --- | --- |
| Display name | Stevo's AI Blocklist |
| Internal key | `filterium-ai-interface` |
| Source | [GenAI-Blocklist.txt](https://raw.githubusercontent.com/Stevoisiak/Stevos-AI-Blocklist/refs/heads/main/GenAI-Blocklist.txt) |
| Project and support | [Stevoisiak/Stevos-AI-Blocklist](https://github.com/Stevoisiak/Stevos-AI-Blocklist) |
| License | [MIT](https://github.com/Stevoisiak/Stevos-AI-Blocklist/blob/main/LICENSE.txt) |
| Default selection | Disabled (`off: true`) |
| Category | Website-specific annoyances (AI interface elements) |

The list was retrieved successfully and parsed locally with the same `AstFilterParser` used by uBlock Origin. In the source snapshot checked on 2026-12-25, using the Chromium/Brave environment, `native_css_has`, no HTML response filtering, and the default untrusted-list policy, it contained 2,300 distinct accepted rule lines; 14 non-comment lines were rejected. The current uBO EasyList AI Widgets source contained 301 distinct accepted rule lines and no rejected non-comment lines. Exact trimmed-line comparison found 36 shared lines, 2,264 candidate-only lines, and 265 EasyList-only lines. These results are a source snapshot and will change as either list or the parser changes.

This is a text-level comparison. It does not establish equivalent behavior, distinct website coverage, absence of conflicts, or site compatibility. The list is disabled by default. Its upstream documentation notes that some rules require trusted-filter permissions; Filterium does not add the source to trusted-list settings or change that security control. Users should review the list's source documentation before enabling it.

## Explorer analysis limits

- Applies uBO's Chromium environment preprocessor before parsing, joins continued filter lines, and uses uBO's trusted token set and the normal untrusted-list policy for both sources. Lines rejected as filters under those settings are excluded.
- By default, compares exact trimmed parsed rule text among enabled subscriptions already cached locally. The user can focus the report on any one registered list (enabled or disabled) against the other enabled subscriptions.
- If the chosen preview list is not cached, the explicit Analyze action fetches it once through uBO's asset loader with caching disabled. It does not enable the list, change selections, or write that preview content to the list cache. The source URL and one-time preview status are shown when available.
- Reports identical accepted rule lines, exact left-host-anchored network-pattern intersections as a coverage estimate, and identical network-rule cores present once as a block and once as an exception as possible conflicts. A shared hostname or a block/exception counterpart does not prove equivalent behavior or an actual breakage.
- Reports one additional, narrow structural similarity signal: parser-accepted rules with the same exact host-anchored pattern and decision, no other modifiers, but different request-type filters. This is a similarity estimate, not proof of equivalent behavior. Rules with domain, party, redirect, or other modifiers are excluded from this signal.
- Does not normalize all filter semantics or estimate broad domain sets. User rules are excluded. The report is a conservative comparison aid, not a semantic deduplicator.
- Runs only after a user presses Analyze. It never rewrites upstream or third-party list content.
- Limits a run to 64 candidate lists, at most 32 analyzed lists, 300,000 scanned filter lines, and 32 MiB per source. Skipped lists are disclosed in the report.
- The existing upstream subscriptions, custom URL import, update controls, and Apply workflow remain authoritative.

## Available list catalog

The explorer uses the list registry shipped with the selected uBlock Origin baseline, including its optional annoyance, cookie, social, security, and regional subscriptions. Filterium's one separately registered AI-interface list is disabled by default and is shown with its own source, license, parser caveat, and update metadata. A list is not added merely to increase the count: candidate sources must be maintained, accessible, compatible with the baseline, and useful after checking their overlap. The current overlap preview cannot guarantee that a third-party list has unique website coverage.

## Profile list groups

The Privacy Focus, Security Focus, and Low Distraction presets use the `privacy`, `malware`, and `annoyances` groups already present in the bundled upstream `assets/assets.json` registry, respectively. Strict adds the bundled `ads`, `privacy`, `malware`, and `annoyances` groups. Each preview starts from the actual upstream default selection and lists every addition and removal before the user applies it. These presets do not add the optional `default` group wholesale, so an experimental list is not silently swept in. Optional group membership and overlap can change with later stable upstream releases; profile previews are the authoritative per-build list of changes.

