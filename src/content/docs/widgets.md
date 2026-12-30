---
title: "Your own widgets"
description: "Add your own kinds of panes to AgentMux: install a widget, see what it asks for, approve it, and manage it."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

A **widget** adds a kind of pane of your own to AgentMux: a dashboard for your project, a small tool, a view of some data you care about. It sits in the widget bar next to the built-in ones, opens in any pane, and can be pinned, split and moved like any other.

You can write one yourself (see [Build a widget](/build-a-widget/)), install one someone gave you, or ask one of your agents to build it for you.

## A widget runs only after you approve it

Installing a widget copies it in; it doesn't run yet. AgentMux first shows you what it is and what it asks for:

- its name, version, author and kind;
- **who signed it**, if anyone (below);
- each **permission** it asks for, in plain words (the table below);
- for a **trusted** widget, instead of permissions, a warning that it runs as part of AgentMux with full access.

![Settings → Widgets: the Notes widget waiting for approval, with its prompt: who made it (not signed), and what it can do](../../assets/screenshots/memory/settings-widget-approval.png)

It runs once you approve it, and only the version you approved. When you update it from the catalog, the approved version keeps running until you approve the new one. If any of its files change later (an update, an edit), it stops running and asks you again, showing the new version.

You approve a widget you install yourself, in AgentMux's own window.

When one of your agents installs a widget it built, the request goes to the super agent. You see a banner with a 30 second countdown that names the widget, its publisher and every permission. The widget is approved when the countdown ends, unless you press **Don't install** (see [When an agent builds one for you](#when-an-agent-builds-one-for-you)).

You can also approve it or turn it off in **Settings → Widgets** at any time. No program that only talks to AgentMux's server can approve a widget by itself.

## Who made it: signed widgets

A widget's author can sign it. The prompt then shows the key it was signed with as a short fingerprint, like `K7Q2-MZ4D-PX3A-9TWE`. Authors who want their widgets recognised publish their fingerprint, so you can compare.

