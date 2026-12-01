#!/usr/bin/env node
/**
 * Publish dist/'s HTML to the docs bucket and remove what is no longer built.
 *
 * Runs in the deploy after the non-HTML assets are synced, and before the
 * CloudFront invalidation:
 *
 *   1. upload every HTML file that is new or whose content differs from the
 *      bucket's copy;
 *   2. only then delete every key that is not in dist/ (HTML included), so the
 *      live site never links to a page that is gone while the deploy runs.
 *
 * Why not `aws s3 sync` for HTML: normalize-mtimes gives every file the same
 * mtime, so sync skips a page whose only change is the CSS hash inside it (same
 * size, same mtime), and the page keeps pointing at a deleted CSS bundle. The
 * deploy used to force-upload every HTML file instead (about 15k PUTs per
 * deploy) and never deleted HTML, so pages whose path changes per build piled
 * up in the bucket. Here a file is compared by content: the MD5 of the local
 * file against the object's ETag, which is the MD5 for a single-part upload to
 * a bucket that does not use KMS encryption. Any object whose ETag is not a
 * plain MD5 (multipart, KMS) counts as changed, so the worst case is the old
 * behaviour, never a stale page.
 *
 * Usage: node scripts/publish-html.mjs --bucket <name> [--dist dist] [--dry-run]
 *   --dry-run  list the bucket (read-only) and print what a deploy would
 *              upload and delete; change nothing.
 *   --allow-large-delete  delete even when a section the bucket holds has nothing in dist/
 *              (a deploy refuses by default: the build probably lost the section), or the
 *              plan deletes nearly the whole bucket.
 * The bucket may also come from DOCS_BUCKET.
 */

import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { copyFile, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join, relative, sep } from 'node:path';
import { createInterface } from 'node:readline';
import { pathToFileURL } from 'node:url';

const DELETE_CONCURRENCY = 6;
const DELETE_BATCH = 1000; // the S3 DeleteObjects limit

// A deploy whose dist/ is smaller than this, or lacks the pages below, is a
// broken build: refuse to delete anything on its word.
const MIN_LOCAL_FILES = 2000;
const REQUIRED_KEYS = ['index.html', 'user-guide/index.html'];

const isHtml = (key) => key.endsWith('.html');

/** A plain MD5 ETag, or null for a multipart (`<md5>-<n>`) or KMS-encrypted one. */
export function etagMd5(etag) {
  const bare = String(etag).replace(/^"|"$/g, '');
  return /^[0-9a-f]{32}$/.test(bare) ? bare : null;
}

/**
 * What a deploy does, given the local files (key -> md5 hex, every key under
 * dist/) and the bucket's objects (key -> ETag).
 */
export function plan(local, remote) {
  const uploads = [];
  let created = 0;
  let changed = 0;
  for (const [key, md5] of local) {
    if (!isHtml(key)) continue;
    const etag = remote.get(key);
    if (etag === undefined) {
      created++;
      uploads.push(key);
    } else if (etagMd5(etag) !== md5) {
      changed++;
      uploads.push(key);
    }
  }
  const deletes = [];
  let deletedHtml = 0;
  for (const key of remote.keys()) {
    if (local.has(key)) continue;
    deletes.push(key);
    if (isHtml(key)) deletedHtml++;
  }
  return {
    uploads,
    deletes,
    summary: {
      localFiles: local.size,
      localHtml: [...local.keys()].filter(isHtml).length,
      remoteObjects: remote.size,
      uploadsNew: created,
      uploadsChanged: changed,
      deletes: deletes.length,
      deletesHtml: deletedHtml,
      deletesOther: deletes.length - deletedHtml,
    },
  };
}

/** The part of the site a key belongs to: its first folder, and for the generated references (`api/rust/<crate>`, `api/typescript/...`) the first three. */
export function sectionOf(key) {
  const parts = key.split('/');
  if (parts.length === 1) return '(top level)';
  return parts[0] === 'api' && parts.length > 3 ? parts.slice(0, 3).join('/') : parts[0];
}

/**
 * Per section of the site: the objects in the bucket, the files in dist/, and what a deploy uploads (new, changed) and deletes.
 * Sorted by the most that moves, so a section that vanished (every object deleted, none built) or appeared stands out.
 */
