// Copyright 2026, AgentMux Corp.
// SPDX-License-Identifier: Apache-2.0

import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { GENERATED_PAGES, branchFor, changeset, nextStep, olderBranches, pagesToRead, parseVersion, plan } from "./pin-bump.mjs";

const OLD = "a".repeat(40);
const NEW = "b".repeat(40);
const base = { version: "0.60.68", oldPin: OLD, tagSha: NEW, compare: "ahead", branchExists: false };

test("only X.Y.Z, with or without a v, is a version", () => {
    assert.equal(parseVersion("0.60.68"), "0.60.68");
    assert.equal(parseVersion("v0.60.68"), "0.60.68");
    assert.equal(parseVersion(" 0.60.68\n"), "0.60.68");
    for (const bad of ["", "0.60", "0.60.68-rc1", "0.60.68; rm -rf /", "../x", null, undefined, "v"]) assert.equal(parseVersion(bad), null, String(bad));
});

test("a release ahead of the pin is bumped", () => {
    assert.deepEqual(plan(base), { action: "bump", reason: "move the pin to AgentMux 0.60.68" });
});

test("the pin never moves backwards, sideways or twice", () => {
    assert.equal(plan({ ...base, compare: "behind" }).action, "none");
    assert.equal(plan({ ...base, compare: "diverged" }).action, "none");
    assert.equal(plan({ ...base, compare: "identical" }).action, "none");
    assert.equal(plan({ ...base, tagSha: OLD }).action, "none");
    assert.match(plan({ ...base, branchExists: true }).reason, /already pushed/);
    assert.equal(plan({ ...base, branchExists: true }).pushed, true);
    // A release that is already pinned has nothing left to open, although its branch is still there.
    assert.equal(plan({ ...base, tagSha: OLD, branchExists: true }).pushed, undefined);
});

test("a release with no tag, or a pin that could not be read, pushes nothing", () => {
    assert.match(plan({ ...base, tagSha: null }).reason, /no tag/);
    assert.equal(plan({ ...base, oldPin: null }).action, "none");
    assert.equal(plan({ ...base, tagSha: "not-a-sha" }).action, "none");
    assert.equal(plan({ ...base, version: null }).action, "none");
});

test("the changeset has the name and the front matter changeset.yml wants", () => {
    const c = changeset("0.60.68", 1796852000);
    assert.match(c.path, /^\.changesets\/[0-9]+-[^/]+\.md$/);
    assert.match(c.content, /^---\ntype: patch\n---\n\n\S/);
    assert.ok(c.content.includes("0.60.68"));
});

test("only older pin branches are named, newest first", () => {
    const refs = ["refs/heads/pin-0.60.9", "refs/heads/pin-0.60.67", "refs/heads/pin-0.60.68", "refs/heads/pin-0.61.0", "refs/heads/pin-bump-fix", "refs/heads/main"];
    assert.deepEqual(olderBranches(refs, "0.60.68"), ["pin-0.60.67", "pin-0.60.9"]);
});

test("the run ends by naming the branch and the next step", () => {
    const plain = nextStep({ version: "0.60.68" });
    assert.ok(plain.includes("open the pin PR from `pin-0.60.68`"));
    assert.ok(plain.includes("auto-merge"));
    assert.ok(!plain.includes("Older pin branches") && !plain.includes("no longer has"));
    const more = nextStep({ version: "0.60.68", older: ["pin-0.60.67"], stale: "ERROR: 1 reference(s)\n  src/content/docs/a.md:3: [missing-symbol] `x` is not in the code\n" });
    assert.ok(more.includes("`pin-0.60.67`") && more.includes("Nothing was deleted"));
    assert.ok(more.includes("src/content/docs/a.md:3"));
    assert.ok(nextStep({ version: "0.60.68", older: ["pin-0.60.67", "pin-0.60.66", "pin-0.60.65", "pin-0.60.64", "pin-0.60.63"] }).includes("and 2 more"));
    assert.equal(branchFor("0.60.68"), "pin-0.60.68");
});

