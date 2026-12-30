---
title: Debugging
description: How to find logs, trace renderer crashes, follow the reducer dispatch ring, inspect WRR drift, and open DevTools (including remote CDP access) in a running AgentMux.
---

This page is the practical "something's off, where do I look first" reference. AgentMux's four-process design means logs, state, and crash artifacts each live in a specific place — the trick is knowing which.

## Logs at a glance

| Source | File | Tail recipe |
|---|---|---|
| Host (CEF) — includes frontend `[fe]` console | `<data-dir>/logs/agentmux-host-v<v>.log.<date>` | `muxlog host` (or `muxlog host '\[fe\]'` for frontend only) |
| Sidecar (`agentmux-srv`) | `<data-dir>/logs/agentmuxsrv-v<v>.log.<date>` | `muxlog srv` |
| Launcher (early-startup) | `~/.agentmux/logs/agentmux-launcher.log` | `tail -F ~/.agentmux/logs/agentmux-launcher.log` |
| Launcher reducer events | `<data-dir>/data/launcher-events.log` | `tail -F` directly (JSONL) |

Host and srv log to the per-version `logs/` folder, which is what `$AGENTMUX_LOG_DIR` holds inside a terminal pane; only the launcher logs to the shared `~/.agentmux/logs/`.

### Pointer files

Daily log rotation means the active filename changes at UTC midnight. Rather than guessing, both host and sidecar write a **pointer file** to the active log filename:

```bash
LOGS=~/.agentmux/channels/stable/versions/$AGENTMUX_VERSION/logs   # the stable channel's version folder
tail -F "$LOGS/$(cat "$LOGS/current-host-v$AGENTMUX_VERSION.path")"
```

Both pointers (`current-host-v<version>.path`, `current-srv-v<version>.path`) sit in the version's `logs/` folder and hold the log's file name. The host also writes a copy holding the absolute path to `channels/<channel>/logs/` (`~/.agentmux/dev/logs/` for dev builds). Both pointers are rewritten on each launch and on every rotation.

The shipped `muxlog` shell helper does this lookup for you and also handles a pointer that holds only a file name.

See [Multi-instance & dev mode](/multi-instance/) for the full pointer story.

## muxlog — multi-instance log discovery

`muxlog` is shipped in every AgentMux terminal (bash / zsh / pwsh / fish). It does more than tail a file.

It **discovers, renders, and follows** AgentMux logs across every running instance on the machine, so debugging never starts with a file hunt.

```bash
muxlog ls           # what logs exist, newest first, with version + age
muxlog              # follow the most-recently-active host log
muxlog srv          # follow the active sidecar log
muxlog errors       # ERROR + WARN lines across host + sidecar
muxlog help         # full usage
```

