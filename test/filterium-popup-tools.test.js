import assert from 'node:assert/strict';

const { test } = await import('node:test');
const { readFile } = await import('node:fs/promises');
const {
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
} = await import('../src/js/filterium-popup-tools.js');

test('modern popup exposes zapper and picker only where upstream permits them', () => {
    assert.deepEqual(pageToolAvailability({
        canElementPicker: true,
        isTrustedSite: false,
        userFiltersAreEnabled: true,
    }), { zap: true, pick: true });
    assert.deepEqual(pageToolAvailability({
        canElementPicker: true,
        isTrustedSite: false,
        userFiltersAreEnabled: false,
    }), { zap: true, pick: false });
    assert.deepEqual(pageToolAvailability({
        canElementPicker: true,
        isTrustedSite: true,
        userFiltersAreEnabled: true,
    }), { zap: false, pick: false });
    assert.deepEqual(pageToolAvailability({
        canElementPicker: false,
        isTrustedSite: false,
        userFiltersAreEnabled: true,
    }), { zap: false, pick: false });
    assert.deepEqual(pageToolAvailability({
        rawURL: 'https://example.com/',
        pageStoreAvailable: true,
        isTrustedSite: false,
        userFiltersAreEnabled: true,
    }), { zap: true, pick: true });
});

test('element actions use the existing upstream launch message', () => {
    assert.deepEqual(elementToolRequest(42, true), {
        what: 'launchElementPicker',
        tabId: 42,
        zap: true,
    });
    assert.deepEqual(elementToolRequest(42, false), {
        what: 'launchElementPicker',
        tabId: 42,
        zap: false,
    });
});

test('logger shortcut uses the existing detached-window route and Shift-click flag', () => {
    assert.equal(loggerURL(42), 'logger-ui.html#_+42');
    assert.equal(loggerURL(42, true), 'logger-ui.html?filteriumInline=1#_+42');
    assert.equal(loggerURL(0), undefined);
    assert.deepEqual(loggerLaunchRequest(42, true), {
        what: 'gotoURL',
        details: {
            url: 'logger-ui.html#_+42',
            select: true,
            index: -1,
            shiftKey: true,
        },
    });
    assert.equal(loggerLaunchRequest(0), undefined);
});

test('popup size steps are bounded and move one level at a time', () => {
    assert.equal(nextPopupLevel(undefined, -1), 'small');
    assert.equal(nextPopupLevel('small', 1), 'medium');
    assert.equal(nextPopupLevel('medium', 1), 'large');
    assert.equal(nextPopupLevel('large', 1), 'large');
    assert.equal(nextPopupLevel('large', -1), 'medium');
    assert.equal(nextPopupLevel('medium', -1), 'small');
});

test('site switches and dynamic rule buttons use upstream popup messages', () => {
    const data = {
        tabId: 42,
        pageHostname: 'example.com',
        matrixIsDirty: true,
        hostnameDict: { 'cdn.example.com': { domain: 'example.com' } },
    };
    assert.deepEqual(hostnameSwitchRequest(data, 'no-popups', true, true), {
        what: 'toggleHostnameSwitch',
        name: 'no-popups',
        hostname: 'example.com',
        state: true,
        tabId: 42,
        persist: true,
    });
    assert.deepEqual(saveFirewallRulesRequest(data), {
        what: 'saveFirewallRules',
        srcHostname: 'example.com',
        desHostnames: data.hostnameDict,
    });
    assert.deepEqual(revertFirewallRulesRequest(data), {
        what: 'revertFirewallRules',
        srcHostname: 'example.com',
        desHostnames: data.hostnameDict,
        tabId: 42,
    });
    assert.equal(saveFirewallRulesRequest({ matrixIsDirty: false }), undefined);
    assert.equal(hostnameSwitchRequest({ tabId: 42 }, 'no-popups', true), undefined);
});

