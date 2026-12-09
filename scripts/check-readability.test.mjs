import assert from "node:assert/strict";
import { test } from "node:test";
import { scanText } from "./check-readability.mjs";

const sentence = (n) => `${Array.from({ length: n }, (_, i) => `word${i}`).join(" ")}.`;

test("a short page has no hits", () => {
    assert.deepEqual(scanText("---\ntitle: x\n---\n\n# A\n\nShort one. Short two.\n"), []);
});

test("a paragraph over 80 words and a sentence over 35 words are reported", () => {
    const hits = scanText(`# A\n\n${sentence(90)}\n`);
    assert.deepEqual(hits.map((h) => h.kind).sort(), ["long paragraph", "long sentence"]);
});

test("a paragraph of more than four sentences is reported", () => {
    const hits = scanText("# A\n\nOne. Two. Three. Four. Five.\n");
    assert.deepEqual(hits.map((h) => h.kind), ["long paragraph"]);
});

test("code, tables and generated regions are skipped", () => {
    const long = sentence(120);
    const page = ["# A", "", "```", long, "```", "", `| a | ${long} |`, "", "<!-- BEGIN GENERATED: x -->", long, "<!-- END GENERATED: x -->", ""].join("\n");
    assert.deepEqual(scanText(page), []);
});

test("a long list item is reported", () => {
    const hits = scanText(`# A\n\n- ${sentence(50)}\n- short\n`);
    assert.ok(hits.some((h) => h.kind === "long list item"));
});

test("a long section with no subheading is reported, with one it is not", () => {
    const body = Array.from({ length: 8 }, () => sentence(30)).join("\n\n");
    assert.ok(scanText(`## A\n\n${body}\n\n${body}\n`).some((h) => h.kind === "long section"));
    assert.ok(!scanText(`## A\n\n${body}\n\n### B\n\n${body}\n`).some((h) => h.kind === "long section"));
});

test("a long section under an H1 and a long subsection are each checked", () => {
    const body = Array.from({ length: 16 }, () => sentence(30)).join("\n\n");
    assert.ok(scanText(`# T\n\n## A\n\n${body}\n`).some((h) => h.kind === "long section"));
    assert.ok(scanText(`## A\n\nShort.\n\n### B\n\n${body}\n`).some((h) => h.kind === "long section"));
});
