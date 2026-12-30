/*******************************************************************************

    Filterium list explorer additions for the upstream filter-list dashboard.
    The upstream list selection and update controls remain the source of truth.

*******************************************************************************/

import filterListOverlap from './filterium-list-overlap.js';
import { i18n$ } from './i18n.js';
import { onBroadcast } from './broadcast.js';

const qs = selector => document.querySelector(selector);
const qsa = (selector, context = document) => Array.from(context.querySelectorAll(selector));
const text = (key, fallback) => i18n$(key) || fallback;

const hasTag = (list, tags) => {
    if ( typeof list.tags !== 'string' ) { return false; }
    const available = new Set(list.tags.toLowerCase().split(/\s+/));
    return tags.some(tag => available.has(tag));
};

const categoryMatches = {
    all: () => true,
    ads: list => groupOf(list) === 'ads' || hasTag(list, [ 'ads' ]),
    privacy: list => groupOf(list) === 'privacy' || hasTag(list, [ 'privacy', 'tracking' ]),
    annoyances: list => groupOf(list) === 'annoyances' &&
        hasTag(list, [ 'annoyances' ]) &&
        hasTag(list, [ 'cookies', 'social' ]) === false,
    cookies: list => groupOf(list) === 'cookies' || hasTag(list, [ 'cookies', 'cookie' ]),
    social: list => groupOf(list) === 'social' || hasTag(list, [ 'social' ]),
    security: list => groupOf(list) === 'malware' ||
        hasTag(list, [ 'malware', 'phishing', 'security' ]),
    regions: list => groupOf(list) === 'regions',
    siteAnnoyances: list =>
        hasTag(list, [ 'website', 'websites', 'website-specific', 'site-specific' ]),
    custom: list => [ 'custom', 'user' ].includes(groupOf(list)),
    core: list => [ 'default', 'multipurpose', 'unknown' ].includes(groupOf(list)),
};

let listDetails = {};
let cacheDetails = {};
let userFiltersPath = 'user-filters';
let selectedListKey = '';
let activeCategory = 'all';

function groupOf(list) {
    return list.group2 || list.group || 'unknown';
}

function renderCategoryCounts(available) {
    for ( const button of qsa('[data-filterium-category]') ) {
        const category = button.dataset.filteriumCategory;
        const matcher = categoryMatches[category] || categoryMatches.all;
        const count = Object.values(available).filter(matcher).length;
        const countNode = button.querySelector('.category-count');
        if ( countNode ) { countNode.textContent = String(count); }
    }
}

function applyCategory(category) {
    activeCategory = Object.hasOwn(categoryMatches, category) ? category : 'all';
    const matcher = categoryMatches[activeCategory];
    const filtering = activeCategory !== 'all';
    qs('#lists').classList.toggle('filterium-category-mode', filtering);
    qs('#lists').dataset.filteriumCategory = activeCategory;
    for ( const entry of qsa('#lists .listEntry[data-role="leaf"]') ) {
        const list = listDetails[entry.dataset.key];
        entry.classList.toggle(
            'filterium-category-hidden',
            filtering && (list === undefined || matcher(list) === false)
        );
    }
    for ( const group of qsa('#lists > .listEntries > .listEntry[data-parent="root"]') ) {
        const hasMatch = filtering === false ||
            qsa('.listEntry[data-role="leaf"]', group)
                .some(entry => matcher(listDetails[entry.dataset.key] || {}) );
        group.classList.toggle('filterium-category-hidden', hasMatch === false);
    }
    for ( const button of qsa('[data-filterium-category]') ) {
        button.setAttribute(
            'aria-pressed',
            String(button.dataset.filteriumCategory === activeCategory)
        );
    }
}

function appendDetail(list, label, value, options = {}) {
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    if ( options.url ) {
        const link = document.createElement('a');
        link.href = options.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = value;
        dd.append(link);
    } else {
        dd.textContent = value;
    }
    list.append(dt, dd);
    return dd;
}

function populateOverlapCandidates() {
    const select = qs('#filteriumOverlapCandidate');
    if ( select === null ) { return; }
    const previous = select.value;
    const empty = document.createElement('option');
    empty.value = '';
    empty.textContent = text('filteriumOverlapAllEnabled', 'Enabled lists only');
    select.replaceChildren(empty);

    const candidates = filterListOverlap.filterListOverlapCandidates(
        listDetails,
        userFiltersPath
    );

    for ( const list of candidates ) {
        const option = document.createElement('option');
        option.value = list.key;
        option.textContent = list.title;
        select.append(option);
    }
    select.value = candidates.some(list => list.key === previous) ? previous : '';
}

