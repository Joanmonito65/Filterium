import { applyUiPreferences } from './filterium-ui-preferences.js';

vAPI.messaging.send('dashboard', { what: 'userSettings' }).then(settings => {
    applyUiPreferences(settings);
});
