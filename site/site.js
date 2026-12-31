const themeToggle = document.querySelector('[data-theme-toggle]');
const storedTheme = (() => {
    try {
        return localStorage.getItem('filterium-site-theme');
    } catch {
        return null;
    }
})();

const preferredTheme = storedTheme === 'light' || storedTheme === 'dark'
    ? storedTheme
    : (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');

function setTheme(theme, save = true) {
    document.documentElement.dataset.theme = theme;
    if (themeToggle) {
        themeToggle.textContent = theme === 'dark' ? 'Light theme' : 'Dark theme';
        themeToggle.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
    }
    if (save) {
        try {
            localStorage.setItem('filterium-site-theme', theme);
        } catch {
            // The theme still changes for this page view if storage is unavailable.
        }
    }
}

setTheme(preferredTheme, false);
themeToggle?.addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});

const browserPicker = document.querySelector('#browser-select');
const browserGuidance = document.querySelector('#browser-guidance');
const browserSearch = document.querySelector('#browser-search');
const browserDirectoryCount = document.querySelector('#browser-directory-count');
const browserNoResults = document.querySelector('#browser-no-results');
const browserStatusFilter = document.querySelector('#browser-status-filter');
const devicePicker = document.querySelector('#device-select');
const deviceCards = [...document.querySelectorAll('[data-device-family]')];
const deviceEmpty = document.querySelector('#device-empty');
const browserCards = [...document.querySelectorAll('[data-browser-card]')];
const browserGroups = [...document.querySelectorAll('[data-browser-group]')];
const browserLogoFiles = {
    brave: 'brave.png', helium: 'helium.svg', chrome: 'chrome.svg', edge: 'edge.svg',
    opera: 'opera.svg', 'opera-gx': 'opera-gx.svg', vivaldi: 'vivaldi.svg', chromium: 'chromium.png',
    ungoogled: 'chromium.png', thorium: 'thorium.ico', arc: 'arc.png', yandex: 'yandex.ico',
    whale: 'whale.png', comet: 'perplexity.png', avast: 'avast.ico', epic: 'epic.png',
    slimjet: 'slimjet.ico', iron: 'iron.ico', coccoc: 'coccoc.ico', maxthon: 'maxthon.ico',
    polypane: 'polypane.png', 'other-chromium': 'browser-generic.svg', firefox: 'firefox.png',
    'firefox-developer': 'firefox-developer.png', librewolf: 'librewolf.svg', waterfox: 'waterfox.png',
    floorp: 'floorp.svg', zen: 'zen.svg', tor: 'tor.svg', mullvad: 'mullvad.svg',
    'pale-moon': 'pale.ico', safari: 'safari.svg', 'orion-mac': 'orion.png',
    'duckduckgo-mac': 'duckduckgo.png', 'other-desktop': 'browser-generic.svg',
    'firefox-android': 'firefox.png', 'vivaldi-android': 'vivaldi.svg', kiwi: 'kiwi.svg',
    'brave-android': 'brave.png', 'chrome-android': 'chrome.svg', 'edge-android': 'edge.svg',
    samsung: 'samsung.png', 'opera-android': 'opera.svg', 'yandex-android': 'yandex.ico',
    'duckduckgo-android': 'duckduckgo.png', cromite: 'cromite.svg', lemur: 'lemur.jpg',
    mises: 'mises.png', 'comet-android': 'perplexity.png', 'android-other': 'browser-generic.svg',
    'ios-safari': 'safari.svg', 'orion-ios': 'orion.png', 'ios-chrome': 'chrome.svg',
    'ios-firefox': 'firefox.png', 'ios-brave': 'brave.png', 'ios-edge': 'edge.svg',
    'ios-duckduckgo': 'duckduckgo.png', 'ios-vivaldi': 'vivaldi.svg', 'ios-opera': 'opera.svg',
    'ios-comet': 'perplexity.png', 'ios-other': 'browser-generic.svg'
};
const adaptiveLogoFiles = new Set([
    'apple.svg', 'browser-generic.svg', 'chromeos.svg', 'edge.svg', 'linux.svg',
    'mullvad.svg', 'opera.svg', 'windows.svg'
]);
const lightTileLogoFiles = new Set(['tor.svg']);