function externalURL(value) {
    if ( typeof value !== 'string' || value === '' ) { return ''; }
    try {
        const url = new URL(value);
        return url.protocol === 'http:' || url.protocol === 'https:'
            ? url.href
            : '';
    } catch {
        return '';
    }
}

function listSourceURL(list) {
    const candidates = Array.isArray(list.contentURL)
        ? list.contentURL
        : [ list.contentURL ];
    return candidates.map(externalURL).find(url => url !== '') || '';
}

function formatBytes(bytes) {
    if ( Number.isFinite(bytes) === false || bytes < 0 ) {
        return text('filteriumListSizeUnavailable', 'Not available');
    }
    if ( bytes < 1024 ) { return `${bytes.toLocaleString()} B`; }
    const units = [ 'KB', 'MB', 'GB' ];
    let value = bytes / 1024;
    let unit = units[0];
    for ( let index = 1; index < units.length && value >= 1024; index++ ) {
        value /= 1024;
        unit = units[index];
    }
    return `${value.toLocaleString(undefined, { maximumFractionDigits: 1 })} ${unit}`;
}

async function loadStoredSize(key, valueNode) {
    try {
        const bytes = await vAPI.messaging.send('dashboard', {
            what: 'getFilterListStorageSize',
            listKey: key,
        });
        if ( selectedListKey !== key || valueNode.isConnected === false ) { return; }
        valueNode.textContent = formatBytes(bytes);
    } catch {
        if ( selectedListKey === key && valueNode.isConnected ) {
            valueNode.textContent = text('filteriumListSizeUnavailable', 'Not available');
        }
    }
}

function renderListDetails(key) {
    selectedListKey = key;
    const body = qs('#filteriumListDetails .filterium-list-details-content');
    const empty = qs('#filteriumListDetails > p');
    body.replaceChildren();
    const details = listDetails[key];
    if ( details === undefined ) {
        empty.hidden = false;
        return;
    }
    empty.hidden = true;

    const heading = document.createElement('h4');
    heading.textContent = details.title || key;
    body.append(heading);

    const description = document.createElement('p');
    description.className = 'filterium-list-description';
    description.textContent = details.description || text(
        'filteriumListDescriptionUnavailable',
        'No description is provided in the list metadata.'
    );
    body.append(description);

    if ( typeof details.filteriumNotice === 'string' && details.filteriumNotice !== '' ) {
        const notice = document.createElement('p');
        notice.className = 'filterium-list-notice';
        notice.textContent = details.filteriumNotice;
        body.append(notice);
    }

    const rows = document.createElement('dl');
    rows.className = 'filterium-detail-grid';

    const row = qs(`#lists .listEntry[data-role="leaf"][data-key="${CSS.escape(key)}"]`);
    const isSelected = row?.classList.contains('checked') === true &&
        row?.classList.contains('toRemove') !== true;
    const hasPendingChanges = qs('#buttonApply')?.classList.contains('disabled') === false;
    const status = isSelected
        ? text('filteriumListEnabled', 'Selected')
        : text('filteriumListDisabled', 'Not selected');
    appendDetail(rows, text('filteriumListStateLabel', 'Selection'),
        hasPendingChanges
            ? `${status} (${text('filteriumPendingApply', 'pending Apply')})`
            : status
    );

    const source = listSourceURL(details);
    appendDetail(rows, text('filteriumListSourceLabel', 'List source'),
        source || text('filteriumListSourceUnavailable', 'Source URL not provided'),
        source ? { url: source } : {}
    );
    const support = externalURL(details.supportURL || details.homeURL);
    appendDetail(rows, text('filteriumListMaintainerLabel', 'Maintainer / support'),
        support
            ? (details.supportName || new URL(support).hostname)
            : text('filteriumListSupportUnavailable', 'No support link provided'),
        support ? { url: support } : {}
    );
    if ( typeof details.license === 'string' && details.license !== '' ) {
        const licenseURL = externalURL(details.licenseURL);
        appendDetail(rows, text('filteriumListLicenseLabel', 'License'), details.license,
            licenseURL ? { url: licenseURL } : {}
        );
    }

    const cache = cacheDetails[key] || {};
    const lastUpdate = cache.writeTime > 0
        ? new Date(cache.writeTime).toLocaleString()
        : text('filteriumListUpdateUnavailable', 'No successful update recorded');
    appendDetail(rows, text('filteriumListLastUpdateLabel', 'Last successful update'), lastUpdate);

    const updateStatus = cache.cached === true
        ? cache.obsolete === true
            ? text('filteriumListUpdateDue', 'Cached; update due')
            : text('filteriumListCached', 'Cached and current')
        : text('filteriumListNotCached', 'Not cached');
    appendDetail(rows, text('filteriumListUpdateStatusLabel', 'Update status'), updateStatus);

    const storedSize = appendDetail(
        rows,
        text('filteriumListStoredSizeLabel', 'Cached source text size'),
        cache.cached === true
            ? text('filteriumListSizeLoading', 'Measuring cached source text…')
            : text('filteriumListNotCached', 'Not cached')
    );

    const filterCount = Number.isFinite(details.entryCount)
        ? details.entryCount.toLocaleString()
        : text('filteriumListCountUnavailable', 'Not available');
    appendDetail(rows, text('filteriumListCountLabel', 'Available filter count'), filterCount);

    const usedCount = Number.isFinite(details.entryUsedCount)
        ? details.entryUsedCount.toLocaleString()
        : text('filteriumListCountUnavailable', 'Not available');
    appendDetail(rows, text('filteriumListUsedCountLabel', 'Rules currently used'), usedCount);

    const tags = typeof details.tags === 'string' && details.tags.trim() !== ''
        ? details.tags.trim().split(/\s+/).join(', ')
        : text('filteriumListTagsUnavailable', 'No coverage tags provided');
    appendDetail(rows, text('filteriumListTagsLabel', 'Coverage tags'), tags);
    body.append(rows);
    if ( cache.cached === true ) { loadStoredSize(key, storedSize); }
}

