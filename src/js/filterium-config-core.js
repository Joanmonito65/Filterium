/*******************************************************************************

    Pure helpers for Filterium configuration backup and restore.

*******************************************************************************/

export const categoryFields = {
    settings: [ 'userSettings' ],
    filterLists: [ 'selectedFilterLists' ],
    myFilters: [ 'userFilters' ],
    rules: [
        'dynamicFilteringString',
        'urlFilteringString',
        'hostnameSwitchesString',
    ],
    trustedSites: [ 'whitelist' ],
    advancedSettings: [ 'hiddenSettings' ],
};

export function selectedListsFrom(data) {
    if ( Array.isArray(data.selectedFilterLists) ) {
        return data.selectedFilterLists.filter(value => typeof value === 'string');
    }
    const legacy = data.filterLists;
    if ( legacy instanceof Object === false || Array.isArray(legacy) ) {
        return undefined;
    }
    return Object.entries(legacy)
        .filter(([, value]) => value === true || value === 'on' || (
            value instanceof Object &&
            (value.selected === true || value.off === false)
        ))
        .map(([key]) => key);
}

export function availableCategories(data) {
    const result = new Set();
    if ( data.userSettings instanceof Object && Array.isArray(data.userSettings) === false ) {
        result.add('settings');
    }
    if ( selectedListsFrom(data) !== undefined ) {
        result.add('filterLists');
    }
    if ( typeof data.userFilters === 'string' || Array.isArray(data.userFilters) ) {
        result.add('myFilters');
    }
    if (
        typeof data.dynamicFilteringString === 'string' ||
        typeof data.urlFilteringString === 'string' ||
        typeof data.hostnameSwitchesString === 'string'
    ) {
        result.add('rules');
    }
    if ( Array.isArray(data.whitelist) || typeof data.netWhitelist === 'string' ) {
        result.add('trustedSites');
    }
    if (
        data.hiddenSettings instanceof Object && Array.isArray(data.hiddenSettings) === false ||
        typeof data.hiddenSettingsString === 'string'
    ) {
        result.add('advancedSettings');
    }
    return result;
}

export function normalizeImport(value) {
    if ( value instanceof Object === false || Array.isArray(value) ) {
        throw new Error('The selected file does not contain a configuration object.');
    }
    const isFilterium = value.filteriumBackup instanceof Object;
    const data = isFilterium ? value.userData : value;
    if ( data instanceof Object === false || Array.isArray(data) ) {
        throw new Error('The selected file does not contain valid configuration data.');
    }
    if ( isFilterium && value.filteriumBackup.formatVersion !== 1 ) {
        throw new Error('This Filterium backup format version is not supported.');
    }
    const available = availableCategories(data);
    if ( isFilterium ) {
        const declared = value.filteriumBackup.categories;
        if ( Array.isArray(declared) === false ) {
            throw new Error('The backup is missing its category information.');
        }
        for ( const category of Array.from(available) ) {
            if ( declared.includes(category) === false ) {
                available.delete(category);
            }
        }
    }
    if ( available.size === 0 ) {
        throw new Error('No supported settings or rules were found in the selected file.');
    }
    return { data, available };
}

export function mergeSelectedCategories(current, incoming, selected) {
    const merged = structuredClone(current);
    for ( const category of selected ) {
        if ( category === 'settings' ) {
            merged.userSettings = {
                ...current.userSettings,
                ...incoming.userSettings,
            };
        } else if ( category === 'filterLists' ) {
            merged.selectedFilterLists = selectedListsFrom(incoming) || [];
        } else if ( category === 'myFilters' ) {
            merged.userFilters = incoming.userFilters;
        } else if ( category === 'rules' ) {
            for ( const field of categoryFields.rules ) {
                if ( typeof incoming[field] === 'string' ) {
                    merged[field] = incoming[field];
                }
            }
        } else if ( category === 'trustedSites' ) {
            merged.whitelist = Array.isArray(incoming.whitelist)
                ? incoming.whitelist
                : String(incoming.netWhitelist || '').split('\n').filter(Boolean);
        } else if ( category === 'advancedSettings' ) {
            if ( incoming.hiddenSettings instanceof Object ) {
                merged.hiddenSettings = incoming.hiddenSettings;
                delete merged.hiddenSettingsString;
            } else {
                delete merged.hiddenSettings;
                merged.hiddenSettingsString = incoming.hiddenSettingsString;
            }
        }
    }
    return merged;
}
