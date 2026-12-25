import { i18n$ } from './i18n.js';

const qs = selector => document.querySelector(selector);
const profilesNode = qs('#profile-cards');
const statusNode = qs('#profile-status');
const preview = qs('#profile-preview');
const storageKey = 'filterium.profiles.v1';
const text = (key, fallback) => i18n$(key) || fallback;
const builtInProfiles = [
    {
        id: 'balanced',
        name: 'Balanced',
        description: text('filteriumProfileBalancedDescription',
            'Uses the official upstream default filter-list selection and leaves global script blocking off.'),
    },
    {
        id: 'privacy',
        name: 'Privacy Focus',
        description: text('filteriumProfilePrivacyDescription',
            'Keeps the upstream default selection and adds the bundled privacy group, including URL tracking and tracker lists. Some overlap is possible; review the exact list changes before applying.'),
    },
    {
        id: 'security',
        name: 'Security Focus',
        description: text('filteriumProfileSecurityDescription',
            'Keeps the upstream default selection and adds the bundled malicious-URL and phishing lists. These lists do not guarantee that every harmful site will be blocked.'),
    },
    {
        id: 'low-distraction',
        name: 'Low Distraction',
        description: text('filteriumProfileLowDistractionDescription',
            'Keeps the upstream default selection and adds bundled cookie, social-widget, overlay, and other annoyance lists. These can hide site features or affect compatibility.'),
    },
    {
        id: 'strict',
        name: 'Strict',
        description: text('filteriumProfileStrictDescription',
            'Enables bundled ad, privacy, malware/security, and annoyance lists, and blocks scripts globally. Review the list changes because this can affect websites.'),
    },
    {
        id: 'minimal',
        name: 'Minimal',
        description: text('filteriumProfileMinimalDescription',
            'Uses Filterium’s core uBlock filter, badware-risk, unbreak, and quick-fix lists. This may reduce coverage compared with the upstream defaults.'),
    },
];
const listGroupsByProfile = new Map([
    [ 'privacy', new Set([ 'privacy' ]) ],
    [ 'security', new Set([ 'malware' ]) ],
    [ 'low-distraction', new Set([ 'annoyances' ]) ],
    [ 'strict', new Set([ 'ads', 'privacy', 'malware', 'annoyances' ]) ],
]);
const coreListKeys = [
    'ublock-filters',
    'ublock-badware',
    'ublock-unbreak',
    'ublock-quick-fixes',
];

let listData;
let defaultListKeys = [];
let userSettings = {};
let customProfiles = readProfiles();
let pendingProfile;
qs('#profile-name').placeholder = text(
    'filteriumProfileNamePlaceholder',
    'For example, Work laptop'
);

function readProfiles() {
    try {
        const parsed = JSON.parse(localStorage.getItem(storageKey) || '[]');
        if ( Array.isArray(parsed) === false ) { return []; }
        return parsed.filter(profile =>
            profile instanceof Object &&
            typeof profile.id === 'string' &&
            typeof profile.name === 'string' &&
            Array.isArray(profile.listKeys) &&
            typeof profile.noScripting === 'boolean'
        );
    } catch {
        return [];
    }
}

function saveProfiles() {
    try {
        localStorage.setItem(storageKey, JSON.stringify(customProfiles));
        return true;
    } catch {
        showStatus(text('filteriumProfileSaveError', 'Could not save profiles in this browser.'));
        return false;
    }
}

function showStatus(value) {
    statusNode.textContent = value;
}

function activeListKeys() {
    const out = [];
    for ( const [ key, details ] of Object.entries(listData?.available || {}) ) {
        if ( details.content !== 'filters' || details.off === true ) { continue; }
        out.push(key);
    }
    return out;
}

