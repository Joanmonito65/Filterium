const guideSearch = document.querySelector('#guide-search-input');
const guideFilters = [...document.querySelectorAll('[data-guide-filter]')];
const guideItems = [...document.querySelectorAll('[data-guide-item]')];
const guideEmpty = document.querySelector('#guide-empty');
const guideResultCount = document.querySelector('#guide-result-count');
let activeCategory = 'all';

function updateGuide() {
    if (!guideItems.length) return;
    const query = guideSearch?.value.trim().toLocaleLowerCase() || '';
    let visible = 0;

    for (const item of guideItems) {
        const categoryMatches = activeCategory === 'all' || item.dataset.category === activeCategory;
        const textMatches = !query || `${item.textContent} ${item.dataset.search || ''}`.toLocaleLowerCase().includes(query);
        const isVisible = categoryMatches && textMatches;
        item.hidden = !isVisible;
        if (isVisible) visible += 1;
    }

    guideEmpty.hidden = visible !== 0;
    guideResultCount.textContent = query || activeCategory !== 'all'
        ? `Showing ${visible} ${visible === 1 ? 'topic' : 'topics'}`
        : 'Showing all topics';
}

guideSearch?.addEventListener('input', updateGuide);
for (const filter of guideFilters) {
    filter.addEventListener('click', () => {
        activeCategory = filter.dataset.guideFilter;
        for (const option of guideFilters) {
            const active = option === filter;
            option.classList.toggle('is-active', active);
            option.setAttribute('aria-pressed', String(active));
        }
        updateGuide();
    });
}
