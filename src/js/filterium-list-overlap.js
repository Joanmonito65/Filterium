/*
 * Conservative list-comparison helpers. These signals describe parsed rule
 * structure; none proves semantic equivalence or actual website breakage.
 */

import { NODE_TYPE_NET_OPTION_RAW } from './static-filtering-parser.js';

const plainHostnamePattern = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

const requestTypeAliases = new Map([
    [ 'css', 'stylesheet' ],
    [ 'document', 'document' ],
    [ 'doc', 'document' ],
    [ 'font', 'font' ],
    [ 'frame', 'subdocument' ],
    [ 'image', 'image' ],
    [ 'media', 'media' ],
    [ 'object', 'object' ],
    [ 'object-subrequest', 'object' ],
    [ 'other', 'other' ],
    [ 'ping', 'ping' ],
    [ 'script', 'script' ],
    [ 'stylesheet', 'stylesheet' ],
    [ 'subdocument', 'subdocument' ],
    [ 'websocket', 'websocket' ],
    [ 'xhr', 'xmlhttprequest' ],
    [ 'xmlhttprequest', 'xmlhttprequest' ],
]);

function getHostResourceScope(parser) {
    if (
        parser.isNetworkFilter() === false ||
        parser.isHostnamePattern() === false ||
        parser.isLeftHnAnchored() === false
    ) {
        return;
    }

    const pattern = parser.getNetPattern();
    if ( plainHostnamePattern.test(pattern) === false ) { return; }

    const key = JSON.stringify([ parser.isException(), pattern ]);
    if ( parser.hasOptions() === false ) {
        return { key, requestTypes: '*' };
    }

    const requestTypes = [];
    const walker = parser.getWalker();
    let node = walker.next();
    while ( node !== 0 ) {
        if ( parser.getNodeType(node) === NODE_TYPE_NET_OPTION_RAW ) {
            const rawOption = parser.getNodeString(node);
            const assign = rawOption.indexOf('=');
            const rawName = assign === -1 ? rawOption : rawOption.slice(0, assign);
            const negated = rawName.startsWith('~');
            const name = negated ? rawName.slice(1) : rawName;
            const requestType = requestTypeAliases.get(name.toLowerCase());
            if ( requestType === undefined || assign !== -1 ) {
                walker.dispose();
                return;
            }
            requestTypes.push(`${negated ? '~' : ''}${requestType}`);
        }
        node = walker.next();
    }
    walker.dispose();

    return {
        key,
        requestTypes: requestTypes.sort().join(',') || '*',
    };
}

export function inspectOverlapRule(parser, rawLine) {
    if ( parser.isNetworkFilter() === false ) {
        return {
            hostnamePattern: '',
            networkDecision: '',
            networkRuleCore: '',
            hostResourceScope: undefined,
        };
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
        hostResourceScope: getHostResourceScope(parser),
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

function differentRequestTypeScopeCount(left, right) {
    const leftScopes = left.hostResourceScopes instanceof Map
        ? left.hostResourceScopes
        : new Map();
    const rightScopes = right.hostResourceScopes instanceof Map
        ? right.hostResourceScopes
        : new Map();
    let count = 0;
    for ( const [ key, leftTypes ] of leftScopes ) {
        const rightTypes = rightScopes.get(key);
        if ( rightTypes === undefined ) { continue; }
        let differs = false;
        for ( const leftType of leftTypes ) {
            for ( const rightType of rightTypes ) {
                if ( leftType !== rightType ) {
                    differs = true;
                    break;
                }
            }
            if ( differs ) { break; }
        }
        if ( differs ) { count++; }
    }
    return count;
}

function comparePair(left, right) {
    const exactRuleMatches = intersectionCount(left.rules, right.rules);
    const sharedHostnamePatterns = intersectionCount(left.hostnamePatterns, right.hostnamePatterns);
    const exactOpposingNetworkRules =
        intersectionCount(left.blockingNetworkRules, right.exceptionNetworkRules) +
        intersectionCount(left.exceptionNetworkRules, right.blockingNetworkRules);
    const differentRequestTypeScopes = differentRequestTypeScopeCount(left, right);

    if (
        exactRuleMatches === 0 &&
        sharedHostnamePatterns === 0 &&
        exactOpposingNetworkRules === 0 &&
        differentRequestTypeScopes === 0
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
        differentRequestTypeScopes,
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
        b.differentRequestTypeScopes - a.differentRequestTypeScopes ||
        b.sharedHostnamePatterns - a.sharedHostnamePatterns
    );

    const candidate = analyzed.find(list => list.key === candidateKey);
    let candidateSummary;
    if ( candidate !== undefined ) {
        const baseline = analyzed.filter(list => list.key !== candidateKey && list.selected);
        const baselineRules = new Set();
        const baselineHostnames = new Set();
        const baselineScopes = new Map();
        for ( const list of baseline ) {
            for ( const rule of list.rules ) { baselineRules.add(rule); }
            for ( const hostname of list.hostnamePatterns ) { baselineHostnames.add(hostname); }
            const scopes = list.hostResourceScopes instanceof Map
                ? list.hostResourceScopes
                : new Map();
            for ( const [ key, requestTypes ] of scopes ) {
                let types = baselineScopes.get(key);
                if ( types === undefined ) {
                    types = new Set();
                    baselineScopes.set(key, types);
                }
                for ( const requestType of requestTypes ) { types.add(requestType); }
            }
        }
        const exactSharedRuleLines = intersectionCount(candidate.rules, baselineRules);
        const differentRequestTypeScopes = differentRequestTypeScopeCount(
            candidate,
            { hostResourceScopes: baselineScopes }
        );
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
            differentRequestTypeScopes,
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
