---
title: Move in
description: How Move in discovers and inventories the other agent tools' histories, imports them into the history store, groups them into domains, proposes and creates a team, dreams memory, watches for new sessions, and undoes it all.
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

Move in brings a person's scattered agent history into AgentMux in one pane: it reads the history stores other agent tools keep, imports what they hold into AgentMux's own history store, groups it into domains, proposes an agent per domain, makes the approved agents, seeds a board, can dream each agent's memory, and can keep watching the stores for a while. The user-facing page is [Bring your history in](/move-in/). The design record is `docs/specs/SPEC_MOVE_IN_MIGRATION_2026_12_11.md`.

Every source is read-only. The only writes are inside AgentMux's own data: the history store, agent definitions, the Kanban, Vault requests and the plan folder. Undo works from a manifest of what the plan made.

## Where the code lives

The pure parts live in `crates/srv-core/src/backend/move_in/`:

- `stores.rs`: the allow-list of stores, their paths per OS and their capability levels.
- `session.rs` and `parsers/`: one light session shape and one parser per tool.
- `inventory.rs`: discovery, the read-only scan, dedupe, source stamps and the per-file problems.
- `plan.rs`: consent, the plan folder and its files.
- `canonical.rs`: a session in the history store's line format.
- `secrets.rs` and `vault_store.rs`: the pre-ingest scan and the plan's Vault requests.
- `ingest.rs`: the import, dedupe and checkpoint.
- `domains.rs`: grouping by folder and the edits to the map.
- `team.rs`: the proposed agents, names, workspaces, model suggestion and instructions.
- `create.rs`, `environment.rs` and `threads.rs`: the created agents, tabs, seeded board and unfinished threads.
- `dream.rs`: the memory scope, trusted text, estimate and dreaming record.
- `manifest.rs` and `ongoing.rs`: the undo manifest and ongoing mode.

The server side lives in `crates/srv/src/server/`: `move_in_routes.rs` declares the routes, `move_in_handlers.rs` holds the panel steps, and `move_in_agent.rs` serves the agent action route. `move_in_ready.rs`, `move_in_undo.rs`, `move_in_vault.rs`, `move_in_ongoing.rs` and `move_in_watch.rs` hold the ready environment, undo, Vault requests, ongoing state and the watcher.

The pane is `frontend/app/view/move-in/move-in.tsx`, with `move-in-consent.tsx`, `move-in-environment.tsx`, `move-in-summary-state.ts` and `move-in-http.ts`. The agent tool is `crates/mcp/src/tools/move_in_tool.rs`, with its schema in `crates/mcp/src/tool_schemas.rs`.

## Sources and the inventory

### The stores it knows

`stores.rs` is an allow-list, resolved under the user's home folder (`USERPROFILE` on Windows, `HOME` on macOS and Linux) and the per-user application data folder. Discovery opens only these paths and folders the person adds. It does not walk the home folder, and never opens log, cache or secrets folders.

| Store | Store id | Paths |
|---|---|---|
| Claude Code | `claude_code` | `~/.claude/projects` |
| Codex CLI | `codex` | `~/.codex/sessions` and `~/.codex/archived_sessions` |
| Gemini CLI | `gemini` | `~/.gemini/tmp` |
| GitHub Copilot CLI | `copilot` | `~/.copilot/session-state` |
| OpenCode | `opencode` | `~/.local/share/opencode` |
| Cursor | `cursor` | `Cursor/User/globalStorage` under the application data folder (`%APPDATA%` on Windows, `~/Library/Application Support` on macOS, `~/.config` on Linux) |
| Windsurf | `windsurf` | `~/.codeium/windsurf/cascade` and `Codeium/Windsurf` under the application data folder |
| Aider | `aider` | none fixed: `.aider.chat.history.md` in a folder the person adds, one level down included |
| Antigravity | `antigravity` | `~/.gemini/antigravity`, `~/.gemini/antigravity-cli` and `Antigravity` under the application data folder |
| ChatGPT / Claude export | `exports` | none fixed: a zip holding `conversations.json` directly in a folder the person adds, or a zip picked directly |

