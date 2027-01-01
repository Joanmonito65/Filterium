import {
    elementToolRequest,
    hostnameSwitchRequest,
    issueReportRequest,
    loggerLaunchRequest,
    loggerURL,
    nextPopupLevel,
    pageToolAvailability,
    reloadPageRequest,
    revertFirewallRulesRequest,
    saveFirewallRulesRequest,
} from './filterium-popup-tools.js';
import { applyUiPreferences } from './filterium-ui-preferences.js';
import { i18n$ } from './i18n.js';

const qs = selector => document.querySelector(selector);
const formatNumber = value => Math.max(0, Number(value) || 0).toLocaleString();
const message = (key, fallback) => i18n$(key) || fallback;
const protectionButton = qs('#protection-toggle');
const globalProtectionButton = qs('#global-protection-toggle');
const loggerLink = qs('#logger-link');
const zapElementButton = qs('#zap-element');
const blockElementButton = qs('#block-element');
const reportIssueButton = qs('#report-issue');
const siteSwitchButtons = Array.from(document.querySelectorAll('[data-site-switch]'));
const popupGrowButton = qs('#popup-grow');
const popupShrinkButton = qs('#popup-shrink');
const inlineLoggerPanel = qs('#inline-logger-panel');
const inlineLoggerFrame = qs('#inline-logger-frame');
const inlineLoggerCloseButton = qs('#inline-logger-close');
const inlineLoggerDetachButton = qs('#inline-logger-detach');
let popupData;
let inlineLoggerPreviousLevel;

function extensionVersion() {
    if ( typeof globalThis.filteriumBuildVersion === 'string' && globalThis.filteriumBuildVersion ) {
        return globalThis.filteriumBuildVersion;
    }
    try {
        const manifest = globalThis.browser?.runtime?.getManifest?.();
        return manifest?.version_name || manifest?.version || '';
    } catch {
        return '';
    }
}

const versionNode = qs('#filterium-version');
const version = extensionVersion();
if ( versionNode && version ) {
    versionNode.textContent = version;
    versionNode.title = `Filterium version ${version}`;
}

function pageCounts(data) {
    const counts = data.pageCounts || {};
    return {
        blocked: Number(counts.blocked?.any) || 0,
        allowed: Number(counts.allowed?.any) || 0,
    };
}

function setButtonDescription(button, text) {
    button.setAttribute('aria-label', text);
    button.title = text;
}

