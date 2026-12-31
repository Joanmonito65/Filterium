# Keyboard shortcuts

Filterium adds Chromium extension commands for opening its interfaces and acting on the current site. They use Chromium's `commands` API; Filterium does not intercept ordinary page keystrokes to implement these shortcuts.

## Commands

| Action | Suggested default |
| --- | --- |
| Open Filterium popup | `Alt+Shift+U` |
| Open dashboard | `Alt+Shift+D` |
| Open request logger | `Alt+Shift+L` |
| Toggle protection for the current website | `Alt+Shift+P` |
| Open Statistics | Assign in the browser's extension shortcut manager. |

The browser or operating system may reserve a suggested combination. Chromium lets the user change or clear assignments at `chrome://extensions/shortcuts`; Settings → Appearance also links to the shortcut manager. Brave uses its extensions shortcuts page. The toggle-current-site command follows the same upstream site-protection/trusted-site mechanism used by the popup. It cannot act on browser-internal pages and does nothing while Filterium's global pause is active.

Original uBlock Origin shortcuts and keyboard controls remain upstream functionality. See the [uBlock Origin wiki](https://github.com/gorhill/uBlock/wiki) for those controls.