A tool whose store exists in two places (Windsurf, Antigravity) is checked at both. The inventory keeps the paths that answered, or the first path it looked at when none exists, so the pane can show where it looked. Aider and exports are never found by path: the person adds folders, and another zip in such a folder is ignored rather than reported as a failure.

Each store has a capability level from `Tool::capability()`:

| Capability | Tools | Meaning |
|---|---|---|
| `full` | Claude Code, Codex CLI, Gemini CLI, Aider, ChatGPT / Claude export | Every session and its text can be read |
| `pinned` | Cursor, GitHub Copilot CLI, OpenCode | Readable, but the format or schema changes between releases; an unknown shape is refused with a report, not guessed |
| `partial` | Antigravity | Best-effort: the transcript the app writes itself, not its protobuf state |
| `binary` | Windsurf | No readable text transcript: counted and listed, never imported |

GitHub Copilot CLI's parser reads `events.jsonl` and checks its format version. Cursor reads its composer database and its search index; the composer copy of a session is the one kept. A source file over `MAX_SOURCE_BYTES` (2 GiB) is listed and failed rather than sampled. A session is capped at `MAX_SESSION_MESSAGES` (200,000 messages); the prefix is kept and the dropped tail is listed as a problem, never reported as a full parse.

### The scan

`inventory.rs` runs the scan over the checked stores and added folders. It is a pure read: `scan` returns the inventory and writes nothing. The handler writes the plan after the scan returns, so a dry run is re-runnable and safe.

Per source the scan does the following:

- Parses the file with the tool's parser, streaming records where the format allows it. A Compressed Codex rollout is decompressed as it streams.
- Skips a corrupt or non-UTF-8 line, keeps the complete records around it, and records a per-file report with the skipped count and byte offsets. A truncated or partially read file stays a parsed row and is listed under the problems.
- Hashes the session's canonical messages with SHA-256 (`session.content_hash`). The hash is the session's identity for dedupe and versioning.
- Opens a SQLite store from a copy (`copy_sqlite_snapshot`), never by writing to the original. It stamps the database and its `-wal` sidecar before and after the copy and retries while they change, so a copy cannot mix two generations; the copy is deleted after the read.

Duplicate handling runs in two passes per tool. Cursor's same session id found in both the composer database and the search index is one session: the composer copy is kept and the index copy is marked skipped. Then rows sharing a content hash are duplicates: the first row stays parsed and later ones are marked skipped with the row they duplicate. Different content under the same session id is a new version and is kept.

The inventory records one line per tool (`ToolInventory`), one row per session (`SessionRow`) and one problem per file or partial read. Totals are sessions, parsed, duplicates, failed, bytes and projects; a project is a distinct working folder the parsed rows name.

### The source stamp

`source_stamp` builds a cheap read-only stamp of every source file the request would read: its path, size and modified time in milliseconds, sorted and joined. If the same SQLite database has a `-wal` sidecar, the sidecar contributes its own stamp beside the database; a missing one contributes nothing. That matters because a database in WAL mode can take new messages in its sidecar while the main file's size and time stand still. The ongoing watcher compares this stamp with the last successful check and skips the scan when it is unchanged.

### The plan folder

A dry run writes one plan folder under `~/.agentmux/move-in/` named `<timestamp>-<pid>`, and points `~/.agentmux/move-in/last.json` at it. A later dry run gets a new folder; a plan is never edited in place. Files are written through a temporary name and renamed into place, so a crash leaves no half-written plan.

