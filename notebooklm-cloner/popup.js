const $ = id => document.getElementById(id);
const status = t => { $('status').textContent = t; };
const activeTab = async () => (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
async function refresh() {
  const { library = [], progress = '' } = await chrome.storage.local.get(['library', 'progress']);
  $('count').textContent = library.length; if (progress) status(progress);
}
$('one').onclick = async () => {
  const r = await chrome.tabs.sendMessage((await activeTab()).id, { type: 'scrape' });
  const { library = [] } = await chrome.storage.local.get('library');
  await chrome.storage.local.set({ library: [...library, r] });
  status(`Captured "${r.title}" with ${r.sources.length} source(s), ${r.sources.filter(s => !s.url).length} without a URL`);
  refresh();
};
$('many').onclick = async () => {
  const { links } = await chrome.tabs.sendMessage((await activeTab()).id, { type: 'links' });
  if (!links.length) return status('No notebook links found on this page.');
  status(`Capturing ${links.length} notebooks in the background...`);
  chrome.runtime.sendMessage({ type: 'captureList', urls: links }, refresh);
};
$('replay').onclick = async () => {
  const { library = [] } = await chrome.storage.local.get('library');
  if (!library.length) return status('Library is empty.');
  const target = $('target').value;
  await chrome.storage.local.set({ job: { active: true, target, idx: 0, items: library, report: [] } });
  chrome.tabs.create({ url: `https://notebook.google.com/?authuser=${target}` });
  status('Replay started in a new tab. Keep it open.');
};
$('export').onclick = async () => {
  const { library = [], job } = await chrome.storage.local.get(['library', 'job']);
  const blob = new Blob([JSON.stringify({ library, report: job?.report }, null, 2)], { type: 'application/json' });
  chrome.tabs.create({ url: URL.createObjectURL(blob) });
};
$('clear').onclick = async () => { await chrome.storage.local.remove(['library', 'job', 'progress']); refresh(); };
$('debug').onclick = async () => {
  status(JSON.stringify(await chrome.tabs.sendMessage((await activeTab()).id, { type: 'debug' }), null, 2));
};
refresh();
