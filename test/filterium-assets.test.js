import assert from 'node:assert/strict';

const { test } = await import('node:test');
const { readFile } = await import('node:fs/promises');
const { filteriumAssetSources } = await import('../src/js/filterium-assets.js');

test('Filterium optional list metadata matches the packaged asset index and stays disabled by default', async () => {
    const assetIndex = JSON.parse(await readFile(
        new URL('../assets/assets.json', import.meta.url),
        'utf8'
    ));
    const key = 'filterium-ai-interface';
    const runtimeSource = filteriumAssetSources[key];
    const packagedSource = assetIndex[key];

    assert.ok(runtimeSource);
    assert.ok(packagedSource);
    assert.equal(runtimeSource.off, true);

    for ( const field of [
        'content',
        'contentURL',
        'description',
        'filteriumNotice',
        'group',
        'license',
        'licenseURL',
        'supportURL',
        'tags',
        'title',
    ] ) {
        assert.deepEqual(runtimeSource[field], packagedSource[field], field);
    }
});