function renderOverlapReport(report) {
    const result = qs('#filteriumOverlapResults');
    result.replaceChildren();
    const analyzedCount = report.analyzed.length;
    const skippedCount = report.skipped.length;
    const summary = document.createElement('p');
    summary.className = 'filterium-overlap-summary';
    const enabledCachedCount = report.analyzed.filter(item =>
        item.selected && item.fetchedForPreview === false
    ).length;
    const fetchedPreviewCount = report.analyzed.filter(item => item.fetchedForPreview).length;
    summary.textContent = text(
        'filteriumOverlapSummary',
        `Compared ${analyzedCount} list(s): ${enabledCachedCount} enabled cached and ${fetchedPreviewCount} fetched once for preview; ${report.parserAcceptedLines.toLocaleString()} parser-accepted lines.`
    ).replace('{{count}}', analyzedCount.toLocaleString());
    result.append(summary);

    if ( report.candidate ) {
        const preview = document.createElement('section');
        preview.className = 'filterium-overlap-candidate-report';
        const title = document.createElement('h4');
        title.textContent = report.candidate.title;
        preview.append(title);
        const sourceStatus = report.candidate.fetchedForPreview
            ? text('filteriumOverlapFetchedOnce', 'Fetched once for this preview; not saved or selected.')
            : report.candidate.selected
                ? text('filteriumOverlapReadSelected', 'Read the selected list from the existing cache; selection unchanged.')
                : text('filteriumOverlapReadCache', 'Read the existing cache; this list remains unselected.');
        const status = document.createElement('p');
        status.textContent = sourceStatus;
        preview.append(status);
        const additions = document.createElement('p');
        additions.textContent = text(
            'filteriumOverlapCandidateAdds',
            `${report.candidate.addedExactRuleLines.toLocaleString()} accepted rule line(s) do not exactly match any enabled comparison list. This is not a measure of unique website coverage.`
        ).replace('{{count}}', report.candidate.addedExactRuleLines.toLocaleString());
        preview.append(additions);
        const sharedHosts = document.createElement('p');
        sharedHosts.textContent = text(
            'filteriumOverlapCandidateHostnames',
            `${report.candidate.sharedHostnamePatterns.toLocaleString()} exact host-anchored network pattern(s) also appear in enabled comparison lists. Different rule conditions can still behave differently.`
        ).replace('{{count}}', report.candidate.sharedHostnamePatterns.toLocaleString());
        preview.append(sharedHosts);
        if ( report.candidate.differentRequestTypeScopes !== 0 ) {
            const requestScopes = document.createElement('p');
            requestScopes.textContent = text(
                'filteriumOverlapCandidateRequestScopes',
                `${report.candidate.differentRequestTypeScopes.toLocaleString()} parser-structured rule group(s) share an exact host pattern and the same other conditions with enabled lists, but use different request-type filters. This is a similarity signal, not proof of equivalent behavior.`
            ).replace('{{count}}', report.candidate.differentRequestTypeScopes.toLocaleString());
            preview.append(requestScopes);
        }
        const exactMatches = document.createElement('p');
        exactMatches.textContent = text(
            'filteriumOverlapCandidateExact',
            `${report.candidate.exactSharedRuleLines.toLocaleString()} accepted rule line(s) exactly match enabled comparison lists.`
        ).replace('{{count}}', report.candidate.exactSharedRuleLines.toLocaleString());
        preview.append(exactMatches);
        result.append(preview);
    }

    const analyzed = document.createElement('details');
    analyzed.className = 'filterium-overlap-analyzed';
    const analyzedSummary = document.createElement('summary');
    analyzedSummary.textContent = text(
        'filteriumOverlapAnalyzedDetails',
        'Show analyzed list sizes'
    );
    analyzed.append(analyzedSummary);
    const analyzedItems = document.createElement('ul');
    for ( const item of report.analyzed ) {
        const listItem = document.createElement('li');
        listItem.textContent = `${item.title}: ${item.ruleCount.toLocaleString()} ` +
            text('filteriumOverlapUniqueParsedLines', 'unique accepted rule lines') +
            `; ${item.hostnamePatternCount.toLocaleString()} ` +
            text('filteriumOverlapHostnames', 'exact host-anchored network patterns') +
            (item.selected
                ? ` · ${text('filteriumListEnabled', 'Selected')}`
                : ` · ${text('filteriumListDisabled', 'Not selected')}`);
        analyzedItems.append(listItem);
    }
    analyzed.append(analyzedItems);
    result.append(analyzed);

    if ( report.parserRejectedLines > 0 ) {
        const note = document.createElement('p');
        note.className = 'filterium-overlap-summary';
        note.textContent = text(
            'filteriumOverlapRejected',
            `${report.parserRejectedLines.toLocaleString()} non-comment line(s) were not accepted by the uBO filter parser and were omitted.`
        ).replace('{{count}}', report.parserRejectedLines.toLocaleString());
        result.append(note);
    }

    if ( report.pairs.length === 0 ) {
        const note = document.createElement('p');
        note.className = 'filterium-overlap-summary';
        note.textContent = analyzedCount < 2
            ? text('filteriumOverlapNeedTwo', 'Fewer than two lists were available for comparison.')
            : text('filteriumOverlapNoMatches', 'No identical rules, host-pattern matches, exact block/exception counterparts, or narrowly structured request-type similarities were found.');
        result.append(note);
    } else {
        const list = document.createElement('ol');
        list.className = 'filterium-overlap-list';
        for ( const pair of report.pairs.slice(0, 20) ) {
            const item = document.createElement('li');
            const details = [];
            if ( pair.exactRuleMatches !== 0 ) {
                details.push(`${pair.exactRuleMatches.toLocaleString()} ` +
                    text('filteriumOverlapExactLineLabel', 'identical parsed rule lines'));
            }
            if ( pair.sharedHostnamePatterns !== 0 ) {
                details.push(`${pair.sharedHostnamePatterns.toLocaleString()} ` +
                    text('filteriumOverlapHostMatches', 'shared exact host-anchored patterns (coverage estimate)'));
            }
            if ( pair.exactOpposingNetworkRules !== 0 ) {
                details.push(`${pair.exactOpposingNetworkRules.toLocaleString()} ` +
                    text('filteriumOverlapPotentialConflicts', 'exact block/exception counterpart rule(s)'));
            }
            if ( pair.differentRequestTypeScopes !== 0 ) {
                details.push(`${pair.differentRequestTypeScopes.toLocaleString()} ` +
                    text('filteriumOverlapRequestScopeSimilarities', 'same parsed host pattern and other conditions, different request-type filters (estimate)'));
            }
            item.textContent = `${pair.first.title} ↔ ${pair.second.title}: ${details.join('; ')}`;
            list.append(item);
        }
        result.append(list);
        if ( report.pairs.length > 20 ) {
            const note = document.createElement('p');
            note.className = 'filterium-overlap-summary';
            note.textContent = text('filteriumOverlapTopTwenty', 'Showing the 20 pairs with the strongest reported overlap signals.');
            result.append(note);
        }
    }

    if ( skippedCount !== 0 ) {
        const skipped = document.createElement('details');
        skipped.className = 'filterium-overlap-skipped';
        const summary = document.createElement('summary');
        summary.textContent = text(
            'filteriumOverlapSkipped',
            `${skippedCount} enabled list(s) were skipped because they were uncached or exceeded an analysis limit.`
        ).replace('{{count}}', skippedCount.toLocaleString());
        skipped.append(summary);
        const names = document.createElement('ul');
        for ( const item of report.skipped ) {
            const listItem = document.createElement('li');
            const title = listDetails[item.key]?.title || item.key;
            listItem.textContent = `${title}: ${item.reason}`;
            names.append(listItem);
        }
        skipped.append(names);
        result.append(skipped);
    }
}

