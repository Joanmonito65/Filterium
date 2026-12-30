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

const browserMessages = {
    brave: {
        title: 'Brave: Filterium is not on Brave’s published MV2 support list',
        body: 'Brave’s current public guidance names a limited set of supported Manifest V2 extensions. Filterium is not listed. An existing local install may still run, but Brave does not promise compatibility for Filterium, and a new unpacked install may be refused. Do not assume Developer mode bypasses browser policy.',
        link: 'Read Brave’s MV2 guidance',
        href: 'https://brave.com/blog/brave-shields-manifest-v3/'
    },
    chrome: {
        title: 'Chrome 139 and later cannot run Filterium',
        body: 'Google removed Manifest V2 support from Chrome 139 and later. Earlier Chrome versions are outdated and should not be used to regain extension support. There is no current Chrome installation path for this MV2 package.',
        link: 'Read Chrome’s official timeline',
        href: 'https://developer.chrome.com/docs/extensions/develop/migrate/mv2-deprecation-timeline'
    },
    edge: {
        title: 'Consumer Edge no longer supports Manifest V2',
        body: 'Microsoft’s timeline says consumer Edge users can no longer re-enable Manifest V2 as of November 2026. Filterium has no Edge Add-ons listing, so this package has no current consumer Edge install path.',
        link: 'Read Microsoft’s migration timeline',
        href: 'https://learn.microsoft.com/microsoft-edge/extensions/developer-guide/manifest-v3'
    },
    other: {
        title: 'Other Chromium browsers need a compatibility check',
        body: 'Chromium ancestry alone does not guarantee Manifest V2 support. Check your browser vendor’s current documentation and extension page. Use the manual steps only if unpacked MV2 is explicitly supported by that browser build.',
        link: 'Continue to manual steps',
        href: '#manual-install'
    },
    firefox: {
        title: 'There is no Firefox edition yet',
        body: 'The available ZIP targets Chromium Manifest V2. It is not a Firefox build and cannot be installed as one.',
        link: 'See published packages',
        href: 'https://github.com/Joanmonito65/Filterium/releases'
    },
    safari: {
        title: 'There is no Safari edition yet',
        body: 'Filterium does not currently publish a Safari app extension or a Safari-compatible package.',
        link: 'See published packages',
        href: 'https://github.com/Joanmonito65/Filterium/releases'
    },
    mobile: {
        title: 'There is no mobile package yet',
        body: 'Filterium is currently a desktop Chromium extension. The desktop ZIP does not install on Android or iPhone browsers.',
        link: 'See published packages',
        href: 'https://github.com/Joanmonito65/Filterium/releases'
    }
};

function showBrowserGuidance(key) {
    if (!browserGuidance) return;
    document.querySelectorAll('[data-browser-card]').forEach((card) => {
        card.classList.toggle('is-selected', card.dataset.browserCard === key);
    });
    if (!key || !browserMessages[key]) {
        browserGuidance.innerHTML = '<span class="guidance-icon" aria-hidden="true">i</span><div><h3>Pick a browser for current guidance</h3><p>The browser cards below summarize what is currently available. This page does not try to bypass browser extension policies.</p></div>';
        return;
    }
    const message = browserMessages[key];
    const title = document.createElement('h3');
    title.textContent = message.title;
    const body = document.createElement('p');
    body.textContent = message.body;
    const link = document.createElement('a');
    link.href = message.href;
    link.textContent = message.link;
    if (message.href.startsWith('https://')) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
    }
    const detail = document.createElement('div');
    detail.append(title, body, link);
    const icon = document.createElement('span');
    icon.className = 'guidance-icon';
    icon.textContent = key === 'other' ? '?' : 'i';
    icon.setAttribute('aria-hidden', 'true');
    browserGuidance.replaceChildren(icon, detail);
}

browserPicker?.addEventListener('change', () => showBrowserGuidance(browserPicker.value));
