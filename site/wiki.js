const wikiPages = [
    { id: 'home', title: 'Filterium additions', file: 'Home.md', sourceSlug: 'Home' },
    { id: 'filterium-ui-and-customization', title: 'Filterium UI and customization', file: 'Filterium-UI-and-customization.md', sourceSlug: 'Filterium-UI-and-customization' },
    { id: 'global-protection-control', title: 'Global protection control', file: 'Global-protection-control.md', sourceSlug: 'Global-protection-control' },
    { id: 'filter-list-explorer', title: 'Filter list explorer', file: 'Filter-list-explorer.md', sourceSlug: 'Filter-list-explorer' },
    { id: 'logger-additions', title: 'Logger additions', file: 'Logger-additions.md', sourceSlug: 'Logger-additions' },
    { id: 'compatibility-assistant-and-profiles', title: 'Compatibility assistant and profiles', file: 'Compatibility-assistant-and-profiles.md', sourceSlug: 'Compatibility-assistant-and-profiles' },
    { id: 'configuration-backup-and-restore', title: 'Configuration backup and restore', file: 'Configuration-backup-and-restore.md', sourceSlug: 'Configuration-backup-and-restore' },
    { id: 'statistics-and-advanced-details', title: 'Statistics and advanced details', file: 'Statistics-and-advanced-details.md', sourceSlug: 'Statistics-and-advanced-details' },
    { id: 'keyboard-shortcuts', title: 'Keyboard shortcuts', file: 'Keyboard-shortcuts.md', sourceSlug: 'Keyboard-shortcuts' },
    { id: 'privacy-and-performance', title: 'Privacy and performance', file: 'Privacy-and-performance.md', sourceSlug: 'Privacy-and-performance' }
];

const wikiArticle = document.querySelector('#wiki-article');
const wikiIndex = document.querySelector('#wiki-index');
const wikiSearch = document.querySelector('#wiki-search');
const wikiSearchResults = document.querySelector('#wiki-search-results');
const wikiShowAll = document.querySelector('#wiki-show-all');
const wikiCache = new Map();

function updateWikiUrl(pageId) {
    if (location.protocol === 'file:') return;
    history.pushState({ page: pageId }, '', `wiki.html?page=${pageId}`);
}

