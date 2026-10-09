# Chrome Web Store listing notes

## Permission justifications
- `storage`: keeps captured notebook titles and source URLs, and the replay job state, locally.
- `tabs`: opens notebooks in background tabs to capture them and opens the target account's home page.
- `scripting`: reserved for content-script injection; remove if unused before submission.
- Host `notebook.google.com` and `notebooklm.google.com`: the only sites the extension reads and automates.

## Single purpose
Copy NotebookLM notebooks and collections that the user can already access into another Google account the user controls.

## Data handling
Nothing leaves the browser. No remote code, no analytics.
