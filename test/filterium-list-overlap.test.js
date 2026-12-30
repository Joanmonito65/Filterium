import { AstFilterParser } from '../src/js/static-filtering-parser.js';
import assert from 'node:assert/strict';
import filterListOverlap from '../src/js/filterium-list-overlap.js';
import { test } from 'node:test';

const {
    compareFilterListAnalyses,
    filterListOverlapCandidates,
    inspectOverlapRule,
} = filterListOverlap;

const parserFor = rawLine => {
    const parser = new AstFilterParser({
        trustedSource: true,
        maxTokenLength: 7,
        nativeCssHas: true,
        canFilterResponseBody: false,
    });
    parser.parse(rawLine);
    assert.equal(parser.isFilter(), true, rawLine);
    assert.equal(parser.hasError(), false, rawLine);
    return parser;
};

test('hostname overlap only reports exact host-anchored network patterns', () => {
    const hostname = inspectOverlapRule(parserFor('||example.test^$script'), '||example.test^$script');
    const scopedDifferent = inspectOverlapRule(parserFor('||example.test^$image'), '||example.test^$image');
    const generic = inspectOverlapRule(parserFor('example.test'), 'example.test');

    assert.equal(hostname.hostnamePattern, 'example.test');
    assert.equal(scopedDifferent.hostnamePattern, 'example.test');
    assert.equal(generic.hostnamePattern, '');
});

test('disabled candidate report separates exact additions, host estimates, and opposing rules', () => {
    const baseline = {
        key: 'baseline',
        title: 'Baseline',
        selected: true,
        rules: new Set([ '||shared.test^$script', '||blocked.test^' ]),
        ruleCount: 2,
        hostnamePatterns: new Set([ 'shared.test', 'blocked.test' ]),
        blockingNetworkRules: new Set([ '||shared.test^$script', '||blocked.test^' ]),
        exceptionNetworkRules: new Set(),
    };
    const candidate = {
        key: 'optional',
        title: 'Optional',
        selected: false,
        fetchedForPreview: true,
        sourceURL: 'https://example.test/list.txt',
        rules: new Set([ '||shared.test^$image', '||blocked.test^', '||allowed.test^' ]),
        ruleCount: 3,
        hostnamePatterns: new Set([ 'shared.test', 'blocked.test', 'allowed.test' ]),
        blockingNetworkRules: new Set([ '||shared.test^$image', '||blocked.test^', '||allowed.test^' ]),
        exceptionNetworkRules: new Set(),
    };
    const exceptions = {
        key: 'exceptions',
        title: 'Exceptions',
        selected: true,
        rules: new Set([ '@@||blocked.test^' ]),
        ruleCount: 1,
        hostnamePatterns: new Set([ 'blocked.test' ]),
        blockingNetworkRules: new Set(),
        exceptionNetworkRules: new Set([ '||blocked.test^' ]),
    };

    const report = compareFilterListAnalyses([ baseline, candidate, exceptions ], 'optional');
    assert.deepEqual(report.candidate, {
        key: 'optional',
        title: 'Optional',
        selected: false,
        fetchedForPreview: true,
        sourceURL: 'https://example.test/list.txt',
        ruleCount: 3,
        exactSharedRuleLines: 1,
        addedExactRuleLines: 2,
        sharedHostnamePatterns: 2,
        baselineListCount: 2,
    });
    const candidatePair = report.pairs.find(pair =>
        pair.first.key === 'optional' && pair.second.key === 'exceptions'
    );
    assert.equal(candidatePair.exactRuleMatches, 0);
    assert.equal(candidatePair.sharedHostnamePatterns, 1);
    assert.equal(candidatePair.exactOpposingNetworkRules, 1);
});

test('a shared hostname by itself is not reported as an identical rule', () => {
    const report = compareFilterListAnalyses([
        {
            key: 'a', title: 'A', selected: true,
            rules: new Set([ '||example.test^$script' ]), ruleCount: 1,
            hostnamePatterns: new Set([ 'example.test' ]),
            blockingNetworkRules: new Set([ '||example.test^$script' ]),
            exceptionNetworkRules: new Set(),
        },
        {
            key: 'b', title: 'B', selected: false,
            rules: new Set([ '||example.test^$image' ]), ruleCount: 1,
            hostnamePatterns: new Set([ 'example.test' ]),
            blockingNetworkRules: new Set([ '||example.test^$image' ]),
            exceptionNetworkRules: new Set(),
        },
    ], 'b');

    assert.equal(report.pairs[0].exactRuleMatches, 0);
    assert.equal(report.pairs[0].sharedHostnamePatterns, 1);
    assert.equal(report.pairs[0].exactOpposingNetworkRules, 0);
    assert.equal(report.candidate.addedExactRuleLines, 1);
});

test('comparison picker includes registered enabled and disabled lists but excludes user filters', () => {
    const candidates = filterListOverlapCandidates({
        enabled: { content: 'filters', title: 'Enabled', off: false },
        optional: { content: 'filters', title: 'Optional', off: true },
        'user-filters': { content: 'filters', title: 'My filters', off: false },
        data: { content: 'sieve', title: 'Not a filter list' },
    }, 'user-filters');

    assert.deepEqual(candidates, [
        { key: 'enabled', title: 'Enabled' },
        { key: 'optional', title: 'Optional' },
    ]);
});
