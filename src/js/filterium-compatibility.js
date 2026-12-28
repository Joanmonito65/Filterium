import { applyUiPreferences } from './filterium-ui-preferences.js';

const qs = selector => document.querySelector(selector);
const number = value => Math.max(0, Number(value) || 0).toLocaleString();
const actions = {
    'allow-scripts': {
        name: 'no-scripting',
        current: data => data.noScripting === true,
        label: 'Temporarily allow scripts for this site',
        detail: 'This will turn off the active no-scripting switch for this hostname.',
    },
    'disable-cosmetic-filtering': {
        name: 'no-cosmetic-filtering',
        current: data => data.noCosmeticFiltering !== true,
        label: 'Temporarily turn off cosmetic filtering',
        detail: 'This will turn on the no-cosmetic-filtering switch for this hostname. Network filtering remains active.',
    },
    'allow-remote-fonts': {
        name: 'no-remote-fonts',
        current: data => data.noRemoteFonts === true,
        label: 'Temporarily allow remote fonts',
        detail: 'This will turn off the active no-remote-fonts switch for this hostname.',
    },
    'allow-large-media': {
        name: 'no-large-media',
        current: data => data.noLargeMedia === true,
        label: 'Temporarily allow large media',
        detail: 'This will turn off the active no-large-media switch for this hostname.',
    },
};

let tabId = 0;
let snapshot;
let pendingAction;

function pageCounts(data) {
    const blocked = Number(data.pageCounts?.blocked?.any) || 0;
    const allowed = Number(data.pageCounts?.allowed?.any) || 0;
    const total = blocked + allowed;
    return { blocked, allowed, rate: total === 0 ? null : Math.floor(blocked * 100 / total) };
}

function settingRow(label, state, note = '') {
    const item = document.createElement('li');
    const copy = document.createElement('span');
    const value = document.createElement('strong');
    copy.textContent = label;
    value.textContent = state ? 'On' : 'Off';
    value.className = state ? 'setting-on' : 'setting-off';
    item.append(copy, value);
    if ( note ) {
        const help = document.createElement('small');
        help.textContent = note;
        item.append(help);
    }
    return item;
}

function renderSettings(data) {
    const target = qs('#site-settings');
    target.replaceChildren();
    target.append(
        settingRow('Block scripts on this site', data.noScripting === true),
        settingRow('Disable cosmetic filtering', data.noCosmeticFiltering === true),
        settingRow('Block remote fonts', data.noRemoteFonts === true),
        settingRow('Block large media', data.noLargeMedia === true),
        settingRow('Block popups', data.noPopups === true)
    );
}

function renderDynamicRules(data) {
    const target = qs('#dynamic-rules');
    target.replaceChildren();
    const labels = { 1: 'Block', 2: 'Allow', 3: 'Ignore' };
    const entries = Object.entries(data.firewallRules || {})
        .filter(([, result]) => labels[result] !== undefined);
    if ( entries.length === 0 ) {
        const item = document.createElement('li');
        item.textContent = 'No matching dynamic firewall entries were returned for this page.';
        target.append(item);
        return;
    }
    for ( const [ rule, result ] of entries ) {
        const item = document.createElement('li');
        const code = document.createElement('code');
        const verdict = document.createElement('strong');
        code.textContent = rule;
        verdict.textContent = labels[result];
        verdict.className = `rule-${labels[result].toLowerCase()}`;
        item.append(code, verdict);
        target.append(item);
    }
}

function displayRequestURL(value) {
    try {
        const url = new URL(value);
        return `${url.hostname}${url.pathname}`;
    } catch {
        return value;
    }
}

function renderRequests(data) {
    const target = qs('#blocked-requests');
    target.replaceChildren();
    const requests = Array.isArray(data.recentBlockedRequests)
        ? data.recentBlockedRequests
        : [];
    if ( requests.length === 0 ) {
        const item = document.createElement('li');
        item.textContent = 'No blocked request URLs are available in the short-lived cache right now.';
        target.append(item);
        return;
    }
    for ( const request of requests ) {
        const item = document.createElement('li');
        const details = document.createElement('details');
        const summary = document.createElement('summary');
        const url = document.createElement('span');
        const type = document.createElement('strong');
        url.textContent = displayRequestURL(request.url || '');
        type.textContent = request.type || 'request';
        summary.append(url, type);
        details.append(summary);

        const fullURL = document.createElement('p');
        fullURL.className = 'request-url';
        fullURL.textContent = request.url || '';
        details.append(fullURL);

        const rules = Array.isArray(request.filterRules) ? request.filterRules : [];
        if ( rules.length === 0 ) {
            const unavailable = document.createElement('p');
            unavailable.className = 'muted-note';
            unavailable.textContent = 'The short-lived cache did not provide the responsible filter rule.';
            details.append(unavailable);
        } else {
            const label = document.createElement('p');
            label.className = 'request-filter-label';
            label.textContent = 'Filter rule provided by the engine:';
            details.append(label);
            for ( const rule of rules ) {
                const code = document.createElement('code');
                code.textContent = rule;
                details.append(code);
            }
            const sourceNote = document.createElement('p');
            sourceNote.className = 'muted-note';
            sourceNote.textContent = 'The cached request does not include filter-list attribution.';
            details.append(sourceNote);
        }
        item.append(details);
        target.append(item);
    }
}

function suggestionButton(actionId, action) {
    const button = document.createElement('button');
    button.className = 'suggestion-button';
    button.type = 'button';
    button.textContent = action.label;
    button.addEventListener('click', () => openConfirmation(actionId, action));
    return button;
}

