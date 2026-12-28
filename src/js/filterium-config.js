/*******************************************************************************

    Filterium configuration backup and restore controls
    This module uses uBlock Origin's existing local backup and restore APIs.

    The restore path can only be called after a category preview and explicit
    user action. Partial imports are merged with the current backup first.

*******************************************************************************/

import {
    categoryFields,
    mergeSelectedCategories,
    normalizeImport,
    selectedListsFrom,
} from './filterium-config-core.js';
import { qs$, qsa$ } from './dom.js';

/******************************************************************************/

const categoryInputs = new Map(
    Array.from(qsa$('.filterium-backup-category'), input => [ input.value, input ])
);

let pendingRestore;

function selectedCategories() {
    return Array.from(categoryInputs.entries())
        .filter(([, input]) => input.checked)
        .map(([category]) => category);
}

function categoryLabel(category) {
    return categoryInputs.get(category)?.nextElementSibling?.textContent.trim() || category;
}

function setStatus(text) {
    qs$('#filteriumBackupStatus').textContent = text;
}

async function getBackup(preview = false) {
    const response = await vAPI.messaging.send('dashboard', {
        what: 'backupUserData',
        preview,
    });
    if ( response?.userData instanceof Object === false ) {
        throw new Error('The current configuration could not be read.');
    }
    return response.userData;
}

function subsetForExport(data, categories) {
    const subset = {
        timeStamp: data.timeStamp,
        version: data.version,
    };
    for ( const category of categories ) {
        for ( const field of categoryFields[category] ) {
            if ( Object.hasOwn(data, field) ) {
                subset[field] = data[field];
            }
        }
        if ( category === 'filterLists' ) {
            subset.selectedFilterLists = selectedListsFrom(data) || [];
        }
        if ( category === 'trustedSites' && Array.isArray(subset.whitelist) === false ) {
            subset.whitelist = typeof data.netWhitelist === 'string'
                ? data.netWhitelist.split('\n').filter(Boolean)
                : [];
        }
    }
    return subset;
}

