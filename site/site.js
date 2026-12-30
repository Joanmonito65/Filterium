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
const browserCards = [...document.querySelectorAll('[data-browser-card]')];
const browserGroups = [...document.querySelectorAll('[data-browser-group]')];
const browserMonograms = {
    brave: 'B', helium: 'He', chrome: 'Ch', edge: 'Ed', opera: 'O', 'opera-gx': 'GX',
    vivaldi: 'V', chromium: 'Cr', ungoogled: 'U', thorium: 'Th', arc: 'A', yandex: 'Y',
    whale: 'W', comet: 'Co', avast: 'Av', epic: 'Ep', slimjet: 'Sj', iron: 'I', coccoc: 'Cc',
    maxthon: 'Mx', polypane: 'P', 'other-chromium': '+', firefox: 'Fx', 'firefox-developer': 'Fx',
    librewolf: 'L', waterfox: 'Wf', floorp: 'Fl', zen: 'Z', tor: 'T', mullvad: 'M',
    'pale-moon': 'Pm', safari: 'S', 'orion-mac': 'Or', 'duckduckgo-mac': 'Dg', 'other-desktop': '+',
    'firefox-android': 'Fx', 'vivaldi-android': 'V', kiwi: 'K', 'brave-android': 'B',
    'chrome-android': 'Ch', 'edge-android': 'Ed', samsung: 'Si', 'opera-android': 'O',
    'yandex-android': 'Y', 'duckduckgo-android': 'Dg', cromite: 'Cr', lemur: 'L', mises: 'M',
    'comet-android': 'Co', 'android-other': '+', 'ios-safari': 'S', 'orion-ios': 'Or',
    'ios-chrome': 'Ch', 'ios-firefox': 'Fx', 'ios-brave': 'B', 'ios-edge': 'Ed',
    'ios-duckduckgo': 'Dg', 'ios-vivaldi': 'V', 'ios-opera': 'O', 'ios-comet': 'Co', 'ios-other': '+'
};

for (const card of browserCards) {
    const status = card.querySelector('.browser-status');
    if (status) status.dataset.browserMark = browserMonograms[card.dataset.browserCard] || '?';
}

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
    body.textContent = card.querySelector('p')?.textContent || '';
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
    let visible = 0;
    for (const card of browserCards) {
        const matches = !query || card.textContent.toLocaleLowerCase().includes(query);
        card.hidden = !matches;
        if (matches) visible += 1;
    }
    for (const group of browserGroups) {
        group.hidden = !group.querySelector('[data-browser-card]:not([hidden])');
    }
    if (browserDirectoryCount) {
        browserDirectoryCount.textContent = query
            ? `Showing ${visible} of ${browserCards.length} browser entries`
            : `Showing all ${browserCards.length} browser entries`;
    }
    if (browserNoResults) browserNoResults.hidden = visible !== 0;
}

browserPicker?.addEventListener('change', () => {
    if (browserSearch) browserSearch.value = '';
    filterBrowserDirectory();
    showBrowserGuidance(browserPicker.value);
});
browserSearch?.addEventListener('input', filterBrowserDirectory);
filterBrowserDirectory();
