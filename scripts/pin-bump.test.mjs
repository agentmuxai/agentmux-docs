// Copyright 2026, AgentMux Corp.
// SPDX-License-Identifier: Apache-2.0

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { branchFor, changeset, parseVersion, plan, prText } from "./pin-bump.mjs";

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
    assert.match(plan({ ...base, branchExists: true }).reason, /already opened/);
});

test("a release with no tag, or a pin that could not be read, opens nothing", () => {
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

test("the pull request says what is moved and what its checks mean", () => {
    const t = prText("0.60.68", OLD, NEW);
    assert.equal(t.title, "Pin the API reference to AgentMux 0.60.68");
    assert.ok(t.body.includes("aaaaaaaaa") && t.body.includes("bbbbbbbbb"));
    assert.ok(t.body.includes("line-links-reviewed"));
    assert.equal(branchFor("0.60.68"), "pin-0.60.68");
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
