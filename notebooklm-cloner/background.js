// Captures a list of notebooks (e.g. a whole collection) by opening each one in a background tab.
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function captureOne(url) {
  const tab = await chrome.tabs.create({ url, active: false });
  try {
    await new Promise(res => {
      const l = (id, info) => { if (id === tab.id && info.status === 'complete') { chrome.tabs.onUpdated.removeListener(l); res(); } };
      chrome.tabs.onUpdated.addListener(l);
    });
    await sleep(4000); // let the SPA render its source panel
    return await chrome.tabs.sendMessage(tab.id, { type: 'scrape' });
  } finally {
    chrome.tabs.remove(tab.id);
  }
}

chrome.runtime.onMessage.addListener((msg, _s, send) => {
  if (msg.type !== 'captureList') return;
  (async () => {
    const out = [];
    for (let i = 0; i < msg.urls.length; i++) {
      await chrome.storage.local.set({ progress: `Capturing ${i + 1}/${msg.urls.length}` });
      try { out.push(await captureOne(msg.urls[i])); }
      catch (e) { out.push({ url: msg.urls[i], error: String(e) }); }
    }
    const { library = [] } = await chrome.storage.local.get('library');
    await chrome.storage.local.set({ library: library.concat(out), progress: `Captured ${out.length} notebook(s)` });
    send({ ok: true, count: out.length });
  })();
  return true;
});