| File | Holds |
|---|---|
| `plan.ndjson` | A header line (`PlanHeader`), one line per session with its state, hash and reason, and a closing summary line |
| `inventory.json` | The inventory the pane showed (`Inventory`) |
| `domains.json` | The domain map and its edits |
| `team.json` | The proposed team and the person's choices |
| `ingest.json` | The import checkpoint |
| `ingest-report.json` | The last import's report |
| `ready.json` | The agents the ready step made and whether the move-in was undone |
| `environment.json` | The tabs opened and the seeded board and cards |
| `dreaming.json` | The memory jobs, each agent's estimate, and the passes it ran |
| `approvals.json` | The MuxAPI actions and how the person answered |
| `vault-requests.json` | The Vault requests and their state |
| `secrets.json` | The withheld values, for the person's Vault form only; never returned by status or an agent action |
| `undo.json` | The undo manifest |

`ongoing.json` sits directly in `~/.agentmux/move-in/`. Each record that another reader consumes carries a format version; a reader that finds another version refuses it rather than guessing.

## Ingest

`ingest.rs` imports every parsed session of a plan into the shared history store (`state.global_transcript_store`), falling back to the per-channel store when the shared one is unavailable. The import runs in a blocking worker off the async runtime, under `IMPORT_LOCK`, so a manual import, an ongoing poll and undo never interleave.

### Where imported history lands

Each tool's sessions go in their own zone, `move-in:<tool>` (`ZONE_PREFIX`, `zone_of`). That is not an `agent:*` zone: no agent sweep, hibernation or "the agent's own past turn" lists it, and an imported line can never be taken for an agent's own turn. Inside a zone a session is named `import/<safe-session-id>/<hash8>/transcript.jsonl`.

The file is the derived canonical form (`canonical.rs`): one NDJSON record per message, using the store's own `type` and `message.content` shape, so the history store's readers and kinds counter read it without a second reader. Each record carries:

- `amx.source` with the tool, the source path, the session id and a version, so every line names where it came from.
- The session's `cwd`, and a timestamp when the source gave one.
- The message's role and text; an assistant tool call keeps the tool's name in a `tool_use` block, and a tool result is a `user` message with a `tool_result` block.

