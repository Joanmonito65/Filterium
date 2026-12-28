import {
    elementToolRequest,
    loggerLaunchRequest,
    pageToolAvailability,
} from './filterium-popup-tools.js';
import { i18n$ } from './i18n.js';

const qs = selector => document.querySelector(selector);
const formatNumber = value => Math.max(0, Number(value) || 0).toLocaleString();
const message = (key, fallback) => i18n$(key) || fallback;
const protectionButton = qs('#protection-toggle');
const globalProtectionButton = qs('#global-protection-toggle');
const loggerLink = qs('#logger-link');
const pageToolsMenu = qs('.page-tools-menu');
const pageToolsToggle = qs('#page-tools-toggle');
const pageToolsPanel = qs('#page-tools-panel');
const zapElementButton = qs('#zap-element');
const blockElementButton = qs('#block-element');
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
    const assistantLink = qs('#compatibility-assistant');
    const tabId = Number(data.tabId);
    assistantLink.href = Number.isInteger(tabId) && tabId > 0
        ? `compatibility.html?tabId=${encodeURIComponent(tabId)}`
        : 'compatibility.html';
    const statisticsLink = qs('#statistics-link');
    statisticsLink.href = Number.isInteger(tabId) && tabId > 0
        ? `statistics.html?tabId=${encodeURIComponent(tabId)}`
        : 'statistics.html';
    qs('#launch-warning').hidden = data.hasUnprocessedRequest !== true;
    const density = [ 'compact', 'standard', 'comfortable' ].includes(data.filteriumDensity)
        ? data.filteriumDensity
        : 'compact';
    document.documentElement.dataset.filteriumDensity = density;
    document.documentElement.dataset.filteriumAnimations = data.filteriumAnimations === false
        ? 'false'
        : 'true';
    qs('#site-identity').hidden = data.filteriumPopupShowSiteIdentity === false;
    qs('#activity-card').hidden = data.filteriumPopupShowActivity === false;
    qs('#lifetime-row').hidden = data.filteriumPopupShowLifetime === false;
    qs('#quick-links').hidden = data.filteriumPopupShowQuickLinks === false;
    const pageTools = pageToolAvailability(data);
    pageToolsMenu.hidden = !pageTools.zap;
    pageToolsToggle.hidden = !pageTools.zap;
    pageToolsToggle.setAttribute('aria-label', message('filteriumPageTools', 'Page tools'));
    pageToolsToggle.setAttribute('aria-expanded', 'false');
    pageToolsPanel.hidden = true;
    zapElementButton.hidden = !pageTools.zap;
    blockElementButton.hidden = !pageTools.pick;
    const pageURL = data.rawURL || data.pageURL || '';
    const isWebPage = /^https?:\/\//i.test(pageURL);
    const host = data.pageHostname || '';
    const domain = data.pageDomain || host || message('filteriumCurrentSite', 'Current website');
    const globalProtectionEnabled = data.filteriumGlobalProtectionEnabled !== false;
    const protectedSite = data.isTrustedSite !== true;
    const canToggle = isWebPage && data.pageStoreAvailable === true && globalProtectionEnabled;

    qs('#site-heading').textContent = domain;
    qs('#site-host').textContent = host && host !== domain ? host : (data.tabTitle || ' ');
    qs('#protection-status').textContent = globalProtectionEnabled === false
        ? message('filteriumProtectionPausedGlobally', 'Protection paused everywhere')
        : isWebPage
            ? canToggle
                ? message(
                    protectedSite ? 'filteriumProtectionOn' : 'filteriumProtectionPaused',
                    protectedSite ? 'Protection on' : 'Protection paused'
                )
                : message('filteriumWaitingForSite', 'Waiting for site protection data…')
            : message('filteriumUnavailableSite', 'This browser page cannot be filtered.');
    qs('#protection-description').textContent = globalProtectionEnabled === false
        ? message('filteriumProtectionPausedGloballyDescription',
            'Filtering is paused on all websites. Turn global protection on to use the site control.')
        : isWebPage && canToggle
            ? message(
                protectedSite ? 'filteriumProtectionOnDescription' : 'filteriumProtectionPausedDescription',
                protectedSite
                    ? 'Requests on this website are checked by your active rules.'
                    : 'Filtering is paused for this website. Other sites are unchanged.'
            )
            : '';

    const dot = qs('#status-dot');
    dot.classList.toggle('paused', !globalProtectionEnabled || !protectedSite || !canToggle);
    protectionButton.disabled = !canToggle;
    protectionButton.setAttribute('aria-pressed', String(protectedSite));
    protectionButton.setAttribute('aria-label', message(
        globalProtectionEnabled === false
            ? 'filteriumGlobalProtectionRequired'
            : protectedSite ? 'filteriumTurnOffProtection' : 'filteriumTurnOnProtection',
        globalProtectionEnabled === false
            ? 'Turn global protection on to change this site'
            : protectedSite ? 'Pause protection on this site' : 'Turn protection on for this site'
    ));

    globalProtectionButton.setAttribute('aria-pressed', String(globalProtectionEnabled));
    globalProtectionButton.textContent = message(
        globalProtectionEnabled ? 'filteriumPauseEverywhere' : 'filteriumResumeEverywhere',
        globalProtectionEnabled ? 'Pause everywhere' : 'Resume everywhere'
    );
    globalProtectionButton.setAttribute('aria-label', message(
        globalProtectionEnabled ? 'filteriumPauseEverywhereLabel' : 'filteriumResumeEverywhereLabel',
        globalProtectionEnabled ? 'Pause filtering on every website' : 'Resume filtering on every website'
    ));
    globalProtectionButton.disabled = false;

    const current = pageCounts(data);
    const total = current.blocked + current.allowed;
    const rate = total === 0 ? null : Math.floor(current.blocked * 100 / total);
    qs('#page-blocked').textContent = formatNumber(current.blocked);
    qs('#page-allowed').textContent = formatNumber(current.allowed);
    qs('#blocking-rate').textContent = rate === null ? '—' : `${rate}%`;
    qs('#no-requests').hidden = total !== 0 || data.pageStoreAvailable !== true;
    qs('.rate-track').setAttribute('aria-valuenow', String(rate ?? 0));
    qs('.rate-track').setAttribute('aria-valuetext', rate === null
        ? message('filteriumNoRequests', 'No requests counted for this page yet.')
        : `${rate}% ${message('filteriumBlockingRate', 'Blocking rate')}`);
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
            state: popupData.isTrustedSite !== true,
            tabId: popupData.tabId,
        });
        await load();
    } catch {
        qs('#load-error').hidden = false;
    }
});

