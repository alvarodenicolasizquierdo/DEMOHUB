# DEMOHUB

A home for small demos and tools. Each project lives in its own folder with its own README.

## Projects

| Folder | What it is | Status |
| --- | --- | --- |
| [`notebooklm-cloner/`](notebooklm-cloner/) | Chrome extension (Manifest V3) that copies NotebookLM notebooks, or whole collections, from one Google account to another | v0.1.0 scaffold |

## NotebookLM Cloner

NotebookLM has no copy API and no ownership transfer. This extension works around that by re-creating notebooks through the UI in a second account.

### Install

1. Open `chrome://extensions`, switch on Developer mode, choose **Load unpacked** and select the `notebooklm-cloner/` folder.
2. Sign in to both Google accounts in the same Chrome profile and note the `authuser` index of each (it is visible in the URL).

### Use

1. Open the source notebook, or a collection page, under the source account.
2. In the popup, choose **Capture this notebook** or **Capture all notebooks on this page**.
3. Enter the target account's `authuser` index, choose **Create copies in target account** and leave the new tab open.
4. **Export library** lists the sources that could not be added automatically.

### Known limits

- Only sources with a public URL (web pages, YouTube) are re-added. Uploaded files, pasted text and generated notes are listed for manual handling.
- "Move" means copy. Delete the original yourself.
- The selectors in `selectors.js` are untested guesses. Use **Debug dump** and adjust them before relying on the extension.
- Copy only content you are entitled to use.

### Data handling

Nothing leaves the browser. No remote code, no analytics. Captured notebook titles, source URLs and job state are kept in local extension storage.

Full notes: [`notebooklm-cloner/README.md`](notebooklm-cloner/README.md) and [`notebooklm-cloner/CHROMEWEBSTORE.md`](notebooklm-cloner/CHROMEWEBSTORE.md).
