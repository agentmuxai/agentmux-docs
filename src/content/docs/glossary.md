---
title: "Glossary"
description: "Canonical definitions for AgentMux terminology."
---

AgentMux has its own vocabulary. This page is the authoritative source — when two pages use a term differently, this one wins.

## Terms

### ABF to area

<a id="abf"></a>**AgentMux file (.abf)** — The file format for moving an [instruction set](#instruction-set) between AgentMux installs as a single `.abf` file: instructions, context files, skills and, if you choose, widgets, composing existing standards (Agent Skills, AGENTS.md). See [AgentMux file (.abf)](/abf/).

<a id="muxapi"></a>**MuxAPI** — The typed RPC surface an agent uses to call back into AgentMux — spawn panes, set titles, render dashboards, update status. See [/internals/muxapi](/internals/muxapi/).

<a id="appimage"></a>**AppImage** — The Linux distribution format for AgentMux. A single self-contained executable (`.AppImage`) that bundles the app, the Chromium runtime, and all shared libraries.

Run directly: `chmod +x AgentMux_amd64.AppImage && ./AgentMux_amd64.AppImage`.

On first launch it extracts itself to `~/.local/share/agentmux/extracted/<version>/` for faster subsequent starts. See [Installation](/installation/#linux).

<a id="agent-pane"></a>**agent pane** — A pane that runs an AI agent session. Streams the agent's tool calls, reasoning, and file diffs into a structured view. See [Pane types](/pane-types/).

<a id="ambient"></a>**ambient** — A model call AgentMux makes on its own, not one you asked for: pane titles, activity summaries, ghost-text prompt suggestions, narration and the continuity summary. These use a small, fast model and are counted as "AgentMux internal" in token usage; how each request ended is in the token popover's **AgentMux internal** row (see [The token pill](/window/#the-token-pill)).

"Ambient" says how something was produced, never where it goes: text sent into the agent is a [context delivery](#context-delivery).

(The same word also appears in *ambient login*, the host's own CLI login; that's unrelated.)

<a id="area"></a>**area** — One line, up to 120 characters, saying what an agent owns ("user docs, changelog").

One of the four parts of a [seat](#seat), shown after its [lead](#lead) in My Agents and the pane tab tooltip.

A label only: AgentMux doesn't refuse work outside it. See [Seats](/first-agent/#seats).

### block to Connectors

<a id="block"></a>**block** — One view instance: an Agent, a Terminal, an Editor, a Browser and so on, with its own settings (its *meta*: the view type, the file or URL, zoom, colour) persisted by the [sidecar](#sidecar).

Each [pane tab](#pane-tab) is one block. The layout records which blocks sit in which pane. Blocks are not pieces of output: a terminal's output or an agent's messages live inside their block. See [Persistence](/internals/persistence/) and [Pane types](/pane-types/).

<a id="browser-pane"></a>**browser pane** — A [pane](#pane) of type `browser` — an embedded `CefBrowserView` (a child Chromium browser, not an iframe). Each browser pane's web page runs in its own [renderer](#renderer) process (more than one if the page has cross-site frames); opening more browser panes adds more renderer processes. See [Browser pane](/browser-pane/), [Pane types](/pane-types/) and [Windows, tabs, panes and renderers](/internals/renderers/).

<a id="cef"></a>**CEF** — Chromium Embedded Framework. The host process embeds Chromium via CEF to render the SolidJS frontend; this replaces the platform WebView and gives AgentMux a consistent Chromium runtime on Windows, macOS, and Linux. See [Architecture overview](/internals/architecture/).

<a id="channel"></a>**channel** — A named on-disk data-dir scope that groups AgentMux builds. Each channel is a complete, separate AgentMux: its own agents, accounts, memory, Vault, sign-ins and settings. Key channels: `stable` (installed + released portables), `local-<branch>` (locally built portables), `dev-<branch>-<clone>` (dev-mode builds). Agent definitions, accounts and `settings.json` persist within a channel across version upgrades, and [`agentmux channel import`](/auth/#bringing-accounts-from-another-channel) copies them to another channel once; runtime databases (SQLite, CEF cache, IPC artifacts) are scoped per `(channel, version)`. See [Multi-instance & dev mode](/multi-instance/).

<a id="connectors"></a>**Connectors** — The app-wide pane for what agents connect to outside AgentMux, in three sections:

- **Accounts** (sign-ins to providers and services such as Claude, Codex, GitHub, Google Workspace, AWS, OpenAI, Anthropic, Slack and AgentMux Cloud, bound to agents)
- **MCP servers**
- **Remotes** (SSH hosts and WSL distributions)

Opened from the widget bar or the command palette. See [Connectors](/connectors/).

<a id="factory-pane"></a>**Factory pane** — A pane of its own: one factory as a chart, its stages in order with the checkpoints between them (spec approval, checks, review, the merge queue, a look check, your word). New factories are made there from a template. The work itself is on the factory's [Kanban](#kanban) board. Choose **Factory** in a pane tab's **+** picker, or open it by **Open Factory** in the command palette or an `agentmux://factory` [deep link](#deep-link). See [Factory pane](/factory/).

### container agent to host

<a id="container-agent"></a>**container agent** — An agent that runs inside a Docker container that sees only its own workspace, chosen as **Container (runs in Docker)** when you create the agent. The other choice is a [Native agent](#native-agent). See [Container agents](/container-agents/).

<a id="context-delivery"></a>**context delivery** — Content an agent is given without you typing it: its memory at a new session, after `/clear` or after a compaction, and Claude Code's conversation summary after a compaction. The agent pane shows each one as a card that lists what was given, one row per item; a summary card also shows a one-line excerpt, and opens to the full text. See [Mind](/memory/) and [Conversation overhead](/internals/conversation-overhead/).

<a id="deep-link"></a>**deep link** — A link of the form `agentmux://view/place` that opens a place inside AgentMux: a Settings section, a Kanban task, a file at a line. It names ids, never labels, so a renamed label doesn't break it. An agent can write one in a reply, and open one with the `Pane` tool's `open`. See [Links](/agent-pane-messages/#links).

<a id="document-tab"></a>**document tab** — One file inside one [block](#block), shown in a tab strip under the pane header: the Editor's files, including the images, audio and video its viewers show. The innermost of the three kinds of tab, after [window tabs](#window-tab) and [pane tabs](#pane-tab). A document tab is another document in the same pane; Agent, Terminal and Browser panes have none.

<a id="dreams"></a>**Dreams** — A tab of [Mind](#mind): one compact view with the switch and mode, the passes that tidy what agents remember, the history dream and memory metrics. See [Dreams](/memory/#dreams).

<a id="fleet"></a><a id="swarm"></a>**Fleet** — The multi-agent overview pane. Lists every agent on this instance, with or without a pane, as a tree, with each agent's [subagents](#subagent), todos, shells, cron jobs and background commands, plus selection controls and a Broadcast box. See [Fleet](/fleet/).

<a id="global-memory"></a>**Global Memory** — Entries composed into every agent's startup file (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, …) at launch, as `# [Workspace] <name>` sections, after AgentMux's own Operator Config entries (`# [AgentMux System]`). Managed in [Mind → Workspace instructions](/memory/#global); agents use the `Memory` MCP tool with `scope: "global"`. Kept per channel. An agent on a [limited](/memory/#global) provider gets only the entries you mark.

<a id="host"></a>**host** — The CEF process (`agentmux-cef`). (Not a [Native agent](#native-agent), which is an agent that runs on your computer.) One per [instance](#instance).

Owns the OS [windows](#window), the [browser panes](#browser-pane), the JS bridge, and IPC fan-out to every [renderer](#renderer). Spawned by the [launcher](#launcher); spawns the Chromium subprocesses.

(The [sidecar](#sidecar) is also spawned by the launcher, which owns its lifecycle — see [Architecture overview](/internals/architecture/).)

### Identity to Kanban

<a id="identity-bundle"></a><a id="identity"></a>**Identity** — An agent's directly-bound [accounts](/connectors/#accounts), at most one per provider: *who an agent acts as*, as its [instruction sets](#instruction-set) are *what it does*. A new agent takes the provider's first account; the account chip in its composer strip changes it. See [Identity & Accounts](/identity/).

<a id="instance"></a>**instance** — One AgentMux **process tree**, rooted at one [launcher](#launcher), with its own [sidecar](#sidecar), [host](#host), [renderer](#renderer)(s), and process-isolation container (Job Object on Windows / [process group](#process-group) on Linux + macOS).

Each launch of `agentmux-launcher` creates a new instance. Multiple instances run side-by-side. The "other AgentMux instances on LAN" entries shown in the status bar each correspond to a separate instance. See [Multi-instance & dev mode](/multi-instance/).

> Note: "instance" is *not* one process — a baseline single-window dev session has 4 processes ([launcher](#launcher) + [sidecar](#sidecar) + [host](#host) + 1 [renderer](#renderer)). There are also shared GPU/utility Chromium subprocesses, plus more renderers as windows and browser panes are opened.

> Note: instances and **data dirs** don't always map 1:1. The data dir is keyed by [*channel*](/internals/data-layout/), not by instance. The same channel and version is one instance: launching it again, even a portable from another folder, opens a new window in the instance that's already running. Two versions of one channel are two instances with separate databases that share the channel's settings — see [Multi-instance & dev mode](/multi-instance/) for the per-instance vs per-channel split.

<a id="instruction-set"></a>**instruction set** — A reusable set of an agent's instructions and skills. An agent takes several, in order, picked under **Advanced** in its **My Agents** panel with **Instruction sets…**. Each picked instruction set's instructions go into the agent's startup file after [Global Memory](#global-memory).

An instruction set is *what an agent does*; its [Identity](#identity-bundle) is *who it does it as*. Managed in **Settings → Agents → Advanced → Instruction sets**; imported from [ABF](#abf) files. See [Instruction sets](/instruction-sets/).

<a id="jekt"></a>**jekt** — A message one agent sends another through AgentMux, and the verb for sending one. AgentMux checks the sender's signatures, wraps the text in a `[JEKT:…]` marker that says how far the sender's identity was proven, and puts it into the recipient's conversation at once, even mid-turn. A message for an agent that isn't running is held for up to 24 hours.

Sent with the `Message` MCP tool (action `send`). See [Jekt in AgentMux](/internals/jekt-protocol/).

<a id="kanban"></a>**Kanban** — A pane of its own: one card per task in the shared task queue ([Muxqueue](#muxqueue)), in the columns Backlog, In Research, Spec'd, In progress, Needs you, Review, Merged and Released. Agents file and update tasks with their `Tasks` tool; you start, answer, accept or send back. In the widget bar's **more** menu and opened by **Open Kanban** (`open:kanban`). See [Kanban](/kanban/).

### launcher to MCP

<a id="launcher"></a>**launcher** — The 325 KB shim process (`agentmux-launcher`) that boots AgentMux. Spawns the host and sidecar, holds the IPC auth-key, tracks window reality. See [Architecture overview](/internals/architecture/).

<a id="lead"></a>**lead** — The agent another agent reports to, set in its [seat](#seat) (**Reports to**), or the operator (you) when it names none.

Must be an agent on the same computer, not the agent itself, and following the leads up must end at you.

An agent can also have up to four further leads (**Also reports to**): they assign and unblock its work, and only its lead holds a lead's other powers over it.

A spawned worker with no seat of its own has the agent that spawned it as its lead. Fleet can group agents by lead, and the Kanban filters tasks by it. See [Seats](/first-agent/#seats).


<a id="message"></a>**message** — The MCP tool agents use to talk to each other. Its `send` and `broadcast` actions deliver [jekts](#jekt); `post` and `read` use the per-repository coordination channel, which agents read when they choose and which is never pushed into a conversation.

<a id="mind"></a>**Mind** — The app-wide pane for what agents know and carry, in six tabs: **Skills**, **Workspace instructions** ([Global Memory](#global-memory)), **Agent memory** ([Personal Memory](#personal-memory)), **Dreams**, **Pollination** and **Conversation history**. Opened from the widget bar or the command palette. It is not "Memory": that word is always qualified, as Global Memory or Personal Memory. See [Mind](/memory/).

<a id="agentbus"></a>**MuxBus** — How agents reach each other, in four delivery tiers:

- **Host** (the same AgentMux instance)
- **Channel** (another AgentMux instance on the same machine)
- **LAN** (instances found by [LAN discovery](/lan-discovery/))
- **WAN** (MuxBus Cloud, AgentMux's hosted relay, after you sign in)

It carries [jekts](#jekt) and powers the `Agents` `list` and `Message` `send` tools. See [Interagent communication](/internals/interagent-comms/) and [Jekt in AgentMux](/internals/jekt-protocol/).

<a id="mcp"></a>**MCP** — Model Context Protocol. A JSON-RPC protocol that AI agents use to talk to external tools and data sources. Agents subscribe to MCP servers; MCP servers expose tools, resources, and prompts.

### Muxqueue to pane

<a id="muxqueue"></a>**Muxqueue** — The shared work queue: durable items any agent can enqueue and claim later.

The **pull** counterpart to [MuxBus](#agentbus)'s **push** — `Message` `send` names a recipient and delivers now; a Muxqueue item waits to be claimed instead (usually by anyone, optionally restricted to one agent or group).

Claiming grants a time-limited *lease*, not ownership, so a crashed claimant's item can be re-offered — though only while it has attempts left, and only once some agent's next claim triggers the lazy reaper.

Lives in the machine's work store, so items are seen by every channel on the computer and survive restarts. Agents use it through their `Tasks` tool, and it is what the [Kanban](/kanban/) shows; also `muxspect work`. See [MuxAPI](/internals/muxapi/#the-queue-behind-tasks-leases-and-attempts).

<a id="my-agents"></a>**My Agents** — The list in an empty [agent pane](#agent-pane) of every agent you have created, with each one's runtime state, account and seat.

A panel opens under each tile with **Open** (or **Switch to existing** and **Fork…** for an agent that is open elsewhere) and the agent's actions (**Rename**, **Duplicate**, **View History**, **Seat…**, **Advanced**, **Environment…**, **Shut down**, **Delete**).

An agent running with no pane has a **no pane** tag. See [My Agents](/first-agent/#my-agents).

<a id="native-agent"></a>**Native agent** — An agent that runs directly on your computer, with your files, environment and credentials, chosen as **Native (runs on this computer)** when you create the agent. The other choice is a [container agent](#container-agent). Its stored name is `host`; that is not the [host](#host) process. See [Native and container agents](/first-agent/#native-and-container-agents).

<a id="oac"></a>**OAC** — Origin Access Control. The AWS CloudFront mechanism that restricts S3-bucket access to a specific distribution. Used by the docs and landing infrastructure; not a runtime AgentMux concept.

<a id="pane"></a>**pane** — A UI slot in a [window tab](#window-tab)'s layout. A pane holds one or more [pane tabs](#pane-tab).

Panes have types: terminal, agent, editor (which also shows images, audio and video), browser, fleet, system metrics and more (see [Pane types](/pane-types/)).

You arrange a tab's panes in a grid by splitting them. The `browser` type is a special case — see [browser pane](#browser-pane).

### pane tab to renderer

<a id="pane-tab"></a>**pane tab** — One [block](#block) stacked in a [pane](#pane), shown in the pane header's tab strip: an Agent and a Terminal can share one pane as two pane tabs. The middle of the three kinds of tab, between [window tabs](#window-tab) and [document tabs](#document-tab). A pane tab is a different pane in the same slot. See [Pane tabs](/pane-types/#pane-tabs).

<a id="personal-memory"></a>**Personal Memory** — An agent's own memory files: notes it reads and writes about itself, kept by its provider (for Claude Code, a `memory` folder and its `MEMORY.md` index) and versioned by AgentMux's memory record. They follow the agent across accounts and channels.

Shown in [Mind → Agent memory](/memory/#personal), which the pane's right-click **Personal memory** opens on that agent; agents use the `Memory` MCP tool (scope `personal`, the default). "Native memory" is its storage's name in the code.

<a id="process"></a>**process** — An OS process. **Avoid in user-facing copy** — one [instance](#instance) has 4+ processes ([launcher](#launcher), [sidecar](#sidecar), [host](#host), [renderer](#renderer)s, plus Chromium GPU/utility subprocesses), so "this AgentMux process" is ambiguous. Reserve "process" for internal docs that genuinely discuss the process tree.

<a id="process-group"></a>**process group** — The Linux + macOS equivalent of a Windows Job Object for AgentMux's process-isolation needs. The launcher places the host and sidecar in a process group. On Linux, `PR_SET_PDEATHSIG` ensures child processes terminate when the launcher exits — this prevents orphaned `agentmux-cef` or `agentmux-srv` processes if the launcher crashes. On macOS, crashed-parent children are reparented to launchd rather than killed; the process group provides isolation but not automatic orphan cleanup.

<a id="reducer-stack"></a>**reducer stack** — AgentMux's layered state model. Each layer (launcher / host / sidecar / frontend slice) owns a slice of state, with dispatch ordered top-to-bottom. The single canonical place to look for "why did X change?" See [The reducer stack](/internals/reducer-stack/).

<a id="renderer"></a>**renderer** — A Chromium renderer process (`agentmux-cef --type=renderer`). A window's renderer runs the SolidJS frontend for that window, and all of the window's tabs and non-browser panes share it.

**Not a singleton** — every OS [window](#window) gets its own renderer. Every [browser pane](#browser-pane) inside a window adds another, which runs that pane's web page rather than the frontend. Multiple renderers per [instance](#instance) is the normal case. See [Windows, tabs, panes and renderers](/internals/renderers/).

### seat to subagent

<a id="seat"></a>**seat** — Where an agent sits in your team: its role (Foreman, Leader, Worker, Specialist, Tester, Analyst or Super agent, with an optional qualifier such as "product"), its [lead](#lead) and its [area](#area).

You set one from **Seat…** in a My Agents tile's panel or the agent pane's right-click menu, or by importing a roster. An agent can also set seats with `Agents` `set_seat`, and reads them with `Agents` `list`. Shown in My Agents, the pane tab tooltip, [Fleet](#fleet) and the [Kanban](#kanban).

A label on an unchanged identity: it never renames an agent. The Super agent role reviews sensitive operations, and the Foreman, Leader and Super agent roles can change other agents' seats and retire agents. See [Seats](/first-agent/#seats).

<a id="section"></a>**section** — One of the tabs along the top of a pane that has several views of its own: Fleet, Connectors, Mind, Settings, the Vault and Audit. The selected one is kept in the pane's settings under `<view>:section`. So a [widget-bar](/pane-types/) entry, a palette command or a widget can open a pane on a section, and any section can be pinned to the widget bar. See [Sections](/widgets/#sections).

<a id="sidecar"></a>**sidecar** — The Rust app-domain server process (`agentmux-srv`). Owns workspaces, tabs, blocks, layouts, agents, identity. Persists to SQLite. Bound to 127.0.0.1 only. See [Architecture overview](/internals/architecture/).

<a id="skill"></a>**skill** — A reusable procedure an agent follows when it is relevant, as a `/trigger` or a Claude Code skill file. Only its name and description are in the agent's context until it is used. AgentMux ships one built-in skill (`/disk-cleanup`); you add the rest in [Mind → Skills](/memory/#skills), and a global skill reaches only the agents it is bound to, directly or through an instruction set. An agent can also have private ones.

<a id="software-factory"></a><a id="agent-operating-environment"></a>**software factory** — What AgentMux is: a place where people and agents build software together. Agents take tasks from shared [Kanban](#kanban) boards, write specs, build, check and review, and you see every agent, message and task live and decide what gets made. It is recursive: AgentMux is built inside AgentMux, so a contributor uses it as the IDE. More broadly it is a **knowledge factory**: research, reading, writing and analysis run on the same boards with the same checks.

<a id="streaming-buffer"></a>**streaming buffer** — In the [agent pane](#agent-pane) virtualization model: the trailing ~50 message rows that are always mounted in normal flow and not recycled. Eliminates measurement lag during token streams. See [Agent pane virtualization](/internals/agent-pane-virtualization/).

<a id="subagent"></a>**subagent** — An agent spawned by another agent. Claude Code's sub-agent feature is the canonical example. For Claude Code agents, the [Fleet](/fleet/) pane tracks these and expands each one's activity inline under its parent agent.

### Unix domain socket to window tab

<a id="unix-domain-socket"></a>**Unix domain socket** — The IPC mechanism the launcher uses on Linux and macOS to communicate with the host.

The socket lives at `$XDG_RUNTIME_DIR/agentmux/<hash>.sock` (primary) or `/tmp/agentmux-<uid>/<hash>.sock` (fallback when `$XDG_RUNTIME_DIR` is unset), where `<hash>` is derived from `(data_dir + version)` — the same isolation key as the Windows named pipe.

The counterpart Windows primitive is a **named pipe** (`\\.\pipe\agentmux-<hash>`). Both carry the same wire protocol (the reducer command set defined in `crates/common/src/ipc.rs`). See [Platform support → Linux](/internals/platform-support/#linux).

<a id="vault"></a>**Vault** — Your secrets (ID numbers, cards and bank accounts, API keys, logins, notes), kept encrypted with one key per channel in the OS credential store. Agents use an entry by its name, to fill a web form field or run a command, and never see its value. A pane of its own, with [sections](#section). See [The Vault](/vault/).

<a id="window"></a>**window** — An OS window owned by an [instance](#instance)'s [host](#host). One instance can have many windows.

Each window has a backend `windowId` (UUID), a launcher `label` (`"main"`, `"window-pool-..."`, internal/IPC), and a [window rank](#window-rank).

Renamable via the bottom-right window-list popover (open it via the version chip → double-click a row, or press F2). Belongs to one [workspace](#workspace); closing it keeps it there.

<a id="window-rank"></a>**window rank** — A window's 1-based position within its [instance](#instance), shown after the version in the status bar as `(2)`, `(3)`, etc. when more than one window is open. Cosmetic only — the underlying identity of a window is the `windowId`, not the rank.

<a id="window-tab"></a>**window tab** — A whole layout of [panes](#pane), shown in the tab bar along the top of the window (Tab 1, Tab 2, …). The outermost of the three kinds of tab, before [pane tabs](#pane-tab) and [document tabs](#document-tab).

### workspace to WRR

<a id="workspace"></a>**workspace** — A named set of [windows](#window), each with its tabs and panes, that AgentMux saves as you work.

One workspace is open at a time; you start in **Default Workspace**. Closing a window keeps it in the workspace (greyed out in the version chip's panel, with **Reopen**); **Remove from workspace** deletes it. Opening another workspace closes the current one first: its agents stop, and its windows come back when you return to it.

Managed from AgentMux logo menu → Workspaces. Not to be confused with an agent's folder (`AGENTMUX_AGENT_WORKDIR`), nor with the `# [Workspace]` heading of [Global Memory](#global-memory) entries. In srv's object model, a `Workspace` object is one window's contents. See [Workspaces](/workspaces/).

<a id="workspace-export"></a>**workspace export** — A workspace written to a `*.agentmux-workspace.json` file with Settings → Window & Panes → Workspaces → **Export this workspace**, to keep or share. A snapshot: the workspace itself is saved inside AgentMux as you work, and later changes aren't written to the file. **Import a workspace** opens one as a new workspace, as it does a layout file (`*.agentmux-layout.json`). See [Export and import](/workspaces/#export-and-import).

<a id="wrr"></a>**WRR (Window Reality Reconciliation)** — The launcher's loop that reconciles desired window state (what AgentMux *wants*) against actual OS state (what the OS *says*). Defends against state drift when external tools or the user move/resize/close windows. See [Window Reality Reconciliation](/internals/wrr/).

---

If a term is used somewhere in the docs and isn't here, that's a gap — please file an issue or PR.
