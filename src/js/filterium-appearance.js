// Appearance preferences only. Filtering and logger data are unaffected.
const surfaceKeys = {
    logger: 'filterium.appearance.logger.v1',
    dashboard: 'filterium.appearance.dashboard.v1',
};
const surfaceControls = {
    logger: 'filterium-logger-design',
    dashboard: 'filterium-dashboard-shell-design',
};
const pageSettings = new Set([
    'popupInterface',
    'filteriumSettingsDesign',
    'filteriumDesignFilterLists',
    'filteriumDesignMyFilters',
    'filteriumDesignRules',
    'filteriumDesignTrustedSites',
    'filteriumDesignSupport',
    'filteriumDesignAbout',
    'filteriumDesignStatistics',
]);

export function normalizeAppearance(value) {
    return value === 'classic' ? 'classic' : 'modern';
}

export function appearancePresetFor(values) {
    if ( values.length === 0 ) { return 'mixed'; }
    const first = values[0];
    if ( first !== 'modern' && first !== 'classic' ) { return 'mixed'; }
    return values.every(value => value === first) ? first : 'mixed';
}

const fallbackAppearances = { logger: 'modern', dashboard: 'modern' };

function readSurfaceAppearance(surface) {
    try {
        return normalizeAppearance(localStorage.getItem(surfaceKeys[surface]));
    } catch {
        return fallbackAppearances[surface];
    }
}

function writeSurfaceAppearance(surface, value) {
    fallbackAppearances[surface] = normalizeAppearance(value);
    try {
        localStorage.setItem(surfaceKeys[surface], fallbackAppearances[surface]);
    } catch {
        // The current view can still use the selected appearance.
    }
}

function applySurfaceAppearance(surface) {
    const key = surface === 'logger' ? 'filteriumLoggerDesign' : 'filteriumDashboardShell';
    document.documentElement.dataset[key] = readSurfaceAppearance(surface);
}

export function setupAppearanceControls() {
    const preset = document.getElementById('filterium-appearance-preset');
    const surfaces = Object.fromEntries(Object.entries(surfaceControls)
        .map(([surface, id]) => [surface, document.getElementById(id)]));
    if ( !preset || Object.values(surfaces).some(control => !control) ||
        preset.dataset.initialized === 'true' ) { return; }
    preset.dataset.initialized = 'true';
    const pages = Array.from(document.querySelectorAll('select[data-setting-name]'))
        .filter(select => pageSettings.has(select.dataset.settingName));
    for ( const [surface, control] of Object.entries(surfaces) ) {
        control.value = readSurfaceAppearance(surface);
    }
    const refresh = () => {
        preset.value = appearancePresetFor([
            ...pages.map(select => select.value),
            ...Object.values(surfaces).map(control => control.value),
        ]);
    };
    for ( const select of pages ) {
        select.addEventListener('change', refresh);
    }
    for ( const [surface, control] of Object.entries(surfaces) ) {
        control.addEventListener('change', () => {
            writeSurfaceAppearance(surface, control.value);
            refresh();
        });
    }
    if ( typeof window !== 'undefined' ) {
        window.addEventListener('storage', event => {
            for ( const [surface, control] of Object.entries(surfaces) ) {
                if ( event.key === surfaceKeys[surface] || event.key === null ) {
                    control.value = readSurfaceAppearance(surface);
                }
            }
            refresh();
        });
    }
    preset.addEventListener('change', () => {
        const value = preset.value;
        if ( value !== 'modern' && value !== 'classic' ) { return; }
        for ( const select of pages ) {
            if ( select.value === value ) { continue; }
            select.value = value;
            select.dispatchEvent(new Event('change', { bubbles: true }));
        }
        for ( const [surface, control] of Object.entries(surfaces) ) {
            control.value = value;
            writeSurfaceAppearance(surface, value);
        }
        refresh();
    });
    refresh();
}

if ( typeof document !== 'undefined' ) {
    const surfaceLink = document.querySelector('link[data-filterium-appearance-surface]');
    const surface = surfaceLink?.dataset.filteriumAppearanceSurface;
    if ( Object.hasOwn(surfaceKeys, surface) ) {
        applySurfaceAppearance(surface);
        window.addEventListener('storage', event => {
            if ( event.key === surfaceKeys[surface] || event.key === null ) {
                applySurfaceAppearance(surface);
            }
        });
    }
}
