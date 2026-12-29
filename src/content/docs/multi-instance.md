---
title: Running multiple instances
description: How AgentMux lets multiple installs and dev builds run side-by-side without colliding.
---

AgentMux is designed for **multiple [instances](/glossary/#instance) running side-by-side** — installed + dev, a portable + `task dev`, several portable copies of the same release.

Each instance has:

- its own process tree (launcher → sidecar → host → renderer(s))
- its own process-isolation container (Job Object on Windows / process group on Linux + macOS)
- its own dynamic backend port

On-disk state has three axes:

- **per-channel** (settings, agents, accounts, memory, Vault and provider sign-ins — survive upgrades within a channel)
- **per-version within a channel** (SQLite, host logs, CEF cache + cookies, IPC artifacts — isolated per release so concurrent versions don't collide)
- **machine-wide** (the launcher's log and config, and the coordination that lets one instance find another — no user state)

Instances on the same (channel, version) share their runtime state. Different versions of a channel share that channel's agents and sign-ins. Different channels share none of it: each is a complete, separate AgentMux, and [`agentmux channel import`](/auth/#bringing-accounts-from-another-channel) copies what you name from one to another, once.

This page explains how that works from a user's perspective. For the underlying data-directory layout, log-discovery mechanics, and per-store details, see [Data layout](/internals/data-layout/).

## The three runtime modes (and the channels they map to)

| Mode | When | Default channel | Data dir |
|---|---|---|---|
| **Installed** | Inno Setup installer | `stable` | Runtime (DB, cache, logs): `~/.agentmux/channels/stable/versions/<v>/`. Shared: agents and sign-ins in `~/.agentmux/shared/`, settings in `~/.agentmux/channels/settings.json`. See [Data layout → Per-channel contents](/internals/data-layout/#per-channel-contents) for the full split. |
| **Portable** (released `.7z`) | Extracted release `.7z`, run from `<extracted-folder>/agentmux.exe` | `stable` | Same as installed — both bind to the `stable` channel. |
| **Portable** (local `task package`) | A portable you built yourself from source | `local-<branch>-<hash>-<build-id>` (per build) | `~/.agentmux/channels/local-<branch>-<hash>-<build-id>/versions/<v>/` (version-scoped like any release; **each rebuild gets its own channel**, so every build starts isolated) |
| **Dev** (`task dev`) | `task dev` from a checked-out source tree | `dev-<branch>` | `~/.agentmux/dev/<branch>/<clone-id>/` |

Dev mode lives under `~/.agentmux/dev/` (outside `channels/`) and adds a per-clone segment so two checkouts of the same branch can run side-by-side. See [Multiple `task dev` sessions](#multiple-task-dev-sessions-from-different-clones) below.

Local `task package` builds are channel-isolated **per build**, not per branch. The channel is baked into the binary at compile time (`AGENTMUX_BUILD_CHANNEL_DEFAULT`) as `local-<branch>-<hash>-<build-id>`. Two rebuilds of the same branch get **different** channels and therefore **do not** share a data dir or session — each build is its own AgentMux instance with its own data dir, CEF cache, and single-instance pipe.

Because every channel keeps its own agents and sign-ins, a per-build channel starts with none of them. Copy what you need from `stable` once with [`agentmux channel import --from stable`](/auth/#bringing-accounts-from-another-channel); a test build can take just the test account with `--import-test-account`.

These per-build channels accumulate on disk; remove unused `~/.agentmux/channels/local-*` manually when no instance from that build is running.

The mode is detected at startup; the channel is derived from the mode.

The override is `AGENTMUX_CHANNEL=<name>` — pin a channel explicitly for parallel-channel testing or to make a dev build share state with a portable. It has no effect in Dev mode (Dev branches don't route through `channels/`).

## What's per-instance vs per-version vs per-channel

Three axes of isolation, often confused:

### Per-instance state

**Per-instance** (one launcher → sidecar → host → renderer(s) tree, plus a process-isolation container) — every running AgentMux owns its own:

- Process tree, dynamic backend port, IPC socket/pipe, process-isolation container (Job Object on Windows / process group on Linux + macOS)
- Renderer JS contexts (in-memory state in the running window(s))

### Per-version state

**Per-version** (one runtime-state set per (channel, version) pair, shared by all instances of the same release on the same channel, isolated from other versions of the same channel):

- **Runtime SQLite stores** — workspaces, tabs, blocks, layouts, sagas, filestore (`objects.db`, `sagas.db`, `filestore.db`)
- **Logs** — host log files (rotated daily). Sidecar logs are *not* per-version — see [shared](#whats-shared) below.
- **Browser state (CEF cache)** — cookies, local storage, IndexedDB, service workers, cached JS
- **IPC + lockfiles** — ipc-port file, single-instance lock, named-pipe sockets (Windows) / Unix domain sockets (Linux + macOS)

### Per-channel state

**Per-channel** (one set per channel, shared across every version of that channel, isolated between channels — these are the things you want to survive an upgrade):

- **Settings** — `settings.json` (your own shortcuts are its `keybindings` entry) under `channels/<ch>/config/`; `stable` keeps it at `channels/settings.json`.

Provider auth-config dirs (OAuth tokens, API keys) are per channel too. `stable` keeps them in `~/.agentmux/shared/providers/<provider>/`, and every other channel under its own `state/` folder, so credentials persist across that channel's upgrades and are never seen by another channel. See [Auth flows](/auth/#each-channel-keeps-its-own-sign-ins).

### Channel state

**Channel state** (one set per channel, shared by every version of it; `stable` keeps it in `~/.agentmux/shared/`, every other channel under `channels/<ch>/state/`):

- **Agent definition registry** — `agents/definitions/`, the channel's agent definitions
- **Agent instances registry** — `agents/registry/`, the channel's agent instances plus each agent's `session_id` for resume
- **Provider auth and Accounts** — `providers/<provider>/` for a plain agent spawn's *ambient* credentials, and `identities/<id>/<provider>/` plus `store.db` for the accounts in Connectors → Accounts.
  - A `dev-<branch>` or per-build `local-*` channel starts with none; see [Auth flows → Bringing accounts from another channel](/auth/#bringing-accounts-from-another-channel).
- **Agent working folders** — `~/.agentmux/agents/<slug>/`, one per agent

So agents, accounts and auth follow you across upgrades of a channel. A brand-new per-build `local-*` channel, or a `dev-<branch>` channel, starts with none of them until you copy them with [`agentmux channel import`](/auth/#bringing-accounts-from-another-channel).

An agent bound to an Account keeps working across a version upgrade because the binding itself (`db_agent_identity_links`) lives in the channel's identity store, apart from the account store. A new channel starts with no bindings — see [Identity & Accounts → Persistence](/identity/#persistence) for that split.

So, in practice:

- The **same release** on the **same channel** is one instance. Launching it again (e.g. a second portable of the same `stable` release from another folder) opens a new window in the instance that's already running, in its open [workspace](/workspaces/).
- Two instances of **different releases** on the same channel (both `stable`) share the channel-wide settings but have separate runtime DBs and caches, and so separate [workspaces](/workspaces/).
- Two instances on **different channels** (e.g. installed `stable` + a `dev-<branch>` build) share no channel- or version-scoped state, and no accounts, agents, memory, Vault or sign-ins either.

See [Data structure → Shared across builds](/internals/data-structure/#shared-across-builds).

This means installing a new patch release of `stable` doesn't disturb your existing My Agents or auth state — both versions share the `stable` channel's agents/config, the new version starts with a fresh runtime-DB sub-dir and the schema migrates forward in place.

Switching between `task dev` branches *does* fully isolate, because each branch gets its own `dev-<branch>` channel. Dev mode uses a single directory (no per-version split) because Dev builds aren't released versions.

## How channels and versions split state

Channels are the cross-cutting axis: they group runs by purpose (`stable`, the per-build `local-<branch>-<hash>-<build-id>`, `dev-<branch>`).

Within a channel, the **settings you tuned travel with the channel** — they survive upgrades — and so do your **agents and sign-ins**. They belong to the channel, not to a version, so an upgrade keeps them, and another channel starts without them.

Each release version then gets its **own runtime DBs, CEF cache, logs, and IPC artifacts** under `channels/<channel>/versions/<v>/`, so two concurrent releases on the same channel can't collide on SQLite writes or corrupt each other's caches.

In short: runtime DBs, cache, logs, and IPC are version-scoped under `channels/<ch>/versions/<v>/`. Settings, agents and sign-ins stay channel-wide, so all of them survive upgrades; a different channel has its own.

`task package` doesn't bump the version (local builds carry an ephemeral label) and bakes a per-build channel so each build is its own instance, with forward-only schema migrations on launch.

A safety lock refuses to open a channel whose schema is newer than the running binary (so an older AgentMux can't downgrade-corrupt a channel a newer build wrote to). Pre-migration snapshots auto-save and the last 5 are kept.

See [Data layout → Schema safety lock + snapshots](/internals/data-layout/#schema-safety-lock--snapshots) and the [`SPEC_DATA_CHANNELS_2026_05_24`](https://github.com/agentmuxai/agentmux/blob/main/docs/specs/SPEC_DATA_CHANNELS_2026_05_24.md) spec for the design.

## What's shared

A few things are channel-independent and shared across all instances. Accounts, agents, memory and sign-ins are not among them: they belong to one channel.

- **The launcher's log** — `~/.agentmux/logs/agentmux-launcher.log`.
  - Host and sidecar logs are per version (`channels/<ch>/versions/<v>/logs/`), each with a pointer file naming its current log.
  - `muxlog` searches every instance's logs, so it finds the right file from any terminal.
- **`stable`'s state** (`~/.agentmux/shared/`; every other channel keeps the same under `channels/<ch>/state/`):
  - the shared databases (accounts, instruction sets and memory, the Skills and MCP catalogs, every agent's conversation)
  - provider OAuth tokens and API keys (`shared/providers/<provider>/`, so credentials survive upgrades)
  - the global agent **definition** registry (`shared/agents/definitions/`)
  - the agent **instances** registry (`shared/agents/registry/` — the channel's agents plus each one's `session_id` for resume)
  - the platform's system Crashpad dir on Windows
- **Agent working folders** — `~/.agentmux/agents/<slug>/`.

The full list is in [Data structure → Shared across builds](/internals/data-structure/#shared-across-builds).

## Running multiple instances at once

You can:

- Run a `stable` portable *and* `task dev` simultaneously. Different channels → different data dirs, different ports, different databases.
- Run a `stable` portable and a `local-<branch>-<hash>-<build-id>` build side by side. Both running, fully isolated. Two `task package` rebuilds of the *same* branch are likewise isolated — each is its own channel.
- Test a feature branch against an installed AgentMux without leaving the running session — `task dev` from the branch gets its own `dev-<branch>` channel.
- Pin parallel channels with `AGENTMUX_CHANNEL=beta agentmux.exe` to test a release candidate without touching `stable` state.

Each new launch picks up its own dynamic backend port. There's no port to coordinate.

## Multiple `task dev` sessions from different clones

Two checkouts of `agentmux` on the same host can each run `task dev` in parallel, even on the same branch.

Every dev launch derives a stable **clone id** from a hash of its workspace-root path:

- **Data dir:** `<home>/dev/<branch>/<clone-id>/` — distinct per clone, so lockfile, IPC socket/pipe, CEF cache, and logs all isolate.
  - Without this, two clones on the same branch would silently share state — the second `task dev`'s launcher would attach to the first clone's running window.
- **Vite dev server port:** `5173 + cksum($PWD) % 200` — derived the same way.
  - First clone often gets 5173; the second gets a different deterministic port from the same range (5173–5372).
- **Sidecar TCP ports:** dynamic (OS-assigned), so always distinct without any keying.
- **`target/` and `dist/cef-dev/`:** live inside each clone's working tree, so they're per-clone by construction.

You don't need to configure anything — the derivation is automatic.

If two clones happen to hash to the same Vite port (rare, but possible), override with `AGENTMUX_VITE_PORT=<free-port> task dev`. To force a specific clone identity for some external integration, set `AGENTMUX_CLONE_ID=<16-hex>` before launch.

### Which home `task dev` uses

`<home>` is not your real `~/.agentmux` by default. `task dev` runs on a data home of its own, `<clone>/.dev-home/<vite port>/`, kept between runs, so it never shows or changes your real agents, accounts and transcripts. The start-up banner says `isolated`.

- `AGENTMUX_HOME_OVERRIDE=<dir>` runs it on another folder instead. A folder that is your real home is refused.
- `AGENTMUX_DEV_USE_REAL_HOME=1` runs it on your real `~/.agentmux`. The banner says `REAL`.
  - A dev build on the real home refuses to start when a pending migration would move the shared stores ahead of the installed build.
  - In that case, start the installed AgentMux first, or use the isolated home.
- `task dev:seed` gives the running dev build an agent that works with no account (a scripted stand-in for Claude Code), so you can try the app on an empty home. Run it once the dev window is up.

A dev build's paths written as `~/.agentmux/dev/...` in these docs sit under `<home>`.

Switching branches within a clone still re-keys the data dir by `<branch>` — your `main` and `agentx/feature` dev sessions remain isolated from each other regardless of which clone they're in.

## Environment variables

| Variable | Effect |
|---|---|
| `AGENTMUX_CHANNEL=<name>` | Pin the channel explicitly for Installed / Portable runs. Lets you test a release candidate channel side-by-side with `stable` without touching `stable` state. No effect in Dev mode. |
| `AGENTMUX_DEV_BRANCH=<name>` | Override the branch detection for Dev mode (CI-style). Useful when you're running a dev build from a CI worker that has no checked-out branch. |
| `AGENTMUX_CLONE_ID=<16-hex>` | Override the auto-derived clone id. Mostly used by child processes (host, sidecar) that inherit it from the launcher; you'd rarely set it by hand. |
| `AGENTMUX_DEV_USE_REAL_HOME=1` | Make `task dev` run on your real `~/.agentmux` instead of its own home. |
| `AGENTMUX_VITE_PORT=<n>` | Override the auto-derived per-clone Vite port. Useful when the derivation collides or you need a specific port for an external integration. |
| `AGENTMUX_HOME_OVERRIDE=<path>` | Replace `~/.agentmux/` as the root. `task dev` sets it to its own home (see [Which home `task dev` uses](#which-home-task-dev-uses)); the test suite uses it to keep tempdirs isolated. |

## Tearing a tab into its own window

You can move a tab into a window of its own by **dragging it below the tab bar**.

The drag has to clear the tab bar by ~5px before it commits. Pulling the tab back into the bar before that threshold cancels the gesture, as does pressing `Esc` mid-drag.

What happens on a successful tear-off:

- A new top-level AgentMux window opens at the cursor, matching the source window's size across monitors (DPI-corrected). AgentMux keeps a window warmed up for this, so it appears at once.
- The window paints live during the drag (Chrome-style follow), at full opacity.
- The tab moves into the new window, which joins the open [workspace](/workspaces/) and gets its own entry in the OS window manager (Windows taskbar, macOS Dock, GNOME activities, etc.).

A torn-off window is **not** a new instance. It runs in the same AgentMux processes as the window it came from — the same backend, data directory, settings, agents and browser profile — so it is always on the same channel and version.

To run a second, isolated instance, start one on another channel (see [Running multiple instances at once](#running-multiple-instances-at-once) above).

**Platform support:** Windows, macOS and Linux (Wayland). There is no menu item or keyboard shortcut for tear-off today — drag is the only invocation path.

**Moving a tab between windows:** drop the dragged tab on another AgentMux window's tab strip and it joins that window (see [Pane Management](/pane-types/#tab-tear-off)).

This works between windows of the same instance only; a tab can't be dropped into a different instance, such as one on another channel.

**Floating panes** (pop a single pane into its own owned window without spawning a new instance) are a distinct feature — drag a pane header outside the window to float it.

See [Pane Management → Floating panes](/pane-types/#floating-panes) for the full gesture and redock behaviour.

## Running different versions side-by-side

Different AgentMux versions can run simultaneously without interfering. On macOS this takes **two** isolation layers, not one.

**Launcher layer (all platforms).** Each version has its own single-instance domain: the launcher's IPC socket/pipe hash includes the build version, so two binaries on the same channel produce distinct sockets/pipes and don't activate each other's window.

Runtime databases, CEF cache, host logs, and IPC artifacts are version-scoped under `channels/<channel>/versions/<semver>/`, so two concurrent releases can't collide on SQLite writes or corrupt each other's caches.

Settings live at the channel level (shared across all versions of that channel) and agents + auth belong to the channel, so two versions of one channel see the same agents and settings.

**macOS identity layer (LaunchServices).** macOS routes a launch by `CFBundleIdentifier` through LaunchServices *before* the launcher runs, so the socket hash alone isn't enough.

Every release is the same app, `ai.agentmux.stable`, so macOS keeps its privacy grants (Screen Recording, Accessibility, folders) across updates. Any other build (a local `task package` build, for example) has its own bundle id, `ai.agentmux.<channel>.<version>`. So:

- **Different channels** (e.g. a `local-<branch>-<hash>-<build-id>` build vs `stable`) are **distinct macOS apps**: double-click-launchable side by side.
- **Two stable releases** share `ai.agentmux.stable`, so launching a second one re-activates the running release instead of starting a separate process. To run two stable releases at once on macOS, launch the second with `open -n /path/to/AgentMux.app`, or use the in-app status-bar instance chip → **"+ Open another window."**
- **Re-activating a running AgentMux opens a new window**: both Finder double-click / `open` and a Dock-icon click forward to the running host and spawn a fresh window.

This is independent of tear-off: it applies whenever two different versions launch at the same time, regardless of how they were launched.

## Two versions and the shared folder

`stable`'s agents, accounts and history are in the shared folder (`~/.agentmux/shared/`), which every version of `stable` and the headless server use. Two versions cannot write it at once, so the AgentMux that started first keeps it for as long as it runs.

A second one of another version waits about 20 seconds for it to leave (an upgrade restarts the server, and the old one may still be going). It then starts without the shared folder: its agents, accounts and history are the channel's own until you restart it alone, and AgentMux records an incident that says so.

While it runs without the shared folder, the status bar shows a warning chip, **Running without your accounts**. Click it to see which AgentMux holds the folder (its version and channel, and its process id) and what to do: update the holder to this version or close it, then restart this one (when the holder is a Headless server that is being updated to this version, restart this one when that update has finished). Its **Version & updates** button opens the instance panel. Agents calling `Presence` or `Identity` also get the same warning line appended to their answer.

When the new version first has to update the shared data and the other one still holds it, it does not start. The desktop shows a dialog, **AgentMux cannot start yet**, that names the running AgentMux (its version, and its channel when it has one) and says to close it and open AgentMux again.

When the one that holds the folder is an older [AgentMux Headless](/headless-server/), the desktop first asks that server to upgrade to its own version, as `agentmux update --yes` does, and waits up to two minutes for it.

A Headless upgrade (`agentmux update`, or **Upgrade & restart** in its page) refuses before it stops anything while another version holds the folder, and says which.

## Browser state

Browser state (cookies, local storage, IndexedDB, service workers, cached JS, DevTools settings) lives on disk in the version-scoped CEF cache (`channels/<channel>/versions/<v>/cef-cache/`).

It's shared between instances of the same (channel, version) running simultaneously, and isolated from other versions on the same channel as well as other channels entirely. See [What's per-instance vs per-version vs per-channel](#whats-per-instance-vs-per-version-vs-per-channel).

Deleting a version's `cef-cache/` loses its browser sign-ins and site data, for your Personal profile and every named and agent profile. It doesn't always give a clean start: if an older version's folder is still there, the next launch copies that version's browser profiles back in. ([Data layout](/internals/data-layout/) has the exact path.)

## Common pitfalls

### "Why isn't my dev build picking up the meta?"

You're probably running `task dev` from a different branch — or a different clone — than the one that wrote the meta.

Each (branch, clone) pair gets its own dev data dir at `~/.agentmux/dev/<branch>/<clone-id>/`. Switching branches restarts the session in a different dir; running from a separate checkout of the same branch also gets its own dir. See [Multiple `task dev` sessions](#multiple-task-dev-sessions-from-different-clones).

### "What survives a version upgrade?"

- **Settings** live at the channel level (`channels/<ch>/config/`, or `channels/settings.json` for stable) and **agent working folders** at `~/.agentmux/agents/<slug>/`, so both carry over from one version to the next automatically.
- **Agent definitions, the agent instances registry, and provider auth** belong to the channel (for `stable`: `~/.agentmux/shared/agents/definitions/`, `shared/agents/registry/`, `shared/providers/<provider>/`), so they survive upgrades. A different channel, including a brand-new per-build `local-*` one, starts without them; copy them once with [`agentmux channel import`](/auth/#bringing-accounts-from-another-channel).
- **Session history and block state (`objects.db`, `sagas.db`), CEF cache, host logs, and IPC artifacts** are version-scoped (`channels/<ch>/versions/<v>/...`) — a fresh release starts with its own runtime sub-dir.
  - On first launch of a new version, AgentMux copies the newest older version's databases and browser sign-ins into the new sub-dir so your conversation history isn't lost (one-time copy). The newest older version's folder is kept so you can fall back; older ones are removed unless you set `oldversions:clean` to `false` (see [Old Version Settings](/settings/#old-version-settings)).
  - If both versions then run concurrently, their runtime state diverges from that point.
- **Host and sidecar logs** are per version too; `muxlog srv` and `muxlog host` find them for whichever instance you ask about.

### "Are running portables sharing state?"

Depends on the (channel, version) pair:

- Two portables of the *same* release on the *same* channel share the version-scoped runtime SQLite, CEF cache, and host logs as well as the channel-wide settings — they're effectively the same data, just two process trees.
- Two portables of *different* releases on the same channel share only the channel-wide settings and agent working dirs; their runtime dirs are separate.
- Two portables on *different* channels (e.g. `stable` vs a `local-<branch>-<hash>-<build-id>` build, or two rebuilds of the same branch) share no channel- or version-scoped state.

Instances of one channel show the same agents and stay logged in together. Instances of different channels do not: each channel has its own agents, accounts and sign-ins.

And in all cases the launcher/sidecar/host/renderer tree is its own [instance](/glossary/#instance) with its own process-isolation container (Job Object on Windows / process group on Linux + macOS).

### "I can't find the log file."

Use the `muxlog` shell helper from any AgentMux terminal:

```bash
muxlog host         # tail the current host log
muxlog srv          # tail the sidecar log
muxlog host '\[fe\]'  # filter the host log to frontend lines
muxlog host cat     # full file contents
```

For the underlying pointer-file mechanics that make `muxlog` work, see [Data layout](/internals/data-layout/).

## See also

- [Pane types](/pane-types/) — the user-visible pane catalog
- [Auth flows](/auth/) — provider credential storage model and auth flows per provider
- [Data layout](/internals/data-layout/) — internals: SQLite stores, pointer files, log discovery
