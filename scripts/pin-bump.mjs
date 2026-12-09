#!/usr/bin/env node
// Copyright 2026, AgentMux Corp.
// SPDX-License-Identifier: Apache-2.0
//
// Moves the `src/agentmux` pin to an AgentMux release, as a pull request, when a release is published
// (.github/workflows/pin-bump.yml). The pin is the code every page was written against: source links, quoted line
// numbers, checked facts and the generated API pages all read it, and pr-check.yml gates a pin move with the
// line-link, doc-reference and catalog checks. So the pin is never moved by the deploy: it moves in a pull request,
// whose checks say what the new code drifted from the pages. A green one merges itself once reviewed; a red one is
// the drift pass for that release.
//
//   node scripts/pin-bump.mjs decide --version X.Y.Z     read; prints `key=value` lines (action, version, old, new, reason)
//   node scripts/pin-bump.mjs open                       write; needs VER, OLD, NEW in the environment and GH_TOKEN
//   add --dry-run to `decide` for a local run (it is read-only anyway); `open --dry-run` prints what it would send.
//
// Environment: GITHUB_REPOSITORY (default agentmuxai/agentmux-docs), GH_TOKEN (optional for `decide`: it raises the API
// rate limit; required for `open`: the broker's token for this repository).
//
// Everything that comes from outside (the version, the tag's commit) is checked against a strict pattern before it is
// used, and reaches the API only as data.

import { pathToFileURL } from "node:url";

export const SOURCE_REPO = "agentmuxai/agentmux";
export const PIN_PATH = "src/agentmux";
const VERSION_RE = /^[0-9]+\.[0-9]+\.[0-9]+$/;
const SHA_RE = /^[0-9a-f]{40}$/;

/** `X.Y.Z` from a version or a `vX.Y.Z` tag, or `null` when it is anything else. */
export function parseVersion(text) {
    const v = String(text ?? "").trim().replace(/^v/, "");
    return VERSION_RE.test(v) ? v : null;
}

/** The branch a bump of `version` is opened from. */
export const branchFor = (version) => `pin-${version}`;

/**
 * What to do for `version`. `oldPin` is the pin on main, `tagSha` the commit of the release's tag (null when there is
 * no such tag), `compare` how the tag's commit stands to the pin ("ahead" when it has the pin as an ancestor and more,
 * or "identical", "behind", "diverged"), `branchExists` whether `pin-X.Y.Z` is already there.
 * The pin only moves forward, and one pull request is opened per release.
 */
export function plan({ version, oldPin, tagSha, compare, branchExists }) {
    const none = (reason) => ({ action: "none", reason });
    if (!version) return none("the version is not X.Y.Z");
    if (!SHA_RE.test(oldPin ?? "")) return none("the pin on main could not be read");
    if (!tagSha) return none(`AgentMux ${version} has no tag yet`);
    if (!SHA_RE.test(tagSha)) return none("the tag's commit is not a commit id");
    if (tagSha === oldPin || compare === "identical") return none(`the pin is already AgentMux ${version}`);
    if (compare !== "ahead") return none(`AgentMux ${version} is not ahead of the pin (${compare}); the pin only moves forward`);
    if (branchExists) return none(`${branchFor(version)} was already opened`);
    return { action: "bump", reason: `move the pin to AgentMux ${version}` };
}

/** The changeset file the pull request carries (changeset.yml wants a new `.changesets/<ts>-<slug>.md`). */
export function changeset(version, nowSec) {
    const slug = `pin-the-api-reference-to-agentmux-${version.replace(/\./g, "-")}`;
    return {
        path: `.changesets/${nowSec}-${slug}-pin0.md`,
        content: `---\ntype: patch\n---\n\nPin the source links and the API reference to AgentMux ${version}\n`,
    };
}

/** The pull request's title and body. */
export function prText(version, oldPin, newPin) {
    return {
        title: `Pin the API reference to AgentMux ${version}`,
        body: [
            `Moves the \`${PIN_PATH}\` pin to the commit of AgentMux ${version}: \`${oldPin.slice(0, 9)}\` to \`${newPin.slice(0, 9)}\`.`,
            "",
            "The pin is the code the pages were written against: source links, quoted line numbers, checked facts and the generated API pages all read it. This pull request changes only the pin and a changeset, so its checks say what the new code drifted from the pages:",
            "",
            "- **Green:** nothing drifted. It merges itself once it is reviewed, and the next deploy publishes the API reference for this release.",
            "- **Red:** a page cites a line, a path or a count that moved. Fix the pages in this branch (or a pull request into it); a moved line that still reads right is cleared with the `line-links-reviewed` label.",
            "",
            "Opened by the release's own run (`pin-bump.yml`); it approves and skips nothing.",
        ].join("\n"),
    };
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
    const out = { action: p.action, version: version ?? "", old: oldPin ?? "", new: tagSha ?? "", reason: p.reason };
    for (const [k, v] of Object.entries(out)) console.log(`${k}=${v}`);
}

async function open(args, env) {
    const repo = env.GITHUB_REPOSITORY || "agentmuxai/agentmux-docs";
    const version = parseVersion(env.VER);
    const { OLD: oldPin, NEW: newPin } = env;
    if (!version || !SHA_RE.test(oldPin ?? "") || !SHA_RE.test(newPin ?? "")) throw new Error("VER, OLD and NEW must be a version and two commit ids");
    const token = env.GH_TOKEN;
    if (!token && !args["dry-run"]) throw new Error("GH_TOKEN is needed to open the pull request");
    const text = prText(version, oldPin, newPin);
    const file = changeset(version, Math.floor(Date.now() / 1000));
    if (args["dry-run"]) {
        console.log(JSON.stringify({ branch: branchFor(version), tree: [{ path: PIN_PATH, mode: "160000", type: "commit", sha: newPin }, { path: file.path, mode: "100644", type: "blob" }], title: text.title }, null, 2));
        console.log(text.body);
        return;
    }
    const base = (await api(`repos/${repo}/git/ref/heads/main`, { token })).object.sha;
    // A pull request is made from the main this run read; if the pin moved meanwhile, the next release's run decides again.
    if ((await pinAt(repo, base, token)) !== oldPin) {
        console.log("the pin on main moved while this ran; nothing opened");
        return;
    }
    const baseTree = (await api(`repos/${repo}/git/commits/${base}`, { token })).tree.sha;
    const tree = await api(`repos/${repo}/git/trees`, {
        method: "POST",
        token,
        body: {
            base_tree: baseTree,
            tree: [
                { path: PIN_PATH, mode: "160000", type: "commit", sha: newPin },
                { path: file.path, mode: "100644", type: "blob", content: file.content },
            ],
        },
    });
    const commit = await api(`repos/${repo}/git/commits`, { method: "POST", token, body: { message: text.title, tree: tree.sha, parents: [base] } });
    const branch = branchFor(version);
    await api(`repos/${repo}/git/refs`, { method: "POST", token, body: { ref: `refs/heads/${branch}`, sha: commit.sha } });
    const pr = await api(`repos/${repo}/pulls`, { method: "POST", token, body: { title: text.title, head: branch, base: "main", body: text.body } });
    console.log(`pr=${pr.number}`);
    console.log(`url=${pr.html_url}`);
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
    const run = mode === "decide" ? decide : mode === "open" ? open : null;
    if (!run) {
        console.error("usage: pin-bump.mjs decide [--version X.Y.Z] | open [--dry-run]");
        process.exit(2);
    }
    run(args, process.env).catch((e) => {
        console.error(`pin-bump: ${e.message}`);
        process.exit(1);
    });
}