globalProtectionButton.addEventListener('click', async () => {
    if ( !popupData ) { return; }
    globalProtectionButton.disabled = true;
    try {
        await vAPI.messaging.send('dashboard', {
            what: 'userSettings',
            name: 'filteriumGlobalProtectionEnabled',
            value: popupData.filteriumGlobalProtectionEnabled === false,
        });
        await load();
    } catch {
        globalProtectionButton.disabled = false;
        qs('#load-error').hidden = false;
    }
});

qs('#retry').addEventListener('click', load);

loggerLink.addEventListener('click', ev => {
    if ( !popupData ) { return; }
    const request = loggerLaunchRequest(Number(popupData.tabId), ev.shiftKey);
    if ( request === undefined ) { return; }
    ev.preventDefault();
    vAPI.messaging.send('popupPanel', request);
    vAPI.closePopup();
});

pageToolsToggle.addEventListener('click', () => {
    const open = pageToolsPanel.hidden;
    pageToolsPanel.hidden = !open;
    pageToolsToggle.setAttribute('aria-expanded', String(open));
});

document.addEventListener('click', ev => {
    if ( ev.target.closest('.page-tools-menu') ) { return; }
    pageToolsPanel.hidden = true;
    pageToolsToggle.setAttribute('aria-expanded', 'false');
});

document.addEventListener('keydown', ev => {
    if ( ev.key !== 'Escape' || pageToolsPanel.hidden ) { return; }
    pageToolsPanel.hidden = true;
    pageToolsToggle.setAttribute('aria-expanded', 'false');
    pageToolsToggle.focus();
});

async function launchElementTool(button, zap) {
    if ( !popupData || button.hidden || button.disabled ) { return; }
    button.disabled = true;
    try {
        await vAPI.messaging.send('popupPanel', elementToolRequest(popupData.tabId, zap));
        vAPI.closePopup();
    } catch {
        button.disabled = false;
        qs('#load-error').hidden = false;
    }
}

zapElementButton.addEventListener('click', () => {
    launchElementTool(zapElementButton, true);
});

blockElementButton.addEventListener('click', () => {
    launchElementTool(blockElementButton, false);
});

qs('#dismiss-warning').addEventListener('click', async () => {
    if ( !popupData || popupData.hasUnprocessedRequest !== true ) { return; }
    try {
        await vAPI.messaging.send('popupPanel', {
            what: 'dismissUnprocessedRequest',
            tabId: popupData.tabId,
        });
        popupData.hasUnprocessedRequest = false;
        qs('#launch-warning').hidden = true;
    } catch {
        qs('#load-error').hidden = false;
    }
});

qs('#reload-page').addEventListener('click', async ev => {
    if ( !popupData || popupData.hasUnprocessedRequest !== true ) { return; }
    const button = ev.currentTarget;
    button.disabled = true;
    try {
        await vAPI.messaging.send('popupPanel', {
            what: 'dismissUnprocessedRequest',
            tabId: popupData.tabId,
        });
        await vAPI.messaging.send('popupPanel', {
            what: 'reloadTab',
            tabId: popupData.tabId,
            url: popupData.rawURL,
            select: false,
            bypassCache: false,
        });
    } catch {
        button.disabled = false;
        qs('#load-error').hidden = false;
    }
});

qs('#use-classic').addEventListener('click', async () => {
    await vAPI.messaging.send('dashboard', {
        what: 'userSettings',
        name: 'popupInterface',
        value: 'classic',
    });
    self.location.replace('popup-fenix.html' + self.location.search);
});

load();
