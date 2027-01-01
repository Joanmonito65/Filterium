/*******************************************************************************

    Filterium-specific filter-list recovery helpers.

    This file is part of Filterium, an independent fork of uBlock Origin.
    Original uBlock Origin copyright and licensing notices are preserved in
    the surrounding project.

*******************************************************************************/

export const requiredUpstreamFilterListKeys = Object.freeze([
    'ublock-filters',
    'ublock-badware',
    'ublock-privacy',
    'ublock-unbreak',
    'ublock-quick-fixes',
]);

export function hasRequiredUpstreamFilterLists(registry) {
    if ( registry instanceof Object === false ) { return false; }
    return requiredUpstreamFilterListKeys.every(key =>
        registry[key]?.content === 'filters'
    );
}

export function shouldRecoverDefaultFilterSelection(selection, availableLists) {
    return Array.isArray(selection) && selection.length === 0 &&
        hasRequiredUpstreamFilterLists(availableLists) === false;
}
