import {
    hasRequiredUpstreamFilterLists,
    requiredUpstreamFilterListKeys,
    shouldRecoverDefaultFilterSelection,
} from '../src/js/filterium-filter-list-state.js';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('packaged uBO catalog includes all required core lists and default subscriptions', async () => {
    const assets = JSON.parse(
        await readFile(path.join(root, 'assets', 'assets.json'), 'utf8')
    );
    const filterLists = Object.entries(assets)
        .filter(([ key, entry ]) => key !== 'assets.json' && entry.content === 'filters');
    const defaultLists = filterLists
        .filter(([, entry ]) => entry.off !== true);

    assert.equal(hasRequiredUpstreamFilterLists(assets), true);
    assert.deepEqual(
        requiredUpstreamFilterListKeys.filter(key => assets[key]?.content !== 'filters'),
        []
    );
    assert.ok(filterLists.length >= 70, `expected full uBO catalog, found ${filterLists.length}`);
    assert.ok(defaultLists.length >= 9, `expected uBO defaults, found ${defaultLists.length}`);
    assert.equal(assets['filterium-ai-interface']?.content, 'filters');
    assert.equal(assets['filterium-ai-interface']?.off, true);
});

test('empty selection is recovered only when the saved catalog is incomplete', () => {
    const incomplete = {
        'ublock-filters': { content: 'filters' },
        'filterium-ai-interface': { content: 'filters' },
    };
    const complete = Object.fromEntries(
        requiredUpstreamFilterListKeys.map(key => [ key, { content: 'filters' } ])
    );

    assert.equal(shouldRecoverDefaultFilterSelection([], incomplete), true);
    assert.equal(shouldRecoverDefaultFilterSelection([], complete), false);
    assert.equal(shouldRecoverDefaultFilterSelection(['ublock-filters'], incomplete), false);
});
