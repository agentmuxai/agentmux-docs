---
title: Data structure
description: Every database and file AgentMux keeps on disk — where it lives, what it holds, which builds share it, and how it moves to a new version.
---

This page is the map of everything AgentMux stores: eight SQLite databases, a set of JSON records and logs, and the folders that hold them. [Data layout](/internals/data-layout/) explains how channels, versions and dev builds pick their folders. [Persistence](/internals/persistence/) explains how srv's reducer loads and writes `objects.db`.

Every database is opened by `agentmux-srv`, the running server or its `migrate` subcommand: it is the only crate that links SQLite. The launcher and the CEF host never open one.

## Four scopes

Every file belongs to one of four scopes. The scope decides which builds see it.

| Scope | Folder | Shared by |
|---|---|---|
| **Machine-wide** | `~/.agentmux/shared/`, plus `~/.agentmux/agents/`, `widgets/`, `logs/` and a few other root folders | `stable` and the headless server own `shared/` as their own data: every version of them. It also holds what lets one AgentMux find another (records, locks, programs), which every channel uses and which holds no user state |
| **Channel-wide** | `~/.agentmux/channels/<channel>/` | Every version of one channel |
| **Per version** | `~/.agentmux/channels/<channel>/versions/<version>/` | One version only |
| **Per agent** | `~/.agentmux/agents/<slug>/` | One agent, in every channel |

Every channel other than `stable` keeps its user state (the databases, agents, sign-ins and the rest of what `shared/` holds for `stable`) in its own `state/` folder: `~/.agentmux/channels/<channel>/state/`, with the same layout. A `task dev` build has no version level: its per-version folders and its `state/` folder are at `~/.agentmux/dev/<branch>/<clone-id>/`. Read `shared/` below as the channel's state folder. See [Shared across builds](#shared-across-builds).

```text
~/.agentmux/
├── shared/                      machine-wide
│   ├── store.db                 accounts, instruction sets and Global Memory, drones, cron, credentials metadata
│   ├── identity-store.db        agent ↔ account links, Skills and MCP catalogs, work queue, vault
│   ├── migrations.lock.db       serializes migration runs across every AgentMux
│   ├── agents/
│   │   ├── definitions/         one JSON record per user agent (+ retired/ tombstones)
│   │   ├── registry/            one JSON record per named agent (+ leases/, retired/)
│   │   └── transcripts/filestore.db   every agent's conversation, Global Memory record
│   ├── identities/, providers/  provider login folders (one per account, one default per provider)
│   ├── backups/                 pre-migration copies, kept 30 days
│   └── …                        CLI installs, layouts, workspaces, bookmarks, audit log (see below)
├── agents/<slug>/               agent working folders
├── widgets/<id>/                installed widgets
├── logs/                        launcher log, migration error log
├── channels/
│   ├── settings.json            settings for the stable channel
│   └── <channel>/
│       ├── config/              settings for non-stable channels, per-agent gh config
│       ├── wan-identity/wan.db  WAN keys and peer cache
│       ├── logs/                pointer to the current host log
│       ├── updates/<version>/   fallback location for an unpacked update
│       └── versions/<version>/
│           ├── data/
│           │   ├── db/          objects.db, filestore.db, sagas.db, migrations.lock.db
│           │   ├── snapshots/   pre-migration snapshots
│           │   └── …            event logs, attachments, update downloads, locks
│           ├── logs/            host and srv logs
│           ├── cef-cache/       Chromium profiles: cookies, local storage, sign-ins
│           └── runtime/         created, currently unused
└── dev/<branch>/<clone-id>/     a dev build's data/, logs/, cef-cache/, config/, wan-identity/
```

## Databases at a glance