AgentMux remembers, for each publisher (the part of the widget's id before the dot, `acme` in `acme.pr-dashboard`), the key of the first signed widget of theirs you approve. After that:

- another widget of theirs signed with the same key says so;
- one signed with **another key**, or not signed at all, gets a warning: "Not signed by the key that signed your other acme widgets. It may not be from the same author." Its button reads **Install anyway**, and **Don't install** is the default.

Approving a widget like that doesn't change the key AgentMux remembers. If an author tells you they really changed keys, forget the old one in **Settings → Widgets → Publisher keys**, and the next signed widget of theirs is remembered instead.

A signature tells you who published a widget, not what it does: its permissions are still all a sandboxed widget can do. An unsigned widget isn't unsafe; AgentMux just can't tell who made it.

## Sandboxed and trusted widgets

Most widgets are **sandboxed**. A sandboxed widget is a web page running in an isolated frame in its pane. It can't read the rest of AgentMux, your other panes, or your files, and it can't load code from the internet. It reaches anything outside its pane only through the widget API, and only for the permissions you approved:

| Permission | What the prompt says |
|---|---|
| (none) | It uses its own pane: title, buttons, menu, notifications, the theme, and the pane's own state |
| `storage` | Keep its own data on this computer |
| `net:<origin>` | Connect to that address, for example `https://api.github.com`, and nothing else |
| `files` | Open files you pick, and save files where you choose |
| `clipboard:write` | Copy text to your clipboard |
| `links:open` | Open web pages in a browser pane next to it |
| `panes` | Open other kinds of panes |
| `agents:read` | See your agents' names and whether they're working |
| `agents:details` | See what your agents are doing and what they cost: seats and leads, status lines, tasks, today's spend and plan use. For agents on your other computers, only their names, states and seats, and which computer they are on. |
| `agents:accounts` | See the names you gave the accounts your agents run on, never an email |
| `waiting:read` | See what is waiting for you: its kind, which agent, and since when, and take you there when you click. Never what is asked, and it can't answer for you. |
| `drones:read` | See your drones: their names, which agents they use, when they run, how the last run went and what they cost. Never what a drone tells its agent. |
| `tasks:read` | See the Kanban's tasks: their titles, who is on them and where they stand |
| `agents:send` | **Send messages to your agents.** An agent acts on what it's told, so only allow this for a widget you trust |

A **trusted** widget runs as part of AgentMux itself, with full access to everything AgentMux can do. Install one only if you trust its author.

## Install a widget

1. Open **Settings → Widgets** and click **Install…**.
2. Pick the widget's `widget.json`, its folder, or a `.zip` of it.
3. Read the prompt and click **Install** to approve it, or **Cancel**.

Installed widgets live in `~/.agentmux/widgets/`, one folder each. Every AgentMux installation on your computer sees the same widgets, but each asks for its own approval.

Once approved, the widget appears in the widget bar's **more** menu and in any pane's **+** menu. Pin it to the bar from there.

## From the catalog

**Settings → Widgets → Browse the catalog** lists the widgets in the [AgentMux widget catalog](https://github.com/agentmuxai/widgets): sandboxed widgets, each signed by its publisher and reviewed before it's listed. Each shows its version, author, the key it was signed with, and what it may do, with **Install**, or **Update** when you have an older version.

Installing one copies it in, and its approval prompt opens at once, with a line saying it's exactly what the catalog lists. It runs only once you approve it, like any widget: the catalog is a second check, never an approval.

Before it asks you, AgentMux:

- checks the catalog's own signature;
- downloads only from the catalog's site;
- checks each widget's files and its author's signature against the catalog.

## From an instruction set

An [instruction set](/abf/#widgets-in-an-instruction-set) can carry the sandboxed widgets its agents use. Importing it lists them with who signed each and what it may do; each one you keep is installed and waits for your approval. An import never approves a widget for you.

## When an agent builds one for you

Ask an agent for a widget ("make me a pane that shows my open pull requests") and it can build one in its workspace and install it with its `Widget` tool (action `install`). The request goes to the [super agent](/security/trust-model/#sensitive-operations), which can look at the widget's files first.

If it approves, a banner appears in the agent pane: "*agent* asked: install a widget (widget …, publisher …, permissions …). Approved by *name*. Starts in 30 s."

The publisher part says whether the widget is signed and, if it is signed by a different key than that publisher's earlier widgets, says so. A trusted widget shows "TRUSTED: full access to AgentMux" where the permissions would be. The banner has two buttons:

- **Don't install** stops it. The widget stays in Settings → Widgets, not approved, and the agent is told you vetoed it.
- **Install now** skips the wait.

If you do nothing, the widget is approved and installed when the countdown ends, and the agent can open it next to its own pane. If the super agent denies the request, the widget stays in Settings → Widgets, not approved, and you can still approve it there yourself.

If no super agent reviews the request, the banner says "No super agent reviewed this." and the countdown is 60 seconds. Each new version the agent installs asks again.

An install that doesn't come from one of your agents, such as one from a program that isn't a verified agent, shows the approval prompt described above instead, with **Install** and **Don't install**.

## Manage your widgets

Settings → Widgets lists every widget and its state:

| State | Meaning |
|---|---|
| **On** | It runs. |
| **Waiting for your approval** | Installed, never approved. Click **Approve** to see the prompt. |
| **Changed since you approved it** | Its files changed. It doesn't run until you approve the new version (**Review and approve**). |
| **Off** | You turned it off. Its panes show that it's off until you turn it on again. |
| **Can't be loaded** | Its `widget.json` has an error, shown in the list. |

From the same list you can **Turn off** a widget or **Turn on** again, **Show folder** to see its files, and **Uninstall** it. **Open widgets folder** shows where they all are. Uninstalling deletes its folder, its approval, and any data it kept (AgentMux asks first).

## Packs of panes

A **pack** is a set of panes you install, update and remove together. Packs are in the Toolchain pane (the widget bar's **more** → **Toolchain**), under **AgentMux Packs**.

- **Install from a folder…** asks for the pack's folder, then shows who signed it, its panes and the permissions they ask for. Nothing is installed until you confirm.
- An installed pack can be updated, taken back to an earlier version, or removed.
- Installing and removing packs needs the AgentMux app: a browser can't do it.

## Commands and status bar items

A widget can add entries to the command palette (under **Widgets**) and small items to the status bar. They come with the widget and leave when you turn it off or uninstall it. A widget's status bar item always names the widget in its tooltip; running one of its commands, or clicking its item, opens or focuses the widget's pane.

## Widgets from widgets.json

A widget added with a `module` entry in `widgets.json` is listed as a trusted widget and asks for approval like any other.

An entry in `widgets.json` that should appear only inside its group's flyout (not on the bar, in **more** or in a pane's **+** menu) sets `"display:grouponly": true`. It is not the same as hiding a widget yourself in Settings ▸ Widgets, which is saved in `settings.json` as `widget:hidden`.

### Sections

Some panes have a row of sections: Connectors, Mind, Settings, Audit and the Vault. Each pane declares its sections on its manifest (`frontend/app/store/pane-sections.ts`; Fleet's in `frontend/app/view/swarm/swarm-section.ts`). The section a pane shows is kept with the pane, under `<view>:section` (`vault:section`, for example).

A `widgets.json` entry can open its pane on a section with `"section"` next to `blockdef`. Your `widgets.json` is next to `settings.json`; an entry with a new key adds one to **more** (pin it from there), and one with a built-in key replaces that one.

This entry adds **Cards**, which opens the Vault on its Cards and banks section:

```json
{
  "section@vault-cards": {
    "label": "Cards",
    "icon": "credit-card",
    "section": "cards",
    "blockdef": { "meta": { "view": "vault" } }
  }
}
```

AgentMux turns `section` into the pane's section key (`"vault:section": "cards"`), and you can also write that key in `blockdef.meta` yourself.

Clicking an entry for a management pane (Vault, Audit, Connectors, Mind, Settings, Fleet and the others listed under [Opening a widget again](/pane-types/#opening-a-widget-again)) brings back the pane you already have, on the entry's section, instead of opening a second one. Shift-click opens another.

An entry says so with `"singleton": true`. Without it, or with `false`, it opens a new pane each time. Your own entry for one of these views keeps the behaviour of the view when it leaves `singleton` out.

**Settings ▸ Widgets** flags two mistakes:

- an entry whose section its pane doesn't have (it would quietly open the pane's default section; the note lists the sections the pane has);
- a `section` with no `view`.

**Pin a section from the pane** (`frontend/app/window/section-pins.ts`). Right-click the header of a pane with sections and choose **Pin “Cards and banks” to bar**, named after the section it shows.

If an entry already opens exactly that section (like the built-in Kanban), AgentMux pins it. Otherwise it adds an entry keyed `section@<view>-<section>` (`section@vault-cards`, `section@connectors-mcp`) to your `widgets.json` and pins that.

On a section that is pinned, the menu offers **Unpin “Cards and banks” from bar** instead; the entry stays in **more**.

| Pane | View | Section key | Sections (default first) |
|---|---|---|---|
| Fleet | `swarm` | `swarm:section` | `supervisor` (default), `broadcast`. Fleet shows no row of sections: either id opens Fleet |
| The Vault | `vault` | `vault:section` | `personal` (default), `cards`, `api-keys`, `logins`, `notes`, `kept`, `activity` |
| Connectors | `connectors` | `connectors:section` | `accounts` (default), `mcp`, `remotes` |
| Audit | `audit` | `audit:section` | `events` (default), `conversations`, `typed`, `storage` |
| Mind | `memory` | `memory:section` | `global` (default), `personal`, `skills`, `dreams`, `pollination`, `conversation-history` |
| Settings | `settings` | `settings:section` | `appearance` (default), `animations`, `window`, `browser`, `terminal`, `keyboard`, `sounds`, `notifications`, `recording`, `devices`, `widgets`, `agents`, `supervisor`, `kanban`, `advanced` |

A widget can open these sections too: see [`am.panes.open`](/widget-api/#opening-a-section).

## See also

- [Build a widget](/build-a-widget/): your first widget in five minutes.
- [Widget API reference](/widget-api/): the manifest, the SDK and every method.
- [Widget security](/security/widgets/): what the sandbox and the approval protect, and how.
