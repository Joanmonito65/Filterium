import { i18n$ } from './i18n.js';

const qs = selector => document.querySelector(selector);
const formatNumber = value => Math.max(0, Number(value) || 0).toLocaleString();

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

function renderLists(data) {
    qs('#network-filter-count').textContent = formatNumber(data.netFilterCount);
    qs('#cosmetic-filter-count').textContent = formatNumber(data.cosmeticFilterCount);
    const available = data.available instanceof Object ? data.available : {};
    const cache = data.cache instanceof Object ? data.cache : {};
    const enabled = Object.entries(available).filter(([key, list]) =>
        key !== data.userFiltersPath && list?.content === 'filters' && list.off !== true
    );
    const cached = enabled.filter(([key]) => cache[key]?.cached === true);
    const due = cached.filter(([key]) => cache[key]?.obsolete === true);
    const missing = enabled.filter(([key]) => cache[key]?.cached !== true);
    const lastSuccess = cached.reduce((latest, [key]) => {
        const writeTime = Number(cache[key]?.writeTime) || 0;
        return Math.max(latest, writeTime);
    }, 0);
    qs('#enabled-list-count').textContent = formatNumber(enabled.length);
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
}

async function load() {
    try {
        const requestedTabId = Number(new URLSearchParams(location.search).get('tabId'));
        const hasRequestedTab = Number.isSafeInteger(requestedTabId) && requestedTabId > 0;
        const [ popupData, listData ] = await Promise.all([
            vAPI.messaging.send('popupPanel', {
                what: 'getPopupData',
                ...(hasRequestedTab ? { tabId: requestedTabId } : {}),
            }),
            vAPI.messaging.send('dashboard', { what: 'getLists' }),
        ]);
        if ( popupData instanceof Object ) {
            const blocked = Number(popupData.globalBlockedRequestCount) || 0;
            const allowed = Number(popupData.globalAllowedRequestCount) || 0;
            renderRate('global', blocked, allowed);
            renderSite(popupData, hasRequestedTab);
        }
        if ( listData instanceof Object ) { renderLists(listData); }
        if ( popupData instanceof Object === false || listData instanceof Object === false ) {
            throw new Error('One or more statistics sources were unavailable.');
        }
    } catch {
        qs('#statistics-error').hidden = false;
        qs('#update-state').textContent = i18n$('filteriumStatsUnavailable') || 'Unavailable';
        qs('#update-state').classList.add('state-error');
    }
}

load();