function escapeHtml(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

function safeWikiHref(href) {
    const trimmed = href.trim();
    return /^(https?:\/\/|#|wiki\.html\?page=)/i.test(trimmed) ? trimmed : '#';
}

function pageForWikiTitle(title) {
    const normalized = title.toLocaleLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    return wikiPages.find((page) => page.title.toLocaleLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() === normalized);
}

function renderInline(markdown) {
    const wikiTokens = [];
    let text = markdown.replace(/\[\[([^\]]+)\]\]/g, (whole, label) => {
        const page = pageForWikiTitle(label);
        if (!page) return whole;
        const token = `WIKILINKTOKEN${wikiTokens.length}X`;
        wikiTokens.push(`<a href="wiki.html?page=${page.id}" data-wiki-page="${page.id}">${escapeHtml(label)}</a>`);
        return token;
    });

    text = escapeHtml(text);
    text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
    text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_whole, label, href) => {
        const destination = safeWikiHref(href);
        const external = /^https?:\/\//i.test(destination);
        const externalAttrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a href="${escapeHtml(destination)}"${externalAttrs}>${label}</a>`;
    });
    text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');
    wikiTokens.forEach((html, index) => {
        text = text.replace(`WIKILINKTOKEN${index}X`, html);
    });
    return text;
}

function tableCells(line) {
    return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
}

function renderMarkdown(markdown) {
    const lines = markdown.replace(/\r\n/g, '\n').split('\n');
    const output = [];
    const headingCounts = new Map();
    let index = 0;

    while (index < lines.length) {
        const line = lines[index];
        if (!line.trim()) { index += 1; continue; }

        const fence = line.match(/^\s*```\s*([a-z0-9_-]*)\s*$/i);
        if (fence) {
            const code = [];
            index += 1;
            while (index < lines.length && !/^\s*```\s*$/.test(lines[index])) {
                code.push(lines[index]);
                index += 1;
            }
            if (index < lines.length) index += 1;
            const language = fence[1] ? ` class="language-${escapeHtml(fence[1])}"` : '';
            output.push(`<pre><code${language}>${escapeHtml(code.join('\n'))}</code></pre>`);
            continue;
        }

        const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
        if (heading) {
            const level = heading[1].length;
            const label = heading[2].trim();
            const baseId = label.toLocaleLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
            const count = headingCounts.get(baseId) || 0;
            headingCounts.set(baseId, count + 1);
            output.push(`<h${level} id="${baseId}${count ? `-${count + 1}` : ''}">${renderInline(label)}</h${level}>`);
            index += 1;
            continue;
        }

        if (/^\s*(---+|\*\*\*+|___+)\s*$/.test(line)) {
            output.push('<hr>');
            index += 1;
            continue;
        }

        if (/^\s*>\s?/.test(line)) {
            const quote = [];
            while (index < lines.length && /^\s*>\s?/.test(lines[index])) {
                quote.push(lines[index].replace(/^\s*>\s?/, ''));
                index += 1;
            }
            output.push(`<blockquote><p>${renderInline(quote.join(' '))}</p></blockquote>`);
            continue;
        }

        if (line.includes('|') && index + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[index + 1])) {
            const headers = tableCells(line);
            index += 2;
            const rows = [];
            while (index < lines.length && lines[index].includes('|')) {
                rows.push(tableCells(lines[index]));
                index += 1;
            }
            const head = `<thead><tr>${headers.map((cell) => `<th scope="col">${renderInline(cell)}</th>`).join('')}</tr></thead>`;
            const body = rows.map((row) => `<tr>${headers.map((_cell, column) => `<td>${renderInline(row[column] || '')}</td>`).join('')}</tr>`).join('');
            output.push(`<div class="full-wiki-table-wrap"><table class="full-wiki-table">${head}<tbody>${body}</tbody></table></div>`);
            continue;
        }

        const listMatch = line.match(/^\s*(?:([-*+])\s+|(\d+)[.)]\s+)(.*)$/);
        if (listMatch) {
            const ordered = Boolean(listMatch[2]);
            const tag = ordered ? 'ol' : 'ul';
            const items = [];
            while (index < lines.length) {
                const item = lines[index].match(/^\s*(?:([-*+])\s+|(\d+)[.)]\s+)(.*)$/);
                if (!item || Boolean(item[2]) !== ordered) break;
                items.push(`<li>${renderInline(item[3])}</li>`);
                index += 1;
            }
            output.push(`<${tag}>${items.join('')}</${tag}>`);
            continue;
        }

        const paragraph = [line.trim()];
        index += 1;
        while (index < lines.length && lines[index].trim()
            && !/^(#{1,6})\s+/.test(lines[index])
            && !/^\s*```/.test(lines[index])
            && !/^\s*>/.test(lines[index])
            && !/^\s*(?:[-*+]\s+|\d+[.)]\s+)/.test(lines[index])
            && !(lines[index].includes('|') && index + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[index + 1]))) {
            paragraph.push(lines[index].trim());
            index += 1;
        }
        output.push(`<p>${renderInline(paragraph.join(' '))}</p>`);
    }
    return output.join('\n');
}

async function getPage(page) {
    if (wikiCache.has(page.id)) return wikiCache.get(page.id);
    const bundledMarkdown = window.filteriumWikiMarkdown?.[page.file];
    let markdown = bundledMarkdown;
    if (typeof markdown !== 'string') {
        const response = await fetch(`wiki-content/${encodeURIComponent(page.file)}`);
        if (!response.ok) throw new Error(`Could not load ${page.file} (${response.status}).`);
        markdown = await response.text();
    }
    const record = { ...page, markdown, html: renderMarkdown(markdown) };
    wikiCache.set(page.id, record);
    return record;
}

function setActiveIndex(pageId) {
    for (const link of wikiIndex?.querySelectorAll('[data-wiki-page]') || []) {
        if (pageId === 'all') link.removeAttribute('aria-current');
        else if (link.dataset.wikiPage === pageId) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    }
}