export function breakdown(local, remote, uploads, deletes) {
  const rows = new Map();
  const row = (key) => {
    const name = sectionOf(key);
    if (!rows.has(name)) rows.set(name, { section: name, remote: 0, local: 0, uploadsNew: 0, uploadsChanged: 0, deletes: 0 });
    return rows.get(name);
  };
  for (const key of remote.keys()) row(key).remote++;
  for (const key of local.keys()) row(key).local++;
  for (const key of uploads) row(key)[remote.has(key) ? 'uploadsChanged' : 'uploadsNew']++;
  for (const key of deletes) row(key).deletes++;
  return [...rows.values()].sort((a, b) => b.uploadsNew + b.uploadsChanged + b.deletes - (a.uploadsNew + a.uploadsChanged + a.deletes));
}

/** A section the bucket holds at least this many objects of, and dist/ none, was lost by the build, not removed by hand. */
const MIN_VANISHED_SECTION = 20;

/** The share of the bucket a deploy may delete whatever the sections say: a backstop, not the guard. */
const MAX_DELETE_SHARE = 0.9;

/**
 * Why a plan must not run, or null. The guard is per section (see `breakdown`): a section the bucket holds and dist/ has none of
 * means the build lost it (a Rust reference that did not build, a folder that did not come through). A section that shrinks or
 * moves does not stop a deploy: after a long gap between deploys a crate split moves thousands of pages, and the plan is right.
 * `sections` are the rows of `breakdown`; the total is only a backstop, for a plan that deletes nearly everything.
 */
export function deleteProblem(summary, sections = []) {
  const vanished = sections.filter((s) => s.local === 0 && s.remote >= MIN_VANISHED_SECTION);
  if (vanished.length) {
    const list = vanished.map((s) => `${s.section} (${s.remote} objects)`).join(', ');
    return `dist/ has nothing of ${list}, which the bucket holds; the build probably lost ${vanished.length === 1 ? 'it' : 'them'}`;
  }
  if (summary.deletes > summary.remoteObjects * MAX_DELETE_SHARE) {
    return `it would delete ${summary.deletes} of ${summary.remoteObjects} objects (over ${MAX_DELETE_SHARE * 100} percent); dist/ is probably incomplete`;
  }
  return null;
}

/** Why dist/ must not be trusted to decide deletions, or null when it can be. */
export function distProblem(local) {
  if (local.size < MIN_LOCAL_FILES) {
    return `dist/ has only ${local.size} files (expected at least ${MIN_LOCAL_FILES})`;
  }
  const missing = REQUIRED_KEYS.filter((key) => !local.has(key));
  if (missing.length) return `dist/ lacks ${missing.join(', ')}`;
  return null;
}

async function md5File(path) {
  const hash = createHash('md5');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest('hex');
}

/** key (forward slashes, relative to root) -> md5 of every regular file under root. */
async function hashTree(root) {
  const files = [];
  async function walk(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) await walk(path);
      else if (entry.isFile()) files.push(path);
    }
  }
  await walk(root);
  const local = new Map();
  await pool(files, 32, async (path) => {
    local.set(relative(root, path).split(sep).join('/'), await md5File(path));
  });
  return local;
}

/** Run `worker` over `items`, at most `limit` at a time; the first failure rejects. */
async function pool(items, limit, worker) {
  let next = 0;
  async function lane() {
    while (next < items.length) {
      const item = items[next++];
      await worker(item);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, lane));
}

