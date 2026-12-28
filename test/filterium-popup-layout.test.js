import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('expanded popup uses the two-column layout without a height breakpoint', async () => {
    const css = await readFile(new URL('../src/css/filterium-popup.css', import.meta.url), 'utf8');
    const markup = await readFile(new URL('../src/popup-filterium.html', import.meta.url), 'utf8');
    assert.match(css, /:root\[data-filterium-popup-level="large"\] \{ width: 600px; \}/);
    const layout = css.slice(css.indexOf('/* Chromium sizes action popups'));
    assert.match(layout, /^\/\*[\s\S]*?\*\/\s*:root\[data-filterium-popup-level="large"\] \.popup-shell \{\s*display: grid;/);
    assert.match(layout, /\.popup-overview \{ grid-column: 1; \}/);
    assert.match(layout, /\.popup-tools \{\s*grid-column: 2;/);
    assert.match(markup, /class="popup-overview"/);
    assert.match(markup, /class="popup-tools"/);
});
