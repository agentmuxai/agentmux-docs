import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { breakdown, deleteProblem, distProblem, etagMd5, plan, remove, sectionOf, upload } from './publish-html.mjs';

const md5 = (text) => createHash('md5').update(text).digest('hex');

test('etagMd5 reads a plain MD5 and refuses multipart or KMS ETags', () => {
  assert.equal(etagMd5(`"${md5('a')}"`), md5('a'));
  assert.equal(etagMd5(md5('a')), md5('a'));
  assert.equal(etagMd5(`"${md5('a')}-3"`), null);
  assert.equal(etagMd5('"not-an-md5"'), null);
});

test('plan uploads only new or changed HTML, and treats an unverifiable ETag as changed', () => {
  const local = new Map([
    ['index.html', md5('same')],
    ['a/changed.html', md5('new')],
    ['a/new.html', md5('fresh')],
    ['a/multipart.html', md5('x')],
    ['_astro/app.js', md5('js')],
  ]);
  const remote = new Map([
    ['index.html', `"${md5('same')}"`],
    ['a/changed.html', `"${md5('old')}"`],
    ['a/multipart.html', `"${md5('x')}-2"`],
    ['_astro/app.js', `"${md5('other')}"`], // assets are the sync step's job, not this script's
  ]);
  const { uploads, summary } = plan(local, remote);
  assert.deepEqual(uploads.sort(), ['a/changed.html', 'a/multipart.html', 'a/new.html']);
  assert.equal(summary.uploadsNew, 1);
  assert.equal(summary.uploadsChanged, 2);
});

test('plan deletes every key that is no longer built, HTML included, and nothing else', () => {
  const local = new Map([['index.html', md5('a')], ['_astro/app.js', md5('b')]]);
  const remote = new Map([
    ['index.html', `"${md5('a')}"`],
    ['_astro/app.js', `"${md5('b')}"`],
    ['api/rust/old/struct.Gone.html', '"e1"'],
    ['_astro/old.css', '"e2"'],
  ]);
  const { deletes, summary } = plan(local, remote);
  assert.deepEqual(deletes.sort(), ['_astro/old.css', 'api/rust/old/struct.Gone.html']);
  assert.equal(summary.deletesHtml, 1);
  assert.equal(summary.deletesOther, 1);
});

test('breakdown counts uploads and deletes per section of the site, so a vanished or moved section shows', () => {
  assert.equal(sectionOf('index.html'), '(top level)');
  assert.equal(sectionOf('user-guide/a/b.html'), 'user-guide');
  assert.equal(sectionOf('api/rust/agentmux_srv/struct.A.html'), 'api/rust/agentmux_srv');
  const local = new Map([['index.html', md5('a')], ['api/rust/new_crate/x.html', md5('b')], ['user-guide/g.html', md5('c')]]);
  const remote = new Map([
    ['index.html', `"${md5('a')}"`],
    ['api/rust/old_crate/x.html', '"e1"'],
    ['api/rust/old_crate/y.html', '"e2"'],
    ['user-guide/g.html', `"${md5('old')}"`],
  ]);
  const { uploads, deletes } = plan(local, remote);
  const rows = Object.fromEntries(breakdown(local, remote, uploads, deletes).map((r) => [r.section, r]));
  assert.deepEqual(rows['api/rust/old_crate'], { section: 'api/rust/old_crate', remote: 2, local: 0, uploadsNew: 0, uploadsChanged: 0, deletes: 2 });
  assert.equal(rows['api/rust/new_crate'].uploadsNew, 1);
  assert.equal(rows['user-guide'].uploadsChanged, 1);
  assert.equal(rows['(top level)'].deletes, 0);
});

test('plan against an unchanged site does nothing', () => {
  const local = new Map([['index.html', md5('a')]]);
  const remote = new Map([['index.html', `"${md5('a')}"`]]);
  const { uploads, deletes } = plan(local, remote);
  assert.equal(uploads.length, 0);
  assert.equal(deletes.length, 0);
});

test('distProblem refuses a dist/ that is too small or lacks the core pages', () => {
  const full = new Map(Array.from({ length: 2500 }, (_, i) => [`p${i}.html`, 'x']));
  assert.match(distProblem(full), /lacks index\.html, user-guide\/index\.html/);
  full.set('index.html', 'x');
  full.set('user-guide/index.html', 'x');
  assert.equal(distProblem(full), null);
  assert.match(distProblem(new Map([['index.html', 'x'], ['user-guide/index.html', 'x']])), /only 2 files/);
  assert.match(distProblem(new Map()), /only 0 files/);
});