const mv2Research = {
    brave: { state: 'limited', label: 'Limited support', text: 'Brave says it continues MV2 support for selected extensions. Filterium’s local Chromium build has been tested in Brave on this computer, but the vendor statement does not guarantee every extension or every Brave build.', href: 'https://brave.com/blog/brave-shields-manifest-v3/', source: 'Brave MV2 policy' },
    helium: { state: 'yes', label: 'Works in this test', text: 'Filterium 1.3.2x1.78.2 is enabled in Helium on this computer. Its popup and inline logger worked after reloading a page. Helium builds can change, so this verifies only the installed build tested here.', href: 'https://github.com/imputnet/helium/blob/main/patches/ungoogled-chromium/extensions-manifestv2.patch', source: 'Helium MV2 patch' },
    chrome: { state: 'no', label: 'No in current Chrome', text: 'Google says Chrome 139 and later do not run MV2 extensions; Chrome 138 was the final supported version. Filterium does not recommend using an outdated browser.', href: 'https://developer.chrome.com/docs/extensions/develop/migrate/mv2-deprecation-timeline', source: 'Chrome timeline' },
    edge: { state: 'no', label: 'No for consumers', text: 'Microsoft says consumer Edge stopped allowing users to re-enable MV2 in November 2026. Enterprise timing is separate.', href: 'https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/manifest-v3', source: 'Microsoft Edge timeline' },
    opera: { state: 'yes', label: 'Existing MV2 supported', text: 'Opera says it still supports existing MV2 extensions. This does not guarantee local loading in every Opera release; check the browser version and extension page before installing.', href: 'https://blogs.opera.com/news/2026/05/opera-one-gets-a-new-and-faster-native-ad-blocker/', source: 'Opera MV2 support' },
    'opera-gx': { state: 'varies', label: 'Check the GX build', text: 'Opera’s May 2026 statement says it still supports existing MV2 extensions, but does not guarantee every GX channel and local install path. Check your installed GX release.', href: 'https://blogs.opera.com/news/2026/05/opera-one-gets-a-new-and-faster-native-ad-blocker/', source: 'Opera family statement' },
    vivaldi: { state: 'varies', label: 'Version dependent', text: 'Vivaldi has said it would keep MV2 while Chromium made that possible. The browser’s exact current base and patches matter; there is no guarantee for every Vivaldi release.', href: 'https://vivaldi.com/blog/manifest-v3-update-vivaldi-is-future-proofed-with-its-built-in-functionality/', source: 'Vivaldi MV3 statement' },
    chromium: { state: 'no', label: 'No in current upstream', text: 'Current upstream Chromium releases no longer provide normal MV2 support. Older builds and downstream patches can differ, but are not recommended as a workaround.', href: 'https://developer.chrome.com/docs/extensions/develop/migrate/mv2-deprecation-timeline', source: 'Chromium / Chrome timeline' },
    ungoogled: { state: 'varies', label: 'Patch and version dependent', text: 'ungoogled-chromium follows a Chromium base with downstream patches. Current upstream Chromium’s MV2 retirement is the baseline; check the exact package and release notes.', href: 'https://github.com/ungoogled-software/ungoogled-chromium', source: 'ungoogled-chromium project' },
    thorium: { state: 'varies', label: 'Build dependent', text: 'Thorium’s support depends on its Chromium base and downstream changes. No universal MV2 guarantee for every Thorium build was confirmed.', href: 'https://thorium.rocks/', source: 'Thorium project' },
    arc: { state: 'unknown', label: 'Not confirmed', text: 'Arc’s current public documentation does not establish MV2 behavior for every installed build. Its Chromium base alone is not enough to confirm support.', href: 'https://arc.net/', source: 'Arc browser' },
    yandex: { state: 'unknown', label: 'Not confirmed', text: 'Yandex Browser compatibility can vary by release and platform. Its current public browser documentation does not give a clear MV2 guarantee for this package.', href: 'https://browser.yandex.com/', source: 'Yandex Browser' },
    whale: { state: 'unknown', label: 'Not confirmed', text: 'Whale is Chromium-based, but its current public documentation does not establish MV2 support for every release. Check the exact browser version.', href: 'https://whale.naver.com/', source: 'Naver Whale' },
    comet: { state: 'unknown', label: 'Not confirmed', text: 'Comet’s current public browser documentation does not confirm support for unpacked MV2 extensions. Filterium has not been tested there.', href: 'https://www.perplexity.ai/comet', source: 'Comet browser' },
    avast: { state: 'unknown', label: 'Not confirmed', text: 'Avast Secure Browser’s public documentation does not confirm MV2 support for every current build. Check the version installed on your device.', href: 'https://www.avast.com/secure-browser', source: 'Avast Secure Browser' },
    epic: { state: 'unknown', label: 'Not confirmed', text: 'Epic’s Chromium base does not by itself confirm that the current Epic build can load MV2. Its public extension documentation is not specific enough to verify this package.', href: 'https://www.epicbrowser.com/', source: 'Epic Privacy Browser' },
    slimjet: { state: 'unknown', label: 'Not confirmed', text: 'Slimjet’s current public documentation does not provide a clear MV2 commitment. Confirm local MV2 support in the exact release before trying Filterium.', href: 'https://www.slimjet.com/', source: 'Slimjet' },
    iron: { state: 'unknown', label: 'Not confirmed', text: 'SRWare Iron uses a Chromium base, but public documentation does not confirm MV2 behavior for every Iron release. Check the exact build.', href: 'https://www.srware.net/iron/', source: 'SRWare Iron' },
    coccoc: { state: 'unknown', label: 'Not confirmed', text: 'Cốc Cốc’s current public documentation does not establish MV2 support for all desktop builds. Filterium has not been verified there.', href: 'https://coccoc.com/en', source: 'Cốc Cốc' },
    maxthon: { state: 'unknown', label: 'Not confirmed', text: 'Maxthon’s extension platform and Chromium base can vary by release. Its current public docs do not confirm MV2 for every build.', href: 'https://www.maxthon.com/en/download/', source: 'Maxthon downloads' },
    polypane: { state: 'unknown', label: 'Not confirmed', text: 'Polypane’s public documentation does not confirm MV2 support for the current release. Check the browser’s own extension manager and release notes.', href: 'https://polypane.app/', source: 'Polypane' },
    firefox: { state: 'yes', label: 'Firefox keeps MV2', text: 'Mozilla says Firefox continues to support both Manifest V2 and Manifest V3. This confirms Firefox’s platform, not compatibility with Filterium’s Chromium-specific package.', href: 'https://blog.mozilla.org/en/firefox/firefox-manifest-v3-adblockers/', source: 'Mozilla MV2 and MV3 policy' },
    'firefox-developer': { state: 'yes', label: 'Firefox keeps MV2', text: 'Firefox Developer Edition uses Firefox’s extension platform, which Mozilla says continues to support MV2. Filterium’s current Chromium package is still not a Firefox build.', href: 'https://blog.mozilla.org/en/firefox/firefox-manifest-v3-adblockers/', source: 'Mozilla MV2 and MV3 policy' },
    librewolf: { state: 'varies', label: 'Firefox-family platform', text: 'LibreWolf is Firefox-based, and Mozilla says Firefox keeps MV2 support. Confirm the exact LibreWolf release; Filterium itself has no Firefox-family build.', href: 'https://blog.mozilla.org/en/firefox/firefox-manifest-v3-adblockers/', source: 'Mozilla Firefox policy' },
    waterfox: { state: 'varies', label: 'Firefox-family platform', text: 'Waterfox uses Firefox extension technology, but its precise support depends on the release. Filterium’s Chromium ZIP is not a Waterfox package.', href: 'https://blog.mozilla.org/en/firefox/firefox-manifest-v3-adblockers/', source: 'Mozilla Firefox policy' },
    floorp: { state: 'varies', label: 'Firefox-family platform', text: 'Floorp is Firefox-based and may expose Firefox MV2 WebExtension APIs. Check the installed release; Filterium has no Firefox build.', href: 'https://blog.mozilla.org/en/firefox/firefox-manifest-v3-adblockers/', source: 'Mozilla Firefox policy' },
    zen: { state: 'varies', label: 'Firefox-family platform', text: 'Zen is Firefox-based and may expose Firefox MV2 WebExtension APIs. Check its exact release; Filterium has no Firefox build.', href: 'https://blog.mozilla.org/en/firefox/firefox-manifest-v3-adblockers/', source: 'Mozilla Firefox policy' },
    tor: { state: 'varies', label: 'Firefox-family platform', text: 'Tor Browser is based on Firefox, whose vendor says it keeps MV2. Tor cautions against adding extensions that could affect privacy; Filterium has no Firefox build.', href: 'https://blog.mozilla.org/en/firefox/firefox-manifest-v3-adblockers/', source: 'Mozilla Firefox policy' },
    mullvad: { state: 'varies', label: 'Firefox-family platform', text: 'Mullvad Browser uses Firefox technology; exact extension behavior depends on its release and policies. Filterium has no Firefox build.', href: 'https://blog.mozilla.org/en/firefox/firefox-manifest-v3-adblockers/', source: 'Mozilla Firefox policy' },
    safari: { state: 'different', label: 'Different extension format', text: 'Safari uses Apple’s Safari Web Extension / app-extension route. The Chromium MV2 ZIP is not a Safari extension and cannot be loaded there.', href: 'https://developer.apple.com/documentation/safariservices/creating_a_safari_web_extension', source: 'Apple Safari Web Extensions' },
    'firefox-android': { state: 'yes', label: 'Some MV2 APIs supported', text: 'Firefox for Android supports a subset of Firefox extension APIs, including the Manifest V2 browserAction key. This does not make Filterium’s Chromium desktop package compatible with Android Firefox.', href: 'https://extensionworkshop.com/documentation/develop/differences-between-desktop-and-android-extensions/', source: 'Firefox Android API differences' }
};

