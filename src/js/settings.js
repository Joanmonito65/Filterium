/*******************************************************************************

    uBlock Origin - a comprehensive, efficient content blocker
    Copyright (C) 2014-present Raymond Hill

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU General Public License as published by
    the Free Software Foundation, either version 3 of the License, or
    (at your option) any later version.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU General Public License for more details.

    You should have received a copy of the GNU General Public License
    along with this program.  If not, see {http://www.gnu.org/licenses/}.

    Home: https://github.com/gorhill/uBlock
*/

import {
    applyCustomUiCss,
    applyUiPreferences,
    validateCustomUiCss,
} from './filterium-ui-preferences.js';
import { dom, qs$, qsa$ } from './dom.js';
import { setAccentColor, setTheme } from './theme.js';
import { i18n$ } from './i18n.js';
import { setupAppearanceControls } from './filterium-appearance.js';

/******************************************************************************/

function onLocalDataReceived(details) {
    let v, unit;
    if ( typeof details.storageUsed === 'number' ) {
        v = details.storageUsed;
        if ( v < 1e3 ) {
            unit = 'genericBytes';
        } else if ( v < 1e6 ) {
            v /= 1e3;
            unit = 'KB';
        } else if ( v < 1e9 ) {
            v /= 1e6;
            unit = 'MB';
        } else {
            v /= 1e9;
            unit = 'GB';
        }
    } else {
        v = '?';
        unit = '';
    }
    dom.text(
        '#storageUsed',
        i18n$('storageUsed')
            .replace('{{value}}', v.toLocaleString(undefined, { maximumSignificantDigits: 3 }))
            .replace('{{unit}}', unit && i18n$(unit) || '')
    );

    const timeOptions = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        timeZoneName: 'short'
    };

    const lastBackupFile = details.lastBackupFile || '';
    if ( lastBackupFile !== '' ) {
        const dt = new Date(details.lastBackupTime);
        const text = i18n$('settingsLastBackupPrompt');
        const node = qs$('#settingsLastBackupPrompt');
        node.textContent = text + '\xA0' + dt.toLocaleString('fullwide', timeOptions);
        node.style.display = '';
    }

    const lastRestoreFile = details.lastRestoreFile || '';
    if ( lastRestoreFile !== '' ) {
        const dt = new Date(details.lastRestoreTime);
        const text = i18n$('settingsLastRestorePrompt');
        const node = qs$('#settingsLastRestorePrompt');
        node.textContent = text + '\xA0' + dt.toLocaleString('fullwide', timeOptions);
        node.style.display = '';
    }

    if ( details.cloudStorageSupported === false ) {
        dom.attr('[data-setting-name="cloudStorageEnabled"]', 'disabled', '');
    }

    if ( details.privacySettingsSupported === false ) {
        dom.attr('[data-setting-name="prefetchingDisabled"]', 'disabled', '');
        dom.attr('[data-setting-name="hyperlinkAuditingDisabled"]', 'disabled', '');
        dom.attr('[data-setting-name="webrtcIPAddressHidden"]', 'disabled', '');
    }
}

/******************************************************************************/

function resetUserData() {
    const msg = i18n$('aboutResetDataConfirm');
    const proceed = window.confirm(msg);
    if ( proceed !== true ) { return; }
    vAPI.messaging.send('dashboard', {
        what: 'resetUserData',
    });
}

/******************************************************************************/

function synchronizeDOM() {
    dom.cl.toggle(
        dom.body,
        'advancedUser',
        qs$('[data-setting-name="advancedUserEnabled"]').checked === true
    );
}

/******************************************************************************/

function changeUserSettings(name, value) {
    const save = vAPI.messaging.send('dashboard', {
        what: 'userSettings',
        name,
        value,
    });

    // Maybe reflect some changes immediately
    switch ( name ) {
    case 'uiTheme':
        setTheme(value, true);
        break;
    case 'uiAccentCustom':
    case 'uiAccentCustom0':
        setAccentColor(
            qs$('[data-setting-name="uiAccentCustom"]').checked,
            qs$('[data-setting-name="uiAccentCustom0"]').value,
            true
        );
        break;
    case 'filteriumSettingsDesign':
        applySettingsDesign(value);
        break;
    case 'filteriumCustomCSS':
        applyCustomUiCss(value);
        break;
    default:
        break;
    }
    return save;
}

function applySettingsDesign(value) {
    const stylesheet = qs$('#filterium-settings-style');
    if ( stylesheet ) {
        stylesheet.disabled = value !== 'modern';
    }
    document.documentElement.dataset.filteriumSettingsDesign =
        value === 'classic' ? 'classic' : 'modern';
}

/******************************************************************************/

function setupCloudSyncInfo() {
    const button = qs$('#filteriumCloudSyncInfo');
    const details = qs$('#filteriumCloudSyncDetails');
    if ( button === null || details === null ) { return; }

    const setExpanded = expanded => {
        details.hidden = !expanded;
        button.setAttribute('aria-expanded', String(expanded));
    };

    dom.on(button, 'click', () => {
        setExpanded(details.hidden);
    });
    document.addEventListener('click', ev => {
        if ( button.contains(ev.target) || details.contains(ev.target) ) { return; }
        setExpanded(false);
    });
    document.addEventListener('keydown', ev => {
        if ( ev.key !== 'Escape' || details.hidden ) { return; }
        setExpanded(false);
        button.focus();
    });
}

