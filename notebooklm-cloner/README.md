# NotebookLM Cloner (MV3, unpacked)

Copies notebooks you can open (public/shared, or yours) into another Google account by re-creating them in the UI.

## Install
1. `chrome://extensions` -> Developer mode -> Load unpacked -> select this folder.
2. Sign in to both accounts in the same Chrome profile. Find the `authuser=N` index of each (visible in the URL).

## Use
1. Open the source notebook (or a collection page) under the source account.
2. Popup -> **Capture this notebook** or **Capture all notebooks on this page**.
3. Enter the target account's `authuser` index -> **Create copies in target account** and leave the new tab open.
4. **Export library** shows a report of sources that could not be added automatically.

## Known limits
- Only sources with a public URL (web pages, YouTube) can be re-added. Uploaded files, pasted text, and generated notes are listed for manual handling.
- NotebookLM exposes no copy API and no ownership transfer. "Move" means copy; delete the original yourself.
- Selectors in `selectors.js` are untested guesses. Use **Debug dump** and adjust them. Chrome DevTools for agents (`--categoryExtensions --autoConnect`) is the fastest way to iterate.
- Respect the notebook owners' terms; only copy content you are entitled to use.
