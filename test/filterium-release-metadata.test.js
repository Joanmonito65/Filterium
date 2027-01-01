import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const readText = relativePath => readFile(path.join(root, relativePath), 'utf8');
const readJSON = async relativePath => JSON.parse(await readText(relativePath));

test('current Filterium development metadata and latest published Chromium release stay distinct', async () => {
    const [
        packageMetadata,
        packageLock,
        upstreamVersion,
        readme,
        upstreamRecord,
        projectStatus,
        downloadPage,
        changelog,
    ] = await Promise.all([
        readJSON('package.json'),
        readJSON('package-lock.json'),
        readText('dist/version'),
        readText('README.md'),
        readText('UPSTREAM.md'),
        readText('PROJECT_STATUS.md'),
        readText('site/index.html'),
        readText('CHANGELOG.md'),
    ]);

    const upstream = upstreamVersion.trim();
    const filteriumVersion = packageMetadata.version;
    const stage = packageMetadata.filteriumStage || '';
    const fullVersion = `${filteriumVersion}${stage}x${upstream}`;

    assert.match(filteriumVersion, /^\d+\.\d+\.\d+$/);
    assert.match(stage, /^(?:a|b|p)?$/);
    assert.equal(stage, 'b');
    assert.equal(packageMetadata.filteriumBuild, 22);
    assert.ok(Number.isInteger(packageMetadata.filteriumBuild));
    assert.ok(packageMetadata.filteriumBuild > 0);
    assert.equal(packageLock.version, filteriumVersion);
    assert.equal(packageLock.packages?.['']?.version, filteriumVersion);

    assert.ok(readme.includes(`The current local Filterium beta version is \`${fullVersion}\`;`));
    assert.ok(readme.includes('The latest published Chromium release remains `1.3.2x1.78.2`'));
    assert.ok(upstreamRecord.includes(`- Filterium local beta version: \`${fullVersion}\``));
    assert.ok(projectStatus.includes(`- Current local Filterium beta version: \`${fullVersion}\``));

    const publishedVersion = readme.match(/latest published Chromium release remains `([^`]+)`/)?.[1];
    assert.ok(publishedVersion);
    assert.ok(downloadPage.includes(`<span class="version">${publishedVersion}</span>`));
    assert.ok(downloadPage.includes(`Latest published Chromium <strong>${publishedVersion}</strong>`));

    const latestChangelogHeading = changelog
        .split(/\r?\n/)
        .find(line => line.startsWith('## Filterium '));
    assert.ok(latestChangelogHeading?.startsWith(`## Filterium ${fullVersion} —`));
});