async function renderPage(pageId, updateUrl = true) {
    if (!wikiArticle) return;
    const page = wikiPages.find((item) => item.id === pageId) || wikiPages[0];
    wikiArticle.setAttribute('aria-busy', 'true');
    setActiveIndex(page.id);
    if (wikiSearchResults) wikiSearchResults.hidden = true;
    try {
        const record = await getPage(page);
        wikiArticle.innerHTML = `<div class="full-wiki-breadcrumb"><a href="index.html">Filterium</a><span>/</span><span>Wiki</span><span>/</span><strong>${escapeHtml(record.title)}</strong></div><div class="full-wiki-prose">${record.html}</div><div class="full-wiki-page-footer"><span>Full page copied from the Filterium GitHub wiki.</span><a href="https://github.com/Joanmonito65/Filterium/wiki/${encodeURIComponent(page.sourceSlug)}" target="_blank" rel="noopener noreferrer">View source page ↗</a></div>`;
        if (updateUrl) updateWikiUrl(page.id);
        wikiArticle.setAttribute('aria-busy', 'false');
    } catch (error) {
        wikiArticle.innerHTML = `<div class="wiki-load-error"><h1>Wiki page unavailable</h1><p>${escapeHtml(error.message)}</p><p>The full page is also available from the <a href="https://github.com/Joanmonito65/Filterium/wiki" target="_blank" rel="noopener noreferrer">Filterium GitHub wiki ↗</a>.</p></div>`;
        wikiArticle.setAttribute('aria-busy', 'false');
    }
}

async function renderAllPages() {
    if (!wikiArticle) return;
    wikiArticle.setAttribute('aria-busy', 'true');
    setActiveIndex('all');
    try {
        const records = await Promise.all(wikiPages.map(getPage));
        wikiArticle.innerHTML = `<div class="full-wiki-breadcrumb"><a href="index.html">Filterium</a><span>/</span><strong>All ten wiki pages</strong></div>${records.map((record) => `<section class="full-wiki-all-section" id="wiki-${record.id}"><div class="full-wiki-prose">${record.html}</div></section>`).join('')}`;
        updateWikiUrl('all');
        wikiArticle.setAttribute('aria-busy', 'false');
    } catch (error) {
        wikiArticle.innerHTML = `<div class="wiki-load-error"><h1>Wiki pages unavailable</h1><p>${escapeHtml(error.message)}</p></div>`;
        wikiArticle.setAttribute('aria-busy', 'false');
    }
}

wikiIndex?.addEventListener('click', (event) => {
    const link = event.target.closest('[data-wiki-page]');
    if (!link) return;
    event.preventDefault();
    renderPage(link.dataset.wikiPage);
});

wikiShowAll?.addEventListener('click', renderAllPages);

wikiSearch?.addEventListener('input', async () => {
    const query = wikiSearch.value.trim().toLocaleLowerCase();
    if (!wikiSearchResults) return;
    wikiSearchResults.replaceChildren();
    if (!query) {
        wikiSearchResults.hidden = true;
        return;
    }
    try {
        const records = await Promise.all(wikiPages.map(getPage));
        const matches = records.filter((record) => `${record.title} ${record.markdown}`.toLocaleLowerCase().includes(query));
        for (const record of matches) {
            const link = document.createElement('a');
            link.href = `wiki.html?page=${record.id}`;
            link.dataset.wikiPage = record.id;
            const title = document.createElement('strong');
            title.textContent = record.title;
            const summary = document.createElement('span');
            const plain = record.markdown.replace(/[#*`|>\[\]()]/g, ' ').replace(/\s+/g, ' ').trim();
            const position = plain.toLocaleLowerCase().indexOf(query);
            summary.textContent = position >= 0 ? plain.slice(Math.max(0, position - 45), position + 125) : plain.slice(0, 130);
            link.append(title, summary);
            link.addEventListener('click', (event) => {
                event.preventDefault();
                wikiSearch.value = '';
                wikiSearchResults.hidden = true;
                renderPage(record.id);
            });
            wikiSearchResults.append(link);
        }
        if (matches.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'full-wiki-no-results';
            empty.textContent = 'No wiki pages match that search.';
            wikiSearchResults.append(empty);
        }
        wikiSearchResults.hidden = false;
    } catch (error) {
        wikiSearchResults.textContent = error.message;
        wikiSearchResults.hidden = false;
    }
});

window.addEventListener('popstate', () => {
    const page = new URLSearchParams(location.search).get('page') || 'home';
    if (page === 'all') renderAllPages();
    else renderPage(page, false);
});

const initialPage = new URLSearchParams(location.search).get('page') || 'home';
if (initialPage === 'all') renderAllPages();
else renderPage(initialPage, false);
