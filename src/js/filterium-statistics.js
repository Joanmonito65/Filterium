import { applyUiPreferences } from './filterium-ui-preferences.js';
import { i18n$ } from './i18n.js';

const qs = selector => document.querySelector(selector);
const formatNumber = value => Math.max(0, Number(value) || 0).toLocaleString();
const preferencesKey = 'filterium.statistics.preferences.v1';
const preferencesDefault = {
    advancedOpen: false,
    compact: false,
    motion: false,
    showFormula: true,
    showGlobal: true,
    showHistory: true,
    showLists: true,
    showSite: true,
};

let preferences = { ...preferencesDefault };

function readPreferences() {
    try {
        const stored = JSON.parse(localStorage.getItem(preferencesKey) || '{}');
        for ( const key of Object.keys(preferencesDefault) ) {
            if ( typeof stored[key] === 'boolean' ) {
                preferences[key] = stored[key];
            }
        }
    } catch {
        preferences = { ...preferencesDefault };
    }
}

function savePreferences() {
    try {
        localStorage.setItem(preferencesKey, JSON.stringify(preferences));
    } catch {
        // The current view remains usable if local preferences cannot be saved.
    }
}

function applyPreferences() {
    document.documentElement.dataset.filteriumStatsDensity =
        preferences.compact ? 'compact' : 'comfortable';
    document.documentElement.dataset.filteriumStatsMotion = String(preferences.motion === true);
    for ( const section of document.querySelectorAll('[data-stat-section]') ) {
        section.hidden = preferences[`show${section.dataset.statSection[0].toUpperCase()}${section.dataset.statSection.slice(1)}`] !== true;
    }
    for ( const formula of document.querySelectorAll('[data-stat-formula]') ) {
        formula.hidden = preferences.showFormula !== true;
    }
    for ( const input of document.querySelectorAll('[data-stat-pref]') ) {
        input.checked = preferences[input.dataset.statPref] === true;
    }
    qs('#statistics-advanced').open = preferences.advancedOpen === true;
}

function rateOf(blocked, allowed) {
    const total = blocked + allowed;
    return total === 0 ? null : Math.floor(blocked * 100 / total);
}

function renderRate(prefix, blocked, allowed) {
    const rate = rateOf(blocked, allowed);
    const total = blocked + allowed;
    const rateText = rate === null ? '—' : `${rate}%`;
    if ( prefix === 'global' ) {
        qs('#global-rate').textContent = rateText;
        qs('#global-total').textContent = `${formatNumber(total)} requests`;
        qs('#global-blocked').textContent = formatNumber(blocked);
        qs('#global-allowed').textContent = formatNumber(allowed);
        qs('#global-ring').style.setProperty('--blocked-share', `${rate ?? 0}%`);
        qs('#global-ring').setAttribute('aria-label', rate === null
            ? 'Blocking percentage unavailable because no requests are counted'
            : `${rate}% of counted requests were blocked`);
        qs('#global-bar').style.width = `${rate ?? 0}%`;
        qs('.share-track').setAttribute('aria-valuenow', String(rate ?? 0));
    } else {
        qs('#site-rate').textContent = rateText;
        qs('#site-blocked').textContent = formatNumber(blocked);
        qs('#site-allowed').textContent = formatNumber(allowed);
    }
}

function renderSite(data, hasRequestedTab) {
    const pageURL = data.rawURL || data.pageURL || '';
    const available = hasRequestedTab && data.pageStoreAvailable === true &&
        /^https?:\/\//i.test(pageURL);
    const state = qs('#site-state');
    const title = data.pageDomain || data.pageHostname || 'Current website';
    qs('#site-title').textContent = available ? title : 'Current website';
    qs('#site-blocked').textContent = available ? '0' : '—';
    qs('#site-allowed').textContent = available ? '0' : '—';
    qs('#site-rate').textContent = '—';
    state.textContent = available ? 'Live page data' : 'Unavailable';
    state.classList.toggle('state-current', available);
    qs('#site-note').textContent = available
        ? 'Counts are for the active tab when this page was opened.'
        : 'Open Statistics from the popup on a web page to include its current website.';
    if ( available ) {
        const counts = data.pageCounts || {};
        const blocked = Number(counts.blocked?.any) || 0;
        const allowed = Number(counts.allowed?.any) || 0;
        renderRate('site', blocked, allowed);
    }
}

function enabledLists(data) {
    const available = data.available instanceof Object ? data.available : {};
    return Object.entries(available)
        .filter(([key, list]) =>
            key !== data.userFiltersPath && list?.content === 'filters' && list.off !== true
        )
        .sort((a, b) => String(a[1]?.title || a[0]).localeCompare(String(b[1]?.title || b[0])));
}

function cacheStatus(key, listData) {
    const state = listData.cache?.[key];
    if ( listData.isUpdating === true ) { return 'Updating'; }
    if ( state?.cached !== true ) { return 'Not cached'; }
    return state.obsolete === true ? 'Update due' : 'Cached';
}

function renderAdvancedLists(data) {
    const rows = qs('#diagnostic-list-rows');
    rows.replaceChildren();
    const lists = enabledLists(data);
    if ( lists.length === 0 ) {
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 4;
        cell.textContent = 'No enabled remote filter lists were returned.';
        row.append(cell);
        rows.append(row);
        return;
    }
    for ( const [ key, list ] of lists ) {
        const cache = data.cache?.[key] || {};
        const row = document.createElement('tr');
        const values = [
            list.title || key,
            cacheStatus(key, data),
            Number.isFinite(Number(list.entryCount)) ? formatNumber(list.entryCount) : '—',
            Number(cache.writeTime) > 0 ? new Date(cache.writeTime).toLocaleString() : '—',
        ];
        for ( const value of values ) {
            const cell = document.createElement('td');
            cell.textContent = String(value);
            row.append(cell);
        }
        rows.append(row);
    }
}