function aws(args) {
  return new Promise((resolve, reject) => {
    const child = spawn('aws', args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('error', reject);
    child.on('close', (code) =>
      code === 0 ? resolve(out) : reject(new Error(`aws ${args.slice(0, 2).join(' ')} exited ${code}: ${err.trim()}`)),
    );
  });
}

/** key -> ETag for every object in the bucket. */
async function listBucket(bucket) {
  const child = spawn(
    'aws',
    [
      's3api', 'list-objects-v2',
      '--bucket', bucket,
      '--query', 'Contents[].[Key,ETag]',
      '--output', 'text',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  );
  let err = '';
  child.stderr.on('data', (d) => (err += d));
  const exit = new Promise((resolve, reject) => {
    child.on('error', reject);
    child.on('close', resolve);
  });
  const remote = new Map();
  for await (const line of createInterface({ input: child.stdout })) {
    if (line === 'None' || line === '') continue; // an empty page, or an empty bucket
    const tab = line.lastIndexOf('\t');
    if (tab < 1) throw new Error(`unexpected line in the bucket listing: ${JSON.stringify(line.slice(0, 80))}`);
    remote.set(line.slice(0, tab), line.slice(tab + 1));
  }
  const code = await exit;
  if (code !== 0) throw new Error(`listing the bucket failed (exit ${code}): ${err.trim()}`);
  return remote;
}

/**
 * Upload `keys` (paths under `root`) to the bucket. The files are copied into a staging folder and sent by one
 * `aws s3 cp --recursive`, which moves them over its own pool of connections. One aws process per file took
 * about 0.3 s of CPU each, so a deploy that changed every page (a head or CSS-hash change does) ran past the
 * hour the AWS session lasts and failed. `cp` always uploads, so the equal-mtime skip of `sync` (see the
 * header) does not apply. `run` runs one aws CLI call and resolves to its stdout; tests pass a fake.
 */
export async function upload(bucket, root, keys, run = aws) {
  if (keys.length === 0) return;
  const stage = await mkdtemp(join(tmpdir(), 'publish-html-stage-'));
  try {
    for (const key of keys) {
      const to = join(stage, ...key.split('/'));
      await mkdir(dirname(to), { recursive: true });
      await copyFile(join(root, ...key.split('/')), to);
    }
    console.log(`[publish-html] uploading ${keys.length} files`);
    await run(['s3', 'cp', stage, `s3://${bucket}/`, '--recursive', '--only-show-errors']);
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}

export async function remove(bucket, keys, run = aws) {
  const batches = [];
  for (let i = 0; i < keys.length; i += DELETE_BATCH) batches.push(keys.slice(i, i + DELETE_BATCH));
  const dir = await mkdtemp(join(tmpdir(), 'publish-html-'));
  let doneBatches = 0;
  try {
    await pool(batches.map((keysInBatch, n) => ({ keysInBatch, n })), DELETE_CONCURRENCY, async ({ keysInBatch, n }) => {
      const file = join(dir, `batch-${n}.json`);
      await writeFile(file, JSON.stringify({ Objects: keysInBatch.map((Key) => ({ Key })), Quiet: true }));
      const out = await run(['s3api', 'delete-objects', '--bucket', bucket, '--delete', `file://${file}`, '--output', 'json']);
      const errors = out.trim() ? (JSON.parse(out).Errors ?? []) : [];
      if (errors.length) {
        throw new Error(`${errors.length} deletes failed in one batch, first: ${errors[0].Code} ${errors[0].Message}`);
      }
      if (++doneBatches % 50 === 0) console.log(`[publish-html] deleted ${doneBatches}/${batches.length} batches`);
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

async function main() {
  const args = process.argv.slice(2);
  const flag = (name) => {
    const at = args.indexOf(name);
    return at === -1 ? undefined : args[at + 1];
  };
  const dryRun = args.includes('--dry-run');
  const allowLargeDelete = args.includes('--allow-large-delete');
  const bucket = flag('--bucket') ?? process.env.DOCS_BUCKET;
  const root = flag('--dist') ?? 'dist';
  if (!bucket) throw new Error('no bucket: pass --bucket or set DOCS_BUCKET');

  const local = await hashTree(root);
  const problem = distProblem(local);
  if (problem && !dryRun) throw new Error(`refusing to publish: ${problem}`);
  if (problem) console.log(`[publish-html] a real run would refuse: ${problem}`);

  const remote = await listBucket(bucket);
  const { uploads, deletes, summary } = plan(local, remote);
  console.log(`[publish-html] ${dryRun ? 'dry run: ' : ''}${JSON.stringify(summary)}`);
  const sections = breakdown(local, remote, uploads, deletes);
  for (const r of sections.slice(0, 40)) console.log(`[publish-html] section ${JSON.stringify(r)}`);
  const tooMany = deleteProblem(summary, sections);
  if (tooMany && !allowLargeDelete) {
    if (!dryRun) throw new Error(`refusing to publish: ${tooMany} (--allow-large-delete overrides)`);
    console.log(`[publish-html] a real run would refuse: ${tooMany}`);
  }
  if (dryRun) {
    console.log(`[publish-html] sample uploads: ${uploads.slice(0, 5).join(', ') || '(none)'}`);
    console.log(`[publish-html] sample deletes: ${deletes.slice(0, 5).join(', ') || '(none)'}`);
    return;
  }

  await upload(bucket, root, uploads);
  await remove(bucket, deletes);
  console.log(`[publish-html] uploaded ${uploads.length}, deleted ${deletes.length}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((error) => {
    console.error(`[publish-html] ${error.message}`);
    process.exit(1);
  });
}
