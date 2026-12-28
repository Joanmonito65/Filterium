import assert from 'node:assert/strict';

const { test } = await import('node:test');
const { readFile } = await import('node:fs/promises');
const {
    elementToolRequest,
    loggerLaunchRequest,
    pageToolAvailability,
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
    assert.deepEqual(pageToolAvailability({
        rawURL: 'https://example.com/',
        pageStoreAvailable: true,
        canElementPicker: false,
        isTrustedSite: false,
        userFiltersAreEnabled: true,
    }), { zap: false, pick: false });
});

test('modern popup uses the existing upstream launch message for both tools', () => {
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

test('modern logger shortcut uses the upstream detached-window routing', () => {
    assert.deepEqual(loggerLaunchRequest(42, false), {
        what: 'gotoURL',
        details: {
            url: 'logger-ui.html#_+42',
            select: true,
            index: -1,
            shiftKey: false,
        },
    });
    assert.equal(loggerLaunchRequest(0), undefined);
});

test('modern popup has accessible page-tools menu and both actions', async () => {
    const markup = await readFile(new URL('../src/popup-filterium.html', import.meta.url), 'utf8');
    const script = await readFile(new URL('../src/js/popup-filterium.js', import.meta.url), 'utf8');

    for ( const id of [ 'page-tools-toggle', 'page-tools-panel', 'zap-element', 'block-element' ] ) {
        assert.match(markup, new RegExp(`id="${id}"`));
    }
    assert.match(markup, /aria-controls="page-tools-panel"/);
    assert.match(script, /elementToolRequest\(popupData\.tabId, zap\)/);
    assert.match(script, /pageToolsToggle\.hidden = !pageTools\.zap/);
    assert.match(script, /loggerLaunchRequest\(Number\(popupData\.tabId\), ev\.shiftKey\)/);
    assert.match(script, /pageToolsPanel\.hidden = !open/);
});