function renderSuggestions(data) {
    const target = qs('#suggestions');
    target.replaceChildren();
    const addNote = text => {
        const note = document.createElement('p');
        note.className = 'empty-suggestion';
        note.textContent = text;
        target.append(note);
    };

    if ( data.filteriumGlobalProtectionEnabled === false ) {
        addNote('Global filtering is paused. Resume it from the popup before using site troubleshooting controls.');
        return;
    }
    if ( data.isTrustedSite === true ) {
        addNote('This site is already trusted, so Filterium is not applying site filtering to troubleshoot.');
        return;
    }

    let count = 0;
    for ( const [ actionId, action ] of Object.entries(actions) ) {
        if ( action.current(data) === false ) { continue; }
        target.append(suggestionButton(actionId, action));
        count += 1;
    }
    const restoreCount = Array.isArray(data.compatibilityRestore)
        ? data.compatibilityRestore.length
        : 0;
    if ( restoreCount !== 0 ) {
        const restore = {
            label: `Undo ${restoreCount} temporary adjustment${restoreCount === 1 ? '' : 's'}`,
            detail: 'This will restore the site switch values that were active before the assistant changed them. Any setting you changed separately since then will be left alone.',
        };
        target.append(suggestionButton('restore-compatibility', restore));
    }
    if ( count === 0 && restoreCount === 0 ) {
        addNote('No active site-level switch has an obvious reversible adjustment. Check the logger for request details and use the existing rule tools for further investigation.');
    }
}

function render(data) {
    snapshot = data;
    applyUiPreferences(data);
    document.documentElement.dataset.filteriumDensity =
        [ 'compact', 'standard', 'comfortable' ].includes(data.filteriumDensity)
            ? data.filteriumDensity
            : 'compact';
    document.documentElement.dataset.filteriumAnimations = data.filteriumAnimations === false
        ? 'false'
        : 'true';

    const counts = pageCounts(data);
    qs('#site-host').textContent = data.pageHostname || 'Unknown site';
    qs('#site-url').textContent = data.pageURL || 'Page URL unavailable';
    qs('#blocked-count').textContent = number(counts.blocked);
    qs('#allowed-count').textContent = number(counts.allowed);
    qs('#blocking-rate').textContent = counts.rate === null ? '—' : `${counts.rate}%`;

    const protection = qs('#site-protection');
    const active = data.filteriumGlobalProtectionEnabled !== false && data.isTrustedSite !== true;
    protection.textContent = data.filteriumGlobalProtectionEnabled === false
        ? 'Paused globally'
        : data.isTrustedSite === true
            ? 'Site exception active'
            : 'Protection on';
    protection.className = `status-pill ${active ? 'status-active' : 'status-paused'}`;
    qs('#site-status').textContent = `Current site: ${data.pageHostname || 'unknown'} · ${protection.textContent}`;

    renderSettings(data);
    renderDynamicRules(data);
    renderRequests(data);
    renderSuggestions(data);
    qs('#load-error').hidden = true;
}

async function load() {
    qs('#assistant-feedback').textContent = '';
    try {
        const data = await vAPI.messaging.send('popupPanel', {
            what: 'getCompatibilitySnapshot',
            tabId,
        });
        if ( data instanceof Object === false || data.pageStoreAvailable !== true ) {
            throw new Error('No page store');
        }
        render(data);
    } catch {
        qs('#load-error').hidden = false;
    }
}

function openConfirmation(actionId, action) {
    if ( !snapshot ) { return; }
    pendingAction = { actionId, action };
    qs('#confirm-copy').textContent = action.detail;
    qs('#confirm-host').textContent = snapshot.pageHostname || 'this site';
    qs('#confirm-dialog').hidden = false;
    qs('#apply-change').focus();
}

function closeConfirmation() {
    pendingAction = undefined;
    qs('#confirm-dialog').hidden = true;
}

qs('#cancel-change').addEventListener('click', closeConfirmation);
qs('#confirm-dialog').addEventListener('click', ev => {
    if ( ev.target === qs('#confirm-dialog') ) { closeConfirmation(); }
});
document.addEventListener('keydown', ev => {
    if ( ev.key === 'Escape' && qs('#confirm-dialog').hidden === false ) {
        closeConfirmation();
    }
});
qs('#apply-change').addEventListener('click', async ev => {
    if ( !pendingAction || !snapshot ) { return; }
    const button = ev.currentTarget;
    button.disabled = true;
    try {
        const what = pendingAction.actionId === 'restore-compatibility'
            ? 'restoreCompatibilityActions'
            : 'applyCompatibilityAction';
        const data = await vAPI.messaging.send('popupPanel', {
            what,
            action: pendingAction.actionId,
            hostname: snapshot.pageHostname,
            tabId,
        });
        if ( data?.temporaryActionLimitReached === true ) {
            qs('#assistant-feedback').textContent =
                'Undo some temporary adjustments before applying another one.';
            closeConfirmation();
            return;
        }
        if ( data instanceof Object === false || data.pageStoreAvailable !== true ) {
            throw new Error('Page changed before the adjustment could be applied');
        }
        render(data);
        qs('#assistant-feedback').textContent = pendingAction.actionId === 'restore-compatibility'
            ? 'Temporary adjustments were restored. Permanent rules were not changed.'
            : 'Temporary session change applied. It did not edit permanent rules.';
        closeConfirmation();
    } catch {
        qs('#assistant-feedback').textContent =
            'The page changed or protection is paused. Reload the assistant and review the current site state.';
    } finally {
        button.disabled = false;
    }
});
qs('#retry').addEventListener('click', load);

const params = new URLSearchParams(self.location.search);
tabId = Number(params.get('tabId'));
if ( Number.isInteger(tabId) && tabId > 0 ) {
    load();
} else {
    qs('#load-error').hidden = false;
}