async function loadExplorerData() {
    const response = await vAPI.messaging.send('dashboard', {
        what: 'getLists',
    });
    if ( response instanceof Object === false || response.available instanceof Object === false ) {
        throw new Error('Filter list information is unavailable.');
    }
    listDetails = response.available;
    cacheDetails = response.cache || {};
    userFiltersPath = response.userFiltersPath || 'user-filters';
    renderCategoryCounts(listDetails);
    populateOverlapCandidates();
    applyCategory(activeCategory);
}

async function refreshExplorerData(listKey = selectedListKey) {
    try {
        await loadExplorerData();
        if ( listKey !== '' && listDetails[listKey] !== undefined ) {
            renderListDetails(listKey);
        }
    } catch {
        // The upstream dashboard remains usable if an optional metadata refresh fails.
    }
}

onBroadcast(message => {
    if ( message.what === 'staticFilteringDataChanged' ) {
        refreshExplorerData();
    } else if ( message.what === 'assetUpdated' && message.key === selectedListKey ) {
        refreshExplorerData(message.key);
    }
});

qs('#filteriumListCategories').addEventListener('click', ev => {
    const button = ev.target.closest('[data-filterium-category]');
    if ( button === null ) { return; }
    applyCategory(button.dataset.filteriumCategory);
});

