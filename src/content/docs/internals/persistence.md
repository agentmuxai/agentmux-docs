---
title: Persistence
description: How srv keeps session state in its per-version stores (objects.db, filestore.db, sagas.db), how agents persist across channels, and the launcher's event log.
---

This page covers the per-version stores srv keeps session state in, how agents persist across channels, and the launcher's event log. AgentMux also keeps machine-wide databases under `~/.agentmux/shared/` (accounts, instruction sets and memory, the Skills and MCP catalogs, every agent's conversation) and a channel-wide `wan.db`; [Data structure](/internals/data-structure/) maps all eight databases and every other file.

## At a glance

| File | Format | Writer | Owns |
|---|---|---|---|
| `objects.db` | SQLite | sidecar | Windows and their contents (tabs, blocks, layouts), the saved [workspaces](/workspaces/), plus each agent's row, content, keys and drone runs — the app-domain reducer state of record |
| `filestore.db` | SQLite | sidecar | Per-block files: terminal scrollback, agent output and its index and state files |
| `sagas.db` | SQLite | sidecar | Saga step + lifecycle rows for the srv sagas (compensated after a crash) |
| `launcher-events.log` | JSONL | launcher | Append-only Layer 1 reducer event log (durable, OS-level facts) |

All four live under the **version-scoped** data dir at `<data-dir>/data/`. For installed/portable builds the data dir is version-scoped — `~/.agentmux/channels/<channel>/versions/<version>/data/` — so two concurrent release versions never share these files or their caches (they do share the machine-wide stores under `shared/`).

Dev builds use `~/.agentmux/dev/<branch>/<clone-id>/data/`. SQLite files are inside `data/db/`; the JSONL log is directly in `data/`. See [Data layout](/internals/data-layout/) for how `<channel>` and `<version>` are derived.

