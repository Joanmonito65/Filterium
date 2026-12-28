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

export function loggerLaunchRequest(tabId, shiftKey = false) {
    if ( Number.isInteger(tabId) === false || tabId <= 0 ) { return; }
    return {
        what: 'gotoURL',
        details: {
            url: `logger-ui.html#_+${tabId}`,
            select: true,
            index: -1,
            shiftKey: shiftKey === true,
        },
    };
}
