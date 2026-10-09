(() => {
  const S = self.NBC_SELECTORS;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const qa = sels => sels.flatMap(s => [...document.querySelectorAll(s)]);
  const authuser = () => new URL(location.href).searchParams.get('authuser') || '0';
  const isNotebookPage = () => /\/notebook\/[0-9a-f-]{20,}/i.test(location.pathname);

  async function waitFor(fn, timeout = 15000) {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) { const v = fn(); if (v) return v; await sleep(250); }
    return null;
  }
  const byText = (re, root = document) =>
    [...root.querySelectorAll('button, [role="button"], [role="menuitem"], [role="tab"], a')]
      .find(el => new RegExp(re, 'i').test((el.innerText || el.getAttribute('aria-label') || '').trim()));

  function setValue(el, value) {
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function scrape() {
    const title = (document.querySelector('input[aria-label*="title" i]')?.value
      || document.querySelector('h1')?.innerText || document.title).trim();
    const seen = new Set();
    const sources = [];
    for (const el of qa(S.sourceItems)) {
      const name = (el.innerText || '').trim().split('\n')[0];
      const href = el.querySelector(S.sourceLink)?.href || null;
      const key = href || name;
      if (!name || seen.has(key)) continue;
      seen.add(key);
      sources.push({ name, url: href, kind: /youtube\.com|youtu\.be/.test(href || '') ? 'youtube' : href ? 'web' : 'unknown' });
    }
    return { title, url: location.href, capturedAt: Date.now(), sources };
  }

  function listNotebookLinks() {
    return [...new Set(qa(S.notebookLinks).map(a => a.href))];
  }

  // ---- Replay: create notebook in the target account and add sources, surviving page navigations
  async function addSource(src) {
    const add = await waitFor(() => byText(S.addSourceText));
    if (!add) throw new Error('Add-source button not found');
    add.click();
    const kind = byText(src.kind === 'youtube' ? S.youtubeText : S.websiteText);
    if (!kind) throw new Error('Source-type option not found');
    kind.click();
    const input = await waitFor(() => document.querySelector('input[type="url"], input[type="text"], textarea'));
    if (!input) throw new Error('URL field not found');
    setValue(input, src.url);
    await sleep(300);
    byText(S.insertText)?.click();
    await sleep(2500);
  }

  async function step() {
    const { job } = await chrome.storage.local.get('job');
    if (!job || !job.active) return;
    if (authuser() !== String(job.target)) return;
    const item = job.items[job.idx];
    if (!item) { await chrome.storage.local.set({ job: { ...job, active: false }, progress: 'Replay finished' }); return; }

    if (!isNotebookPage()) {
      const btn = await waitFor(() => byText(S.createNotebookText));
      if (!btn) { await chrome.storage.local.set({ progress: 'Could not find "Create notebook". Tune selectors.js' }); return; }
      btn.click();
      return; // the page navigates to the new notebook; step() re-runs on load
    }
    const titleInput = document.querySelector('input[aria-label*="title" i]');
    if (titleInput) setValue(titleInput, item.title);
    const failed = [];
    for (const src of item.sources.filter(s => s.url)) {
      try { await addSource(src); } catch (e) { failed.push({ src: src.name, error: String(e) }); }
    }
    const manual = item.sources.filter(s => !s.url).map(s => s.name);
    const next = { ...job, idx: job.idx + 1, report: [...(job.report || []), { title: item.title, failed, manual }] };
    await chrome.storage.local.set({ job: next, progress: `Done ${next.idx}/${job.items.length}` });
    location.href = `https://${location.host}/?authuser=${job.target}`;
  }

  chrome.runtime.onMessage.addListener((msg, _s, send) => {
    if (msg.type === 'scrape') send(scrape());
    else if (msg.type === 'links') send({ links: listNotebookLinks(), authuser: authuser() });
    else if (msg.type === 'debug') send({
      url: location.href,
      sourceCounts: S.sourceItems.map(s => [s, document.querySelectorAll(s).length]),
      linkCount: listNotebookLinks().length,
      buttons: [...document.querySelectorAll('button, [role="button"]')].slice(0, 60)
        .map(b => (b.innerText || b.getAttribute('aria-label') || '').trim()).filter(Boolean)
    });
    return true;
  });

  step();
})();
