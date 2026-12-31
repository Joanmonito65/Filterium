import { readdir, readFile, writeFile } from 'node:fs/promises';

const wikiDirectory = new URL('./wiki-content/', import.meta.url);
const markdownFiles = (await readdir(wikiDirectory))
    .filter((name) => name.endsWith('.md'))
    .sort((left, right) => left.localeCompare(right));
const pages = {};

for (const name of markdownFiles) {
    pages[name] = await readFile(new URL(name, wikiDirectory), 'utf8');
}

const output = `// Generated from site/wiki-content/*.md for local-file and static-site use.\nwindow.filteriumWikiMarkdown = ${JSON.stringify(pages)};\n`;
await writeFile(new URL('./wiki-data.js', import.meta.url), output, 'utf8');
console.log(`Bundled ${markdownFiles.length} Filterium wiki pages.`);