/******************************************************************************/

function onValueChanged(ev) {
    const input = ev.target;
    const name = dom.attr(input, 'data-setting-name');
    let value = input.value;
    // Maybe sanitize value
    switch ( name ) {
    case 'largeMediaSize':
        value = Math.min(Math.max(Math.floor(parseInt(value, 10) || 0), 0), 1000000);
        break;
    case 'filteriumCustomCSS': {
        const result = validateCustomUiCss(value);
        if ( result.valid === false ) {
            const status = qs$('#filteriumCustomCSSStatus');
            if ( status ) {
                status.textContent = result.reason === 'length'
                    ? i18n$('filteriumCustomCssTooLong') || 'Custom CSS is too long. Shorten it and try again.'
                    : result.reason === 'network'
                        ? i18n$('filteriumCustomCssNetworkBlocked') || 'Remote CSS imports and URLs are blocked to keep this setting local.'
                        : i18n$('filteriumCustomCssInvalid') || 'Enter CSS text to preview and save.';
                status.dataset.state = 'error';
            }
            return;
        }
        value = result.value;
        break;
    }
    default:
        break;
    }
    if ( value !== input.value ) {
        input.value = value;
    }

    const save = changeUserSettings(name, value);
    if ( name === 'filteriumCustomCSS' ) {
        const status = qs$('#filteriumCustomCSSStatus');
        if ( status ) {
            status.textContent = i18n$('filteriumCustomCssSaving') || 'Saving custom appearance…';
            status.dataset.state = 'saving';
        }
        Promise.resolve(save).then(( ) => {
            if ( status && input.value === value ) {
                status.textContent = i18n$('filteriumCustomCssSaved') || 'Custom appearance saved.';
                status.dataset.state = 'saved';
            }
        }, ( ) => {
            if ( status ) {
                status.textContent = i18n$('filteriumCustomCssSaveFailed') || 'Could not save custom appearance.';
                status.dataset.state = 'error';
            }
        });
    }
}

function setupCustomCssEditor() {
    const input = qs$('#filteriumCustomCSS');
    const status = qs$('#filteriumCustomCSSStatus');
    const reset = qs$('#filteriumCustomCSSReset');
    if ( !input || !status ) { return; }

    dom.on(input, 'input', ( ) => {
        const result = validateCustomUiCss(input.value);
        if ( result.valid === false ) {
            status.textContent = result.reason === 'length'
                ? i18n$('filteriumCustomCssTooLong') || 'Custom CSS is too long. Shorten it and try again.'
                : result.reason === 'network'
                    ? i18n$('filteriumCustomCssNetworkBlocked') || 'Remote CSS imports and URLs are blocked to keep this setting local.'
                    : i18n$('filteriumCustomCssInvalid') || 'Enter CSS text to preview and save.';
            status.dataset.state = 'error';
            return;
        }
        applyCustomUiCss(result.value);
        status.textContent = i18n$('filteriumCustomCssPreview') || 'Preview active. Changes save when you leave this field.';
        status.dataset.state = 'preview';
    });
    dom.on(reset, 'click', ( ) => {
        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
    });
}

/******************************************************************************/

// TODO: use data-* to declare simple settings

function onUserSettingsReceived(details) {
    applyUiPreferences(details);
    applySettingsDesign(details.filteriumSettingsDesign);
    const checkboxes = qsa$('[data-setting-type="bool"]');
    const onchange = ev => {
        const checkbox = ev.target;
        const name = checkbox.dataset.settingName || '';
        changeUserSettings(name, checkbox.checked);
        synchronizeDOM();
    };
    for ( const checkbox of checkboxes ) {
        const name = dom.attr(checkbox, 'data-setting-name') || '';
        if ( details[name] === undefined ) {
            dom.attr(checkbox.closest('.checkbox'), 'disabled', '');
            dom.attr(checkbox, 'disabled', '');
            continue;
        }
        checkbox.checked = details[name] === true;
        dom.on(checkbox, 'change', onchange);
    }

    if ( details.canLeakLocalIPAddresses === true ) {
        qs$('[data-setting-name="webrtcIPAddressHidden"]')
            .closest('div.li')
            .style.display = '';
    }

    qsa$('[data-setting-type="value"]').forEach(function(elem) {
        elem.value = details[dom.attr(elem, 'data-setting-name')];
        dom.on(elem, 'change', onValueChanged);
    });

    setupAppearanceControls();
    setupCustomCssEditor();

    dom.on('#reset', 'click', resetUserData);

    synchronizeDOM();
}

/******************************************************************************/

self.wikilink = 'https://github.com/gorhill/uBlock/wiki/Dashboard:-Settings';

self.hasUnsavedData = function() {
    return false;
};

/******************************************************************************/

vAPI.messaging.send('dashboard', { what: 'userSettings' }).then(result => {
    onUserSettingsReceived(result);
});

vAPI.messaging.send('dashboard', { what: 'getLocalData' }).then(result => {
    onLocalDataReceived(result);
});

setupCloudSyncInfo();

// https://github.com/uBlockOrigin/uBlock-issues/issues/591
dom.on(
    '[data-i18n-title="settingsAdvancedUserSettings"]',
    'click',
    self.uBlockDashboard.openOrSelectPage
);

/******************************************************************************/
