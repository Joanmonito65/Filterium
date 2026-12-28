import {
    appearancePresetFor,
    normalizeAppearance,
    setupAppearanceControls,
} from '../src/js/filterium-appearance.js';
import { applyUiPreferences, normalizeUiPreferences } from '../src/js/filterium-ui-preferences.js';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('appearance values and mixed selections are normalized', () => {
    assert.equal(normalizeAppearance(null), 'modern');
    assert.equal(normalizeAppearance('classic'), 'classic');
    assert.equal(appearancePresetFor([]), 'mixed');
    assert.equal(appearancePresetFor(['modern', 'modern']), 'modern');
    assert.equal(appearancePresetFor(['classic', 'modern']), 'mixed');
    assert.equal(appearancePresetFor(['invalid']), 'mixed');
});

test('shared UI preferences normalize safely and apply only data attributes', () => {
    assert.deepEqual(normalizeUiPreferences({
        filteriumUiScale: 'large',
        filteriumCornerStyle: 'square',
        filteriumSurfaceStyle: 'flat',
        filteriumContrast: 'high',
    }), {
        filteriumUiScale: 'large',
        filteriumCornerStyle: 'square',
        filteriumSurfaceStyle: 'flat',
        filteriumContrast: 'high',
    });
    assert.deepEqual(normalizeUiPreferences({ filteriumUiScale: 'bad' }), {
        filteriumUiScale: 'standard',
        filteriumCornerStyle: 'rounded',
        filteriumSurfaceStyle: 'raised',
        filteriumContrast: 'standard',
    });
    const oldDocument = globalThis.document;
    globalThis.document = { documentElement: { dataset: {} } };
    assert.equal(applyUiPreferences({ filteriumCornerStyle: 'soft' }).filteriumCornerStyle, 'soft');
    assert.equal(globalThis.document.documentElement.dataset.filteriumCornerStyle, 'soft');
    if ( oldDocument === undefined ) { delete globalThis.document; }
    else { globalThis.document = oldDocument; }
});

test('preset changes only appearance controls and individual choices remain available', t => {
    class Control extends EventTarget {
        constructor(value, settingName) {
            super();
            this.value = value;
            this.dataset = settingName ? { settingName } : {};
        }
        change(value) {
            this.value = value;
            this.dispatchEvent(new Event('change'));
        }
    }
    const preset = new Control('mixed');
    const logger = new Control('modern');
    const dashboard = new Control('modern');
    const popup = new Control('modern', 'popupInterface');
    const settings = new Control('classic', 'filteriumSettingsDesign');
    const unrelated = new Control('unchanged', 'unrelatedSetting');
    const values = new Map();
    const oldDocument = globalThis.document;
    const oldStorage = globalThis.localStorage;
    globalThis.document = {
        getElementById: id => ({
            'filterium-appearance-preset': preset,
            'filterium-logger-design': logger,
            'filterium-dashboard-shell-design': dashboard,
        })[id],
        querySelectorAll: () => [popup, settings, unrelated],
    };
    globalThis.localStorage = {
        getItem: key => values.get(key) ?? null,
        setItem: (key, value) => values.set(key, value),
    };
    t.after(() => {
        if ( oldDocument === undefined ) { delete globalThis.document; }
        else { globalThis.document = oldDocument; }
        if ( oldStorage === undefined ) { delete globalThis.localStorage; }
        else { globalThis.localStorage = oldStorage; }
    });
    let pageChanges = 0;
    popup.addEventListener('change', () => { pageChanges++; });
    setupAppearanceControls();
    assert.equal(preset.value, 'mixed');
    preset.change('classic');
    assert.equal(popup.value, 'classic');
    assert.equal(settings.value, 'classic');
    assert.equal(logger.value, 'classic');
    assert.equal(dashboard.value, 'classic');
    assert.equal(unrelated.value, 'unchanged');
    assert.equal(values.get('filterium.appearance.logger.v1'), 'classic');
    assert.equal(pageChanges, 1);
    popup.change('modern');
    assert.equal(preset.value, 'mixed');
    logger.change('modern');
    assert.equal(values.get('filterium.appearance.logger.v1'), 'modern');
    preset.change('modern');
    assert.equal(preset.value, 'modern');
});

test('appearance controls and stylesheet are wired into their pages', async () => {
    const settings = await readFile(new URL('../src/settings.html', import.meta.url), 'utf8');
    const logger = await readFile(new URL('../src/logger-ui.html', import.meta.url), 'utf8');
    const loggerScript = await readFile(new URL('../src/js/logger-ui.js', import.meta.url), 'utf8');
    const settingsScript = await readFile(new URL('../src/js/settings.js', import.meta.url), 'utf8');
    assert.match(settings, /id="filterium-appearance-preset"/);
    assert.match(settings, /id="filterium-logger-design"/);
    assert.match(settings, /id="filterium-dashboard-shell-design"/);
    assert.match(settingsScript, /setupAppearanceControls\(\)/);
    assert.match(logger, /css\/filterium-logger-appearance\.css/);
    assert.match(logger, /js\/filterium-appearance\.js/);
    assert.match(logger, /id="filteriumLoggerDesign"/);
    assert.match(loggerScript, /filteriumLoggerDesignKey/);
    assert.match(settings, /data-setting-name="filteriumUiScale"/);
    assert.match(settings, /data-setting-name="filteriumCornerStyle"/);
    assert.match(settings, /data-setting-name="filteriumSurfaceStyle"/);
    assert.match(settings, /data-setting-name="filteriumContrast"/);
});
