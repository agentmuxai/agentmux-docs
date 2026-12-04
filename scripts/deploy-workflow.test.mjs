// Tests for .github/workflows/deploy.yml: what starts a deploy, and that a release's request cannot loosen its guard.
// Run:  node --test scripts/deploy-workflow.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const wf = readFileSync(fileURLToPath(new URL("../.github/workflows/deploy.yml", import.meta.url)), "utf8").replace(/\r\n/g, "\n");

test("a deploy starts by hand or when a release asks for it, and on nothing else (a merge to main publishes nothing)", () => {
    assert.match(wf, /\non:\n {2}repository_dispatch:\n {4}types: \[release\]\n {2}workflow_dispatch:\n/);
    assert.doesNotMatch(wf, /\n {2}(push|pull_request|pull_request_target|schedule|workflow_run):/);
});

test("the release's request carries no input, so the large-delete guard keeps its default: the options are read only from the workflow_dispatch inputs", () => {
    assert.doesNotMatch(wf, /client_payload|github\.event\.client_payload/);
    // every use of the guard's options is an `inputs.` value, which a repository_dispatch leaves empty
    const uses = wf.split("\n").filter((l) => /allow_large_delete|large_delete_reason/.test(l) && !/^\s*(#|description:)/.test(l) && !/^ {6}(allow_large_delete|large_delete_reason):$/.test(l));
    assert.ok(uses.length > 0);
    for (const l of uses) assert.match(l, /inputs\.(allow_large_delete|large_delete_reason)|--allow-large-delete|large_delete_reason needs|allow_large_delete needs|REASON: /);
    assert.match(wf, /--allow-large-delete/);
    assert.ok(wf.includes("${{ inputs.allow_large_delete && '--allow-large-delete' || '' }}"));
});

test("deploys of the same kind do not run side by side, and the credential is the OIDC role, not a stored key", () => {
    assert.match(wf, /concurrency:\n {2}group: deploy-prod/);
    assert.match(wf, /id-token: write/);
    assert.doesNotMatch(wf, /AWS_SECRET_ACCESS_KEY|AWS_ACCESS_KEY_ID/);
});
