#!/usr/bin/env node
// Copyright 2026, AgentMux Corp.
// SPDX-License-Identifier: Apache-2.0
//
// Moves the `src/agentmux` pin to an AgentMux release, on a branch, when a release is published
// (.github/workflows/pin-bump.yml). The pin is the code every page was written against: source links, quoted line
// numbers, checked facts and the generated API pages all read it, and pr-check.yml gates a pin move with the
// line-link, doc-reference and catalog checks. So the pin is never moved by the deploy: it moves in a pull request.
//
// This pushes the branch `pin-X.Y.Z` (the pin, a changeset and the generated pages brought up to date) and opens no
// pull request: whoever does the release opens it.
//
//   node scripts/pin-bump.mjs decide --version X.Y.Z     read; prints `key=value` lines (action, version, old, new, older, pushed, reason)
//   node scripts/pin-bump.mjs push                       write; needs VER, OLD, NEW, BASE (the commit the pages were generated on) and GH_TOKEN
//   node scripts/pin-bump.mjs rules                      prints the pages that name a changed rule; needs RULES_FILE
//   node scripts/pin-bump.mjs next-step                  prints what to do next; needs VER, and reads OLDER and STALE_FILE when set
//   `push --dry-run` prints what it would send.
//
// Environment: GITHUB_REPOSITORY (default agentmuxai/agentmux-docs), GH_TOKEN (optional for `decide`: it raises the API
// rate limit; required for `push`: the broker's token for this repository).
//
// Everything that comes from outside (the version, the tag's commit) is checked against a strict pattern before it is
// used, and reaches the API only as data.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const SOURCE_REPO = "agentmuxai/agentmux";
export const PIN_PATH = "src/agentmux";
/** The pages generated from the pinned code (pr-check.yml fails a pin that leaves them behind). */
export const GENERATED_PAGES = ["src/content/docs/internals/ipc-catalog.md", "src/content/docs/internals/muxapi.md"];
const VERSION_RE = /^[0-9]+\.[0-9]+\.[0-9]+$/;
const SHA_RE = /^[0-9a-f]{40}$/;

/** `X.Y.Z` from a version or a `vX.Y.Z` tag, or `null` when it is anything else. */
export function parseVersion(text) {
    const v = String(text ?? "").trim().replace(/^v/, "");
    return VERSION_RE.test(v) ? v : null;
}

/** The branch a bump of `version` is pushed to. */
export const branchFor = (version) => `pin-${version}`;

/** The `pin-X.Y.Z` branches older than `version` among `refs`, newest first. */
export function olderBranches(refs, version) {
    const parts = (v) => v.split(".").map(Number);
    const compare = (a, b) => parts(a).reduce((d, n, i) => d || n - parts(b)[i], 0);
    return refs
        .map((ref) => /^refs\/heads\/pin-([0-9]+\.[0-9]+\.[0-9]+)$/.exec(ref)?.[1])
        .filter((v) => v && compare(v, version) < 0)
        .sort((a, b) => compare(b, a))
        .map(branchFor);
}

/**
 * What to do for `version`. `oldPin` is the pin on main, `tagSha` the commit of the release's tag (null when there is
 * no such tag), `compare` how the tag's commit stands to the pin ("ahead" when it has the pin as an ancestor and more,
 * or "identical", "behind", "diverged"), `branchExists` whether `pin-X.Y.Z` is already there.
 * The pin only moves forward, and one branch is pushed per release.
 */
export function plan({ version, oldPin, tagSha, compare, branchExists }) {
    const none = (reason) => ({ action: "none", reason });
    if (!version) return none("the version is not X.Y.Z");
    if (!SHA_RE.test(oldPin ?? "")) return none("the pin on main could not be read");
    if (!tagSha) return none(`AgentMux ${version} has no tag yet`);
    if (!SHA_RE.test(tagSha)) return none("the tag's commit is not a commit id");
    if (tagSha === oldPin || compare === "identical") return none(`the pin is already AgentMux ${version}`);
    if (compare !== "ahead") return none(`AgentMux ${version} is not ahead of the pin (${compare}); the pin only moves forward`);
    if (branchExists) return { ...none(`${branchFor(version)} was already pushed: open its pull request if there is none`), pushed: true };
    return { action: "bump", reason: `move the pin to AgentMux ${version}` };
}

