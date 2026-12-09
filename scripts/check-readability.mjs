#!/usr/bin/env node
// Readability report for the docs pages: long paragraphs, long sentences, long sections with no subheading and long list
// items. It only warns: it prints GitHub annotations for the pages a PR changes, a summary table and always exits 0.
//
//   node scripts/check-readability.mjs                   every page, top offenders
//   node scripts/check-readability.mjs --changed origin/main   only pages changed against that ref (the PR check)
//   node scripts/check-readability.mjs --json            machine-readable counts
//
// Limits (a paragraph over 80 words or 4 sentences, a sentence over 35 words, a section over 400 words with no subheading,
// a list item over 45 words) are the ones in LIMITS. Code blocks, tables, the generated regions between markers and the API
// reference are skipped.
import { execFileSync } from "node:child_process";
import { appendFileSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

export const LIMITS = { paraWords: 80, paraSentences: 4, sentenceWords: 35, sectionWords: 400, bulletWords: 45 };

const here = dirname(fileURLToPath(import.meta.url));
const DOCS = join(here, "..", "src", "content", "docs");
const SKIP_DIRS = new Set(["api"]);
const GENERATED = [
    [/<!--\s*BEGIN GENERATED:/, /<!--\s*END GENERATED:/],
    [/<!--\s*ipc-catalog:begin/, /<!--\s*ipc-catalog:end/],
    [/<!--\s*generated: node scripts\//, /<!--\s*end generated/],
];

const words = (s) => (s.match(/\S+/g) ?? []).length;
const plain = (s) =>
    s
        .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/\s+/g, " ")
        .trim();
const sentencesOf = (s) =>
    s
        .replace(/\b(e\.g|i\.e|etc|vs)\./gi, "$1")
        .split(/(?<=[.!?])\s+(?=[A-Z0-9`"(])/)
        .filter((x) => x.trim());

/** The hits of one page's text: `{ kind, line, words }` for each paragraph, sentence, section or list item over its limit. */
export function scanText(source) {
    const text = source.replace(/^---\n[\s\S]*?\n---\n/, (m) => m.replace(/[^\n]/g, " "));
    const hits = [];
    let inFence = false;
    let generated = null;
    let para = [];
    let paraStart = 0;
    const stack = [{ level: 0, line: 1, words: 0, sub: false }];
    const top = () => stack[stack.length - 1];
    const flush = () => {
        if (!para.length) return;
        const isTable = para.every((l) => l.trim().startsWith("|"));
        const isList = /^\s*([-*+]|\d+\.)\s/.test(para[0]);
        const body = plain(para.join(" "));
        if (!isTable && !isList) {
            const sentences = sentencesOf(body);
            if (words(body) > LIMITS.paraWords || sentences.length > LIMITS.paraSentences) hits.push({ kind: "long paragraph", line: paraStart, words: words(body) });
            for (const s of sentences) if (words(s) > LIMITS.sentenceWords) hits.push({ kind: "long sentence", line: paraStart, words: words(s) });
            top().words += words(body);
        }
        if (isList) {
            let item = [];
            const end = () => {
                const n = words(plain(item.join(" ")));
                if (n > LIMITS.bulletWords) hits.push({ kind: "long list item", line: paraStart, words: n });
                item = [];
            };
            for (const l of para) {
                if (/^\s*([-*+]|\d+\.)\s/.test(l)) end();
                item.push(l.replace(/^\s*([-*+]|\d+\.)\s/, ""));
            }
            end();
        }
        para = [];
    };
    const close = (section) => {
        if (section.words > LIMITS.sectionWords && !section.sub) hits.push({ kind: "long section", line: section.line, words: section.words });
    };
    text.split("\n").forEach((line, i) => {
        if (generated) {
            if (generated.test(line)) generated = null;
            return;
        }
        const start = GENERATED.find(([b]) => b.test(line));
        if (start) {
            flush();
            generated = start[1];
            return;
        }
        if (/^\s*(```|~~~)/.test(line)) {
            flush();
            inFence = !inFence;
            return;
        }
        if (inFence) return;
        const h = /^(#{1,6})\s/.exec(line);
        if (h) {
            flush();
            const level = h[1].length;
            while (stack.length && top().level >= level) close(stack.pop());
            if (stack.length) top().sub = true;
            stack.push({ level, line: i + 1, words: 0, sub: false });
            return;
        }
        // A line that opens with an HTML or JSX tag (a component block, an admonition marker) is markup, not prose.
        if (!line.trim() || /^\s*<\/?[A-Za-z!]/.test(line)) return flush();
        if (!para.length) paraStart = i + 1;
        para.push(line);
    });
    flush();
    while (stack.length) close(stack.pop());
    return hits;
}

function pages(dir) {
    const out = [];
    for (const name of readdirSync(dir)) {
        const p = join(dir, name);
        if (statSync(p).isDirectory()) {
            if (!SKIP_DIRS.has(name)) out.push(...pages(p));
        } else if (/\.mdx?$/.test(name)) out.push(p);
    }
    return out;
}

function main() {
    const args = process.argv.slice(2);
    const changedIdx = args.indexOf("--changed");
    let files = pages(DOCS);
    if (changedIdx >= 0) {
        const base = args[changedIdx + 1];
        let names = [];
        try {
            if (!base || base.startsWith("--")) throw new Error("--changed needs a ref, for example --changed origin/main");
            names = execFileSync("git", ["diff", "--name-only", `${base}...HEAD`, "--", "src/content/docs"], { cwd: join(here, ".."), encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] })
                .split("\n")
                .filter(Boolean)
                .map((f) => join(here, "..", f));
        } catch (e) {
            console.log(`readability: skipped, could not list the changed pages (${String(e.message).split("\n")[0]})`);
            return;
        }
        files = files.filter((f) => names.includes(f));
    }
    const rows = files.map((f) => ({ page: relative(DOCS, f), hits: scanText(readFileSync(f, "utf8")) })).filter((r) => r.hits.length);
    rows.sort((a, b) => b.hits.length - a.hits.length);
    if (args.includes("--json")) return console.log(JSON.stringify(rows, null, 1));
    const total = rows.reduce((n, r) => n + r.hits.length, 0);
    for (const r of rows) {
        const kinds = {};
        for (const h of r.hits) kinds[h.kind] = (kinds[h.kind] ?? 0) + 1;
        if (changedIdx >= 0) {
            for (const h of r.hits.slice(0, 20)) console.log(`::warning file=src/content/docs/${r.page},line=${h.line}::${h.kind} (${h.words} words): split it or add a subheading`);
        }
        console.log(String(r.hits.length).padStart(4), r.page, JSON.stringify(kinds));
    }
    console.log(`readability: ${total} hits on ${rows.length} of ${files.length} pages (warnings only)`);
    if (process.env.GITHUB_STEP_SUMMARY) {
        const lines = ["### Readability (warnings only)", "", `${total} hits on ${rows.length} of ${files.length} scanned pages.`, "", "| Page | Hits |", "|---|---|", ...rows.slice(0, 15).map((r) => `| ${r.page} | ${r.hits.length} |`)];
        appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n");
    }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