| Database | Path | Scope | Schema version | What it holds |
|---|---|---|---|---|
| `objects.db` | `versions/<v>/data/db/` | Per version | 45 | Windows, workspaces, tabs, blocks, layouts; agents and their per-agent rows and keys |
| `filestore.db` | `versions/<v>/data/db/` | Per version | 1 | Per-block files: terminal scrollback, agent output and its index |
| `sagas.db` | `versions/<v>/data/db/` | Per version | 1 | Multi-step commands, for undo after a crash |
| `store.db` | `shared/` | Machine-wide | 12 | Accounts, instruction sets and Global Memory, drones, cron jobs, MuxBus sign-in metadata, native memory |
| `identity-store.db` | `shared/` | Machine-wide | 11 | Agent ↔ account links, Skills and MCP catalogs, work queue, coordination posts, vault |
| transcripts `filestore.db` | `shared/agents/transcripts/` | Machine-wide | 2 | Every agent's conversation, the Global Memory record, per-agent memory records |
| `wan.db` | `channels/<ch>/wan-identity/` | Channel-wide | — (own counter, 10) | WAN instance and agent keys, peer records, replay guard, what each of your other computers may do here, sealed records of what you typed and what was delivered to each agent |
| `migrations.lock.db` | `shared/` and `versions/<v>/data/db/` | Both | — | No data: a lock held while migrations run |

All eight use WAL journaling except the lock files. srv opens each with one writer connection; `filestore.db` also keeps a small pool of read-only readers and checkpoints its WAL from a background thread.