/** The changeset file the branch carries (changeset.yml wants a new `.changesets/<ts>-<slug>.md`). */
export function changeset(version, nowSec) {
    const slug = `pin-the-api-reference-to-agentmux-${version.replace(/\./g, "-")}`;
    return {
        path: `.changesets/${nowSec}-${slug}-pin0.md`,
        content: `---\ntype: patch\n---\n\nPin the source links and the API reference to AgentMux ${version}\n`,
    };
}

/**
 * The pages to read again because a rule they rest on is not what it was: one line for each `<!-- rules: TRUST-31 -->` that
 * names such a rule. `changed` is what `check-rules.mjs --changed` in the code repository prints, one rule a line
 * (`TRUST-31 changed: ...`, or `retired`, `gone`, `new`); `pages` are `[path, text]`. A new rule is on no page yet.
 */
export function pagesToRead(changed, pages) {
    const rules = new Map([...changed.matchAll(/^([A-Z][A-Z0-9]*-[1-9]\d*) (changed|retired|gone): (.*)$/gm)].map((m) => [m[1], `${m[1]} ${m[2]}: ${m[3]}`]));
    return pages.flatMap(([path, text]) =>
        text.split("\n").flatMap((line, i) => {
            const named = /^<!-- rules: (.+) -->\s*$/.exec(line)?.[1].split(/,\s*/) ?? [];
            return named.filter((id) => rules.has(id)).map((id) => `  ${path}:${i + 1}: [rule] ${rules.get(id)}`);
        }),
    );
}

/** What the run says at its end: the branch, the next step and what the pages still need. */
export function nextStep({ version, older = [], stale = "" }) {
    const branch = branchFor(version);
    const lines = stale.split("\n").filter((l) => /^\s+src\/content\//.test(l));
    const isRule = (l) => /^\s+\S+: \[rule\] /.test(l);
    const findings = lines.filter((l) => !isRule(l));
    const toRead = lines.filter(isRule);
    return [
        `### Next step: open the pin PR from \`${branch}\``,
        "",
        `The branch is pushed. No pull request is open until someone releasing AgentMux ${version} opens it:`,
        "",
        `1. Open a pull request from \`${branch}\` into \`main\`, titled \`<name>@<host>: Pin the API reference to AgentMux ${version}\`, signed as every agent pull request is.`,
        "2. Arm auto-merge on it (squash).",
        "3. If a check is red, fix the pages in the branch.",
        "",
        "Merging it deploys nothing by itself.",
        ...(older.length ? ["", `Older pin branches are still there (${older.slice(0, 3).map((b) => `\`${b}\``).join(", ")}${older.length > 3 ? ` and ${older.length - 3} more` : ""}): open \`${branch}\` instead of any of them. Nothing was deleted.`] : []),
        ...(findings.length ? ["", "References the code of this release no longer has (fix them in the branch):", "", "```", ...findings, "```"] : []),
        ...(toRead.length ? ["", "Read these pages again: a rule they rest on changed in this release, and the text under the line may no longer be right.", "", "```", ...toRead, "```"] : []),
    ].join("\n");
}