function downloadJSON(data, filename) {
    const blob = new Blob([ JSON.stringify(data, null, 2) ], {
        type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(( ) => URL.revokeObjectURL(url), 30000);
}

async function exportSelected() {
    const categories = selectedCategories();
    if ( categories.length === 0 ) {
        setStatus('Select at least one category to export.');
        return;
    }
    try {
        const data = await getBackup();
        const allCategories = Object.keys(categoryFields);
        const isComplete = allCategories.every(category => categories.includes(category));
        const selectedData = isComplete ? data : subsetForExport(data, categories);
        const output = isComplete
            ? selectedData
            : {
                filteriumBackup: {
                    formatVersion: 1,
                    exportedAt: new Date().toISOString(),
                    categories,
                },
                userData: selectedData,
            };
        const stamp = new Date().toISOString().replace(/[:.]/g, '-');
        downloadJSON(output, `Filterium-configuration-${stamp}.json`);
        setStatus(isComplete
            ? 'Full configuration backup downloaded in the uBlock-compatible format.'
            : `Downloaded ${categories.length} selected configuration categories.`);
    } catch (error) {
        setStatus(error.message || 'The configuration could not be exported.');
    }
}

function describeCategory(category, incoming, current) {
    const label = categoryLabel(category);
    if ( category === 'settings' || category === 'advancedSettings' ) {
        const field = category === 'settings' ? 'userSettings' : 'hiddenSettings';
        const oldSettings = current[field] || {};
        const newSettings = incoming[field] || {};
        const changed = Object.keys(newSettings).filter(key =>
            JSON.stringify(newSettings[key]) !== JSON.stringify(oldSettings[key])
        ).length;
        if ( category === 'advancedSettings' && incoming.hiddenSettingsString ) {
            return `${label}: the backup contains advanced settings in legacy text format.`;
        }
        return `${label}: ${changed} setting${changed === 1 ? '' : 's'} would change.`;
    }
    if ( category === 'filterLists' ) {
        const oldLists = new Set(selectedListsFrom(current) || []);
        const newLists = new Set(selectedListsFrom(incoming) || []);
        const added = Array.from(newLists).filter(key => !oldLists.has(key)).length;
        const removed = Array.from(oldLists).filter(key => !newLists.has(key)).length;
        return `${label}: ${added} list${added === 1 ? '' : 's'} added, ${removed} removed.`;
    }
    if ( category === 'myFilters' ) {
        const oldCount = Array.isArray(current.userFilters)
            ? current.userFilters.length
            : String(current.userFilters || '').split('\n').filter(Boolean).length;
        const newCount = Array.isArray(incoming.userFilters)
            ? incoming.userFilters.length
            : String(incoming.userFilters || '').split('\n').filter(Boolean).length;
        return `${label}: ${oldCount} current lines will be replaced with ${newCount} lines.`;
    }
    if ( category === 'rules' ) {
        const changed = categoryFields.rules.filter(field =>
            typeof incoming[field] === 'string' && incoming[field] !== current[field]
        );
        return `${label}: ${changed.length} of 3 rule areas would change.`;
    }
    if ( category === 'trustedSites' ) {
        const currentSites = Array.isArray(current.whitelist)
            ? current.whitelist
            : String(current.netWhitelist || '').split('\n').filter(Boolean);
        const newSites = Array.isArray(incoming.whitelist)
            ? incoming.whitelist
            : String(incoming.netWhitelist || '').split('\n').filter(Boolean);
        return `${label}: ${currentSites.length} current entries would be replaced with ${newSites.length} entries.`;
    }
    return `${label}: values from the selected backup would replace current values.`;
}

async function previewImport(file) {
    if ( file === undefined || file.name === '' ) { return; }
    if ( file.size > 16 * 1024 * 1024 ) {
        setStatus('This backup is larger than the 16 MiB import limit.');
        return;
    }
    try {
        const parsed = normalizeImport(JSON.parse(await file.text()));
        const selected = selectedCategories().filter(category => parsed.available.has(category));
        if ( selected.length === 0 ) {
            throw new Error('Select at least one category that is available in this backup.');
        }
        const current = await getBackup(true);
        pendingRestore = { file: file.name, ...parsed, selected, current };
        const preview = qs$('#filteriumBackupPreview');
        const date = Number.isFinite(parsed.data.timeStamp)
            ? new Date(parsed.data.timeStamp).toLocaleString()
            : 'not recorded';
        qs$('#filteriumBackupPreviewSummary').textContent =
            `File: ${file.name}. Backup date: ${date}. Review the selected categories before applying.`;
        const changes = qs$('#filteriumBackupPreviewChanges');
        changes.replaceChildren();
        for ( const category of selected ) {
            const item = document.createElement('li');
            item.textContent = describeCategory(category, parsed.data, current);
            changes.append(item);
        }
        for ( const input of categoryInputs.values() ) {
            input.disabled = !parsed.available.has(input.value);
        }
        preview.showModal();
    } catch (error) {
        setStatus(error.message || 'The selected file could not be read.');
    }
}

async function applyImport() {
    if ( pendingRestore === undefined ) { return; }
    const pending = pendingRestore;
    try {
        const current = await getBackup(true);
        const userData = mergeSelectedCategories(current, pending.data, pending.selected);
        setStatus(`Applying ${pending.selected.length} reviewed categories. Filterium will restart.`);
        qs$('#filteriumBackupPreview').close();
        await vAPI.messaging.send('dashboard', {
            what: 'restoreUserData',
            userData,
            file: pending.file,
        });
    } catch (error) {
        setStatus(error.message || 'The reviewed configuration could not be restored.');
    }
}

const filePicker = qs$('#filteriumBackupFilePicker');
qs$('#filteriumExportBackup').addEventListener('click', exportSelected);
qs$('#filteriumImportBackup').addEventListener('click', ( ) => {
    filePicker.value = '';
    filePicker.click();
});
filePicker.addEventListener('change', ( ) => previewImport(filePicker.files[0]));
qs$('#filteriumBackupApply').addEventListener('click', applyImport);
qs$('#filteriumBackupCancel').addEventListener('click', ( ) => {
    pendingRestore = undefined;
    qs$('#filteriumBackupPreview').close();
});
qs$('#filteriumBackupPreview').addEventListener('close', ( ) => {
    for ( const input of categoryInputs.values() ) {
        input.disabled = false;
    }
});