function render(data) {
    popupData = data;

    const level = [ 'small', 'medium', 'large' ].includes(data.filteriumPopupLevel)
        ? data.filteriumPopupLevel
        : 'small';
    document.documentElement.dataset.filteriumPopupLevel = level;
    popupShrinkButton.disabled = level === 'small';
    popupGrowButton.disabled = level === 'large';

    const tabId = Number(data.tabId);
    const validTabId = Number.isInteger(tabId) && tabId > 0;
    const assistantLink = qs('#compatibility-assistant');
    assistantLink.href = validTabId
        ? `compatibility.html?tabId=${encodeURIComponent(tabId)}`
        : 'compatibility.html';
    const statisticsLink = qs('#statistics-link');
    statisticsLink.href = validTabId
        ? `statistics.html?tabId=${encodeURIComponent(tabId)}`
        : 'statistics.html';

    const isWebPage = /^https?:\/\//i.test(data.rawURL || data.pageURL || '');
    const pageStoreAvailable = data.pageStoreAvailable === true;
    const globalProtectionEnabled = data.filteriumGlobalProtectionEnabled !== false;
    const protectedSite = data.isTrustedSite !== true;
    const canToggle = isWebPage && pageStoreAvailable && globalProtectionEnabled;
    const pageTools = pageToolAvailability(data);

    qs('#site-identity').hidden = data.filteriumPopupShowSiteIdentity === false;
    qs('#activity-card').hidden = data.filteriumPopupShowActivity === false;
    qs('#lifetime-row').hidden = data.filteriumPopupShowLifetime === false;
    qs('#quick-links').hidden = data.filteriumPopupShowQuickLinks === false;
    qs('#site-switches').hidden = level !== 'large' || !pageStoreAvailable;
    qs('#popup-rule-controls').hidden = level !== 'large' || !pageStoreAvailable;
    const warningText = message(
        'unprocessedRequestTooltip',
        'Could not filter properly at browser launch. Reload the page to ensure proper filtering.'
    );
    const warning = qs('#launch-warning');
    warning.hidden = data.hasUnprocessedRequest !== true;
    qs('.warning-message').textContent = warningText;
    warning.setAttribute('aria-label', warningText);

    document.documentElement.dataset.filteriumDensity =
        [ 'compact', 'standard', 'comfortable' ].includes(data.filteriumDensity)
            ? data.filteriumDensity
            : 'compact';
    document.documentElement.dataset.filteriumAnimations = data.filteriumAnimations === false
        ? 'false'
        : 'true';
    applyUiPreferences(data);

    const host = data.pageHostname || '';
    const domain = data.pageDomain || host || message('filteriumCurrentSite', 'Current website');
    qs('#site-heading').textContent = domain;
    qs('#site-host').textContent = host && host !== domain ? host : '';

    const protectionStatus = globalProtectionEnabled === false
        ? message('filteriumProtectionPausedGlobally', 'Protection paused everywhere')
        : isWebPage
            ? canToggle
                ? message(
                    protectedSite ? 'filteriumProtectionOn' : 'filteriumProtectionPaused',
                    protectedSite ? 'Protection on' : 'Protection paused'
                )
                : message('filteriumWaitingForSite', 'Waiting for site protection data…')
            : message('filteriumUnavailableSite', 'This browser page cannot be filtered.');
    qs('#protection-status').textContent = protectionStatus;
    qs('#protection-description').textContent = globalProtectionEnabled === false
        ? message(
            'filteriumProtectionPausedGloballyDescription',
            'Filtering is paused on all websites. Turn global protection on to use the site control.'
        )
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
    dot.title = protectionStatus;
    protectionButton.disabled = !canToggle;
    protectionButton.setAttribute('aria-pressed', String(protectedSite));
    setButtonDescription(protectionButton, message(
        globalProtectionEnabled === false
            ? 'filteriumGlobalProtectionRequired'
            : protectedSite ? 'filteriumTurnOffProtection' : 'filteriumTurnOnProtection',
        globalProtectionEnabled === false
            ? 'Turn global protection on to change this site'
            : protectedSite ? 'Pause protection on this site' : 'Turn protection on for this site'
    ));

    globalProtectionButton.setAttribute('aria-pressed', String(globalProtectionEnabled));
    setButtonDescription(globalProtectionButton, message(
        globalProtectionEnabled ? 'filteriumPauseEverywhereLabel' : 'filteriumResumeEverywhereLabel',
        globalProtectionEnabled ? 'Pause filtering on every website' : 'Resume filtering on every website'
    ));
    globalProtectionButton.disabled = false;

    const current = pageCounts(data);
    const total = current.blocked + current.allowed;
    const rate = total === 0 ? null : Math.floor(current.blocked * 100 / total);
    const siteDetail = qs('#site-detail');
    if ( siteDetail ) {
        if ( level === 'small' ) {
            siteDetail.hidden = true;
            siteDetail.textContent = '';
        } else {
            siteDetail.hidden = false;
            siteDetail.textContent = level === 'large'
                ? `${formatNumber(current.blocked)} blocked · ${formatNumber(current.allowed)} allowed on this page · ${formatNumber(data.globalBlockedRequestCount)} blocked since install`
                : `${formatNumber(current.blocked)} blocked · ${formatNumber(current.allowed)} allowed on this page`;
        }
    }
    qs('#page-blocked').textContent = formatNumber(current.blocked);
    qs('#page-allowed').textContent = formatNumber(current.allowed);
    qs('#blocking-rate').textContent = rate === null ? '—' : `${rate}%`;
    qs('#no-requests').hidden = total !== 0 || !pageStoreAvailable;
    qs('.rate-track').setAttribute('aria-valuenow', String(rate ?? 0));
    qs('.rate-track').setAttribute('aria-valuetext', rate === null
        ? message('filteriumNoRequests', 'No requests counted for this page yet.')
        : `${rate}% ${message('filteriumBlockingRate', 'Blocking rate')}`);
    qs('#rate-bar').style.width = `${rate ?? 0}%`;
    qs('#blocked-count-tile').title = `${formatNumber(current.blocked)} ${message('filteriumBlocked', 'blocked requests on this page')}`;
    qs('#allowed-count-tile').title = `${formatNumber(current.allowed)} ${message('filteriumAllowed', 'allowed requests on this page')}`;
    qs('#total-blocked').textContent = formatNumber(data.globalBlockedRequestCount);
    qs('#total-allowed').textContent = formatNumber(data.globalAllowedRequestCount);

    zapElementButton.hidden = !pageTools.zap;
    blockElementButton.hidden = !pageTools.pick;
    reportIssueButton.hidden = !pageTools.zap || level === 'small';
    qs('#compatibility-assistant').hidden = level === 'small';

    for ( const button of siteSwitchButtons ) {
        const key = button.dataset.stateKey;
        const active = data[key] === true;
        const tooltipKey = button.dataset.tooltip;
        const tooltip = message(
            `${tooltipKey}${active ? '2' : '1'}`,
            active ? 'Click to turn this site control off' : 'Click to turn this site control on'
        );
        button.disabled = !pageStoreAvailable || host === '';
        button.classList.toggle('is-on', active);
        button.setAttribute('aria-pressed', String(active));
        setButtonDescription(button, tooltip);
    }

    const rulesChanged = data.matrixIsDirty === true;
    qs('#save-rules').disabled = !rulesChanged;
    qs('#revert-rules').disabled = !rulesChanged;
    qs('#reload-current-page').disabled = !isWebPage || !validTabId;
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

async function setPopupLevel(direction) {
    if ( !popupData ) { return; }
    const level = nextPopupLevel(popupData.filteriumPopupLevel, direction);
    if ( level === popupData.filteriumPopupLevel ) { return; }
    popupData.filteriumPopupLevel = level;
    render(popupData);
    try {
        await vAPI.messaging.send('dashboard', {
            what: 'userSettings',
            name: 'filteriumPopupLevel',
            value: level,
        });
    } catch {
        qs('#load-error').hidden = false;
        await load();
    }
}

popupGrowButton.addEventListener('click', () => setPopupLevel(1));
popupShrinkButton.addEventListener('click', () => setPopupLevel(-1));
qs('#retry').addEventListener('click', load);

function closeInlineLogger() {
    if ( inlineLoggerPanel.hidden ) { return; }
    inlineLoggerFrame.src = 'about:blank';
    inlineLoggerPanel.hidden = true;
    document.body.classList.remove('inline-logger-open');
    document.documentElement.removeAttribute('data-filterium-inline-logger');
    const level = inlineLoggerPreviousLevel || popupData?.filteriumPopupLevel || 'small';
    document.documentElement.dataset.filteriumPopupLevel = level;
    popupShrinkButton.disabled = level === 'small';
    popupGrowButton.disabled = level === 'large';
    inlineLoggerPreviousLevel = undefined;
    loggerLink.setAttribute('aria-expanded', 'false');
    loggerLink.focus();
}

function openInlineLogger() {
    if ( !popupData ) { return false; }
    const url = loggerURL(Number(popupData.tabId), true);
    if ( url === undefined ) { return false; }
    if ( inlineLoggerPanel.hidden === false ) {
        closeInlineLogger();
        return true;
    }
    inlineLoggerPreviousLevel = document.documentElement.dataset.filteriumPopupLevel || 'small';
    document.documentElement.dataset.filteriumPopupLevel = 'large';
    document.documentElement.dataset.filteriumInlineLogger = 'true';
    document.body.classList.add('inline-logger-open');
    inlineLoggerFrame.src = url;
    inlineLoggerPanel.hidden = false;
    loggerLink.setAttribute('aria-expanded', 'true');
    return true;
}

loggerLink.addEventListener('click', ev => {
    if ( !popupData ) { return; }
    if ( openInlineLogger() ) {
        ev.preventDefault();
        return;
    }
    const request = loggerLaunchRequest(Number(popupData.tabId), ev.shiftKey);
    if ( request === undefined ) { return; }
    ev.preventDefault();
    vAPI.messaging.send('popupPanel', request);
    vAPI.closePopup();
});

inlineLoggerCloseButton.addEventListener('click', closeInlineLogger);
inlineLoggerDetachButton.addEventListener('click', () => {
    if ( !popupData ) { return; }
    const request = loggerLaunchRequest(Number(popupData.tabId));
    if ( request === undefined ) { return; }
    vAPI.messaging.send('popupPanel', request);
    vAPI.closePopup();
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

zapElementButton.addEventListener('click', () => launchElementTool(zapElementButton, true));
blockElementButton.addEventListener('click', () => launchElementTool(blockElementButton, false));

for ( const button of siteSwitchButtons ) {
    button.addEventListener('click', async ev => {
        if ( !popupData || button.disabled ) { return; }
        const name = button.dataset.siteSwitch;
        const state = popupData[button.dataset.stateKey] !== true;
        const request = hostnameSwitchRequest(
            popupData,
            name,
            state,
            ev.ctrlKey || ev.metaKey
        );
        if ( request === undefined ) { return; }
        button.disabled = true;
        try {
            await vAPI.messaging.send('popupPanel', request);
            await load();
        } catch {
            button.disabled = false;
            qs('#load-error').hidden = false;
        }
    });
}

qs('#save-rules').addEventListener('click', async () => {
    const request = saveFirewallRulesRequest(popupData);
    if ( request === undefined ) { return; }
    try {
        await vAPI.messaging.send('popupPanel', request);
        await load();
    } catch {
        qs('#load-error').hidden = false;
    }
});

qs('#revert-rules').addEventListener('click', async () => {
    const request = revertFirewallRulesRequest(popupData);
    if ( request === undefined ) { return; }
    try {
        await vAPI.messaging.send('popupPanel', request);
        await load();
    } catch {
        qs('#load-error').hidden = false;
    }
});

async function reloadPage(ev, dismissWarning = false) {
    if ( !popupData ) { return; }
    const request = reloadPageRequest(
        popupData,
        ev.ctrlKey || ev.metaKey || ev.shiftKey
    );
    if ( request === undefined ) { return; }
    const button = ev.currentTarget;
    button.disabled = true;
    try {
        if ( dismissWarning && popupData.hasUnprocessedRequest === true ) {
            await vAPI.messaging.send('popupPanel', {
                what: 'dismissUnprocessedRequest',
                tabId: popupData.tabId,
            });
        }
        await vAPI.messaging.send('popupPanel', request);
    } catch {
        button.disabled = false;
        qs('#load-error').hidden = false;
    }
}

qs('#reload-page').addEventListener('click', ev => reloadPage(ev, true));
qs('#reload-current-page').addEventListener('click', ev => reloadPage(ev));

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

reportIssueButton.addEventListener('click', async () => {
    const request = issueReportRequest(popupData);
    if ( request === undefined ) { return; }
    try {
        await vAPI.messaging.send('popupPanel', request);
        vAPI.closePopup();
    } catch {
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