async function api(path, { method = "GET", body, token } = {}) {
    const res = await fetch(`https://api.github.com/${path}`, {
        method,
        headers: {
            accept: "application/vnd.github+json",
            "x-github-api-version": "2022-11-28",
            "user-agent": "agentmux-docs-pin-bump",
            ...(token ? { authorization: `Bearer ${token}` } : {}),
            ...(body ? { "content-type": "application/json" } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${(await res.text()).slice(0, 300)}`);
    return res.status === 204 ? {} : res.json();
}

/** The pin on `ref` of `repo`: the submodule's commit. */
async function pinAt(repo, ref, token) {
    const entry = await api(`repos/${repo}/contents/${PIN_PATH}?ref=${ref}`, { token });
    return entry && entry.type === "submodule" ? entry.sha : null;
}

async function decide(args, env) {
    const repo = env.GITHUB_REPOSITORY || "agentmuxai/agentmux-docs";
    const token = env.GH_TOKEN;
    let version = parseVersion(args.version);
    if (!version && !args.version) {
        // A run by hand with no version follows the latest release.
        const latest = await api(`repos/${SOURCE_REPO}/releases/latest`, { token });
        version = parseVersion(latest?.tag_name);
    }
    const oldPin = await pinAt(repo, "main", token);
    const tag = version ? await api(`repos/${SOURCE_REPO}/commits/v${version}`, { token }) : null;
    const tagSha = tag?.sha ?? null;
    let compare = "unknown";
    if (oldPin && tagSha) {
        const c = await api(`repos/${SOURCE_REPO}/compare/${oldPin}...${tagSha}`, { token });
        compare = c?.status ?? "unknown";
    }
    const branchExists = version ? Boolean(await api(`repos/${repo}/git/ref/heads/${branchFor(version)}`, { token })) : false;
    const p = plan({ version, oldPin, tagSha, compare, branchExists });
    const refs = version ? await api(`repos/${repo}/git/matching-refs/heads/pin-`, { token }) : null;
    const older = version ? olderBranches((refs ?? []).map((r) => r.ref), version) : [];
    const out = { action: p.action, version: version ?? "", old: oldPin ?? "", new: tagSha ?? "", older: older.join(" "), pushed: String(Boolean(p.pushed)), reason: p.reason };
    for (const [k, v] of Object.entries(out)) console.log(`${k}=${v}`);
}

async function push(args, env) {
    const repo = env.GITHUB_REPOSITORY || "agentmuxai/agentmux-docs";
    const version = parseVersion(env.VER);
    const { OLD: oldPin, NEW: newPin, BASE: base } = env;
    if (!version || ![oldPin, newPin, base].every((sha) => SHA_RE.test(sha ?? ""))) throw new Error("VER must be a version, and OLD, NEW and BASE commit ids");
    const token = env.GH_TOKEN;
    if (!token && !args["dry-run"]) throw new Error("GH_TOKEN is needed to push the branch");
    const branch = branchFor(version);
    const file = changeset(version, Math.floor(Date.now() / 1000));
    const pages = GENERATED_PAGES.filter((path) => existsSync(path)).map((path) => ({ path, mode: "100644", type: "blob", content: readFileSync(path, "utf8") }));
    const entries = [{ path: PIN_PATH, mode: "160000", type: "commit", sha: newPin }, { path: file.path, mode: "100644", type: "blob", content: file.content }, ...pages];
    const message = `Pin the API reference to AgentMux ${version}`;
    if (args["dry-run"]) {
        console.log(JSON.stringify({ branch, base, message, paths: entries.map((e) => e.path) }, null, 2));
        return;
    }
    // The branch starts at the commit the pages were generated on, so a page changed on main since then is not written over.
    if ((await pinAt(repo, base, token)) !== oldPin) {
        console.log("the pin on main moved while this ran; nothing pushed");
        return;
    }
    const baseTree = (await api(`repos/${repo}/git/commits/${base}`, { token })).tree.sha;
    const tree = await api(`repos/${repo}/git/trees`, { method: "POST", token, body: { base_tree: baseTree, tree: entries } });
    const commit = await api(`repos/${repo}/git/commits`, { method: "POST", token, body: { message, tree: tree.sha, parents: [base] } });
    await api(`repos/${repo}/git/refs`, { method: "POST", token, body: { ref: `refs/heads/${branch}`, sha: commit.sha } });
    console.log(`branch=${branch}`);
}

function printRules(env) {
    const pages = readdirSync("src/content/docs", { recursive: true })
        .map((f) => `src/content/docs/${String(f).replaceAll("\\", "/")}`)
        .filter((f) => f.endsWith(".md"))
        .sort();
    for (const line of pagesToRead(readFileSync(env.RULES_FILE, "utf8"), pages.map((f) => [f, readFileSync(f, "utf8")]))) console.log(line);
}

function printNextStep(env) {
    const version = parseVersion(env.VER);
    if (!version) throw new Error("VER must be a version");
    const older = String(env.OLDER ?? "").split(" ").filter(Boolean);
    const stale = env.STALE_FILE && existsSync(env.STALE_FILE) ? readFileSync(env.STALE_FILE, "utf8") : "";
    console.log(nextStep({ version, older, stale }));
}

function parseArgs(argv) {
    const args = { _: [] };
    for (let i = 0; i < argv.length; i++) {
        if (argv[i].startsWith("--")) {
            const k = argv[i].slice(2);
            if (k === "dry-run") args[k] = true;
            else args[k] = argv[++i];
        } else args._.push(argv[i]);
    }
    return args;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
    const args = parseArgs(process.argv.slice(2));
    const [mode] = args._;
    const run = mode === "decide" ? decide : mode === "push" ? push : mode === "rules" ? async (_, env) => printRules(env) : mode === "next-step" ? async (_, env) => printNextStep(env) : null;
    if (!run) {
        console.error("usage: pin-bump.mjs decide [--version X.Y.Z] | push [--dry-run] | rules | next-step");
        process.exit(2);
    }
    run(args, process.env).catch((e) => {
        console.error(`pin-bump: ${e.message}`);
        process.exit(1);
    });
}