> **Not everything is version-scoped.** Alongside `data/`, the version dir also holds `logs/`, `cef-cache/`, and an unused `runtime/` (the host's IPC port file is `data/ipc-port-<hash>`).
>
> But `config/` (settings, including shortcut overrides) lives one level **up**, at the **channel-wide** root `~/.agentmux/channels/<channel>/`. Agent working folders live at `~/.agentmux/agents/<slug>/`, shared by every channel. So settings and agent working folders survive version upgrades.
>
> Path resolution is in [`data_paths.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/common/src/data_paths.rs).

Resolution is centralized in [`agentmux-common::DataPaths`](https://github.com/agentmuxai/agentmux/blob/main/crates/common/src/data_paths.rs) — the launcher resolves once and exports `AGENTMUX_DATA_DIR`; host + sidecar read it from env.

## `objects.db` — sidecar reducer state

Owned by `agentmux-srv`. Opened via `Store::open(<data-dir>/db/objects.db)` in [`crates/srv/src/bootstrap/stores.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/srv/src/bootstrap/stores.rs).

Stores every:

- **Workspace** — one window's contents: its tabs, pinned tabs and active tab. This is srv's object, not the user's [workspace](/workspaces/) (a named set of windows), which is a row of `db_workspaces` (below)
- **Tab** — per-window tab list with layout root pointer
- **Block** — every pane (terminal, browser, agent, file, system metrics, …) including its meta map (controller type, agent id, URL, scroll position, …)
- **Window** — OS-window record; the host reads this on launch to restore window geometry
- **Layout** — per-tab pane tree (split orientation, focus path, sizes)
- **Client** — per-CEF-session client record

It also holds the agent domain: one `db_agents` row per agent (definition
and latest launch state), the agent's content, skills, keys and input history, and **drone
runs**. Accounts, instruction sets, drone definitions and the Skills and MCP catalogs
live in the shared stores; `objects.db` keeps fallback copies of those tables
for when the shared stores can't be opened. The full table list is in
[Data structure](/internals/data-structure/#objectsdb).

The schema is a single flat table set built by `run_object_schema`
(`crates/srv-core/src/backend/storage/migrations.rs`), which adds missing tables
and columns every time the file is opened. Data changes go through numbered
migrations (`crates/srv-core/src/migrations/`), recorded in `db_migrations`. A
`PRAGMA user_version` stamp (currently 45) acts as a downgrade tripwire.

This is where "I closed the app and reopened it; my tabs are back" comes from.

If you delete `objects.db`, the next launch copies it forward again from the newest older version of the same channel, if there is one. Otherwise it comes up with a single window showing the starting panes, in a new Default Workspace.

### Workspaces (`db_workspaces`)

A [workspace](/workspaces/), the named set of windows the user works in, is one row of `db_workspaces`. The row holds:

- its id and name;
- `record` (its windows as last saved);
- `previous` (the last record that loaded cleanly);
- `pre_upgrade` (the record this version copied from the one before it);
- when it was created, updated and last opened.

A record holds, for each window, its tabs, its panes with their settings, its split trees, its placement, name, theme and opacity, and its `state`: `open` or `closed`. An agent pane's settings name its agent and session, so the agent resumes.

The open workspace is named in the client record's meta (`workspace:current`, `workspace:name`).

**Saving as you go.** srv counts its own writes to windows, window contents, tabs, layouts and blocks, and saves the open workspace when they change:

- about 1 s after the last change to the arrangement;
- at least every 15 s while changes keep coming;
- 30 s after the first change when only blocks' settings changed (an agent pane writes them as it works).

Closing a window, switching workspace, quitting, an OS shutdown and a window losing focus save at once. A save that would store what is stored already is skipped, and each save is one transaction.

While a quit closes its windows one by one, saves wait, so the quit's record of every window isn't replaced by the windows still open. A quit-time session record (`session:last_topology` in the client's meta) is also written. A cold start restores whichever of the two is newer.

**Loading falls back.** A cold start restores the open workspace's `record`; if it doesn't load, `previous`, then `pre_upgrade`, then a fresh window with the starting panes. When it used a fallback, a notice says so ("Default Workspace opened from an older copy").

**After a host crash, each window comes back on its own contents.** The launcher starts a new host, which recreates the windows that were open.

A recreated window's page is told in its address which window it replaces. It takes that window's workspace object, name and appearance, and srv then closes the old window row without adding it to `workspace:closed_windows`.

srv keeps running through a host crash, so agents keep their turns.

**Closing a window keeps its contents.** srv:

- keeps its tabs, its panes (same ids and settings) and their layout;
- stops the window's shells;
- parks its agents so they keep running with no window (`agent:parked`, `agent:parkedFromTab`; with `agents:always_available` off it stops them instead);
- lists the window in the client's meta (`workspace:closed_windows`, newest first, with when it closed, its placement, name and appearance; no cap).

Reopening it reuses the same panes and attaches each parked agent back to the tab it came from, so its agents are back as they were.

Three closes don't keep a window:

- the last window's (closing it quits, and the window stays `open`);
- each close during a quit;
- the close of a window with nothing of the user's in it (no panes, or only the untouched starting panes).

**Remove from workspace** deletes the window's contents. Contents a record names that are no longer in the database are rebuilt from the record, with new ids.

**Switching workspaces** saves the open one and holds further saves until the switch is done, so no save mixes the two.

Its other windows close without their contents being deleted. The other workspace's record is restored as a cold start restores one (contents still here are reused, the rest rebuilt from the record). The closed workspace's agents and shells are then stopped.

**Upgrades and instances.** A new version's first start copies `objects.db` forward from the newest older version of the same channel (see [Data structure](/internals/data-structure/)), so its workspaces come with it. After that each version's are its own.

Workspaces are never shared between two running instances.

**Exports** are files the user chooses: `*.agentmux-workspace.json`, by default in `~/.agentmux/shared/workspaces/`. One is an `agentmux.layout` document, version 1, with `scope: "workspace"`, the workspace's `name`, and each window's optional `name` and `state`. An older build ignores the fields it doesn't know, and a file without them reads as open, unnamed windows. AgentMux never reads an export back on its own: only **Import a workspace** (in Settings) does, as a new workspace.

### Bootstrap + persist subscriber

At startup the sidecar's reducer loads its in-memory state from `objects.db` ([`bootstrap_state_from_mstore`](https://github.com/agentmuxai/agentmux/blob/main/crates/srv-core/src/persist.rs)). During the session, **HTTP/WS RPC writes still go directly to SQLite via `wcore`** — SQLite stays authoritative even if the reducer's session-only projection diverges.

A separate **persist subscriber** ([`crates/srv-core/src/persist_subscriber.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/srv-core/src/persist_subscriber.rs)) consumes the reducer's broadcast bus and mirrors lifecycle events back to SQLite for entities the reducer owns. On a `Lagged` error it does a scoped full-resync (insert/update only, never delete — there's a code comment explaining the migration-window reason).

Workspaces are reducer-driven; tab and block writes are mostly RPC-direct.

## Cross-channel agent persistence

`objects.db` is authoritative **per version**, but a user agent is meant to
survive an upgrade: an agent created in one release version of a channel appears,
fully configured, in every version of that channel. That is implemented by a
**definition-registry mirror** that shadows local `objects.db` agent mutations into
the channel's own store. The mirror does not cross channels: every channel keeps
its own agents, and [`agentmux channel import`](/auth/#bringing-accounts-from-another-channel)
copies agent definitions from another channel once, on request. See
[`def_registry_mirror.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/srv-core/src/backend/storage/def_registry_mirror.rs).

### The two global stores

Both live under the channel's `agents/` folder (`~/.agentmux/shared/agents/` for
`stable`, `~/.agentmux/channels/<channel>/state/agents/` for any other channel;
version-independent), as siblings resolved in
[`registry/paths.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/srv-core/src/registry/paths.rs):

- **Definition registry** — `~/.agentmux/shared/agents/definitions/` — the
  copy of each user agent's *definition* (the launchable catalog entry).
- **Instances registry** — `~/.agentmux/shared/agents/registry/` — the named
  *instances* (a running/launched agent's identity).

### What travels with the definition

A global definition record is not just the row from `db_agents`.

The mirror (`agent_definition_to_record`) folds the agent's **content blobs** (e.g.
instructions, the per-agent `ui:zoom`) and its **skills** into the same record.
Both live in separate local tables and must travel together for a
agent to launch with its instructions intact in another version.

### Authority and read direction

- **Local SQLite stays authoritative for writes** within its channel. The global
  store is a **read view** across the channel's versions, never a write target that overrides
  local truth.
- **Reads are global-first for the roster.** `agent_def_list` overlays the global
  user-agent roster so an agent that exists only in another version of the channel still shows up.
- **Content + skills fall back to the global record** when the agent has no local
  SQLite row (the other-version case), so it launches with its instructions.

### Symmetric mirroring (set *and* delete)

Every local mutation re-mirrors via `registry_def_upsert`:

- `agent_content_set` **and** `agent_content_delete` both re-mirror — so a
  reset-to-default that deletes a local content row propagates the deletion
  globally, not just the addition.
- Skills mirror the same way (insert and delete).

To make that safe, the mirror reads the local row with **local-only** accessors
(`agent_content_get_all_local` / `agent_skill_list_local`). If it read through the
global-fallback accessors, deleting a local blob would re-read the still-present
global copy and re-mirror it straight back, defeating the deletion.

### Deletes are global tombstones

Deleting a user agent calls `registry_def_retire`, which writes a `retired/`
**tombstone** into the definition store rather than just removing the active
record. The tombstone is what stops a *stale* `objects.db` in another channel from
resurrecting a deleted agent on its next `registry_def_upsert` — `upsert` refuses
to revive a tombstoned id. A delete works even for an agent that exists only
globally (no local SQLite row): the retire path still tombstones and reports
success.

### Resume across versions

The instances registry carries a `session_id` (see
[`registry/schema.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/srv-core/src/registry/schema.rs))
so an agent's **conversation can resume** rather than starting cold
when it's opened from a different channel or version.

### Seeded vs user agents

Only **user** agents go global. Seeded template agents stay **local** (per-channel):
they're manifest-managed and re-seeded into each channel, and their hide flag is
per-channel UI state — so the mirror skips any definition with `is_seeded != 0`.

## `filestore.db` — content blobs

Same writer (`agentmux-srv`), opened via `FileStore::open(<data-dir>/db/filestore.db)`. It holds per-block files, addressed by zone (the block's oid) and name, stored in 64 KB parts: terminal scrollback (`term`), agent output (`output`) and its index and state files.

A defined agent's conversation is written once, to the agent's own zone in the channel's transcripts store (`~/.agentmux/shared/agents/transcripts/filestore.db` for `stable`). It has the same schema, so it opens from any version of the channel (see [Data structure](/internals/data-structure/#filestoredb-per-version-and-shared-transcripts)).

While a reply streams, its fragments go to a live file (`output.live`) in that zone, not into the conversation. A finished reply is stored as complete lines, and a reply cut off by a crash or kill is kept as one interrupted line at the next start.

The transcripts store is the only copy of a conversation, so it is held to a stricter standard than the other stores:

- its folder and every file in it are owner-only at every start (mode 0700 and 0600 on Linux and macOS, an access list of the user and the system on Windows);
- a commit waits for a full fsync;
- deletes overwrite the freed pages;
- its structure is checked at start and every 30 minutes.

Deleting `filestore.db` keeps your workspace structure, which is in `objects.db`, but loses each block's scrollback and output history in this version; agent conversations remain in the shared transcripts store.

## `sagas.db` — sidecar saga coordinator

srv's sagas (see [`SPEC_PHASE_E_SAGAS_2026-04-30.md`](https://github.com/agentmuxai/agentmux/blob/main/docs/specs/SPEC_PHASE_E_SAGAS_2026-04-30.md)) run multi-step workspace, tab and block commands such as tear-off, redock and delete (see [How sagas fit](/internals/reducer-stack/#how-sagas-fit)). `sagas.db` records each saga's lifecycle and each step's command and outcome ([`crates/srv/src/sagas/log.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/srv/src/sagas/log.rs)).

After a crash, srv doesn't resume an interrupted saga, it undoes it. At startup, before the API server accepts requests, `compensate_unresolved` ([`crates/srv/src/sagas/recovery.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/srv/src/sagas/recovery.rs)) walks each unresolved saga's succeeded steps in reverse and dispatches their inverse commands. A step with no inverse it can derive is logged for review, and the saga is marked `failed_compensation`.

## Launcher sagas aren't persisted

The launcher's two sagas, `pool_respawn` and `window_cleanup` (`crates/launcher/src/saga/`), keep their state in an in-memory registry. Both narrate cleanup the host does on its own, and srv rebuilds windows from its own state after a crash, so an interrupted launcher saga leaves nothing to recover. Their transitions are in the launcher log, prefixed `[saga]`.

## `launcher-events.log` — Layer 1 event log

JSONL, append-only. Written by the launcher's `event_log::run_disk_writer` task to `<data-dir>/launcher-events.log`. Holds every event the launcher reducer emitted: process spawn/exit, window create/destroy, monitor changes, drag operations, tear-off events. Includes WRR (Window Reality Reconciliation) drift records.

In-memory ring buffer (4096 entries) backs disk overflow — recent events are queryable from a running instance without touching disk.

This is the canonical forensic source when something feels off at the OS level: a window vanished, a pane drifted, a monitor disconnect lost focus. Search recipes:

```bash
# Windows / Git Bash / muxlog-style
# Every window drift record, as JSON
grep hwnd_drift_detected "$AGENTMUX_LOG_DIR/../data/launcher-events.log"

# The launcher's own line for each, with the connection id
grep WRR-DRIFT ~/.agentmux/logs/agentmux-launcher.log
```

## Backup + portability

Each file is independently restorable:

- **Cold-copy `~/.agentmux/shared/`, `~/.agentmux/channels/` and `~/.agentmux/agents/`** while AgentMux is closed. A version's `data/` folder alone misses the shared stores most of your data is in. The copy does not include the Vault key on the desktop app (below).
- **Hot copy of an individual SQLite file** while AgentMux is open: use `sqlite3 <file> ".backup <copy>"`, not a plain file copy, which can miss recent writes still in the `-wal` file. JSONL log is append-only and safe to copy at any time.

Re-importing into a fresh install: stop AgentMux, place the files back where they came from, remove any `-wal` and `-shm` files beside the restored databases, and launch. See [Data structure → Backing up and restoring](/internals/data-structure/#backing-up-and-restoring).

:::caution[A copy of these folders does not hold the Vault key]
The desktop app keeps the Vault key in the operating system's credential store (Windows Credential Manager, the macOS Keychain, or the Linux keyring), not in `~/.agentmux`. On another computer, or after reinstalling the operating system, the copy alone can't open your Vault entries, sealed agent environments, connector tokens and sealed sign-ins, or this machine's LAN and WAN keys.

Back the key up as well, **before** you wipe or give up the old computer:

1. Open the [Vault](/vault/) and open **Kept by AgentMux**.
2. On the **Vault key** row, choose **Back up…**.
3. Type a passphrase twice (at least 8 characters), and save the `.vaultkey` file. Keep the file and the passphrase somewhere safe that isn't only this computer.

On a headless server, run `agentmux vault-key backup <FILE>`. Its key is a file under `shared/secrets/`, which may open only on the machine that wrote it, so it needs this backup too. To use the copy and the key together, see [Moving to another computer](/internals/data-structure/#moving-to-another-computer-or-reinstalling).
:::

## What's NOT here

Things that are NOT stored in these four files:

- **Settings** — JSON at the **channel-wide** `~/.agentmux/channels/<channel>/config/settings.json` (`~/.agentmux/channels/settings.json` for the stable channel); **not** under `versions/<version>/`, so settings survive version upgrades
- **Agent working directories** — `~/.agentmux/agents/<slug>/`, shared by every channel (the agent *definitions* themselves live in `objects.db` locally and in the channel's registry — see above)
- **Accounts, instruction sets, memory, Skills and MCP catalogs** — the channel's `store.db` and `identity-store.db` (`~/.agentmux/shared/` for `stable`, `channels/<channel>/state/` for any other channel) (see [Data structure](/internals/data-structure/))
- **Provider sign-ins** — provider login folders under the channel's `providers/` and `identities/` (`~/.agentmux/shared/` for `stable`); MuxBus tokens in the OS keychain
- **Cookies and spell-check dictionaries** — Chromium's version-scoped `versions/<version>/cef-cache/`, copied forward to a new version on its first start
- **Agent registry** — user-agent definitions + named instances live under the channel's `agents/` folder (`~/.agentmux/shared/agents/` for `stable`; see [Cross-channel agent persistence](#cross-channel-agent-persistence))
- **Cross-process session-ownership leases** — `~/.agentmux/shared/agents/registry/leases/<instance_id>.lease.json`, a sibling directory of the instances registry above, **not** part of any per-channel/per-version `<data-dir>/data/` tree at all.
  - One JSON file per agent `instance_id`: TTL-based (renewed every 5s, reclaimable once ~3 renewals are missed — `LEASE_TTL_MS`/`RENEW_INTERVAL_MS`) and scoped to a `boot_id`, so at most one process can hold the right to drive a given agent's turns at a time in host-mode.
  - Guarded by a real OS advisory lock (`flock`/`LockFileEx`) for the claim/renew/release critical section, not the atomic-rename-only pattern `Registry::upsert` uses elsewhere.
  - See [`crates/srv-core/src/registry/leases.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/srv-core/src/registry/leases.rs).
- **Chromium cache** — version-scoped `~/.agentmux/channels/<channel>/versions/<version>/cef-cache/`
- **CLI provider configs** — each provider CLI's own config folder, which AgentMux points at the channel's `providers/<provider>/` or `identities/<id>/<provider>/` (under `~/.agentmux/shared/` for `stable`)

## See also

- [Data structure](/internals/data-structure/) — every database and file, and which builds share it
- [Architecture overview](/internals/architecture/) — process topology
- [Multi-instance & dev mode](/multi-instance/) — full data-dir layout
- [Reducer stack](/internals/reducer-stack/) — how persistence relates to the reducer model
- [Debugging](/internals/debugging/) — log discovery + diagnostic recipes