function decorateBrowserCards() {
    for (const card of browserCards) {
        const key = card.dataset.browserCard;
        const title = card.querySelector('h4');
        const status = card.querySelector('.browser-status');
        if (title && status) {
            const logo = document.createElement('img');
            const logoFile = browserLogoFiles[key] || 'browser-generic.svg';
            logo.className = 'browser-card-logo';
            if (adaptiveLogoFiles.has(logoFile)) logo.classList.add('logo-theme-adaptive');
            if (lightTileLogoFiles.has(logoFile)) logo.classList.add('logo-light-tile');
            logo.src = `assets/browser-logos/${logoFile}`;
            logo.alt = '';
            logo.loading = 'lazy';
            logo.decoding = 'async';
            logo.onerror = () => { logo.onerror = null; logo.src = 'assets/browser-logos/browser-generic.svg'; };
            const identity = document.createElement('div');
            identity.className = 'browser-card-identity';
            const details = document.createElement('div');
            details.className = 'browser-card-name';
            details.append(status, title);
            identity.append(logo, details);
            card.prepend(identity);
        }

        const evidence = mv2Research[key];
        if (!evidence) continue;
        card.dataset.mv2State = evidence.state;
        const panel = document.createElement('div');
        panel.className = `browser-mv2 browser-mv2-${evidence.state}`;
        const heading = document.createElement('strong');
        heading.textContent = `Manifest V2 · ${evidence.label}`;
        const text = document.createElement('p');
        text.textContent = evidence.text;
        const source = document.createElement('a');
        source.href = evidence.href;
        source.target = '_blank';
        source.rel = 'noopener noreferrer';
        source.textContent = `${evidence.source} ↗`;
        panel.append(heading, text, source);
        const description = card.querySelector('p');
        card.insertBefore(panel, description || card.lastElementChild);
    }
}

