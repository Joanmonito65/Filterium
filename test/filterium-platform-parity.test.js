import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const readJSON = async relativePath => JSON.parse(
    await readFile(path.join(root, relativePath), 'utf8')
);

const keysForFilterCatalog = assets => Object.keys(assets)
    .filter(key => key !== 'assets.json' && assets[key]?.content === 'filters')
    .sort();

test('Chromium and Firefox share the complete packaged filter catalog', async () => {
    const sourceAssets = await readJSON('assets/assets.json');
    const sourceKeys = keysForFilterCatalog(sourceAssets);

    assert.ok(sourceKeys.length >= 70, `expected full shared catalog, found ${sourceKeys.length}`);
    for ( const key of [
        'ublock-filters',
        'ublock-badware',
        'ublock-privacy',
        'ublock-quick-fixes',
        'ublock-unbreak',
        'easylist',
        'easyprivacy',
        'urlhaus-1',
    ] ) {
        assert.ok(sourceKeys.includes(key), `missing required shared filter list: ${key}`);
    }

    for ( const buildName of [ 'Filterium.chromium', 'Filterium.firefox' ] ) {
        const catalogPath = path.join(root, 'dist', 'build', buildName, 'assets', 'assets.json');
        if ( existsSync(catalogPath) === false ) { continue; }
        const packagedAssets = JSON.parse(await readFile(catalogPath, 'utf8'));
        assert.deepEqual(
            keysForFilterCatalog(packagedAssets),
            sourceKeys,
            `${buildName} must package the same shared filter catalog`
        );
    }
});

test('platform manifests expose supported parity without crossing API boundaries', async () => {
    const chromium = await readJSON('platform/chromium/manifest.json');
    const firefox = await readJSON('platform/firefox/manifest.json');
    const chromiumPermissions = new Set(chromium.permissions);
    const firefoxPermissions = new Set(firefox.permissions);

    assert.equal(chromium.manifest_version, 2);
    assert.equal(firefox.manifest_version, 2);
    for ( const permission of [ 'dns', 'menus', 'publicSuffix' ] ) {
        assert.equal(chromiumPermissions.has(permission), false,
            `Chromium must not request Firefox-only permission ${permission}`);
        assert.equal(firefoxPermissions.has(permission), true,
            `Firefox must retain upstream permission ${permission}`);
    }
    for ( const command of [
        'open-dashboard',
        'open-statistics',
        'toggle-site-protection',
        'launch-logger',
        'launch-element-picker',
        'launch-element-zapper',
    ] ) {
        assert.ok(chromium.commands?.[command], `Chromium missing supported command ${command}`);
        assert.ok(firefox.commands?.[command], `Firefox missing supported command ${command}`);
    }
});

test('logger keeps the modern/classic appearance switch in the shared UI', async () => {
    const markup = await readFile(path.join(root, 'src', 'logger-ui.html'), 'utf8');
    const appearance = await readFile(
        path.join(root, 'src', 'css', 'filterium-logger-appearance.css'),
        'utf8'
    );
    assert.match(markup, /id="filteriumLoggerDesign"/);
    assert.match(markup, /value="modern"/);
    assert.match(markup, /value="classic"/);
    assert.match(appearance, /data-filterium-logger-design="modern"/);
});