qs('#lists').addEventListener('click', ev => {
    const entry = ev.target.closest('.listEntry[data-role="leaf"]');
    if ( entry === null ) { return; }
    renderListDetails(entry.dataset.key);
});

qs('#lists').addEventListener('change', ev => {
    if ( ev.target.matches('.listEntry[data-role="leaf"] input') === false ) { return; }
    if ( selectedListKey !== '' ) { renderListDetails(selectedListKey); }
});

qs('#filteriumRestoreDefaults').addEventListener('click', async ev => {
    const button = ev.currentTarget;
    const status = qs('#filteriumListActionStatus');
    button.disabled = true;
    status.textContent = text('filteriumDefaultsLoading', 'Reading the upstream default selections…');
    try {
        const keys = await vAPI.messaging.send('dashboard', {
            what: 'getDefaultFilterLists',
        });
        if ( Array.isArray(keys) === false || keys.length === 0 ) {
            throw new Error('Default filter list selections are unavailable.');
        }
        const defaults = new Set(keys);
        let changed = 0;
        for ( const entry of qsa('#lists .listEntry[data-role="leaf"]') ) {
            const input = entry.querySelector(':scope > .detailbar input');
            const wanted = defaults.has(entry.dataset.key);
            if ( input.checked === wanted ) { continue; }
            input.checked = wanted;
            input.dispatchEvent(new Event('change', { bubbles: true }));
            changed++;
        }
        status.textContent = changed === 0
            ? text('filteriumDefaultsAlreadySelected', 'The current selection already matches the upstream defaults.')
            : text('filteriumDefaultsStaged', 'Upstream default selections are staged. Click Apply changes to use them.');
    } catch {
        status.textContent = text('filteriumDefaultsError', 'Could not load the upstream default selections. Your current selection is unchanged.');
    } finally {
        button.disabled = false;
    }
});

qs('#filteriumAnalyzeOverlap').addEventListener('click', async ev => {
    const button = ev.currentTarget;
    const result = qs('#filteriumOverlapResults');
    button.disabled = true;
    result.textContent = text('filteriumOverlapWorking', 'Comparing enabled cached lists…');
    try {
        const report = await vAPI.messaging.send('dashboard', {
            what: 'getFilterListExactOverlaps',
            listKey: qs('#filteriumOverlapCandidate').value,
        });
        renderOverlapReport(report);
    } catch {
        result.textContent = text('filteriumOverlapError', 'Could not analyze cached filter list data.');
    } finally {
        button.disabled = false;
    }
});

const listObserver = new MutationObserver(() => {
    if ( qsa('#lists > .listEntries > .listEntry[data-parent="root"]').length === 0 ) { return; }
    applyCategory(activeCategory);
});
listObserver.observe(qs('#lists'), { childList: true, subtree: true });

loadExplorerData().catch(() => {
    qs('#filteriumListActionStatus').textContent = text(
        'filteriumExplorerError',
        'Could not read available filter list information.'
    );
});
