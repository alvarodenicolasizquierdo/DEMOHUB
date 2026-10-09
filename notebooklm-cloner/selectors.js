// All page-specific guesses live here. Tune these first if something does not work.
// Use the "Debug dump" button in the popup to see what the page actually contains.
self.NBC_SELECTORS = {
  // Links to notebooks on home / collection pages
  notebookLinks: ['a[href*="/notebook/"]'],
  // One element per source in the notebook's source panel
  sourceItems: [
    '[data-source-id]',
    '.single-source-container',
    'source-picker [role="listitem"]',
    '[class*="source-item"]',
    '[class*="source-title"]'
  ],
  // Any anchor inside a source row that points to the original content
  sourceLink: 'a[href^="http"]',
  // Text patterns (regex source, case-insensitive) for UI automation
  createNotebookText: '^(create( new)?( notebook)?|new notebook)$',
  addSourceText: '^(add( a)? sources?|\\+ ?add)$',
  websiteText: 'website|link|url',
  youtubeText: 'youtube',
  insertText: '^(insert|add|import)$'
};
