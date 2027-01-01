globalThis.filteriumBuildVersion = (() => {
    try {
        const manifest = globalThis.browser?.runtime?.getManifest?.();
        return manifest?.version_name || manifest?.version || '';
    } catch {
        return '';
    }
})();