test('deleteProblem refuses a section the build lost, not one that shrank or moved', () => {
  const row = (section, remote, local) => ({ section, remote, local, uploadsNew: 0, uploadsChanged: 0, deletes: remote - local });
  // A crate split: one section lost most of its pages and another gained them; the plan is right, though it deletes over half.
  const split = [row('api/rust/old_crate', 20000, 9000), row('api/rust/new_crate', 1000, 10000), row('user-guide', 50, 50)];
  assert.equal(deleteProblem({ deletes: 11000, remoteObjects: 21050 }, split), null);
  // A section the bucket holds and dist/ has none of: the build lost it.
  const lost = [row('api/rust/agentmux_srv', 20000, 0), row('user-guide', 50, 50)];
  assert.match(deleteProblem({ deletes: 20000, remoteObjects: 20050 }, lost), /nothing of api\/rust\/agentmux_srv \(20000 objects\)/);
  // A few pages of a small section gone is an ordinary removal.
  assert.equal(deleteProblem({ deletes: 5, remoteObjects: 100 }, [row('old-page', 5, 0), row('user-guide', 95, 95)]), null);
  // The backstop: nearly the whole bucket, whatever the sections say.
  assert.match(deleteProblem({ deletes: 95, remoteObjects: 100 }, [row('a', 100, 5)]), /over 90 percent/);
  assert.equal(deleteProblem({ deletes: 0, remoteObjects: 0 }), null);
});

test('upload sends the keys in one recursive copy of a staging folder, then removes it', async () => {
  const root = mkdtempSync(join(tmpdir(), 'publish-html-test-'));
  mkdirSync(join(root, 'a', 'b'), { recursive: true });
  writeFileSync(join(root, 'index.html'), 'home');
  writeFileSync(join(root, 'a', 'b', 'page.html'), 'page');
  writeFileSync(join(root, 'skipped.html'), 'not in keys');
  const calls = [];
  const staged = [];
  try {
    await upload('b', root, ['index.html', 'a/b/page.html'], async (args) => {
      calls.push(args);
      const stage = args[2];
      staged.push(stage, readFileSync(join(stage, 'index.html'), 'utf8'), readFileSync(join(stage, 'a', 'b', 'page.html'), 'utf8'));
      staged.push(existsSync(join(stage, 'skipped.html')));
      return '';
    });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
  assert.equal(calls.length, 1, 'one aws call, not one per file');
  assert.deepEqual(calls[0].slice(0, 2), ['s3', 'cp']);
  const target = new URL(calls[0][3]);
  assert.deepEqual([target.protocol, target.hostname, target.pathname], ['s3:', 'b', '/']);
  assert.ok(calls[0].includes('--recursive'));
  assert.deepEqual(staged.slice(1), ['home', 'page', false]);
  assert.equal(existsSync(staged[0]), false, 'the staging folder is gone');
});

test('upload calls nothing when there is nothing to send, and cleans up when aws fails', async () => {
  const calls = [];
  await upload('b', 'dist', [], async (args) => calls.push(args));
  assert.equal(calls.length, 0);
  const root = mkdtempSync(join(tmpdir(), 'publish-html-test-'));
  writeFileSync(join(root, 'index.html'), 'home');
  let stage;
  try {
    await assert.rejects(
      upload('b', root, ['index.html'], async (args) => {
        stage = args[2];
        throw new Error('aws s3 cp exited 1');
      }),
      /exited 1/,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
  assert.equal(existsSync(stage), false);
});

test('remove deletes in batches of at most 1000 keys and fails on a per-key error', async () => {
  const keys = Array.from({ length: 2300 }, (_, i) => `old/${i}.html`);
  const sizes = [];
  const seen = new Set();
  await remove('b', keys, async (args) => {
    const body = JSON.parse(readFileSync(args[args.indexOf('--delete') + 1].replace('file://', ''), 'utf8'));
    sizes.push(body.Objects.length);
    for (const { Key } of body.Objects) seen.add(Key);
    return '';
  });
  assert.deepEqual(sizes.sort((a, b) => b - a), [1000, 1000, 300]);
  assert.equal(seen.size, 2300);

  await assert.rejects(
    remove('b', ['x.html'], async () => JSON.stringify({ Errors: [{ Key: 'x.html', Code: 'AccessDenied', Message: 'no' }] })),
    /AccessDenied/,
  );
});
