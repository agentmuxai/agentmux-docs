---
title: Deep links
description: "A deep link opens a place inside AgentMux: a Settings section, a Vault section, a Kanban task, a file at a line. This page lists every place a link can name."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

A **deep link** opens a view of AgentMux at a place inside it: a Settings section, a Kanban task, a file at a line. Every link has the same form:

```
agentmux://view[/place][?key=value&…][#anchor]
```

- Every part is an id, never a label, so a renamed label doesn't break a link.
- A link has one written form: lower-case ids, upper-case percent-encoding, parameters in the order the tables below show them, no trailing slash.
- A link is at most 512 bytes, is percent-decoded once, and names each parameter once.
- A link never names a pane, tab or window, and never opens a connection.
- A link with a view, place or parameter this AgentMux doesn't have is refused with the reason, and nothing opens.

## Where links work

- **In an agent's reply.** A place link opens that place when you click it.
  - Its words stay as the agent wrote them.
  - When they aren't the place's own name, the real place shows beside them in muted text, so the words can't say one place while the link opens another.
  - A place the agent names by its label, such as **Connectors > Assistants**, is a link too.
  - See [Links](/agent-pane-messages/#links).
- **Link icons.** In conversations, Chat and the Kanban, a link shows a small icon for what it opens: an agent, GitHub, a task, a file, a place in AgentMux or a web page.
- **In AgentMux's own text.** A notice, a button or a row that names a place links to it, and opens the pane already in the window instead of a second one.
- **From an agent.** An agent opens a place with the `Pane` tool's `open` and a `link`, or with a `view`, `place`, `params` and `anchor` that write the same link.
  - It opens only in the agent's own tab.
  - It never takes your focus.
  - It is limited to at most ten a minute.
- **Click modifiers.** **Ctrl+click** (**Cmd+click** on macOS) opens the place as a [floating window](/pane-types/#floating-panes). The middle button opens it in a new pane.

In the tables, **Agents** says what an agent may open: **yes**, or **its own place only** (it may name only itself).

## Settings

Agents: yes.

| Link | Opens |
|---|---|
| `agentmux://settings` | Settings |
| `agentmux://settings/<section>?board=<slug>#<id>` | `appearance`, `animations`, `window` (Window & Panes), `browser`, `terminal`, `keyboard` (Keyboard shortcuts), `sounds`, `notifications` (Notifications & Tray), `recording`, `devices` (Paired devices), `widgets`, `agents`, `supervisor`, `kanban` or `advanced`. `#<id>` marks one setting |

## Vault

Agents: yes.

| Link | Opens |
|---|---|
| `agentmux://vault` | Vault |
| `agentmux://vault/<section>` | `personal` (Personal data), `cards` (Cards and banks), `api-keys`, `logins`, `notes`, `kept` (Kept by AgentMux) or `activity` |
| `agentmux://vault/entry/<entry>` | One entry, by its opaque link id: the link says nothing about the entry |
| `agentmux://vault/request/<request>` | One request |

## Connectors

Agents: yes.

| Link | Opens |
|---|---|
| `agentmux://connectors` | Connectors |
| `agentmux://connectors/<section>#<id>` | `accounts`, `mcp` (MCP servers) or `remotes` |

## Mind

Agents: yes.

| Link | Opens |
|---|---|
| `agentmux://memory` | Mind |
| `agentmux://memory/<section>?agent=<id>` | `skills`, `global`, `personal`, `dreams`, `pollination` or `conversation-history`; `history` and `metrics` open Dreams at their group. An agent may name only itself |

## Kanban

Agents: yes.

| Link | Opens |
|---|---|
| `agentmux://kanban` | Kanban |
| `agentmux://kanban/task/<task>` | A task's card |
| `agentmux://kanban/board/<board>` | A board |
| `agentmux://kanban/pulls` | The cards with open pull requests |
| `agentmux://kanban/board/<board>/task/<task>` | A task on a board |

## Fleet

Agents: yes.

| Link | Opens |
|---|---|
| `agentmux://swarm` | Fleet |
| `agentmux://swarm/<section>` | `supervisor` or `broadcast`: either opens Fleet |

## Audit

Agents: its own place only.

| Link | Opens |
|---|---|
| `agentmux://audit` | Audit |
| `agentmux://audit/agent/<agent>` | One agent's rows. An agent may name only itself |
| `agentmux://audit/sound/<sound>` | One sound |
| `agentmux://audit/message/<message>` | One message |
| `agentmux://audit/<section>` | `events`, `conversations`, `typed` or `storage` |

## Other panes

Agents: yes.

| Link | Opens |
|---|---|
| `agentmux://atlas` | Atlas |
| `agentmux://drone` | Drone, on its **Drones** section |
| `agentmux://drone/<section>` | `drones` (the cards) or `runs` |
| `agentmux://drone/run/<run>` | Drone's **Runs** section, with one run open |
| `agentmux://drone/graph/<drone>` | Drone's **Drones** section, with that drone on the canvas |
| `agentmux://toolchain` | Toolchain |
| `agentmux://tower` | Tower |
| `agentmux://help` | Help |
| `agentmux://shortcuts` | Shortcuts |
| `agentmux://sysinfo` | System Info |
| `agentmux://move-in` | Bring your history in |

## Files and documents

Agents: yes.

| Link | Opens |
|---|---|
| `agentmux://editor` | Editor |
| `agentmux://editor/<path>?line=<n>&offset=<n>` | A file, at a line or an offset |
| `agentmux://media` | Media |
| `agentmux://media/<path>` | A file in the Editor, its tab following newer files in the folder |
| `agentmux://files` | Files |
| `agentmux://files/<path>?select=<name>` | A folder, with an entry selected |

## Other written forms

These are the same as a link above:

| Link | Is the same as |
|---|---|
| `agentmux://task/<n>` | `agentmux://kanban/task/<n>` |
| `agentmux://reviews` | `agentmux://kanban/pulls` |
| `agentmux://history` | `agentmux://audit/conversations` |

`agentmux://task/<n>` and `agentmux://agent/<id>` (an agent's pane) are also read in a reply as a link to a task or an agent: see [Names, tasks, pull requests and files](/agent-pane-messages/#names-tasks-pull-requests-and-files).
