#!/usr/bin/env node
// Menu memory check for the built site (run after `npm run build`).
//
// What a reader opens or closes in the menu stays so across pages and refreshes; the current page's groups are open on
// arrival and stay open on the next pages; nothing in the menu moves after the first paint (src/components/Sidebar.astro). Runs each case at desktop,
// low-window and phone size against dist/, whose HTML is sent in slow pieces so that a half-parsed menu can be painted.
// Usage: node scripts/check-menu-memory.mjs [chromium|firefox|webkit] [port]
import { existsSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import * as playwright from 'playwright';

const engine = process.argv[2] || 'chromium';
const port = Number(process.argv[3] || 4351);
const base = `http://127.0.0.1:${port}`;

// A page in a plain group, one in another, and one two levels down.
const vault = { path: '/vault/', groups: ['Accounts and secrets'] };
const memory = { path: '/memory/', groups: ['Memory and history'] };
const nested = { path: '/workspaces/', groups: ['Windows and panes', 'Windows and panes > Window and workspaces'] };
const inner = nested.groups[1];
const guide = { path: '/user-guide/', groups: ['Getting started'] };
for (const { path } of [vault, memory, nested, guide]) {
  if (!existsSync(`dist${path}index.html`)) {
    console.error(`build first (or update the pages in this script): ${path}`);
    process.exit(2);
  }
}

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json', '.woff2': 'font/woff2' };
// A group that wasn't there before, put first: every other group moves down one place.
const NEW_GROUP = '<li><details><summary><span class="group-label"><span class="large">New group</span></span></summary><sl-sidebar-restore data-index="0"></sl-sidebar-restore><ul></ul></details></li>';
let menuChanged = false;
const root = resolve('dist');
const server = createServer(async (req, res) => {
  try {
    let file = resolve(root, '.' + decodeURIComponent(new URL(req.url, base).pathname));
    if (file !== root && !file.startsWith(root + sep)) return void res.writeHead(403).end();
    if ((await stat(file).catch(() => null))?.isDirectory()) file = join(file, 'index.html');
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' });
    if (extname(file) !== '.html') return void res.end(body);
    let html = body.toString();
    if (menuChanged) html = html.replace(/<ul class="top-level[^>]*>/, (ul) => ul + NEW_GROUP);
    // Cut inside the menu: after its third group, and before its last.
    const cuts = [...html.matchAll(/<sl-sidebar-restore/g)].map((m) => m.index);
    let from = 0;
    for (const at of [cuts[3], cuts.at(-1)]) {
      res.write(html.slice(from, at));
      from = at;
      await sleep(60);
    }
    res.end(html.slice(from));
  } catch { res.writeHead(404).end(); }
});
await new Promise((ok) => server.listen(port, '127.0.0.1', ok));

// In the page: the menu's groups by their path of labels, and a record of every frame from the first one on.
const inPage = () => {
  window.menuGroups = () => Object.fromEntries([...document.querySelectorAll('#starlight__sidebar details')].filter((d) => d.querySelector(':scope > sl-sidebar-restore')).map((d) => {
    const path = [];
    for (let g = d; g; g = g.parentElement.closest('details')) path.unshift(g.querySelector('summary .large').textContent.trim());
    return [path.join(' > '), d.open];
  }));
  window.menuFrames = [];
  const frame = () => {
    const pane = document.getElementById('starlight__sidebar');
    const done = !!document.querySelector('.main-frame');
    if (pane) window.menuFrames.push({ groups: window.menuGroups(), top: done && pane.getClientRects().length ? pane.scrollTop : null });
    if (window.menuFrames.length < 600) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};

const browser = await playwright[engine].launch();
let failed = 0, passed = 0;
const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());

for (const view of [{ name: 'desktop', width: 1280, height: 900 }, { name: 'low window', width: 1280, height: 420 }, { name: 'phone', width: 390, height: 700 }]) {
  const phone = view.name === 'phone';
  const check = (what, ok, saw) => {
    if (ok) return void passed++;
    failed++;
    console.error(`FAIL ${engine}, ${view.name}: ${what}${saw === undefined ? '' : `; saw ${JSON.stringify(saw)}`}`);
  };

  /** A reader with an empty browser: `tab` opens a page in it. */
  const reader = async (prepare) => {
    const context = await browser.newContext({ viewport: { width: view.width, height: view.height }, hasTouch: phone });
    await context.addInitScript(inPage);
    if (prepare) await context.addInitScript(prepare);
    const tab = async (at) => {
      const page = await context.newPage();
      const settled = async () => {
        await page.waitForLoadState('load');
        await page.waitForTimeout(120);
        const { frames, now } = await page.evaluate(() => ({ frames: window.menuFrames, now: window.menuGroups() }));
        const moved = frames.flatMap((f) => Object.keys(f.groups).filter((k) => f.groups[k] !== now[k]));
        check('no group changes after a frame showed it', moved.length === 0, moved);
        const tops = [...new Set(frames.map((f) => f.top).filter((t) => t !== null))];
        check('the menu does not scroll after the first frame', tops.length <= 1, tops);
      };
      const menu = async () => {
        if (!phone || (await page.evaluate(() => document.getElementById('starlight__sidebar').matches(':popover-open')))) return;
        await page.click('[popovertarget="starlight__sidebar"]');
        await page.waitForTimeout(80);
      };
      const group = (key) => page.evaluateHandle((k) => [...document.querySelectorAll('#starlight__sidebar details')].find((d) => {
        const path = [];
        for (let g = d; g; g = g.parentElement.closest('details')) path.unshift(g.querySelector('summary .large').textContent.trim());
        return path.join(' > ') === k;
      }).querySelector('summary'), key);
      const reader = {
        page,
        menu,
        open: () => page.evaluate(() => Object.entries(window.menuGroups()).filter(([, open]) => open).map(([key]) => key)),
        toggle: async (key) => { await menu(); await (await group(key)).asElement().click(); },
        /** Follows a link of this page to `path`, as a click in the text does. */
        go: async ({ path }) => { await Promise.all([page.waitForURL(base + path), page.evaluate((p) => { const a = document.createElement('a'); a.href = p; document.body.append(a); a.click(); }, path)]); await settled(); },
        refresh: async () => { await page.reload(); await settled(); },
        /** The menu's scroll position, and whether the current link is in view. */
        scroll: () => page.evaluate(() => {
          const pane = document.getElementById('starlight__sidebar'), p = pane.getBoundingClientRect(), l = pane.querySelector('[aria-current="page"]').getBoundingClientRect();
          return { top: Math.round(pane.scrollTop), linkInView: l.height > 0 && l.top >= p.top - 1 && l.bottom <= p.bottom + 1 };
        }),
      };
      await page.goto(base + at.path);
      await settled();
      return reader;
    };
    return { tab, close: () => context.close() };
  };
  const opens = async (what, tab, expected) => { const saw = await tab.open(); check(what, same(saw, expected), saw); };

  // Opened and closed groups, across pages, refreshes and tabs.
  let someone = await reader();
  let tab = await someone.tab(vault);
  await opens('a first visit opens only the current group', tab, vault.groups);
  for (const key of ['Settings', 'Internals', 'Internals > Architecture']) await tab.toggle(key);
  const kept = ['Settings', 'Internals', 'Internals > Architecture'];
  await opens('the groups open on a click', tab, [...vault.groups, ...kept]);
  await tab.go(memory);
  await opens('opened groups stay open on another page, and only they, the last page\'s and the current one', tab, [...memory.groups, ...vault.groups, ...kept]);
  await tab.refresh();
  await opens('and after a refresh', tab, [...memory.groups, ...vault.groups, ...kept]);
  await opens('and in a new tab, without the groups of pages read in the first', await someone.tab(vault), [...vault.groups, ...kept]);
  await tab.toggle('Settings');
  await tab.refresh();
  await opens('a closed group stays closed after a refresh', tab, [...memory.groups, ...vault.groups, ...kept.slice(1)]);
  await tab.go(vault);
  await opens('and on another page', tab, [...memory.groups, ...vault.groups, ...kept.slice(1)]);
  menuChanged = true;
  await tab.go(memory);
  await opens('a menu with a new first group keeps them', tab, [...memory.groups, ...vault.groups, ...kept.slice(1)]);
  menuChanged = false;
  await someone.close();

  // The groups of the pages read: only the reader closes one.
  someone = await reader();
  tab = await someone.tab(guide);
  await tab.go(memory);
  await opens('the group of the last page stays open on another page', tab, [...guide.groups, ...memory.groups]);
  await tab.toggle(guide.groups[0]);
  await tab.go(guide);
  await tab.go(vault);
  await opens('closed before, opened by a page in it, it stays open after that page', tab, [...guide.groups, ...memory.groups, ...vault.groups]);
  const other = await someone.tab(vault);
  for (let i = 0; i < 2; i++) await other.toggle(memory.groups[0]);
  await tab.go(guide);
  await opens('closed in another tab, it is closed on the next page here', tab, [...guide.groups, ...vault.groups]);
  await tab.toggle(guide.groups[0]);
  await tab.go(memory);
  await opens('closed on its own page, it stays closed on another', tab, [...memory.groups, ...vault.groups]);
  await tab.go(guide);
  await other.go(guide);
  await other.toggle(guide.groups[0]);
  await tab.go(memory);
  await opens('closed before, opened by a page in it, closed again in another tab, it is closed on the next page here', tab, [...memory.groups, ...vault.groups]);
  await someone.close();

  // The current page's groups.
  someone = await reader();
  tab = await someone.tab(vault);
  await tab.go(nested);
  await opens('both levels of the current group are open on arrival', tab, [...vault.groups, ...nested.groups]);
  await tab.toggle(inner);
  await tab.refresh();
  await opens('the current group, closed, stays closed on a refresh of its page', tab, [...vault.groups, nested.groups[0]]);
  await tab.go(vault);
  await opens('and on another page, while the group around it stays open', tab, [...vault.groups, nested.groups[0]]);
  await tab.go(nested);
  await opens('the current group is open on the next arrival, though closed before', tab, [...vault.groups, ...nested.groups]);
  await tab.refresh();
  await opens('and stays open on a refresh then', tab, [...vault.groups, ...nested.groups]);
  await tab.toggle(nested.groups[0]);
  await tab.go(memory);
  await Promise.all([tab.page.waitForURL(base + nested.path), tab.page.goBack()]);
  await tab.page.waitForTimeout(250);
  await opens('the current group is open on coming back with Back', tab, [...vault.groups, ...memory.groups, ...nested.groups]);
  await someone.close();

  // The menu's scroll position.
  someone = await reader();
  tab = await someone.tab(vault);
  for (const key of ['Getting started', 'Agents', 'Memory and history', 'Internals', 'Internals > Architecture']) await tab.toggle(key);
  await tab.menu();
  // Somewhere the next page's link is in view, so nothing has to bring it there.
  const top = await tab.page.evaluate((path) => {
    const pane = document.getElementById('starlight__sidebar'), link = pane.querySelector(`a[href="${path}"]`);
    link.scrollIntoView({ block: 'center' });
    pane.scrollTop = Math.round(pane.scrollTop) - 7;
    return Math.round(pane.scrollTop);
  }, memory.path);
  if (view.name !== 'desktop') check('the menu can scroll in this check', top > 0, top);
  await tab.go(memory);
  await tab.menu();
  let saw = await tab.scroll();
  check('the scroll position is kept on another page', Math.abs(saw.top - top) <= 1 && saw.linkInView, { ...saw, wanted: top });
  await tab.refresh();
  await tab.menu();
  saw = await tab.scroll();
  check('and after a refresh', Math.abs(saw.top - top) <= 1 && saw.linkInView, { ...saw, wanted: top });
  await tab.page.evaluate(() => { document.getElementById('starlight__sidebar').scrollTop = 1e6; });
  await tab.go({ path: '/first-agent/' });
  await tab.menu();
  check('a current link above the kept position is brought into view', (await tab.scroll()).linkInView);
  await someone.close();

  // Stored values that make no sense, and no storage: the same script at every size, so once.
  if (view.name !== 'desktop') continue;
  for (const bad of ['{broken', 'null', '7', '[]', '{"Settings":"yes","Gone":true,"constructor":true}']) {
    someone = await reader(`try { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; for (const key of ['menu-groups', 'menu-clicks', 'menu-closed-here', 'menu-visited', 'menu-scroll']) { localStorage.setItem(key, ${JSON.stringify(bad)}); sessionStorage.setItem(key, ${JSON.stringify(bad)}); } } } catch {}`);
    tab = await someone.tab(vault);
    await opens(`a stored ${bad} is ignored`, tab, vault.groups);
    await tab.toggle('Widgets');
    await tab.go(memory);
    await opens(`and the menu remembers again after a stored ${bad}`, tab, [...memory.groups, ...vault.groups, 'Widgets']);
    await someone.close();
  }
  someone = await reader(() => { for (const store of ['localStorage', 'sessionStorage']) Object.defineProperty(window, store, { get() { throw new DOMException('blocked', 'SecurityError'); } }); });
  tab = await someone.tab(vault);
  await tab.toggle('Widgets');
  await opens('with storage blocked a group still opens', tab, [...vault.groups, 'Widgets']);
  await tab.go(memory);
  await opens('and the next page opens only its own group', tab, memory.groups);
  await someone.close();
}

await browser.close();
server.close();
if (failed) process.exit(1);
console.log(`ok: the menu remembers what a reader opened (${engine}: ${passed} checks)`);