decorateBrowserCards();

function showBrowserGuidance(key) {
    if (!browserGuidance) return;
    browserCards.forEach((card) => {
        card.classList.toggle('is-selected', card.dataset.browserCard === key);
    });
    const card = browserCards.find((item) => item.dataset.browserCard === key);
    if (!card) {
        browserGuidance.innerHTML = '<span class="guidance-icon" aria-hidden="true">i</span><div><h3>Pick a browser for current guidance</h3><p>The browser cards below summarize what is currently available. This page does not try to bypass browser extension policies.</p></div>';
        return;
    }
    const title = document.createElement('h3');
    title.textContent = `${card.querySelector('h4')?.textContent || 'Browser'} · ${card.querySelector('.browser-status')?.textContent || 'Compatibility details'}`;
    const body = document.createElement('p');
    body.textContent = card.querySelector(':scope > p')?.textContent || '';
    const link = document.createElement('a');
    const sourceLink = card.querySelector('a');
    if (sourceLink) {
        link.href = sourceLink.href;
        link.textContent = sourceLink.textContent;
    } else {
        link.href = '#manual-install';
        link.textContent = 'See the manual install steps';
    }
    if (link.href.startsWith('https://')) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
    }
    const detail = document.createElement('div');
    detail.append(title, body, link);
    const icon = document.createElement('span');
    icon.className = 'guidance-icon';
    icon.textContent = 'i';
    icon.setAttribute('aria-hidden', 'true');
    browserGuidance.replaceChildren(icon, detail);
}

