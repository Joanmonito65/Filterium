/*
 * Filterium-specific optional list registrations.
 * This file is covered by the same GPL-3.0-or-later license as the project.
 */

export const filteriumAssetSources = {
    'filterium-ai-interface': {
        content: 'filters',
        contentURL: 'https://raw.githubusercontent.com/Stevoisiak/Stevos-AI-Blocklist/refs/heads/main/GenAI-Blocklist.txt',
        description: 'Hides selected AI interface elements and content labeled as AI-generated.',
        filteriumNotice: 'The current source includes a trusted-only network rule and one cosmetic rule rejected by the upstream parser on the 1.78.2 baseline. The rejected rule will not apply. Source contents can change as updates arrive. Filterium does not change trusted-list settings; review the source before enabling.',
        group: 'annoyances',
        license: 'MIT',
        licenseURL: 'https://github.com/Stevoisiak/Stevos-AI-Blocklist/blob/main/LICENSE.txt',
        off: true,
        supportURL: 'https://github.com/Stevoisiak/Stevos-AI-Blocklist',
        tags: 'annoyances ai website-specific',
        title: "Stevo's AI Blocklist",
    },
};