function renderLists(data) {
    qs('#network-filter-count').textContent = formatNumber(data.netFilterCount);
    qs('#cosmetic-filter-count').textContent = formatNumber(data.cosmeticFilterCount);
    const lists = enabledLists(data);
    const cache = data.cache instanceof Object ? data.cache : {};
    const cached = lists.filter(([key]) => cache[key]?.cached === true);
    const due = cached.filter(([key]) => cache[key]?.obsolete === true);
    const missing = lists.filter(([key]) => cache[key]?.cached !== true);
    const lastSuccess = cached.reduce((latest, [key]) => {
        return Math.max(latest, Number(cache[key]?.writeTime) || 0);
    }, 0);
    qs('#enabled-list-count').textContent = formatNumber(lists.length);
    qs('#cached-list-count').textContent =
        `${formatNumber(cached.length)} / ${formatNumber(missing.length)} / ${formatNumber(due.length)}`;
    const state = qs('#update-state');
    if ( data.isUpdating === true ) {
        state.textContent = 'Updating';
        state.className = 'state-pill';
    } else if ( due.length !== 0 ) {
        state.textContent = 'Update due';
        state.className = 'state-pill state-due';
    } else if ( missing.length !== 0 ) {
        state.textContent = 'Cache incomplete';
        state.className = 'state-pill state-error';
    } else {
        state.textContent = 'Up to date';
        state.className = 'state-pill state-current';
    }
    qs('#last-list-update').textContent = lastSuccess > 0
        ? `Last successful update: ${new Date(lastSuccess).toLocaleString()}`
        : 'Last successful update: none recorded for enabled lists';
    renderAdvancedLists(data);
}

function applyDesign(value) {
    const design = value === 'modern' ? 'modern' : 'classic';
    document.documentElement.dataset.filteriumStatsDesign = design;
    qs('#statistics-design').value = design;
}

function bindCustomization() {
    qs('#statistics-customization').addEventListener('toggle', ev => {
        ev.currentTarget.classList.toggle('is-open', ev.currentTarget.open);
    });
    qs('#statistics-advanced').addEventListener('toggle', ev => {
        preferences.advancedOpen = ev.currentTarget.open;
        savePreferences();
        qs('[data-stat-pref="advancedOpen"]').checked = preferences.advancedOpen;
    });
    document.querySelectorAll('[data-stat-pref]').forEach(input => {
        input.addEventListener('change', () => {
            preferences[input.dataset.statPref] = input.checked;
            savePreferences();
            applyPreferences();
        });
    });
    qs('#statistics-reset').addEventListener('click', () => {
        preferences = { ...preferencesDefault };
        savePreferences();
        applyPreferences();
    });
    qs('#statistics-design').addEventListener('change', async ev => {
        const value = ev.currentTarget.value === 'modern' ? 'modern' : 'classic';
        applyDesign(value);
        await vAPI.messaging.send('dashboard', {
            what: 'userSettings',
            name: 'filteriumDesignStatistics',
            value,
        });
    });
}

async function load() {
    try {
        const requestedTabId = Number(new URLSearchParams(location.search).get('tabId'));
        const hasRequestedTab = Number.isSafeInteger(requestedTabId) && requestedTabId > 0;
        const [ popupData, listData, appData, userSettings ] = await Promise.all([
            vAPI.messaging.send('popupPanel', {
                what: 'getPopupData',
                ...(hasRequestedTab ? { tabId: requestedTabId } : {}),
            }),
            vAPI.messaging.send('dashboard', { what: 'getLists' }),
            vAPI.messaging.send('dashboard', { what: 'getAppData' }),
            vAPI.messaging.send('dashboard', { what: 'userSettings' }),
        ]);
        if ( popupData instanceof Object ) {
            const blocked = Number(popupData.globalBlockedRequestCount) || 0;
            const allowed = Number(popupData.globalAllowedRequestCount) || 0;
            renderRate('global', blocked, allowed);
            renderSite(popupData, hasRequestedTab);
        }
        if ( listData instanceof Object ) { renderLists(listData); }
        if ( appData instanceof Object ) {
            qs('#diagnostic-release').textContent =
                appData.versionName || `${appData.name} ${appData.version}`;
            qs('#diagnostic-manifest').textContent =
                `Manifest V${appData.manifestVersion ?? '—'} · ${appData.numericVersion ?? '—'}`;
        }
        applyUiPreferences(userSettings);
        qs('#diagnostic-time').textContent = new Date().toLocaleString();
        applyDesign(userSettings?.filteriumDesignStatistics);
        if (
            popupData instanceof Object === false ||
            listData instanceof Object === false ||
            appData instanceof Object === false ||
            userSettings instanceof Object === false
        ) {
            throw new Error('One or more statistics sources were unavailable.');
        }
    } catch {
        qs('#statistics-error').hidden = false;
        qs('#update-state').textContent = i18n$('filteriumStatsUnavailable') || 'Unavailable';
        qs('#update-state').classList.add('state-error');
    }
}

readPreferences();
bindCustomization();
applyPreferences();
load();