test("a page that names a changed rule is listed, and one that names an unchanged rule is not", () => {
    const changed = "TRUST-31 changed: A sensitive message stops the agent.\nTRUST-5 retired: An old rule.\nTRUST-3 new: A new rule.\n";
    const page = (ids) => `# Page\n\n<!-- rules: ${ids} -->\n\nText.\n`;
    const listed = (ids) => pagesToRead(changed, [["src/content/docs/a.md", page(ids)]]);
    assert.deepEqual(listed("TRUST-1, TRUST-31"), ["  src/content/docs/a.md:3: [rule] TRUST-31 changed: A sensitive message stops the agent."]);
    assert.equal(listed("TRUST-5").length, 1, "a retired rule");
    assert.deepEqual(listed("TRUST-3, TRUST-32, TRUST-50"), [], "a new rule and two unchanged ones");
    assert.deepEqual(pagesToRead("", [["src/content/docs/a.md", page("TRUST-31")]]), [], "no list of rules, such as an old pin without rules pages");
    const end = nextStep({ version: "0.60.68", stale: listed("TRUST-31").join("\n") });
    assert.ok(end.includes("Read these pages again") && end.includes("a.md:3: [rule] TRUST-31"));
    assert.ok(!end.includes("no longer has"));
});

test("every rules line in the pages is one the job can read", () => {
    const docs = new URL("../src/content/docs/", import.meta.url);
    let found = 0;
    for (const f of readdirSync(docs, { recursive: true }).map(String).filter((f) => /\.mdx?$/.test(f))) {
        const text = readFileSync(new URL(f.replaceAll("\\", "/"), docs), "utf8");
        for (const line of text.split(/\r?\n/).filter((l) => /<!--\s*rules/i.test(l))) {
            assert.match(line, /^<!-- rules: [A-Z][A-Z0-9]*-[1-9]\d*(, [A-Z][A-Z0-9]*-[1-9]\d*)* -->$/, `${f}: ${line}`);
            assert.ok(f.endsWith(".md"), `${f}: an .mdx page can't hold an HTML comment`);
            found++;
        }
    }
    assert.ok(found > 0);
});

test("the workflow opens no pull request and generates with the ref the pull request check uses", () => {
    const read = (f) => readFileSync(new URL(`../.github/workflows/${f}`, import.meta.url), "utf8");
    const wf = read("pin-bump.yml");
    assert.ok(!wf.includes("gh pr create") && !wf.includes("gh pr merge"));
    assert.match(wf, /pin-bump\.mjs push/);
    const ref = /repository: agentmuxai\/agentmux\s+ref: ([0-9a-f]{40})/;
    assert.equal(ref.exec(wf)?.[1], ref.exec(read("pr-check.yml"))?.[1]);
    assert.doesNotMatch(wf, /node (\S+ )*(src\/agentmux|\.ci-old-rules)\/\S+\.mjs/, "code of the release or the old pin is read here, never run");
    for (const page of GENERATED_PAGES) assert.ok(existsSync(new URL(`../${page}`, import.meta.url)), page);
    // The released code is read and the pages generated before the write token exists.
    assert.ok(wf.indexOf("gen-muxapi-tools") < wf.indexOf("id: grant"));
});

test("the workflow asks only the pin entry, from main, and never pastes outside input into a script", () => {
    const wf = readFileSync(new URL("../.github/workflows/pin-bump.yml", import.meta.url), "utf8");
    assert.match(wf, /entry: ci-docs-pin/);
    for (const line of wf.split("\n").filter((l) => l.includes("client_payload") && !l.trim().startsWith("#"))) {
        assert.match(line, /^\s+VERSION: \$\{\{/, `outside input only through env: ${line}`);
    }
    // The token is read after the decision, and the decision uses only the Actions token.
    assert.ok(wf.indexOf("id: decide") < wf.indexOf("id: grant"));
    assert.ok(!wf.includes("pull_request"), "not run by a pull request");
});