Not loaded in a tool-spawned subshell (e.g. a tool call's `bash -c`)? Call the core directly: `node ~/.agentmux/shell/muxlog.mjs ls`.

### Targets

| Target | Log |
|---|---|
| `host` (default) | CEF host — windows, IPC bridge, frontend `[fe]` lines, heartbeat |
| `srv` | sidecar — RPC, blocks, shells, config |
| `launcher` | launcher — process/DLL/startup diagnostics (portable & installed only) |
| `fe` | the host log, pre-filtered to frontend `[fe]` lines |
| `all` | host (alias for the active host log; a real combined view is a roadmap item) |

### Actions and options

Three actions: `tail` (default — last `-n` lines, then follow like `tail -f`), `cat` (whole log, rendered), `grep <regex>` (lines whose **message** matches, not the whole JSON). Options compose in any position:

| Option | Effect |
|---|---|
| `-i <substr>` | pick the instance whose log path / branch / version contains `<substr>` |
| `-n <N>` | history lines before following (default 200) |
| `-a` | include agent-transcript noise (the sidecar's `… → blockfile` lines), excluded by default |
| `--grep <re>` | filter on the message field only |
| `--level a,b` | only these levels (`error,warn,info,debug`) |
| `--target <s>` | only lines whose tracing target contains `<s>` |
| `--since <ts>` | only lines at/after ISO `<ts>` (e.g. `2026-06-15T23:30`) |
| `--raw` | emit the original NDJSON (don't render) |
| `--verbose` | append the structured fields after the message |

```bash
muxlog srv -i fix-shell grep "shell\.spawn"   # a specific dev branch's sidecar
muxlog host --level error,warn                 # only problems, then follow
```

### Recipes

| Recipe | What it shows |
|---|---|
| `muxlog ls` | every instance's logs: target, version, source (`shared` / `dev:<branch>` / `channel:…`), age, size, path |
| `muxlog mem` (alias `doctor`) | system commit-free + derived pressure level (the OOM-relevant ceiling, not physical RAM) + the count and footprint of live AgentMux processes |
| `muxlog errors` | ERROR + WARN across the active host and sidecar |
| `muxlog bridge` | the startup handshake — `Loading URL`, `Injected IPC …`, `backend-ready`, `window.api`, `Bootstrap failed` — correlated in time, so a reconnect loop is obvious at a glance |
| `muxlog swarm` | subagent/swarm lifecycle — spawn, `display_name` resolution, status transitions, and the `parent_block_id`/`session_id`/`workflow_id` each event carries; sidecar-only |
| `muxlog auth` | provider auth/identity lifecycle — login flow (`auth.start`/`auth.spawn`/`auth.cancel`), OAuth config-dir wiring, credential import, and the logout side (`identity.unlink:`, `identity.delete:`) |
| `muxlog phases [<block-id>]` | Merged, chronological turn-phase timeline for one agent pane — combines the frontend's `[wave-turn]` transition log (host) with the backend's `[health] turn_active flip` log (srv) into a single, correctly-ordered stream instead of two files to cross-reference by hand. Defaults to your own pane via `$AGENTMUX_BLOCKID` (already set in every agent's shell env); pass an explicit block id for a different pane. Host/srv logs are resolved by checking which log actually **contains** this pane's lines, not just "most recently active," so it stays correct with several instances — or several retained dev builds of the same branch — running at once. |

Every generic option (`--grep`, `--level`, `--target`, `-a`, `--raw`) composes on top of a recipe's own per-recipe filter.

### How discovery works

AgentMux logs live in **three** root trees, not one:

```
~/.agentmux/logs/                                   shared: sidecar, launcher, some host
~/.agentmux/dev/<branch>/<hash>/logs/               task dev — keyed on the git branch
~/.agentmux/channels/local-*/versions/<v>/.../logs/ portable / per-build instances
```

`muxlog` scans every root and ranks by modification time, defaulting to the **most-recently-active** instance. With dev + portables + several versions all up at once, that's almost always the one you mean.

**Don't trust a single pointer for this.** Run `muxlog ls` first, and pin a specific instance with `-i` when the most-recent one isn't the one you need.

Full reference: [`docs/MUXLOG.md`](https://github.com/agentmuxai/agentmux/blob/main/docs/MUXLOG.md).

## muxspect — live process/turn-state introspection

`muxlog` is history — logs already written to disk. `muxspect` is its **live** sibling.

It answers "what is this instance's agent pane doing **right now**": controller lifecycle, the OS process tree behind a block, and how stale that view is. It reads the same `ProcessBroker` computation the app's own Fleet pane uses, so it never invents a second, independent view of process/turn state.

```bash
node ~/.agentmux/shell/muxspect.mjs list
node ~/.agentmux/shell/muxspect.mjs describe <block_id>
node ~/.agentmux/shell/muxspect.mjs watch <block_id>
node ~/.agentmux/shell/muxspect.mjs help
```

`muxspect instances [--json]` lists every live AgentMux instance on this machine.

`muxspect --channel <name> <command>` runs a read against another instance, named as `instances` shows it. It works for `list`, `describe`, `watch`, `dock`, `layout`, `browsers` and `verify-sender`, and it never runs `dock clear`.

:::caution[Known gap — call the core directly for now]
The bare `muxspect` shell function only loads in an *interactive* terminal pane (sourced from the shell rcfile).

Tool-spawned shells — the primary intended use, an agent's own tool calls — don't source the rcfile. So `muxspect` is undefined there even though the env vars it needs (`$AGENTMUX_LOCAL_URL`, `$AGENTMUX_AUTH_KEY`) are present.

**Until this is fixed**, call the deployed core directly instead of the shell function: `node ~/.agentmux/shell/muxspect.mjs <command>`. The wire protocol and commands are identical either way.
:::

### Which page each renderer draws

```bash
node ~/.agentmux/shell/muxspect.mjs browsers                      # CPU over 3 s
node ~/.agentmux/shell/muxspect.mjs browsers --sample 10 --detail # longer, with main-thread time by kind of work
node ~/.agentmux/shell/muxspect.mjs browsers --json
```

`browsers` answers "which renderer is busy, and why" on a running instance with no DevTools and no restart. It lists one row per renderer process (and one per browser that has none), with:

- the process id
- CPU as a percent of one core over the sample
- the role (`app-window`, `pool-window`, `browser-pane`)
- the page
- whether Chromium thinks it is visible
- the animations running in it
- the other browsers that share the process

A person's page shows its origin only, never a title, path or animation name. A page the browser discarded or the window froze is listed as `asleep` or `frozen` and is not asked. A page that does not answer in 1.5 s says so.

It is read-only.

### Diagnosing a stuck Activity Dock entry

`list` / `describe` / `watch` read controller state. They cannot see the Agent pane's **Activity Dock**, an in-renderer, never-persisted `ToolNode` list.

A tool call that never received its terminating event (e.g. rejected by the outer CLI harness before it ever ran) can stay stuck at `status: "running"` in the dock indefinitely. It is invisible to every other `muxspect` command. Two more commands cover exactly this gap:

```bash
node ~/.agentmux/shell/muxspect.mjs dock <block_id>
node ~/.agentmux/shell/muxspect.mjs dock clear <block_id> <node_id>
```

`dock` reads a lightweight snapshot the renderer pushes on every `ToolNode` status change (id, tool name, status, age, whether it was a `run_in_background` launch). It flags entries that look stuck (`running`, past a 30s promotion threshold, nothing srv-side backing the block).

`dock clear` force-cancels one specific entry live, in whatever renderer currently has that block open — no pane reload needed. This is `muxspect`'s only mutating command; every other command is read-only diagnostics.

The `STUCK?` heuristic has a blind spot for backgrounded launches. An accepted `run_in_background` call's raw status goes terminal (`success`) almost immediately, even while the dock row keeps showing `running` while it awaits a `<task-notification>` (that reclassification is purely client-side).

`STUCK?` structurally can't flag these. Check the `bg` column by hand: a `bg` row with an old `age` and `status: success` is worth checking in the live UI even though `STUCK?` reads clean.

### Inspecting the pane layout

```bash
node ~/.agentmux/shell/muxspect.mjs layout            # every tab
node ~/.agentmux/shell/muxspect.mjs layout <tab_id>   # one tab
```

Prints the persisted layout tree as an indented outline — each node's direction, flex size, block id, and whether it's minimized or magnified — followed by the layout doctor's verdict. Exits non-zero when any tree has invariant violations, so it can gate a script.

Two things to know:

- It reports what is **persisted**, not what's on screen. Minimize geometry is derived fresh on every render and only structural changes are written back, so a tree here can lag what you're looking at.
- `[all-minimized]` on a branch is the non-obvious flag. A branch never carries a `minimized` marker of its own; it's *effectively* minimized when every leaf beneath it is, and that derived state is what drives chip geometry.

### Inspecting the work queue

```bash
node ~/.agentmux/shell/muxspect.mjs work            # every item
node ~/.agentmux/shell/muxspect.mjs work open       # just the claimable backlog
node ~/.agentmux/shell/muxspect.mjs work claimed    # what's being worked, by whom
```

The [Muxqueue](/internals/muxapi/#the-queue-behind-tasks-leases-and-attempts) backlog: state, current holder, attempts burned against the limit, and the `result` field — the completion trace on a `done` item, the reason on a `failed` or handed-back one.

**The signal to look for is `LEASE EXPIRED`.** A claimed item whose lease has lapsed has nobody working it, but the row still says `claimed`. Reaping happens when some agent next calls `Tasks` `claim`, not in a background sweeper, so a queue can look busy while being entirely idle.

This flags those rows and totals them. It distinguishes the ones that will be re-offered from the ones whose attempts are spent (those get parked as `failed`, not returned to the pool).

Read-only, like everything in `muxspect` except `dock clear`.

### Finding agents and conversations across channels

```bash
node ~/.agentmux/shell/muxspect.mjs conversations         # every agent's latest activity
node ~/.agentmux/shell/muxspect.mjs conversation <agent>  # one agent's transcript tail
node ~/.agentmux/shell/muxspect.mjs find <block_or_agent> # which instance has this?
node ~/.agentmux/shell/muxspect.mjs verify-sender <agent> # is this agent registered, and via what tier?
```

`verify-sender` reports **registry liveness only** — it is not cryptographic sender verification and does not replace checking a jekt's own `TRUST=`/`SIG=` fields. See [Inter-agent comms](/internals/interagent-comms/).

### Scope

**Most commands only query the instance you're already inside.** They read `$AGENTMUX_LOCAL_URL`/`$AGENTMUX_AUTH_KEY` from the environment, the same way `agentmux-mcp` reaches every other `/api/v1/*` route.

Each instance has its own dynamic port and auth key (the isolation invariants in [Multi-instance & dev mode](/multi-instance/)). There's no general cross-instance discovery+auth story yet. Planned as Phase 2.

Two deliberate exceptions:

- **`conversations` / `find`** reach other AgentMux **channels on the same host** via the shared reactive registry (not LAN or WAN content).
- **`work`** shows items from *any* channel on the host, because the work queue deliberately lives in the host's work store, not in a channel's own state. A per-channel queue would defeat its purpose.

Full reference: [`docs/MUXSPECT.md`](https://github.com/agentmuxai/agentmux/blob/main/docs/MUXSPECT.md).

## Frontend `[fe]` logs go to the host log, not DevTools

Every `console.log/warn/error/debug/info` call in the frontend is monkey-patched at startup by [`frontend/log/log-pipe.ts`](https://github.com/agentmuxai/agentmux/blob/main/frontend/log/log-pipe.ts). It is forwarded to the host via the `fe_log_structured` CEF IPC command.

The calls land in the **host log**, tagged `[fe]` with `module=console`:

```
INFO agentmux_lib::commands::backend: [fe] my message module=console
```

So:

- **Don't tell users to open DevTools expecting frontend `console.*` output** — it isn't there (see below for what DevTools' Console tab *does* show).
- **`muxlog host '\[fe\]'`** filters the host log to frontend output only.
- **Live tail** during repro: keep the dev terminal open with `task dev`; `[fe]` lines appear inline.

## Performance lines in the host log

The page writes timing lines that start with `[perf]` to the host log, through the same `[fe]` path as its other output (`muxlog host '\[perf\]'`). They hold counts, durations and names of panes and scripts, never text you typed, a title, a path or an address.

| Line | What it says |
|---|---|
| `[perf] typing key-to-paint` | Once a minute, per surface that had keys: how many keys, the median, the 95th and 99th percentile and the worst time from a key to its painted frame, the stalls of 100 ms and 250 ms or more, and what the stalls were (a forced layout, a websocket message, a frame callback, other script, no script) |
| `[perf] frame-sample` | Frames sampled while you scroll, type or click, per pane and gesture (`scroll`, `key` or `pointer`): how many ran over 17, 33 and 50 ms, and the worst |
| `[perf] tab-switch-swap` | A window-tab switch, from the click to the swap being painted, with the longest task in it and the time to the first frame; marks a switch a newer one superseded |
| `[perf] tab-switch-dirty` | What the page was busy with in the second before the click: long-task time, what arrived, and the object updates still queued |
| `[perf] border-content` | A pane border drag: how far behind its frame each pane's content was |
| `[perf] control click-to-paint` | A click on a pane's Minimize, Maximize or Close: the action, the pane kind, the time to paint, the input delay, the handler time and the worst frame |
| `[perf] stall-record` | One record of the last 15 seconds of what the page was doing, written when a stall of 250 ms or more happens (at most once in 30 s): long frames with their slowest scripts, long tasks, key times and IPC call names and times |

## Agents reading this AgentMux (Debug attach)

An agent can attach, read-only, to the AgentMux you are using and read the same kind of numbers as the `[perf]` lines above while you work: frame and typing timings, how often hot code re-ran, IPC timings, page size, process load and the sizes of what the backend holds. It reads counts, durations and sizes, never text you typed, a title, a path or an address. Nothing is changed and nothing is driven. The agent does this with the `Debug` tool (see the [MuxAPI reference](/internals/muxapi/)).

- **A chip in the status bar shows every attach.** It reads "*agent* is reading this instance (*n* min). Stop" and shows only while an agent is attached, in every window. Click it to end every attach at once. Only you can; an agent ends its own attach with `Debug` `detach`.
- **An attach is bounded.** It lasts 30 minutes unless the agent asks for less, at most 60. It is not renewed: the agent attaches again, and the chip shows it again. At most two agents are attached at once.
- **It also ends** when the agent detaches, when the agent's pane closes or the agent stops, and when you close or upgrade AgentMux.
- **Profile is a short CPU profile of the agent's own window.** An agent gets it only if it asked for the `profile` level when it attached. One profile runs at a time. It lasts at most 30 seconds. It is refused while you are typing or while the machine is busy, and stops early, with what it sampled, if you start typing or the machine stays busy. If the page slows down while it runs, the profile stops with what it sampled and the attach ends.
- **Each attach and how it ended is recorded**, and the srv log has a `[debug-attach]` line for each.

### Turning it off

Settings ▸ **Agents** ▸ **Debug attach** has **Let agents read this AgentMux's performance** (`debug:attach:enabled`, on by default). Turn it off and every attach is refused and the ones running end within a few seconds.

To keep out only some agents, list their ids in `settings.json`:

```json
{ "debug:attach:blocked": ["agent-id", "another-agent-id"] }
```

A listed agent's attach is refused and its running attach ends. Other agents are not affected. Both keys are read each time, so a change takes effect without a restart.

## Inspecting elements and opening DevTools

DevTools is still the right tool for DOM/CSS inspection and network activity — just not for frontend app logs (those are the host log, above).

There are two ways to reach it. Both are available only while **Dev mode** is on (Settings ▸ Advanced ▸ Developer, `app:devmode`; off by default in an installed app, on in a `task dev` build). Both are routed through the same `toggle_devtools`/`inspect_element_at` CEF IPC commands ([`crates/cef/src/commands/window/meta.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/cef/src/commands/window/meta.rs)).

- **Right-click → Inspect Element** — opens DevTools focused on the exact element under the cursor.
  - It works on regular panes (agent, terminal, editor, etc.) everywhere, and on browser panes on **Windows and macOS**.
  - Browser-pane right-click delivery isn't implemented on Linux yet (see [Browser pane](/browser-pane/)), so this path isn't available there for embedded browser content specifically. The AgentMux logo-menu / Command Palette toggle below still works on any platform.
  - This is a frontend-owned menu entry, not CEF's built-in one. AgentMux's own unified context menu (`ContextMenuModel.showContextMenu`) renders every right-click surface in the app.
  - On browser panes, CEF's native Chromium context menu (which has its own competing "Inspect") is deliberately suppressed so this one custom menu owns the whole surface. See [`docs/specs/SPEC_BROWSER_PANE_UNIFIED_CONTEXT_MENU_2026_08_15.md`](https://github.com/agentmuxai/agentmux/blob/main/docs/specs/SPEC_BROWSER_PANE_UNIFIED_CONTEXT_MENU_2026_08_15.md) in the app repo.
- **Toggle DevTools without a specific element** — AgentMux logo menu → DevTools on Windows/Linux, the native View menu (⌥⌘I) on macOS, or the Command Palette's "Toggle DevTools" command. See [Main Menu](/main-menu/) and [Keybindings](/keybindings/).

Once open, the **Elements**, **Styles**, and **Network** tabs behave like DevTools anywhere. The **Console** tab just won't show `[fe]`-tagged app logs, since those bypass it entirely (previous section).

### Remote debugging via the Chrome DevTools Protocol (CDP)

Beyond the interactive DevTools window, the host can also expose a raw CDP endpoint. It is useful for scripted inspection or driving a running instance from a test harness, not just clicking around by hand.

It is **on by default only in dev builds**. A release build starts it only when `AGENTMUX_CDP_PORT` is set (a port number, or `1`/`on` for the default port), and `AGENTMUX_CDP_PORT=0` turns it off in a dev build too ([`crates/cef/src/cdp_port.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/cef/src/cdp_port.rs)). It has no authentication; see [Network exposure](/security/network-exposure/#chromium-remote-debugging-port) before turning it on.

**Port:** prefers **9223** in a dev build (`AGENTMUX_DEV=1` / `task dev`) or **9222** in a release build. If that port is already taken (e.g. a second instance is already running), it falls back to any free OS-assigned port instead of failing. Don't hardcode 9222/9223 blindly when more than one instance might be up ([`crates/cef/src/lib.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/cef/src/lib.rs)).

**List targets and connect:**

```bash
curl -s http://127.0.0.1:9223/json/list   # each entry includes webSocketDebuggerUrl
```

Open the returned `webSocketDebuggerUrl` (`ws://127.0.0.1:9223/devtools/page/<target_id>`) and speak CDP's JSON-RPC-style protocol directly.

For interactive use, point a Chromium-based browser at `chrome://inspect` → **Configure…** → add `localhost:9223` (or `9222` for a release build). The AgentMux renderer appears under **Remote Target**.

For a working scripted reference (target discovery + a plain `WebSocket` JSON-RPC client, no external CDP library), see [`test/e2e/harness.ts`](https://github.com/agentmuxai/agentmux/blob/main/test/e2e/harness.ts) in the app repo.

## Reducer dispatch ring

Every slice in the [reducer stack](/internals/reducer-stack/) routes through `command-source.ts`'s `recordDispatch(...)` helper, which appends a structured record (slice name, key, command, emitted events, source, timestamp) to an in-memory ring buffer. The diagnostics panel surfaces this.

When a question like "what mutated this state?" comes up, filter the ring for the relevant key — the answer is one entry. It is the first thing to read for a SolidJS reactive-leak storm.

## WRR drift diagnostics

[Window Reality Reconciliation](/internals/wrr/) reconciles AgentMux's model against Win32 reality. When a window appears to "freeze" or windows mysteriously vanish, the launcher reducer's event log is the authority. Useful greps:

```bash
# Every window drift record, as JSON
grep hwnd_drift_detected "$AGENTMUX_LOG_DIR/../data/launcher-events.log"

# The launcher's own line for each, with the connection id
grep WRR-DRIFT ~/.agentmux/logs/agentmux-launcher.log

# Window work the host held back
muxlog host 'wfr:gate'
```

In the event log the kinds are in `snake_case`, with underscores between their words. `HiddenSinceOpen` and `HwndWithoutBrowser`, for example, mean the window's lifecycle state diverged from CEF's view. A `WRR-DRIFT` line gives the kind, the window and the detail.

## Sidecar crash dumps

A dump can hold passwords, keys or other text that was in use when it was written. Don't attach one to a public issue or to Discord; [say that you have one](/report-issues/).

The sidecar runs as a separate process auto-spawned by the launcher (which owns its lifecycle).

On Windows it starts a second copy of itself with `--crash-monitor`, an out-of-process crash monitor ([`crates/srv/src/crash_monitor.rs`](https://github.com/agentmuxai/agentmux/blob/main/crates/srv/src/crash_monitor.rs)). When the sidecar crashes (an access violation, heap corruption, a panic that aborts), the monitor writes a minidump to your own profile folder, one folder per instance:

```
%LOCALAPPDATA%\CrashDumps\agentmuxsrv\<instance>\agentmuxsrv-<unix-ts>-<pid>.dmp
```

Each instance keeps its newest 3 dumps, and a dump older than a week is deleted when a srv starts or a dump is written. A dump can hold anything that was in memory, so it stays in your profile and is never put in a folder other users can read.

A `__fastfail` crash (exit code `0xC0000409`, STACK_BUFFER_OVERRUN) bypasses the monitor. Only Windows Error Reporting's LocalDumps catches that, and AgentMux doesn't register it for you.

Run `scripts/register-crash-dumps.ps1` from the agentmux repo (it asks for elevation) to have WER write dumps of the current `agentmux-srv` binary to `C:\CrashDumps`. WER matches the exact executable name, which includes the version, so run it again after an upgrade.

:::note[Windows-only path]
The crash monitor is Windows-only. On macOS, the system Crash Reporter writes to `~/Library/Logs/DiagnosticReports/`; on Linux, the path depends on whether `systemd-coredump` or `apport` is installed. See [Platform support](/internals/platform-support/) for the full per-OS table.
:::

Open dumps in WinDbg (Windows) or `lldb` (macOS) / `gdb` (Linux) to inspect the crashing thread's stack.

## Chromium / renderer crashes

Renderer crashes come up as Crashpad reports. The host log captures the crash event; the dump itself lands in:

```
<data-dir>/cef-cache/Crashpad/reports/
```

For renderer-storm crashes (the screen flashes, panes blink, eventually CEF gives up): check the dispatch ring **first**, not the Crashpad stack.

A reactive dependency leak in a shared utility produces the same symptoms as a real C++ crash but is diagnosed entirely from the ring. Instrument **effect-run count** before you fan out into hosts.

## Shell-integration env block

Terminals opened inside AgentMux get an `AGENTMUX_*` env block. The `muxlog` helper, custom prompts, and pane-title color all rely on these:

```bash
echo "$AGENTMUX_BLOCKID"      # which block this terminal is in
echo "$AGENTMUX_LOG_DIR"      # this instance's log folder (host and srv logs)
echo "$AGENTMUX_VERSION"      # which version this terminal was launched against
echo "$AGENTMUX_AGENT_ID"     # agent identity, if an agent owns the pane
```

If a terminal is missing these, the shell-integration scripts at `~/.agentmux/shell/` weren't sourced — usually because the user opened the terminal outside AgentMux's spawn path.

## Useful greps cheat sheet

Most of these now have a proper `muxlog` recipe (see the [muxlog section](#muxlog--multi-instance-log-discovery) above) — reach for those first.

The greps below remain useful for the handful of things without a recipe yet (DnD/tab-drag, saga lifecycle, persist-subscriber lag).

```bash
# Frontend only
muxlog host '\[fe\]'

# DnD / drag / tab-drop
grep -i "dnd\|drag\|tab-drag\|tab drop\|ReorderTab\|tab-reorder" "$LOG"

# Memory heartbeat (FileStore cache size, etc.)
muxlog host mem_heartbeat

# WRR drift
grep hwnd_drift_detected "$AGENTMUX_LOG_DIR/../data/launcher-events.log"

# Saga lifecycle
grep -E "saga.start|saga.step|saga.complete|saga.fail" "$LOG"

# Persist subscriber lag
grep -E "persist|broadcast|Lagged" "$LOG"
```

## When to escalate

If three checks haven't revealed the cause, **stop investigating in isolation**. The reducer dispatch ring, the launcher event log, and the host/sidecar logs collectively cover every cross-process state mutation. If the answer isn't in those three sources, the question is probably wrong — file a bug with what you've ruled out.

## See also

- [Architecture overview](/internals/architecture/) — what each process owns
- [Multi-instance & dev mode](/multi-instance/) — log path resolution
- [Reducer stack](/internals/reducer-stack/) — what the dispatch ring records
- [Persistence](/internals/persistence/) — where durable state lives, including the cross-process session lease
- [Report issues](/report-issues/) — when to file a bug
- [`docs/MUXLOG.md`](https://github.com/agentmuxai/agentmux/blob/main/docs/MUXLOG.md) / [`docs/MUXSPECT.md`](https://github.com/agentmuxai/agentmux/blob/main/docs/MUXSPECT.md) — full tool references in the app repo
