/*******************************************************************************

    Eligibility rules for the native uBlock Origin page element tools.

*******************************************************************************/

export function pageToolAvailability(data) {
    const rawURL = data instanceof Object
        ? data.rawURL || data.pageURL || ''
        : '';
    const canPick = data instanceof Object && (
        data.canElementPicker === true ||
        data.canElementPicker === undefined &&
            data.pageStoreAvailable === true &&
            /^https?:\/\//i.test(rawURL)
    );
    const available = canPick && data.isTrustedSite !== true;
    return {
        zap: available,
        pick: available && data.userFiltersAreEnabled === true,
    };
}

export function elementToolRequest(tabId, zap) {
    return {
        what: 'launchElementPicker',
        tabId,
        zap,
    };
}

export function loggerURL(tabId, inline = false) {
    if ( Number.isInteger(tabId) === false || tabId <= 0 ) { return; }
    return inline
        ? `logger-ui.html?filteriumInline=1#_+${tabId}`
        : `logger-ui.html#_+${tabId}`;
}

export function loggerLaunchRequest(tabId, shiftKey = false) {
    const url = loggerURL(tabId);
    if ( url === undefined ) { return; }
    return {
        what: 'gotoURL',
        details: {
            url,
            select: true,
            index: -1,
            shiftKey: shiftKey === true,
        },
    };
}

const popupLevels = [ 'small', 'medium', 'large' ];

export function nextPopupLevel(current, direction) {
    const index = Math.max(0, popupLevels.indexOf(current));
    const step = direction < 0 ? -1 : 1;
    return popupLevels[Math.max(0, Math.min(popupLevels.length - 1, index + step))];
}

export function hostnameSwitchRequest(data, name, state, persist = false) {
    if (
        data instanceof Object === false ||
        Number.isInteger(data.tabId) === false ||
        typeof data.pageHostname !== 'string' || data.pageHostname === ''
    ) {
        return;
    }
    return {
        what: 'toggleHostnameSwitch',
        name,
        hostname: data.pageHostname,
        state: state === true,
        tabId: data.tabId,
        persist: persist === true,
    };
}

export function saveFirewallRulesRequest(data) {
    if ( data instanceof Object === false || data.matrixIsDirty !== true ) { return; }
    return {
        what: 'saveFirewallRules',
        srcHostname: data.pageHostname,
        desHostnames: data.hostnameDict,
    };
}

export function revertFirewallRulesRequest(data) {
    if (
        data instanceof Object === false || data.matrixIsDirty !== true ||
        Number.isInteger(data.tabId) === false
    ) {
        return;
    }
    return {
        what: 'revertFirewallRules',
        srcHostname: data.pageHostname,
        desHostnames: data.hostnameDict,
        tabId: data.tabId,
    };
}

export function reloadPageRequest(data, bypassCache = false) {
    if (
        data instanceof Object === false ||
        Number.isInteger(data.tabId) === false ||
        typeof data.rawURL !== 'string' || data.rawURL === ''
    ) {
        return;
    }
    return {
        what: 'reloadTab',
        tabId: data.tabId,
        url: data.rawURL,
        select: false,
        bypassCache: bypassCache === true,
    };
}

export function issueReportRequest(data) {
    if (
        data instanceof Object === false ||
        Number.isInteger(data.tabId) === false ||
        typeof data.rawURL !== 'string' || data.rawURL === ''
    ) {
        return;
    }

    const popupPanel = {
        blocked: Number(data.pageCounts?.blocked?.any) || 0,
    };
    const reportedStates = [
        { name: 'enabled', prop: 'isTrustedSite', expected: false },
        { name: 'no-cosmetic-filtering', prop: 'noCosmeticFiltering', expected: false },
        { name: 'no-large-media', prop: 'noLargeMedia', expected: false },
        { name: 'no-popups', prop: 'noPopups', expected: false },
        { name: 'no-remote-fonts', prop: 'noRemoteFonts', expected: false },
        { name: 'no-scripting', prop: 'noScripting', expected: false },
        { name: 'can-element-picker', prop: 'canElementPicker', expected: true },
    ];
    for ( const { name, prop, expected } of reportedStates ) {
        if ( data[prop] === expected ) { continue; }
        popupPanel[name] = !expected;
    }

    const network = {};
    for ( const hostname of Object.keys(data.hostnameDict || {}).sort() ) {
        const entry = data.hostnameDict[hostname];
        const count = Number(entry.counts?.blocked?.any) || 0;
        if ( count === 0 ) { continue; }
        const domain = entry.domain || hostname;
        network[domain] = (network[domain] || 0) + count;
    }
    if ( Object.keys(network).length !== 0 ) {
        popupPanel.network = network;
    }

    return {
        what: 'launchReporter',
        tabId: data.tabId,
        pageURL: data.rawURL,
        popupPanel,
    };
}