test('reload and issue report use real popup data', () => {
    const data = {
        tabId: 42,
        rawURL: 'https://example.com/path',
        isTrustedSite: false,
        pageCounts: { blocked: { any: 4 } },
        noPopups: false,
        hostnameDict: {
            'ads.example.net': {
                domain: 'example.net',
                counts: { blocked: { any: 4 } },
            },
        },
    };
    assert.deepEqual(reloadPageRequest(data, true), {
        what: 'reloadTab',
        tabId: 42,
        url: data.rawURL,
        select: false,
        bypassCache: true,
    });
    const report = issueReportRequest(data);
    assert.equal(report.what, 'launchReporter');
    assert.equal(report.tabId, 42);
    assert.equal(report.pageURL, data.rawURL);
    assert.equal(report.popupPanel.blocked, 4);
    assert.deepEqual(report.popupPanel.network, { 'example.net': 4 });
});

test('compact popup progressively reveals the original controls with readable short labels', async () => {
    const markup = await readFile(new URL('../src/popup-filterium.html', import.meta.url), 'utf8');
    const script = await readFile(new URL('../src/js/popup-filterium.js', import.meta.url), 'utf8');
    const css = await readFile(new URL('../src/css/filterium-popup.css', import.meta.url), 'utf8');

    for ( const id of [
        'popup-grow', 'popup-shrink', 'protection-toggle', 'global-protection-toggle',
        'zap-element', 'block-element', 'report-issue', 'logger-link', 'dashboard-link',
        'rules-link', 'no-popups', 'no-large-media', 'no-cosmetic-filtering',
        'no-remote-fonts', 'no-scripting', 'reload-current-page', 'save-rules',
        'revert-rules', 'use-classic',
    ] ) {
        if ( id.startsWith('no-') ) {
            assert.match(markup, new RegExp(`data-site-switch="${id}"`));
        } else {
            assert.match(markup, new RegExp(`id="${id}"`));
        }
    }
    assert.match(markup, /data-i18n-title=/);
    assert.match(markup, /aria-label=/);
    for ( const label of [ 'Zapper', 'Picker', 'Report', 'Logger', 'Dashboard', 'Rules', 'Help', 'Classic' ] ) {
        assert.ok(markup.includes(`data-i18n-fallback="${label}"`), `missing visible ${label} label`);
    }
    for ( const label of [ 'Pop-ups', 'Media', 'Cosmetic', 'Fonts', 'Scripts', 'Reload', 'Save rules', 'Revert' ] ) {
        assert.ok(markup.includes(`data-i18n-fallback="${label}"`), `missing expanded ${label} label`);
    }
    for ( const [, text] of markup.matchAll(/<[^>]*data-i18n-fallback="[^"]*"[^>]*>([^<]*)/g) ) {
        assert.ok(text === '_' || text.trim() === '', `localized markup must not duplicate fallback text: ${text}`);
    }
    assert.match(script, /elementToolRequest\(popupData\.tabId, zap\)/);
    assert.match(script, /hostnameSwitchRequest\(/);
    assert.match(script, /saveFirewallRulesRequest\(popupData\)/);
    assert.match(script, /revertFirewallRulesRequest\(popupData\)/);
    assert.match(script, /issueReportRequest\(popupData\)/);
    assert.match(script, /name: 'filteriumPopupLevel'/);
    assert.match(script, /#quick-links'\)\.hidden = data\.filteriumPopupShowQuickLinks === false/);
    assert.match(css, /width:\s*300px/);
    assert.match(css, /\.tool-label/);
    assert.match(css, /\.tool-description\s*\{\s*display:\s*none/);
    assert.match(css, /popup-level="medium"\] \.tool-description/);
    assert.equal((markup.match(/class="tool-description"/g) || []).length, 7);
    assert.match(css, /data-filterium-popup-level="medium"/);
    assert.match(css, /data-filterium-popup-level="large"/);
    assert.match(markup, /filteriumLoggerPopupHint/);
    assert.match(markup, /id="inline-logger-panel"/);
    assert.match(markup, /id="inline-logger-frame"/);
    assert.match(script, /document.documentElement.dataset.filteriumInlineLogger = 'true'/);
    assert.match(script, /inlineLoggerFrame.src = url/);
    assert.match(css, /grid-template-columns: 420px 360px/);
    assert.match(css, /inline-logger-panel/);
    assert.match(markup, /class="warning-message"(?![^>]*sr-only)/);
    assert.doesNotMatch(markup, /class="warning-message sr-only"/);
    assert.match(script, /const warningText = message\(/);
    assert.match(script, /qs\('\.warning-message'\)\.textContent = warningText/);
});