function filterBrowserDirectory() {
    const query = browserSearch?.value.trim().toLocaleLowerCase() || '';
    const selectedStatus = browserStatusFilter?.value || 'all';
    let visible = 0;
    for (const card of browserCards) {
        const textMatches = !query || card.textContent.toLocaleLowerCase().includes(query);
        const status = card.dataset.mv2State;
        const statusMatches = selectedStatus === 'all'
            || (selectedStatus === 'researched' && Boolean(status))
            || (selectedStatus === 'available' && ['yes', 'limited', 'varies'].includes(status))
            || (selectedStatus === 'not-available' && ['no', 'different'].includes(status))
            || (selectedStatus === 'unclear' && ['unknown', 'varies'].includes(status));
        const matches = textMatches && statusMatches;
        card.hidden = !matches;
        if (matches) visible += 1;
    }
    for (const group of browserGroups) {
        group.hidden = !group.querySelector('[data-browser-card]:not([hidden])');
    }
    if (browserDirectoryCount) {
        const filtering = query || selectedStatus !== 'all';
        browserDirectoryCount.textContent = filtering
            ? `Showing ${visible} of ${browserCards.length} browser entries`
            : `Showing all ${browserCards.length} browser entries · MV2 research on ${Object.keys(mv2Research).length}`;
    }
    if (browserNoResults) browserNoResults.hidden = visible !== 0;
}

browserPicker?.addEventListener('change', () => {
    if (browserSearch) browserSearch.value = '';
    filterBrowserDirectory();
    showBrowserGuidance(browserPicker.value);
});
browserSearch?.addEventListener('input', filterBrowserDirectory);
browserStatusFilter?.addEventListener('change', filterBrowserDirectory);
filterBrowserDirectory();

function filterDeviceDirectory() {
    if (!deviceCards.length) return;
    const selected = devicePicker?.value || 'all';
    let visible = 0;
    for (const card of deviceCards) {
        const families = (card.dataset.deviceFamily || '').split(/\s+/);
        const matches = selected === 'all' || families.includes(selected);
        card.hidden = !matches;
        if (matches) visible += 1;
    }
    if (deviceEmpty) deviceEmpty.hidden = visible !== 0;
}

devicePicker?.addEventListener('change', filterDeviceDirectory);
filterDeviceDirectory();
