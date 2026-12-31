import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('Firefox opens the shared popup router and defaults to Filterium Modern', async () => {
    const [ manifestText, router, background ] = await Promise.all([
        readFile(path.join(root, 'platform/firefox/manifest.json'), 'utf8'),
        readFile(path.join(root, 'src/js/popup-router.js'), 'utf8'),
        readFile(path.join(root, 'src/js/background.js'), 'utf8'),
    ]);
    const manifest = JSON.parse(manifestText);

    assert.equal(manifest.browser_action.default_popup, 'popup-router.html');
    assert.match(router, /popupData\?\.popupInterface === 'classic'/);
    assert.match(router, /: 'popup-filterium\.html'/);
    assert.match(background, /popupInterface: 'modern'/);
});
