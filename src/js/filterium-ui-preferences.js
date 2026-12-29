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

const customCssLimit = 16384;
const unsafeCssPattern = /@import\b|url\s*\(|image-set\s*\(|https?:|ftp:|\/\/|\\|expression\s*\(|-moz-binding\b|(?:^|[;{])\s*behavior\s*:/i;

const surfaceByPage = {
    'about.html': 'about',
    'advanced-settings.html': 'advanced-settings',
    'asset-viewer.html': 'asset-viewer',
    'code-viewer.html': 'code-viewer',
    'compatibility.html': 'compatibility',
    'dashboard.html': 'dashboard',
    'devtools.html': 'devtools',
    'dyna-rules.html': 'rules',
    'document-blocked.html': 'blocked-page',
    'logger-ui.html': 'logger',
    'no-dashboard.html': 'no-dashboard',
    'popup-fenix.html': 'popup',
    'popup-filterium.html': 'popup',
    'settings.html': 'settings',
    'statistics.html': 'statistics',
    'support.html': 'support',
    '1p-filters.html': 'my-filters',
    '3p-filters.html': 'filter-lists',
    'whitelist.html': 'trusted-sites',
};

export function validateCustomUiCss(value) {
    if ( typeof value !== 'string' ) {
        return { valid: false, reason: 'type' };
    }
    if ( value.length > customCssLimit ) {
        return { valid: false, reason: 'length' };
    }
    const normalized = value.replace(/\r\n?/g, '\n');
    const inspected = normalized.replace(/\/\*[\s\S]*?(?:\*\/|$)/g, '');
    if ( unsafeCssPattern.test(inspected) ) {
        return { valid: false, reason: 'network' };
    }
    return { valid: true, value: normalized };
}

export function applyCustomUiCss(value) {
    const result = validateCustomUiCss(value);
    if ( result.valid === false || typeof document === 'undefined' ||
         !document.documentElement ) {
        return result;
    }

    const root = document.documentElement;
    const filename = globalThis.location?.pathname?.split('/').pop()?.toLowerCase();
    root.dataset.filteriumUiSurface = surfaceByPage[filename] || 'dashboard';

    let style = document.getElementById('filterium-custom-ui-css');
    if ( result.value.trim() === '' ) {
        style?.remove();
        return result;
    }
    if ( style === null ) {
        style = document.createElement('style');
        style.id = 'filterium-custom-ui-css';
        style.dataset.filteriumCustom = 'true';
        (document.head || root).append(style);
    }
    style.textContent = result.value;
    return result;
}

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
    if ( typeof settings.filteriumCustomCSS === 'string' ) {
        applyCustomUiCss(settings.filteriumCustomCSS);
    } else {
        const filename = globalThis.location?.pathname?.split('/').pop()?.toLowerCase();
        root.dataset.filteriumUiSurface = surfaceByPage[filename] || 'dashboard';
    }
    return values;
}