The raw source file is not copied. Provider-specific fields the canonical form does not carry (for example a tool call's arguments) are not in the store; the source remains where the tool kept it.

### The secret scan and the Vault list

Before the first append, `ingest.rs` scans each message's text and tool name (`secrets.rs`). Any secret-shaped value is withheld from the stored line. Its line number goes in the report, never the value. The value is recorded host-only in the plan's `secrets.json` and as a Vault request in `vault-requests.json` (`vault_store.rs`).

A request's id is `move-in:<plan-id>:<secret-id>`, where the secret id is stable for the value so a re-run does not duplicate it. Pending and deferred requests are registered into the Vault pane's own request list (`sync_plan`), so they appear there as ordinary requests from **Move in**. Filling one uses the person's Vault entry form starting from the withheld value. A request's state is one of pending, deferred, dismissed, filled or undone. Seeing status through the panel or an agent action never returns a value; `secret_value` serves a value only to the person's form for a still-open request. A failure to record a Vault request never fails the import; the stored line is still scrubbed and the report still names the withheld line.

### Idempotency and the checkpoint

The checkpoint is `ingest.json` in the plan folder (`CheckpointBook`). An entry records the tool, the safe session id, the content hash, the zone, the stored name, the byte count and the source session id. A run checks, in order:

1. The checkpoint already holds this tool, session and hash: skip the session.
2. The newest stored version of this session is a prefix of the new canonical bytes: the session grew while it was open, so append only the tail in `CHUNK_BYTES` chunks (4 MiB) and verify the whole file reads back the same. The hash is updated on the entry. A changed prefix (a rewrite or compaction) is a new version with a new hash directory instead.
3. The file is already there from a run whose checkpoint was lost: if it reads back byte for byte the same, record it and skip.
4. Otherwise stage the bytes as `<name>.part` in chunks, read the staging file back and compare it with what was meant to be written, then rename it over the real name in one store transaction. A reader sees the old file or the complete new one, never a partial transcript; a crash leaves only a `.part` the next run clears.

Before importing, the run checks free disk space against the bytes it would write (counting each multi-session source once) plus a 64 MiB margin. A session that fails is named in the report and the rest carry on. Each source is parsed once per run, even when it holds many sessions. The checkpoint is saved every 25 outcomes and at the end. The report is written to `ingest-report.json`.

## Domains and the team

### Grouping

`domains.rs` groups the parsed sessions deterministically by the working folder each one ran in. A folder key normalises path separators, drops a trailing separator, and lowercases Windows paths so `C:\Work\Site` and `c:/work/site` are one folder. Folders become candidate domains, largest first with ties broken by folder name. The first `MAX_DOMAINS` (6) stay apart; the rest, and sessions with no folder, go into a **General** domain. Domain ids are `d-<hash8>` of the folder key, or `general`.

Each domain carries its evidence: session references, folders, first and last date, and confidence (`clear` with one folder, `mixed` with several, `weak` with none). The person can rename a domain, skip it, or mark it private; the agent action accepts more edits through `domain_edits` (`rename`, `private`, `skip`, `merge`, `move`, `split`, `add`). Edits are applied to `domains.json` and never cause a re-cluster behind the person's back. `DOMAINS_LOCK` serialises the first build and every edit, so a build that started before an edit cannot overwrite the edited map with fresh defaults.

A private domain is excluded from model suggestions and model passes. The sessions are still imported locally. In this build there is no local model harness, so `create.rs` refuses to make a private domain's agent with that reason, and the dreaming runner holds its pass.

### The proposal

`team.rs` proposes one agent for each domain that is not skipped. Nothing is created in this step.

- **Names:** two or three nicknames from a fixed list (`NAMES`), chosen deterministically from the domain and checked against every existing agent name and every earlier proposal. If the base names are taken it tries numbered variants, then a hash-suffixed name, so a proposal never repeats a name. The person may type any name up to 64 characters.
- **Workspace:** the domain's folder when it is a real directory on this host, used as it is. Otherwise a fresh folder under `~/.agentmux/agents/moved-in/<slug>`, marked as one to create.
- **Model:** the tool most of the domain's sessions used. Claude Code suggests `claude`, Codex CLI suggests `codex`, and another tool suggests none. A private domain gets no model suggestion. `create.rs` maps the suggestion to a harness (`claude` by default, `codex` for the Codex suggestion).
- **Instructions:** repeated corrections. User-message lines that read as an instruction (starts with or contains a marker such as "always", "never", "don't", "make sure", "use" and so on, 3 to 40 words) are collected per session. The same line, normalised to lowercase whitespace, must appear in at least `MIN_CORRECTION_SESSIONS` (2) sessions of the domain. Each kept instruction cites its sessions, and the definition text is capped at `MAX_INSTRUCTIONS_BYTES` (6,000 bytes). A one-off line is not promoted.
- **Approval:** the General agent starts unchecked; the others start checked. Each row can be included or excluded and renamed (`team_edits`).

`TEAM_LOCK` serialises a rebuild and an edit. A proposal records the domain map's `updated_ms` it was built from: when the map changed, a rebuild carries the person's name and approval choices onto the fresh proposal, and the create step refuses a proposal whose map has changed since.

## The ready environment

`move_in_ready.rs` builds the environment after the agents are made. Tabs and board work are best effort: a failure is named in a note and never fails the agents already made.

- **Tabs:** one tab per created agent in the active window's workspace (or the workspace the caller named), with a held agent pane (`create_held_agent_pane`). The agent is stopped until the person starts it.
- **Board:** a Kanban board named **Move in**, seeded by `enqueue_seeded`. Thread cards come from `threads.rs`: a session that ends on an open TODO, a failing test, an unanswered question or a "next: …" line in its trailing trusted text becomes a card quoting the session and line and suggesting a first turn. At most `MAX_THREAD_CARDS` (24) thread cards are seeded. Each pending Vault request adds one card. Nothing is invented; a session with no such ending gets no card.
- **Summary:** the pane's summary reads `environment.json`, the Vault requests, ongoing mode and the dreaming record through the status route. It offers the next actions (start an agent, open the board, keep importing), per-domain and per-agent session counts, memory pass counts and cost, the Vault requests and ongoing mode.

### Creating the agents

`handle_create` holds `READY_LOCK`, so a double click cannot make two agents for one proposal and undo cannot run while a create is still making them. It refuses a plan already undone, requires a proposal built from the current domain map, and refuses two approved proposals with the same name before either is made (`duplicate_names`).

Each pending approved agent is made one at a time through the host's own definition path (`agent_define_core`), with `if_exists: error` and `create_instance_stub: true`. A name another agent already has, or a folder that is gone, fails that agent alone; the others are still made. The workspace is prepared first, and a definition that fails takes back only a folder this step made (`forget_workspace`). The agent is recorded in `ready.json` before the next one starts; if that record cannot be written, the agent is removed again, or kept in the record for undo if it cannot be removed. Each agent's description names the domain and its session count; its system prompt carries the instructions from repeated corrections with their session citations.

## Dreaming

`dream.rs` holds the pure part of a Move in memory pass; `move_in_handlers.rs` and the Dreams runner (`crates/srv/src/server/app_api/dream_run.rs`) queue and run it. Move in does not add a second memory pipeline: each created agent gets one job whose scope is its domain's imported sessions, passed to a Dreams pass as the input scope.

- **Scope:** `scope_of` names the plan and the job, and `stored_sessions` matches the domain's session references to the import checkpoint's entries (by tool and source session id). Sessions not stored yet are counted as missing.
- **Trusted text:** `read_trusted` reads the stored canonical file and keeps only trusted lines. A user message is read only when its content is a plain string; a user line holding an array is a tool result and is left out. An assistant line contributes only its text blocks, never its tool calls. System lines and tool output never reach a prompt. Each trusted line carries its line number in the stored file, so a memory line can cite the session and line it came from.
- **Estimate:** `estimate` converts trusted bytes to tokens at the route's bytes-per-token rate (starting at 3.0), counts passes at the session share of the input cap, and gives a dollar range when the route has a price. A local or plan route has no dollar figure.
- **Consent and privacy:** the dry run's model checkbox must be on. A private domain's job is held with its reason, because this build has no local model route; it is never given a cloud price. The Dreams caps apply unchanged. A pass runs queued, running, checking, then waiting for review; the person can apply, reject or revert it from the pane, or undo it in the Mind pane. `dreaming.json` keeps every pass id on its job (newest decided first).

## Ongoing mode

Ongoing mode keeps importing new sessions for a transition period. It lives in `ongoing.json` under `~/.agentmux/move-in/` and is off until the person turns it on (`ONGOING_VERSION`). `move_in_watch.rs` runs the watcher loop.

- **Period:** `start` sets `DEFAULT_DAYS` (30) days from now. `extend` adds 1 to 365 days from the later of now and the expiry (the pane's button adds 30). `stop_polling` turns it off with one click. Each store can be toggled on or off.
- **Poll:** the loop wakes every `CHECK_EVERY_MS` (5 minutes) or sooner when the person changes the state. A poll is due only while the state is effective and the interval has passed. It takes `IMPORT_LOCK` and runs in a blocking worker.
- **What it reads:** the poll reuses the plan's recorded consent (stores, added folders and exclusions) with model use forced off. It computes `source_stamp`; if the stamp equals the last clean check's, nothing is scanned. Otherwise it scans, keeps only parsed rows whose content hash is not already in the plan's checkpoint, reassigns them to the ongoing plan, and runs the same importer. The import lands in the same checkpoint, plan folder, manifest and Vault list.
- **State updates:** progress is written under a state lock and keeps any stop, extend or store toggle the person made while the poll was running. A clean poll stores the stamp; a poll with failures leaves it unset so the next poll retries them. Undoing the plan stops the watcher if it watched that plan.

## Consent points and the agent action

The panel uses the `/api/v1/move-in/*` routes declared in `move_in_routes.rs`, with the panel opening the consent panel and each step behind its own button. An agent uses the `MoveIn` MCP tool (`crates/mcp/src/tools/move_in_tool.rs`), whose one action route is `POST /api/v1/agent/move-in` (`move_in_agent.rs`). Each action calls the same handler the panel calls; the route runs on the host that holds the histories.

The tool has five actions: `inventory`, `plan`, `run`, `status` and `undo`. A native or container agent asks its own host; the tool has no host parameter, so a container agent can only ask the host it is attached to. The host does every read and write and the container agent sees only the answer. The request carries the agent's block id so the approval card shows in the agent's own pane (`agent_notice` with `Kind::MoveIn`); a card names the action, the asking agent and the reason.

- **Inventory consent:** the first time a set of stores and folders is read, the person's card names the stores, extra folders and exclusions and whether model use is on. The same exact consent for the last plan is reused without a card; a different consent asks again.
- **Run:** `run` asks a card before importing and making the approved agents. With `dream: true` it asks a second card with each memory pass's estimate before queuing passes. The dreaming cost card is never waived.
- **Undo:** asks the person to confirm before removing anything.
- **Answers and waivers:** a card runs the action only when the person clicks Allow now (or gives an Always grant). When the person's own current turn asked for the action, the agent passes their words verbatim in `user_instruction`; the same gate the quit-self notice uses then waives the card for inventory, run's import/create and undo, but never for the dreaming cost card. A timeout, a headless host with no window, the person stopping the card, or a closed pane refuses and does nothing.
- **Record:** every answer and outcome is appended to the plan's `approvals.json` with the action, when, the asking agent (name and slug), the outcome (approved, refused, completed or failed), how it was answered and the detail (consent choices or what the step did). `status` returns progress, failures, what exists and the recorded approvals for a plan id; `plan` computes the domain map and team edits and returns them without creating anything.

## Undo

`move_in_undo.rs` performs undo under `IMPORT_LOCK`, so an import or ongoing poll waits for it and a poll already running finishes before the manifest is built. It rebuilds the manifest from the plan's current records, so ongoing imports that arrived after the ready step are included, and merges items named by an earlier manifest that a partial undo or a lost record no longer holds. A plan with nothing to undo, or one already undone, returns a no-op answer.

In order, undo:

1. **Memory passes:** takes the plan's jobs and every pass id on each job, newest first. An applied or partly applied pass is reverted through the Dreams revert path; a pass waiting for review is rejected; a queued pass is held; a pass still running or checking is reported as a failure so the record stays retryable. A stale revert (files changed since the pass read them) is a failure, not a success.
2. **Agents and folders:** with `keep_agents`, stops each made agent and keeps it. Otherwise removes each made agent's panes and definition. When every agent was removed, deletes the folders this step created, and only when they are empty; a folder that still holds files is named in a note. A folder that already existed is never removed.
3. **Tabs:** closes each tab it opened, unless its agent removal failed.
4. **Board:** removes the seeded **Move in** board and its cards.
5. **Imports:** unless the agents are kept, removes each imported file named by the manifest, except a `(zone, name)` that another plan's checkpoint still references, so undoing one move-in never removes another's history. When nothing failed, the plan's checkpoint is reset.
6. **Vault:** marks the plan's pending or deferred requests undone, syncs the Vault list and clears `secrets.json`. Entries the person saved are never touched.
7. **Ongoing:** turns off ongoing mode if it watched this plan.

A clean undo writes an undone `ready.json`, marks the manifest undone, and removes the plan folder unless the person chose to keep the record as a report. A failure at any step keeps the record retryable, so running undo again picks up what was left. A second undo after success finds nothing to do. The source tools are untouched by construction, so undo never needs to restore a source.

## See also

- [Bring your history in](/move-in/): the user guide for this pane
- [MuxAPI reference](/internals/muxapi/#movein): the `MoveIn` tool's parameters
- [Data layout](/internals/data-layout/) and [Data structure](/internals/data-structure/): where AgentMux keeps its data
- [Persistence](/internals/persistence/): the stores srv writes
- [Mind](/memory/) and [Dreams](/memory/#dreams): the memory pipeline Move in uses