function availableBuiltInKeys() {
    const out = [];
    for ( const [ key, details ] of Object.entries(listData?.available || {}) ) {
        if ( details.content !== 'filters' || details.external === true ) { continue; }
        if ( /^https?:\/\//i.test(key) ) { continue; }
        out.push(key);
    }
    return out;
}

function preservedActiveKeys() {
    return activeListKeys().filter(key => {
        const details = listData?.available?.[key];
        return details === undefined || details.external === true ||
            key === listData.userFiltersPath || /^https?:\/\//i.test(key);
    });
}

function builtInTarget(profile) {
    const available = listData?.available || {};
    const availableKeys = new Set(availableBuiltInKeys());
    const preserve = preservedActiveKeys();
    let target;

    if ( profile.id === 'balanced' ) {
        target = defaultListKeys.filter(key => key !== listData.userFiltersPath);
    } else if ( profile.id === 'minimal' ) {
        target = coreListKeys.filter(key => availableKeys.has(key));
    } else {
        const groups = listGroupsByProfile.get(profile.id) || new Set();
        target = [
            ...defaultListKeys.filter(key => key !== listData.userFiltersPath),
            ...availableBuiltInKeys().filter(key => groups.has(available[key].group)),
        ];
    }

    return {
        id: profile.id,
        name: profile.name,
        description: profile.description,
        listKeys: Array.from(new Set([ ...target, ...preserve ])),
        noScripting: profile.id === 'strict',
    };
}

function snapshotCurrent(name, id) {
    return {
        id,
        name,
        description: text('filteriumCustomProfileDescription',
            'A saved snapshot of your current filter-list selection and global script-blocking setting.'),
        listKeys: activeListKeys(),
        noScripting: userSettings.noScripting === true,
    };
}

function profileList() {
    return [
        ...builtInProfiles.map(builtInTarget),
        {
            id: 'custom',
            name: text('filteriumProfileCustomName', 'Custom'),
            description: text('filteriumProfileCustomIntro',
                'Save your current setup as a named profile, then make more profiles for different needs.'),
            isTemplate: true,
        },
        ...customProfiles,
    ];
}

function profileMatchesCurrent(profile) {
    const selected = new Set(activeListKeys());
    const target = new Set(profile.listKeys);
    if ( selected.size !== target.size ) { return false; }
    for ( const key of selected ) {
        if ( target.has(key) === false ) { return false; }
    }
    return (userSettings.noScripting === true) === profile.noScripting;
}

function createButton(label, className, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    if ( className ) { button.className = className; }
    button.addEventListener('click', action);
    return button;
}

function render() {
    profilesNode.replaceChildren();
    for ( const profile of profileList() ) {
        const card = document.createElement('article');
        const active = profile.isTemplate !== true && profileMatchesCurrent(profile);
        card.className = `profile-card${active ? ' active' : ''}`;

        const head = document.createElement('div');
        head.className = 'profile-card-head';
        const heading = document.createElement('h3');
        heading.textContent = profile.name;
        head.append(heading);
        const badge = document.createElement('span');
        badge.className = 'profile-badge';
        badge.textContent = profile.isTemplate
            ? text('filteriumProfileCreate', 'Create your own')
            : active
                ? text('filteriumProfileActive', 'Active')
                : profile.id.startsWith('custom-')
                    ? text('filteriumProfileCustom', 'Custom')
                    : text('filteriumProfilePreset', 'Preset');
        head.append(badge);
        card.append(head);

        const description = document.createElement('p');
        description.textContent = profile.description;
        card.append(description);

        const actions = document.createElement('div');
        actions.className = 'profile-card-actions';
        if ( profile.isTemplate ) {
            actions.append(createButton(
                text('filteriumProfileSaveAsCustom', 'Save current setup as a profile'),
                'primary',
                () => qs('#profile-name').focus()
            ));
        } else {
            actions.append(createButton(
                text('filteriumReviewApply', 'Review and apply'),
                'primary',
                () => openPreview(profile)
            ));
        }
        if ( profile.id.startsWith('custom-') ) {
            actions.append(createButton(
                text('filteriumProfileUpdateFromCurrent', 'Update from current'),
                '',
                () => updateFromCurrent(profile)
            ));
            actions.append(createButton(
                text('filteriumProfileRename', 'Rename'),
                '',
                () => renameProfile(profile)
            ));
            actions.append(createButton(
                text('filteriumProfileDuplicate', 'Duplicate'),
                '',
                () => duplicateProfile(profile)
            ));
            actions.append(createButton(
                text('filteriumProfileDelete', 'Delete'),
                'danger',
                () => deleteProfile(profile)
            ));
        }
        card.append(actions);
        profilesNode.append(card);
    }
}

function namedList(key) {
    const details = listData?.available?.[key];
    return details?.title || details?.name || key;
}

function listDiff(targetKeys) {
    const current = new Set(activeListKeys());
    const target = new Set(targetKeys);
    const added = Array.from(target).filter(key => !current.has(key));
    const removed = Array.from(current).filter(key => !target.has(key));
    return { added, removed };
}

function appendChangeGroup(parent, title, values) {
    const group = document.createElement('section');
    group.className = 'profile-change-group';
    const heading = document.createElement('h3');
    heading.textContent = title;
    group.append(heading);
    if ( values.length === 0 ) {
        const empty = document.createElement('p');
        empty.textContent = text('filteriumProfileNoChanges', 'No changes');
        group.append(empty);
    } else {
        const list = document.createElement('ul');
        for ( const value of values ) {
            const item = document.createElement('li');
            item.textContent = value;
            list.append(item);
        }
        group.append(list);
    }
    parent.append(group);
}

function openPreview(profile) {
    pendingProfile = profile;
    const diff = listDiff(profile.listKeys);
    qs('#profile-preview-title').textContent = profile.name;
    qs('#profile-preview-summary').textContent = profile.description;
    const changes = qs('#profile-preview-changes');
    changes.replaceChildren();
    appendChangeGroup(
        changes,
        `${text('filteriumProfileEnableLists', 'Enable filter lists')} (${diff.added.length})`,
        diff.added.map(namedList)
    );
    appendChangeGroup(
        changes,
        `${text('filteriumProfileDisableLists', 'Disable filter lists')} (${diff.removed.length})`,
        diff.removed.map(namedList)
    );
    const currentNoScripting = userSettings.noScripting === true;
    const noScriptingChanges = currentNoScripting === profile.noScripting
        ? [ text('filteriumProfileNoChanges', 'No changes') ]
        : [ profile.noScripting
            ? text('filteriumProfileScriptsBlocked', 'Turn on global script blocking')
            : text('filteriumProfileScriptsAllowed', 'Turn off global script blocking') ];
    appendChangeGroup(
        changes,
        text('filteriumProfileGlobalScriptSetting', 'Global script setting'),
        noScriptingChanges
    );
    qs('#profile-compatibility-warning').hidden =
        diff.added.length === 0 && diff.removed.length === 0 &&
        currentNoScripting === profile.noScripting;
    preview.showModal();
    qs('#profile-cancel').focus();
}

async function refresh() {
    const [ nextLists, nextDefaults, nextSettings ] = await Promise.all([
        vAPI.messaging.send('dashboard', { what: 'getLists' }),
        vAPI.messaging.send('dashboard', { what: 'getDefaultFilterLists' }),
        vAPI.messaging.send('dashboard', { what: 'userSettings' }),
    ]);
    listData = nextLists;
    defaultListKeys = Array.isArray(nextDefaults) ? nextDefaults : [];
    userSettings = nextSettings || {};
    render();
}

async function applyPendingProfile() {
    if ( pendingProfile === undefined ) { return; }
    const profile = pendingProfile;
    const beforeLists = new Set(activeListKeys());
    const targetLists = Array.from(new Set(profile.listKeys));
    const listChanged = beforeLists.size !== targetLists.length ||
        targetLists.some(key => !beforeLists.has(key));
    try {
        if ( listChanged ) {
            await vAPI.messaging.send('dashboard', {
                what: 'applyFilterListSelection',
                toSelect: targetLists,
                toRemove: Array.from(beforeLists).filter(key => !targetLists.includes(key)),
            });
            await vAPI.messaging.send('dashboard', { what: 'reloadAllFilters' });
        }
        await vAPI.messaging.send('dashboard', {
            what: 'userSettings',
            name: 'noScripting',
            value: profile.noScripting,
        });
        preview.close();
        pendingProfile = undefined;
        showStatus(text('filteriumProfileApplied', 'Profile applied. Open tabs may need reloading for page-level changes.'));
        await refresh();
    } catch {
        showStatus(text('filteriumProfileApplyError', 'Could not apply this profile. Your current settings were kept where possible.'));
    }
}

function profileId() {
    return `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function hasDuplicateName(name, excludingId = '') {
    const normalized = name.trim().toLocaleLowerCase();
    return profileList().some(profile =>
        profile.id !== excludingId && profile.name.trim().toLocaleLowerCase() === normalized
    );
}

function createProfile() {
    const input = qs('#profile-name');
    const name = input.value.trim();
    if ( name === '' ) {
        showStatus(text('filteriumProfileNameRequired', 'Enter a name for this profile.'));
        input.focus();
        return;
    }
    if ( hasDuplicateName(name) ) {
        showStatus(text('filteriumProfileNameExists', 'A profile with that name already exists.'));
        input.focus();
        return;
    }
    customProfiles.push(snapshotCurrent(name, profileId()));
    if ( saveProfiles() ) {
        input.value = '';
        showStatus(text('filteriumProfileSaved', 'Current setup saved as a custom profile.'));
        render();
    }
}

function updateFromCurrent(profile) {
    customProfiles = customProfiles.map(current =>
        current.id === profile.id
            ? snapshotCurrent(profile.name, profile.id)
            : current
    );
    if ( saveProfiles() ) {
        showStatus(text('filteriumProfileUpdated', 'Profile updated from the current setup.'));
        render();
    }
}

function renameProfile(profile) {
    const name = window.prompt(text('filteriumProfileRenamePrompt', 'New profile name'), profile.name);
    if ( name === null ) { return; }
    const trimmed = name.trim();
    if ( trimmed === '' || hasDuplicateName(trimmed, profile.id) ) {
        showStatus(text('filteriumProfileNameInvalid', 'Choose a non-empty name that is not already used.'));
        return;
    }
    customProfiles = customProfiles.map(current =>
        current.id === profile.id ? { ...current, name: trimmed } : current
    );
    if ( saveProfiles() ) { render(); }
}

function duplicateProfile(profile) {
    let name = `${profile.name} copy`;
    let suffix = 2;
    while ( hasDuplicateName(name) ) {
        name = `${profile.name} copy ${suffix}`;
        suffix += 1;
    }
    customProfiles.push({ ...profile, id: profileId(), name });
    if ( saveProfiles() ) {
        showStatus(text('filteriumProfileDuplicated', 'Profile duplicated.'));
        render();
    }
}

function deleteProfile(profile) {
    if ( window.confirm(text('filteriumProfileDeleteConfirm', 'Delete this saved profile? Current protection settings will not change.')) !== true ) { return; }
    customProfiles = customProfiles.filter(current => current.id !== profile.id);
    if ( saveProfiles() ) {
        showStatus(text('filteriumProfileDeleted', 'Profile deleted. Current protection settings were not changed.'));
        render();
    }
}

qs('#save-profile').addEventListener('click', createProfile);
qs('#profile-name').addEventListener('keydown', ev => {
    if ( ev.key === 'Enter' ) { createProfile(); }
});
qs('#profile-cancel').addEventListener('click', ( ) => {
    preview.close();
    pendingProfile = undefined;
});
qs('#profile-confirm').addEventListener('click', applyPendingProfile);

refresh().catch(( ) => {
    showStatus(text('filteriumProfileLoadError', 'Could not load profile options.'));
});
