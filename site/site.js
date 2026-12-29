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
    themeToggle.textContent = theme === 'dark' ? 'Light theme' : 'Dark theme';
    themeToggle.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
    if (save) {
        try {
            localStorage.setItem('filterium-site-theme', theme);
        } catch {
            // The theme still changes for this page view if storage is unavailable.
        }
    }
}

setTheme(preferredTheme, false);
themeToggle.addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});
