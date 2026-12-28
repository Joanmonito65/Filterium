import assert from 'node:assert/strict';

const { test } = await import('node:test');
const {
    mergeSelectedCategories,
    normalizeImport,
    selectedListsFrom,
} = await import('../src/js/filterium-config-core.js');

test('settings-only Filterium backups expose only their declared category', () => {
    const source = {
        filteriumBackup: {
            formatVersion: 1,
            categories: [ 'settings' ],
        },
        userData: {
            userSettings: { filteriumDensity: 'comfortable' },
            userFilters: [ '||example.test^' ],
        },
    };

    const normalized = normalizeImport(source);
    assert.deepEqual(Array.from(normalized.available), [ 'settings' ]);
    assert.deepEqual(normalized.data.userSettings, {
        filteriumDensity: 'comfortable',
    });
});

test('partial restore merges selected settings and preserves all other current categories', () => {
    const current = {
        userSettings: {
            filteriumDensity: 'compact',
            uiTheme: 'dark',
        },
        selectedFilterLists: [ 'easylist' ],
        userFilters: [ '||kept.example^' ],
        whitelist: [ 'kept.example' ],
    };
    const incoming = {
        userSettings: { filteriumDensity: 'comfortable' },
        selectedFilterLists: [ 'privacy' ],
        userFilters: [ '||not-imported.example^' ],
        whitelist: [ 'not-imported.example' ],
    };

    const restored = mergeSelectedCategories(current, incoming, [ 'settings' ]);
    assert.deepEqual(restored.userSettings, {
        filteriumDensity: 'comfortable',
        uiTheme: 'dark',
    });
    assert.deepEqual(restored.selectedFilterLists, [ 'easylist' ]);
    assert.deepEqual(restored.userFilters, [ '||kept.example^' ]);
    assert.deepEqual(restored.whitelist, [ 'kept.example' ]);
    assert.deepEqual(current.userSettings, {
        filteriumDensity: 'compact',
        uiTheme: 'dark',
    });
});

test('legacy list selections are read without treating disabled lists as enabled', () => {
    assert.deepEqual(selectedListsFrom({
        filterLists: {
            enabledBoolean: true,
            enabledString: 'on',
            enabledObject: { selected: true },
            disabledObject: { off: true },
        },
    }), [ 'enabledBoolean', 'enabledString', 'enabledObject' ]);
});

test('unsupported, untyped, and categoryless backups are rejected', () => {
    assert.throws(
        () => normalizeImport({ filteriumBackup: { formatVersion: 2 }, userData: {} }),
        /format version is not supported/
    );
    assert.throws(
        () => normalizeImport({ filteriumBackup: { formatVersion: 1 }, userData: { userSettings: {} } }),
        /category information/
    );
    assert.throws(() => normalizeImport({ userData: {} }), /No supported settings or rules/);
});
