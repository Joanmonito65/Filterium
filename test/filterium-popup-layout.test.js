import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('expanded popup stays vertical and supports an adjacent inline logger', async () => {
    const css = await readFile(new URL('../src/css/filterium-popup.css', import.meta.url), 'utf8');
    const markup = await readFile(new URL('../src/popup-filterium.html', import.meta.url), 'utf8');
    assert.match(css, /:root\[data-filterium-popup-level="large"\] \{ width: 360px; \}/);
    const layout = css.slice(css.indexOf('/* Keep the largest popup vertical'));
    assert.match(layout, /:root\[data-filterium-popup-level="large"\] \.popup-shell \{\s*display: block;/);
    assert.match(layout, /:root\[data-filterium-inline-logger="true"\] \{ width: 780px; \}/);
    assert.match(layout, /grid-template-columns: 420px 360px/);
    assert.match(markup, /class="popup-overview"/);
    assert.match(markup, /class="popup-tools"/);
    assert.match(markup, /id="inline-logger-panel"/);
    assert.match(markup, /id="inline-logger-frame"/);
    assert.match(markup, /id="filterium-version"/);
    assert.match(markup, /id="site-detail"/);
    assert.match(css, /\.brand-version\s*\{/);
    assert.match(css, /:root\[data-filterium-popup-level="large"\] \.site-detail/);
});

test('large popup uses a compact short-viewport layout without removing button labels', async () => {
    const css = await readFile(new URL('../src/css/filterium-popup.css', import.meta.url), 'utf8');
    const markup = await readFile(new URL('../src/popup-filterium.html', import.meta.url), 'utf8');
    assert.match(css, /@media \(max-height: 640px\)/);
    assert.doesNotMatch(css, /:root\[data-filterium-popup-level="large"\]\s+\.tool-description\s*\{\s*display:\s*none;/);
    assert.match(css, /:root\[data-filterium-popup-level="large"\] \.popup-tools \.action-grid \{ margin-top: 4px; \}/);
    assert.match(css, /:root\[data-filterium-popup-level="large"\] \.site-switch-grid \{ gap: 3px; margin-top: 4px; \}/);
    assert.match(markup, /id="dashboard-link"[^>]*data-i18n-title-fallback="Open the dashboard"/);
    assert.match(markup, /id="logger-link"[^>]*aria-label="Logger"/);
    assert.match(markup, /id="site-switches"[^>]*data-popup-level="large"/);
});

test('expanded tool cards constrain descriptions to their available width', async () => {
    const css = await readFile(new URL('../src/css/filterium-popup.css', import.meta.url), 'utf8');
    assert.match(css, /:root\[data-filterium-popup-level="large"\] \.tool-copy\s*\{[\s\S]*?flex: 1 1 auto;[\s\S]*?min-width: 0;/);
    assert.match(css, /:root\[data-filterium-popup-level="large"\] \.tool-description\s*\{[\s\S]*?overflow: hidden;[\s\S]*?text-overflow: ellipsis;[\s\S]*?white-space: nowrap;/);
});
