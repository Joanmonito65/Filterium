import { i18n$ } from './i18n.js';

const qs = selector => document.querySelector(selector);
const formatNumber = value => Math.max(0, Number(value) || 0).toLocaleString();
const protectionButton = qs('#protection-toggle');
let popupData;

function pageCounts(data) {
    const counts = data.pageCounts || {};
    return {
        blocked: Number(counts.blocked?.any) || 0,
        allowed: Number(counts.allowed?.any) || 0,
    };
}

function render(data) {
    popupData = data;
    const pageURL = data.rawURL || data.pageURL || '';
    const isWebPage = /^https?:\/\//i.test(pageURL);
    const host = data.pageHostname || '';
    const domain = data.pageDomain || host || i18n$('filteriumCurrentSite');
    const protectedSite = data.isTrustedSite !== true;
    const canToggle = isWebPage && data.pageStoreAvailable === true;

    qs('#site-heading').textContent = domain;
    qs('#site-host').textContent = host && host !== domain ? host : (data.tabTitle || ' ');
    qs('#protection-status').textContent = isWebPage
        ? canToggle
            ? i18n$(protectedSite ? 'filteriumProtectionOn' : 'filteriumProtectionPaused')
            : i18n$('filteriumWaitingForSite')
        : i18n$('filteriumUnavailableSite');
    qs('#protection-description').textContent = isWebPage && canToggle
        ? i18n$(protectedSite ? 'filteriumProtectionOnDescription' : 'filteriumProtectionPausedDescription')
        : '';

    const dot = qs('#status-dot');
    dot.classList.toggle('paused', !protectedSite || !canToggle);
    protectionButton.disabled = !canToggle;
    protectionButton.setAttribute('aria-pressed', String(protectedSite));
    protectionButton.setAttribute('aria-label', i18n$(protectedSite
        ? 'filteriumTurnOffProtection'
        : 'filteriumTurnOnProtection'));

    const current = pageCounts(data);
    const total = current.blocked + current.allowed;
    const rate = total === 0 ? null : Math.floor(current.blocked * 100 / total);
    qs('#page-blocked').textContent = formatNumber(current.blocked);
    qs('#page-allowed').textContent = formatNumber(current.allowed);
    qs('#blocking-rate').textContent = rate === null ? '—' : `${rate}%`;
    qs('#no-requests').hidden = total !== 0 || data.pageStoreAvailable !== true;
    qs('.rate-track').setAttribute('aria-valuenow', String(rate ?? 0));
    qs('.rate-track').setAttribute('aria-valuetext', rate === null
        ? i18n$('filteriumNoRequests')
        : `${rate}% ${i18n$('filteriumBlockingRate')}`);
    qs('#rate-bar').style.width = `${rate ?? 0}%`;

    qs('#total-blocked').textContent = formatNumber(data.globalBlockedRequestCount);
    qs('#total-allowed').textContent = formatNumber(data.globalAllowedRequestCount);
}

async function load() {
    qs('#load-error').hidden = true;
    try {
        const data = await vAPI.messaging.send('popupPanel', {
            what: 'getPopupData',
        });
        if ( data instanceof Object === false ) { throw new Error('Popup data unavailable'); }
        render(data);
    } catch {
        qs('#load-error').hidden = false;
        protectionButton.disabled = true;
    }
}

protectionButton.addEventListener('click', async () => {
    if ( !popupData || protectionButton.disabled ) { return; }
    protectionButton.disabled = true;
    try {
        await vAPI.messaging.send('popupPanel', {
            what: 'toggleTrustedStatus',
            url: popupData.pageURL,
            scope: '',
            state: popupData.isTrustedSite,
            tabId: popupData.tabId,
        });
        await load();
    } catch {
        qs('#load-error').hidden = false;
    }
});

qs('#retry').addEventListener('click', load);

qs('#use-classic').addEventListener('click', async () => {
    await vAPI.messaging.send('dashboard', {
        what: 'userSettings',
        name: 'popupInterface',
        value: 'classic',
    });
    self.location.replace('popup-fenix.html' + self.location.search);
});

load();
