// Shared visual preferences for Filterium-owned interfaces. These values only
// change presentation; they never change filtering, rules, lists, or storage.
const defaults = {
    filteriumUiScale: 'standard',
    filteriumCornerStyle: 'rounded',
    filteriumSurfaceStyle: 'raised',
    filteriumContrast: 'standard',
};

const choices = {
    filteriumUiScale: new Set([ 'compact', 'standard', 'large' ]),
    filteriumCornerStyle: new Set([ 'rounded', 'soft', 'square' ]),
    filteriumSurfaceStyle: new Set([ 'raised', 'flat', 'solid' ]),
    filteriumContrast: new Set([ 'standard', 'high' ]),
};

export function normalizeUiPreferences(settings = {}) {
    const result = {};
    for ( const [ key, fallback ] of Object.entries(defaults) ) {
        const value = settings[key];
        result[key] = choices[key].has(value) ? value : fallback;
    }
    return result;
}

export function applyUiPreferences(settings = {}) {
    const values = normalizeUiPreferences(settings);
    if ( typeof document === 'undefined' || !document.documentElement ) {
        return values;
    }
    const root = document.documentElement;
    root.dataset.filteriumUiScale = values.filteriumUiScale;
    root.dataset.filteriumCornerStyle = values.filteriumCornerStyle;
    root.dataset.filteriumSurfaceStyle = values.filteriumSurfaceStyle;
    root.dataset.filteriumContrast = values.filteriumContrast;
    return values;
}