**One set per channel.** A channel other than `stable` opens `store.db` and `identity-store.db` in its own `state/` folder, never `shared/`. Nothing is copied between them except by [`agentmux channel import`](/auth/#bringing-accounts-from-another-channel), which records each copy in the `db_channel_imports` table of the destination's `store.db`.

## `objects.db`

Source: [`store.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/srv-core/src/backend/storage/store.rs), schema in [`migrations.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/srv-core/src/backend/storage/migrations.rs) (`run_object_schema`).

### Session objects

Each object type has its own table with the same three columns: `oid` (primary key), `version` (bumped on every update) and `data`, the object's whole JSON.

| Table | Object |
|---|---|
| `db_client` | The client record: which windows exist |
| `db_window` | An OS window and the contents it shows (a `db_workspace` row) |
| `db_workspace` | One window's contents: its tabs, pinned tabs, active tab. srv calls this object a workspace; it isn't the user's [workspace](/workspaces/), which is a row of `db_workspaces` |
| `db_tab` | A tab: its blocks and layout |
| `db_layout` | A tab's pane tree |
| `db_block` | A pane: its view and meta (agent id, URL, scroll position, …) |

Objects point at each other by oid inside the JSON (client → windows → workspace → tabs → layout and blocks), not with SQL foreign keys. `db_temp` is created but unused.

`db_workspaces` holds the user's [workspaces](/workspaces/), one row each: its name, its windows as last saved (`record`), the last record that loaded cleanly (`previous`) and the one copied from the previous version (`pre_upgrade`). See [Persistence → Workspaces](/internals/persistence/#workspaces-db_workspaces).

### Agents

| Table | Holds |
|---|---|
| `db_agents` | One row per agent (keyed by its uid): definition, template links, account, instruction set, last launch state, session id |
| `db_agent_content` | Per-agent content: instructions, MCP config, environment, UI settings |
| `db_agent_skills`, `db_agent_skills_ref`, `db_agent_mcp_ref` | Inline skills, and the agent's picks from the Skills and MCP catalogs |
| `db_agent_bundles` | The instruction sets picked for an agent, in order |
| `db_bundle_skills_ref` | Skills an instruction set brings |
| `db_agent_history`, `db_agent_former_names` | History journal; every name the agent has had (written by trigger) |
| `db_agent_input_history`, `db_agent_input_drafts` | What the user typed to each agent; the unsent draft |
| `db_agent_project_instructions` | Hash and time of project instruction files an agent read (never their content) |
| `db_agent_activity_summaries`, `db_background_tasks`, `db_agent_groups` | Activity summary cache; declared background tasks; fleet groups |

### Keys, trust and messaging

| Table | Holds |
|---|---|
| `db_agent_tokens` | Each agent's identity token, sealed with the Vault key |
| `db_agent_jekt_keys` | Per-agent key for signing host-tier messages, sealed with the Vault key |
| `db_agent_lan_keys`, `db_agent_wan_keys`, and their `_by_uid` copies | Per-agent LAN and WAN signing keys, sealed with the Vault key |
| `db_agent_key_tombstones` | Names of deleted agents, so a name can't silently inherit an old key |
| `db_lan_peer_uid_pins`, `db_lan_peer_pubkey_pins` | Keys first seen for remote agents (trust on first use) |
| `db_jekt_held` | Messages held for an agent that isn't running |
| `db_conversation_trust_grants` | Which peers may request an agent's transcript when its visibility is `trusted_peers`. Nothing in the app adds a grant yet |
| `db_viewer_devices` | Paired viewer devices |
| `db_widget_storage` | Widgets' key/value storage |

### Fallback copies

`objects.db` also has `db_accounts`, `db_agent_identity_links`, `db_bundles`, `db_bundle_versions`, `db_drone_definitions`, `db_skills`, `db_mcp_servers`, `db_mcp_server_reach`, `db_muxbus_credentials`, `db_agent_credentials` and `db_agent_native_memory(_versions)`. srv uses them only when it can't open the shared stores, which normally hold this data. `db_drone_runs` is live here: drone runs are per version.

`db_migrations` records which channel-scope migrations have run on this file (see [Migrations](#schema-versions-and-migrations)).

## `store.db` (shared)

Source: `run_shared_store_schema` in [`migrations.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/srv-core/src/backend/storage/migrations.rs). srv's handle for it is `id_store`.

| Table | Holds |
|---|---|
| `db_accounts` | Provider accounts. Secrets are referenced, not stored: they live in the OS keychain or the account's login folder |
| `db_bundles`, `db_bundle_versions` | Instruction sets, including Global Memory, and their history |
| `db_drone_definitions` | Drone graphs |
| `db_cron_jobs` | Scheduled prompts |
| `db_muxbus_credentials` | MuxBus sign-in metadata; the tokens themselves are in the OS keychain |
| `db_agent_credentials` | Per-agent cloud credentials |
| `db_agent_native_memory`, `db_agent_native_memory_versions` | A mirror of each agent's native memory files, with history |
| `db_agent_identity_links` | A fallback copy: the live links are in `identity-store.db` |
| `db_migrations` | Which global-scope migrations have run |

## `identity-store.db` (shared)

Source: `run_identity_store_schema` in [`migrations.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/srv-core/src/backend/storage/migrations.rs). srv's handle for it is `identity_store`.

| Table | Holds |
|---|---|
| `db_agent_identity_links` | Which account each agent uses, per provider |
| `db_accounts` | A mirror of `store.db`'s accounts, so credential lookups work from either store |
| `db_skills`, `db_mcp_servers`, `db_mcp_server_reach` | The Skills and MCP server catalogs |
| `db_work_queue`, `db_work_claims` | The shared task queue and claims |
| `db_coord_posts` | Coordination channel posts |
| `db_vault_entries`, `db_vault_activity`, `db_vault_on_screen` | Vault entries (sealed), its activity log (never values), and visibility |
| `db_work_card_prs`, `db_work_pr_unmatched` | The pull requests linked to each Kanban card, and the pull requests no rule matched to a card |
| `db_dreams`, `db_dream_ops` | The record of Dreams, the memory organizer's passes, and the file changes each one proposes |
| `db_sync_log`, `db_sync_chain`, `db_sync_collections`, `db_sync_keys`, `db_sync_lock` | The sync layer: its signed change log, each collection's membership chain and keys, and the computer-wide lock that lets one install act as the computer's member |
| `db_host_lan_keys` | One LAN signing keypair per agent on this machine, kept per channel, sealed with the Vault key |

It also defines the instruction set, drone, cron, credential and native-memory tables for schema parity with `store.db`; they stay empty.

## `filestore.db` (per version and shared transcripts)

Both files use one schema ([`filestore/core.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/srv-core/src/backend/storage/filestore/core.rs)). A file is addressed by a **zone** and a **name**:

- `db_wave_file` — one row per file: `(zoneid, name)`, size, times, options, meta, and line counters.
- `db_file_data` — the content in 64 KB parts: `(zoneid, name, partidx)`. A file can be circular, with a maximum size.

Triggers keep a revision counter and an incarnation id per file, so readers can tell an appended file from a replaced one.

| Store | Zones |
|---|---|
| Per version | One zone per block (its oid): `term` (terminal scrollback), `output` (agent output), and per-block state and index files |
| Shared transcripts | `agent:<id>:current` and `agent:<id>:archive:<time>` (conversations), `agent-uid:<uid>:memory` (memory record), `agent-uid:<uid>:bundle`, `global-memory:<scope>` |

The shared store has the same schema but is stamped version 2 rather than 1, and 3 or 4 once compressed history is written to it.

The number is a lock. Two kinds of build refuse to open the store and run without it:

- builds that bundle SQLite older than 3.51.3, whose WAL-reset bug can corrupt a database several processes write;
- builds that can't read the stored frame format.

A defined agent's conversation is written once, to `agent:<id>:current` in the shared store, so it survives a new version of its channel; another channel has its own. The streaming fragments of a reply in progress are held in `output.live` beside it, not in the conversation.

A quick-launch provider's pane, which several panes share, keeps its conversation in its block's `output` in the per-version store.

The shared file is used by every srv on the computer; one of them, the holder of `filestore.db.owner`, truncates its WAL.

## `sagas.db`

Source: [`sagas/log.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/srv/src/sagas/log.rs). Two tables: `saga` (one row per multi-step command: name, state, input, failure reason) and `saga_step` (one row per step: command, output, state). Steps go `pending` → `succeeded`, `failed` or `compensated`. At startup srv undoes any saga that didn't finish (see [Persistence](/internals/persistence/#sagasdb--sidecar-saga-coordinator)).

## `wan.db`

Source: [`wan_identity.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/srv-core/src/backend/storage/wan_identity.rs). Channel-wide, so every version of a channel uses the same WAN identity, and two running versions open it together.

| Table | Holds |
|---|---|
| `wan_instance` | This install's instance keypair, sealed with the Vault key |
| `wan_agent_keys`, `wan_agent_key_publications` | Agent WAN keys (the private halves sealed with the Vault key) and where each is published |
| `wan_peer_records`, `wan_known_instances` | Cached records of peers and instances seen |
| `wan_seen_sigs` | Replay guard |
| `wan_meta` | Its own schema counter (10); the schema only ever grows |

## Files that aren't databases

### Machine-wide

| Path | Format | Holds |
|---|---|---|
| `shared/agents/definitions/<id>.json`, `retired/` | JSON | A copy of every user agent's definition, so it appears in every version of the channel; tombstones stop a deleted agent coming back ([Persistence](/internals/persistence/#cross-channel-agent-persistence)) |
| `shared/agents/registry/<id>.json`, `retired/`, `leases/` | JSON, lock files | Named agents of the channel; leases decide which process drives an agent's turns |
| `shared/agents/reactive/<agent>/<channel>.json` | JSON | Where each running agent can be reached; removed when it stops |
| `shared/identities/<id>/<provider>/` | Provider's own files | One provider login folder per account: credentials, settings, conversation files, Personal Memory (`projects/<path>/memory/`) |
| `shared/providers/<provider>/` | Provider's own files | The default login folder per provider |
| `shared/cli/<provider>/<version>/` | npm install | Provider CLIs AgentMux installed; `toolchain.prune` lists, and removes when asked, those unused for 30 days |
| `shared/backups/pre-migration-<version>-<time>/` | SQLite copies | `store.db`, `objects.db` and `identity-store.db` before migrations ran; kept 30 days |
| `shared/history/`, `audit/jekt-audit.jsonl`, `lan/instances/`, `layouts/`, `workspaces/`, `muxbus-locks/` | JSON, JSONL, locks | Session metadata cache, message audit log, LAN instances, layout files, exported workspaces (where **Export this workspace** in Settings starts), sign-in refresh locks |
| `shared/browser-bookmarks.json`, `browser-profiles.json`, `browser-start-page.json` | JSON | Browser pane bookmarks, named profiles, start page |
| `agents/<slug>/` | Folder | An agent's working folder: its startup instructions file (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, …), `.mcp.json`, `.claude/` settings and skills. AgentMux clears Rust build caches inside these folders; see [Build Cache Settings](/settings/#build-cache-settings) |
| `widgets/<id>/` | Folder | Installed widgets: `widget.json`, signature, files |
| `shell/<hash>/` | Scripts | Shell integration files each terminal sources, one folder per instance. A folder records its instance's data folder in `.instance`, and AgentMux removes it at start once that folder is gone |
| `tools/`, `cache/scratch/`, `state/`, `tmp/` | Mixed | Tool store, editor scratch buffers (30 days), command-wrapper state, window captures (1 hour) |
| `logs/agentmux-launcher.log` | Text | Launcher log; rotates at 50 MB, keeps 3 |
| `logs/migration-error.log` | Text | The last failed `migrate` run |

### Channel-wide

| Path | Holds |
|---|---|
| `channels/settings.json`, `channels/widgets.json` | Settings and widget bar for the **stable** channel (or any channel with `AGENTMUX_ISOLATED_SETTINGS=0`) |
| `channels/<ch>/config/` | `settings.json` and `widgets.json` for other channels; a GitHub CLI config folder per agent; remote-host and SSH records; voice models |
| `channels/<ch>/wan-identity/wan.db` | See [`wan.db`](#wandb) |
| `channels/<ch>/logs/current-host-v<v>.path` | The path of the current host log |
| `channels/<ch>/updates/<version>/` | An unpacked update, when it can't be placed beside the running install |
| `channels/<ch>/agentmux-last-version.json`, `agent-cli-versions.json`, `agentmux-stopped-at-quit.json`, `agentmux-interrupted-turns.json` | Upgrade notice state, provider CLI versions seen, agents stopped by a quit, agents whose turn was running when AgentMux last quit (the next start tells them to carry on) |

### Per version

| Path | Holds |
|---|---|
| `data/db/` | `objects.db`, `filestore.db`, `sagas.db`, `migrations.lock.db` |
| `data/snapshots/<ch>-pre-v<ver>-<time>.bak/` | Pre-migration snapshots of the three per-version databases; 5 kept |
| `data/launcher-events.log`, `data/srv-events.log` | JSONL event logs; rotate at 8 MiB to `.log.old` |
| `data/incidents.jsonl`, `data/background-audit.jsonl` | Recent incidents; background-work audit |
| `data/srv.lock`, `data/ipc-port-<hash>` | srv's lock (with its pid); the host's IPC port |
| `data/authkey.dev` | Connection details for local tools. Sensitive: readable by the owner only |
| `data/attachments/` | Files attached to agent messages. A sent file isn't removed by age; one never sent is removed after 7 days (or `attachments:retentiondays`, if fewer) |
| `data/updates/<version>/` | Update downloads and installers |
| `data/agents/`, `data/shell/` | Reactive registry for this instance; shell helper scripts |
| `data/*.flag` | Markers left by one-time migrations |
| `logs/` | `agentmux-host-v<v>.log.<date>`, `agentmuxsrv-v<v>.log.<date>` (7 days), `cef-debug.log`, pointer files |
| `cef-cache/` | Chromium user data: `Default/`, `profile-<id>/` (named browser profiles), `Local State`, dictionaries |
| `runtime/` | Created, currently unused |

### Outside `~/.agentmux`

These live outside that folder:

- the launcher's single-instance pipe (`\\.\pipe\agentmux-<hash>` on Windows) or socket (`$XDG_RUNTIME_DIR/agentmux/<hash>.sock`);
- crash dumps (`CrashDumps\agentmuxsrv`, `CrashDumps\agentmux-host-hang`);
- `~/.ssh/config.agentmux-backup` when AgentMux edits your SSH config;
- `~/.agentmux-remote/` on remote hosts;
- the portable marker and recorded channel inside a portable install's folder.

## Shared across builds

| | Other versions, same channel | Other channels | `task dev` builds |
|---|---|---|---|
| `store.db`, `identity-store.db`, transcripts | Shared | Separate | Separate |
| Agent definitions and registry (JSON) | Shared | Separate | Separate |
| Provider login folders | Shared | Separate | Separate |
| Work queue (Kanban, Presence claims, scheduled jobs) | Shared | Shared | Separate for a `task dev` build and for a channel on a non-production cloud gateway |
| Agent working folders, widgets | Shared | Shared | Shared |
| OS keychain entries (Vault key, sign-ins) | Shared | Separate (the entry names carry the channel) | Separate |
| `wan.db`, channel config | Shared | Separate | Separate |
| `objects.db`, `filestore.db`, `sagas.db` | Copied once, then separate | Separate | Separate |
| Browser profiles (`cef-cache`) | Copied once, then separate | Separate | Separate |
| Settings | Shared within the channel | Stable has its own; each other channel has its own | Separate |

Because the databases in `shared/` are opened read-write by every running AgentMux that owns that folder (every version of `stable`, and the headless server), a schema change there reaches older builds too.

A build that raises a shared database's schema version locks older builds out of it (see below). Shared tables therefore only ever gain columns and tables, without a version bump where older builds must keep working.

## How data reaches a new version

### When data needs preparing

srv never changes its data while it starts. When the launcher starts srv, srv first checks, read-only, whether this version's data needs preparing:

- a newer version's first start, with an older version of the channel to copy from;
- a fresh install or a new channel, whose databases don't exist yet;
- a migration this build brings that hasn't run on this data;
- `store.db`, `objects.db` or `identity-store.db` at an older schema version than this build's, since opening it would change its schema;
- or a `store.db` or `objects.db` it can't read, since a doubt counts as "needs preparing". (srv starts without `identity-store.db` when it can't open it, so that one doesn't count.)

If so, srv exits before writing anything (`AGENTMUXSRV-NEEDS-PREPARE`, exit code 4). The launcher then runs one upgrade step, `agentmux-srv migrate --prepare`, which the splash shows as **Updating data** with a row for each part:

1. **Copy forward.** If this version has no `data/db/objects.db`, it copies `filestore.db`, `sagas.db` and then `objects.db` from the newest older version of the same channel, with SQLite's `VACUUM INTO`.
   - The older version may still be running; its folder is left as it was.
   - If the copy fails, the step fails: the new version doesn't start on empty data, and the next start tries again.
2. **Back up** the stores the migrations may write (see below).
3. **Migrate**: bring each database's schema up to this build's and run the migrations this data hasn't had.

The launcher then starts srv again. Every later start of that version finds nothing to prepare and goes straight to opening its stores: no copy, no backup, no migration lock.

### Browser sign-ins and other data

Separately, on a version's first start the host copies browser sign-ins (cookies, local storage, IndexedDB, saved logins and `Local State`) from the previous version's `cef-cache`, unless that version is still running.

Everything else under `data/` starts empty: attachments, event logs, update downloads. Dev builds and `task package` builds have no older version to copy from. AgentMux looks at the old version folders once a day and removes those no longer needed, unless `oldversions:clean` is `false`; see [Old Version Settings](/settings/#old-version-settings).

**Without the launcher** (a headless srv, `task dev:standalone`), srv does the same work itself during startup. It also takes a snapshot of the per-version databases first when `objects.db`'s schema version is older than the build's, except after a copy-forward, since the older version's folder already holds that data.

## Schema versions and migrations

Two mechanisms change the schema:

- **Schema setup** runs every time a database is opened: it creates missing tables and indexes and adds missing columns. It then stamps `PRAGMA user_version`.
  - A build that finds a **higher** version than its own refuses to open the file (`SchemaTooNew`), so an older build never writes to a newer schema.
  - `wan.db` has no such guard.
- **Migrations** are numbered data changes, the files `mNNNN_*.rs`, starting at `m0002` ([`crates/srv-core/src/migrations/`](https://github.com/agentmuxai/agentmux/tree/main/crates/srv-core/src/migrations)). Each runs once and is recorded in a `db_migrations` table: global-scope migrations in `shared/store.db`, channel-scope ones in `objects.db`.
  - Rows travel with `objects.db` when it's copied forward, so a migration doesn't run twice on the same data.

Before a batch of migrations, `migrate --prepare` takes `migrations.lock.db` (shared first, then the version's), so only one AgentMux on the computer migrates at a time; the splash shows a row while it waits.

It then copies `store.db`, `identity-store.db` and `objects.db` to `shared/backups/pre-migration-<version>-<time>/` with `VACUUM INTO`, leaving out `objects.db` when it was just copied forward.

A failed step stops srv from starting: the launcher shows the error, and the next start retries, running only the migrations that haven't completed. Nothing is restored automatically.

The oldest version that can upgrade directly is in the release notes as `min-upgrade-from` (currently 0.55.0). Older installs upgrade in two steps.

## Backing up and restoring

:::caution[A copy of these folders does not hold the Vault key]
The desktop app keeps the Vault key in the operating system's credential store (Windows Credential Manager, the macOS Keychain, or the Linux keyring), not in `~/.agentmux`. On another computer, or after reinstalling the operating system, the copy alone can't open your Vault entries, sealed agent environments, connector tokens and sealed sign-ins, or this machine's LAN and WAN keys.

Back the key up as well, **before** you wipe or give up the old computer:

1. Open the [Vault](/vault/) and open **Kept by AgentMux**.
2. On the **Vault key** row, choose **Back up…**.
3. Type a passphrase twice (at least 8 characters), and save the `.vaultkey` file. Keep the file and the passphrase somewhere safe that isn't only this computer.

On a headless server, run `agentmux vault-key backup <FILE>`. Its key is a file under `shared/secrets/`, which may open only on the machine that wrote it, so it needs this backup too. To use the copy and the key together, see [Moving to another computer](/internals/data-structure/#moving-to-another-computer-or-reinstalling).
:::

- **Close AgentMux first** for a complete copy. Copy all of `~/.agentmux/shared/`, `~/.agentmux/channels/` and `~/.agentmux/agents/`. Copying only a version's `data/` misses the shared databases, which most of your accounts, agents and conversations depend on.
- **While AgentMux is running**, copy a single database with `sqlite3 <file> ".backup <copy>"` or `VACUUM INTO`. A plain file copy can miss recent writes, which sit in the `-wal` file until a checkpoint.
- **To restore**, stop AgentMux, put the files back, and remove any `-wal` and `-shm` files left beside them. A database restored from a newer version than the build you run is refused (`SchemaTooNew`).
- **Automatic copies** are in `shared/backups/` (`store.db`, `identity-store.db` and `objects.db`, before migrations, kept 30 days) and, when srv prepares its data itself, `versions/<v>/data/snapshots/` (the per-version databases, before a schema change). Neither covers the transcripts store or `wan.db`.

### Moving to another computer, or reinstalling

1. On the old computer, back up the Vault key as above.
2. Close AgentMux and copy `~/.agentmux/shared/`, `~/.agentmux/channels/` and `~/.agentmux/agents/`. On a headless server, leave out `shared/secrets/` and `channels/<channel>/state/secrets/`: a key file written on the old machine can stop the restore.
3. On the new computer, install AgentMux, close it if it started, and put the three folders in `~/.agentmux/`. Do this on a computer where you haven't used AgentMux, so there is nothing of its own to overwrite.
4. Restore the Vault key. In the desktop app, open the Vault, then **Kept by AgentMux**, choose **Restore…** on the **Vault key** row, pick the `.vaultkey` file and type its passphrase. On a headless server, with the server stopped, run `agentmux vault-key restore <FILE>`, then `agentmux start`.
5. Sign in again where AgentMux or an agent asks. What the operating system keeps for you isn't in the copy: the AgentMux Cloud sign-in, and any account key still in the credential store (on a headless server, whatever was in the `secrets` folders you left out). On Windows, browser-pane cookies don't open on another computer.

Stop using AgentMux on the old computer: two running copies would act as the same machine.

## See also

- [Data layout](/internals/data-layout/) — how channels, versions and dev builds resolve their folders, and log discovery
- [Persistence](/internals/persistence/) — how srv loads and writes `objects.db`, cross-channel agents, sagas
- [Multi-instance & dev mode](/multi-instance/)
- [Identity](/identity/) and [Mind](/memory/)
