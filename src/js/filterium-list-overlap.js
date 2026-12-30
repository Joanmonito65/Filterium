/*
 * Conservative list-comparison helpers. A shared hostname is a coverage
 * estimate, not proof that two rules behave the same way.
 */

const plainHostnamePattern = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export function inspectOverlapRule(parser, rawLine) {
    if ( parser.isNetworkFilter() === false ) {
        return { hostnamePattern: '', networkDecision: '', networkRuleCore: '' };
    }

    const exception = parser.isException();
    const hostnamePattern = parser.isHostnamePattern() &&
        parser.isLeftHnAnchored() &&
        plainHostnamePattern.test(parser.getNetPattern())
        ? parser.getNetPattern()
        : '';

    return {
        hostnamePattern,
        networkDecision: exception ? 'exception' : 'block',
        networkRuleCore: exception ? rawLine.slice(2) : rawLine,
    };
}

export function filterListOverlapCandidates(available, userFiltersPath) {
    if ( available instanceof Object === false ) { return []; }
    return Object.entries(available)
        .filter(([ key, list ]) =>
            key !== userFiltersPath &&
            list instanceof Object &&
            list.content === 'filters'
        )
        .map(([ key, list ]) => ({
            key,
            title: list.title || key,
        }))
        .sort((a, b) => a.title.localeCompare(b.title));
}

const intersectionCount = (left, right) => {
    const smaller = left.size <= right.size ? left : right;
    const larger = smaller === left ? right : left;
    let count = 0;
    for ( const value of smaller ) {
        if ( larger.has(value) ) { count++; }
    }
    return count;
};

function comparePair(left, right) {
    const exactRuleMatches = intersectionCount(left.rules, right.rules);
    const sharedHostnamePatterns = intersectionCount(left.hostnamePatterns, right.hostnamePatterns);
    const exactOpposingNetworkRules =
        intersectionCount(left.blockingNetworkRules, right.exceptionNetworkRules) +
        intersectionCount(left.exceptionNetworkRules, right.blockingNetworkRules);

    if (
        exactRuleMatches === 0 &&
        sharedHostnamePatterns === 0 &&
        exactOpposingNetworkRules === 0
    ) {
        return;
    }

    return {
        first: { key: left.key, title: left.title, ruleCount: left.ruleCount },
        second: { key: right.key, title: right.title, ruleCount: right.ruleCount },
        exactRuleMatches,
        firstOnlyRuleLines: left.rules.size - exactRuleMatches,
        secondOnlyRuleLines: right.rules.size - exactRuleMatches,
        sharedHostnamePatterns,
        exactOpposingNetworkRules,
    };
}

export function compareFilterListAnalyses(analyzed, candidateKey = '') {
    const pairs = [];
    for ( let i = 0; i < analyzed.length; i++ ) {
        for ( let j = i + 1; j < analyzed.length; j++ ) {
            const pair = comparePair(analyzed[i], analyzed[j]);
            if ( pair !== undefined ) { pairs.push(pair); }
        }
    }
    pairs.sort((a, b) =>
        b.exactRuleMatches - a.exactRuleMatches ||
        b.exactOpposingNetworkRules - a.exactOpposingNetworkRules ||
        b.sharedHostnamePatterns - a.sharedHostnamePatterns
    );

    const candidate = analyzed.find(list => list.key === candidateKey);
    let candidateSummary;
    if ( candidate !== undefined ) {
        const baseline = analyzed.filter(list => list.key !== candidateKey && list.selected);
        const baselineRules = new Set();
        const baselineHostnames = new Set();
        for ( const list of baseline ) {
            for ( const rule of list.rules ) { baselineRules.add(rule); }
            for ( const hostname of list.hostnamePatterns ) { baselineHostnames.add(hostname); }
        }
        const exactSharedRuleLines = intersectionCount(candidate.rules, baselineRules);
        candidateSummary = {
            key: candidate.key,
            title: candidate.title,
            selected: candidate.selected,
            fetchedForPreview: candidate.fetchedForPreview,
            sourceURL: candidate.sourceURL,
            ruleCount: candidate.ruleCount,
            exactSharedRuleLines,
            addedExactRuleLines: candidate.ruleCount - exactSharedRuleLines,
            sharedHostnamePatterns: intersectionCount(candidate.hostnamePatterns, baselineHostnames),
            baselineListCount: baseline.length,
        };
    }

    return { pairs, candidate: candidateSummary };
}

export default {
    compareFilterListAnalyses,
    filterListOverlapCandidates,
    inspectOverlapRule,
};
