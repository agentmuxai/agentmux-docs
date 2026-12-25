---
title: "Widget API reference"
description: "The AgentMux widget API: the widget.json manifest, the widget SDK's methods and events, permissions, errors and limits."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

Everything a sandboxed widget can use. For a first widget, start with [Build a widget](/build-a-widget/). The SDK's [`v1.d.ts`](https://github.com/agentmuxai/agentmux/blob/main/sdk/widget-sdk/v1.d.ts) has the same API as TypeScript types.

## The package

A widget is a folder named for its id, holding `widget.json` and the widget's files. At most 50 MB and 2,000 files, with no symbolic links.

### widget.json

```json
{
  "manifestVersion": 1,
  "id": "acme.pr-dashboard",
  "name": "PR Dashboard",
  "version": "1.2.0",
  "description": "Open pull requests across your repos",
  "author": "Acme",
  "homepage": "https://example.com/pr-dashboard",
  "icon": "code-pull-request",
  "defaultHue": 210,
  "kind": "sandboxed",
  "entry": "index.html",
  "permissions": ["storage", "net:https://api.github.com"],
  "contributes": {
    "panes": [{ "name": "main", "label": "PRs", "icon": "code-pull-request", "entry": "index.html" }],
    "commands": [{ "id": "refresh", "title": "Refresh pull requests", "icon": "rotate-right" }],
    "statusItems": [{ "id": "count", "text": "PRs", "icon": "code-pull-request", "command": "refresh" }]
  }
}
```

| Field | Required | Meaning |
|---|---|---|
| `manifestVersion` | yes | The package format: `1`. |
| `id` | yes | `<publisher>.<name>`: lowercase letters, digits and `-`, one dot, at most 64 characters. Must equal the folder name. |
| `name` | yes | Shown in the install prompt and Settings; at most 60 characters. |
| `version` | yes | Semver, e.g. `1.2.0`. |
| `description` | no | At most 300 characters. |
| `author`, `homepage` | no | Shown in the prompt. `homepage` must be an `https://` link. |
| `icon` | no | A [Font Awesome](https://fontawesome.com/icons) icon name. |
| `defaultHue` | no | The pane color's hue, 0 to 359. It is snapped to the nearest of the 12 palette hues. |
| `kind` | no | `sandboxed` (the default) or `trusted`. |
| `entry` | no | The page a pane loads when it names none: `index.html` by default. |
| `permissions` | no | What it asks for (below). An unknown permission makes the package invalid. |
| `contributes.panes` | yes | At least one. Each: `name` (lowercase letters, digits and `-`), `label`, and optionally `icon`, `entry`, `defaultMeta` (a new pane's initial state, keys written `widget:<id>:<key>`) and `singleton` (`true`: clicking the widget again brings back the pane that is already open instead of opening another; Shift-click still opens a new one. Default `false`). |
| `contributes.commands` | no | Up to 20 entries in the command palette (see Commands and status bar items). Each: `id` (lowercase letters, digits and `-`), `title` (at most 60 characters), and optionally `icon`, `pane` (the pane it runs in, by `name`; the first one by default) and `keywords` (more words the palette's search matches, at most 200 characters). An `icon` is a Font Awesome name of at most 60 characters. |
| `contributes.statusItems` | no | Up to 4 items in the status bar. Each: `id`, `text` (at most 40 characters), and optionally `icon`, `tooltip` (at most 120 characters), `command` (one of the widget's command ids, run on a click; without one, a click shows the widget's first pane) and `alignment` (`right`, the default, or `left`). |

Each pane is a view named `ext:<id>/<name>`, for example `ext:acme.pr-dashboard/main`, and an entry in the widget bar's **more** menu.

### Permissions

| Permission | Lets the widget |
|---|---|
| `storage` | Keep its own data on this computer |
| `net:<origin>` | Make HTTP requests to that origin: `net:https://api.github.com` allows exactly that origin; `net:https://*.example.com` allows its subdomains (never the bare domain, never a lone `*`) |
| `files` | Open files the user picks, and save files where the user chooses |
| `clipboard:write` | Copy text to the clipboard |
| `links:open` | Open `http`/`https` links in a browser pane next to the widget (`am.ui.openUrl`) |
| `panes` | Open views other than its own |
| `agents:read` | List the user's agents and whether they're working |
| `agents:details` | Read what each agent is doing: seat, status line, tasks, today's spend and plan use (below) |
| `agents:accounts` | With `agents:details`, read the names the user gave the accounts, never an email |
| `waiting:read` | List what is waiting for the user, never what is asked |
| `drones:read` | List the user's drones and how their last runs went |
| `agents:send` | Send messages to the user's agents |
| `tasks:read` | List the Kanban's tasks (below) |

AgentMux refuses `am.ui.openUrl` to a widget that doesn't list `links:open`.

A **private or local address** (loopback, your network, link-local) is reachable only through a permission that names that address itself, port included: an IP address (`net:http://127.0.0.1:8188`) or `localhost` (`net:http://localhost:3000`). A public name that resolves to a private address is refused, and so is a wildcard.

## Connecting

```html
<link rel="stylesheet" href="/agentmux/widget-sdk/am-widget.css" />
<script type="module">
  import { connect } from "/agentmux/widget-sdk/v1.js";
  const am = await connect();
</script>
```

`connect({ applyTheme = true, timeoutMs = 10000 })` performs the handshake and resolves to the client. It applies the app's theme as CSS variables on the document and keeps them current. `am-widget.css` styles plain HTML with them. It rejects if the page isn't running inside AgentMux, or if AgentMux doesn't connect in time.

`am.info` holds what the handshake returned:

| Field | |
|---|---|
| `widget` | `{ id, version, pane }`: this widget, and which of its panes this is |
| `agentmux` | `{ version, host }` |
| `permissions` | The permissions the user granted |
| `theme` | The current theme (below) |
| `meta` | This pane's state |
| `visibility`, `focused` | Whether the pane is shown, and whether it has focus |

## Methods

Every method returns a promise. A refused call rejects with an `AgentMuxError` (see Errors). `am.call(method, params)` calls any method by name, including ones this SDK version has no wrapper for.

### The pane

| Method | Permission | |
|---|---|---|
| `am.meta.get()` | | This pane's own state, an object |
| `am.meta.set(patch)` | | Merges `patch` into it; a `null` value deletes a key. At most 64 KB per pane. It's kept with the pane: it survives restarts and moves with the pane, and each pane of the widget has its own |
| `am.ui.setTitle(text, icon?)` | | The pane's tab title (at most 200 characters) |
| `am.ui.setHeaderActions(actions)` | | Up to 4 buttons in the pane's header, `{ id, icon, title }`; a click is the `action` event |
| `am.ui.setContextMenu(items)` | | Up to 20 items in the pane's menu, `{ id, label, disabled? }` or `{ separator: true }`; a click is the `action` event |
| `am.ui.toast(text, kind?)` | | A notification under the widget's name; `kind` is `info`, `success`, `warning` or `error` |
| `am.ui.openUrl(url)` | `links:open` | Opens an `http`/`https` link in a browser pane next to the widget |
| `am.ui.setStatusItem(id, look?)` | | Changes how one of the widget's status bar items looks while this pane is open: `{ text, icon, tooltip, tone, hidden }`, where `tone` is `info`, `success`, `warning` or `error`. Fields left out show the `widget.json` look; no `look` puts it back. An id `widget.json` doesn't declare is `not_found` |
| `am.theme.get()` | | The current theme |
| `am.panes.open(view, meta?, split?)` | `panes`, except for the widget's own views | Opens a pane; `split` is `right` (default), `down` or `tab`. What `meta` may say depends on the view (below) |

### Opening a section

`am.panes.open` passes on only the `meta` a widget may set (`frontend/app/block/widget-bridge.ts`, `paneMetaForWidget`):

- **One of the widget's own views** (`ext:<id>/<name>`): its `meta` becomes that pane's state, what `am.meta.get()` reads there, with the same key and size checks as `am.meta.set`. No permission needed.
- **Any other view** (needs `panes`): only a section the pane declares, or for `browser`, an `http`/`https` `url`. Every other key is dropped: a controller, a command, a connection, `vault:request` and anything else. So `panes` opens panes and never runs anything.

A section is the pane's own section key with one of its section ids, for example `vault:section` on the Vault. The sectioned panes and their ids are listed under [Sections](/widgets/#sections).

```js
await am.panes.open("swarm", { "swarm:section": "broadcast" });
await am.panes.open("vault", { "vault:section": "cards" });
await am.panes.open("settings", { "settings:section": "widgets" }, "tab");
await am.panes.open("browser", { url: "https://example.com" });
```

An id the pane doesn't have is dropped, and the pane opens on its default section.

The SDK's typings (`v1.d.ts`) list these in a `PaneSections` interface, and `am.panes.open` has an overload for the sectioned views that checks the ids, so `{ "swarm:section": "kanbn" }` is a type error.

### Storage

Needs `storage`. Per widget (shared by all its panes, in every window), not per pane. Values are anything JSON can hold.

| Method | |
|---|---|
| `am.storage.get(key)` | The value, or `null` |
| `am.storage.set(key, value)` | Keys up to 256 bytes, values up to 1 MB, at most 5 MB per widget |
| `am.storage.delete(key)` | |
| `am.storage.list(prefix?)` | The keys, sorted, optionally only those starting with `prefix` |

Uninstalling a widget deletes its storage. A change from any pane sends every pane of the widget the `storage` event.

### Network

`am.net.fetch(url, { method, headers, body, timeoutMs })` needs a `net:` permission for the URL's origin. AgentMux makes the request, not the widget's page. That means no cookies, no browser session, and no proxy.

- Every redirect must also be to a granted origin (at most 5 redirects). `Authorization` and `Cookie` headers aren't sent on to another origin.
- The connection's own headers (`Host`, `Content-Length`, `Connection`, `Transfer-Encoding`, `Proxy-*` and the like) can't be set.
- `body` is a string, a `Uint8Array` or an `ArrayBuffer`.
- Request and response bodies are limited to 10 MB each. The timeout defaults to 30 seconds, at most 120.

The result has `status`, `statusText`, `headers`, `url` (after redirects), `ok`, and `text()`, `json()` and `bytes()`.

The widget's page itself can't make network requests: `fetch` and the like are blocked in it.

### Files and the clipboard

| Method | Permission | |
|---|---|---|
| `am.files.pick({ accept?, multiple? })` | `files` | Opens the file dialog. Resolves to the chosen files' `{ name, type, size, dataBase64, bytes() }`, never their paths, up to 25 MB in all. Rejects `cancelled` if the user cancels. Call it from a click (in the widget or on one of its header actions): a dialog doesn't open otherwise |
| `am.files.save(name, data, type?)` | `files` | Opens the save dialog with `data` (a string or bytes, up to 25 MB). Resolves `false` if the user cancels. Like `pick`, call it from a click |
| `am.clipboard.writeText(text)` | `clipboard:write` | Up to 1 MB of text |

### Agents

| Method | Permission | |
|---|---|---|
| `am.agents.list()` | `agents:read` | The agents running on this computer: `{ id, name, state }`, `state` being `working`, `idle` or `stopped` |
| `am.agents.details()` | `agents:details` | Every agent, running or not: `id`, `name`, `kind` (`agent` or `assistant`), `computer`, `state`, `seat`, `line` (its status line), `tasks`, `spend` and `plan`. `plan.accountName` needs `agents:accounts` too. A fact nobody has is `null`, not zero; an agent on another of the user's computers has only its name, state, seat and `computer`. Never its messages, prompts, folder or account email |
| `am.agents.send(agent, text)` | `agents:send` | Delivers `text` to that agent, marked as sent by the widget (`widget:<id>`) and unverified, so the agent treats it like any message whose sender it can't check. At most 8 KB, 10 messages a minute. Resolves to the message id |

### Tasks

| Method | Permission | |
|---|---|---|
| `am.tasks.list()` | `tasks:read` | The [Kanban](/kanban/)'s unfinished tasks and those finished in the last 7 days: each one's `num` (`#12`), `title`, `ref` (`#12` on the default board, `work#12` on another), `board` (the board's slug), `state` (`open`, `held`, `claimed`, `blocked`, `review`, `done`, `failed` or `cancelled`), `agent` (the one on it, else the one it waits for; empty for anyone), `repo`, `pr`, `checklist` (`{ done, total }`), `createdAt` and `updatedAt`. Never a task's prompt, the user's words or its result |

### Waiting and drones

| Method | Permission | |
|---|---|---|
| `am.waiting.list()` | `waiting:read` | What is waiting for the user, oldest first: each one's `id`, `kind` (`ask`, `browser`, `vault`, `sign_in`, `quota`, `messages` or `tasks`), `agent`, `since` and `count`. Never what is asked |
| `am.waiting.open(id)` | `waiting:read` | Takes the user to where it is answered. Call it from a click, or it rejects with `unavailable` |
| `am.drones.list()` | `drones:read` | `{ drones, allPaused, allPausedSince }`: each drone or schedule's name, source, what a run does, agent, trigger, state, next and last run, cost and caps. Never what it tells its agent, nor what a run answered |

## Events

`am.on(event, callback)` returns a function that stops listening.

| Event | Params | When |
|---|---|---|
| `visibility` | `{ state }`: `active`, `dormant` or `windowHidden` | The pane is shown, hidden behind another tab, or its window is minimized |
| `focus` | `{ focused }` | The pane gains or loses focus |
| `theme` | the theme | The user changes the theme or the pane's color |
| `meta` | `{ meta }` | The pane's state changed from outside the widget (another window, an undo) |
| `action` | `{ id, source }`: `header` or `menu` | The user clicked one of its header actions or menu items |
| `command` | `{ id, source }`: `palette` or `status` | The user ran one of its commands from the palette, or clicked a status item that runs one |
| `storage` | `{ keys }` | The widget's storage changed, from any of its panes in any window |
| `waiting` | `{}` | What is waiting for the user changed (needs `waiting:read`): read `am.waiting.list()` again |
| `dispose` | `{}` | The pane is closing or the widget reloading; the connection closes a second later |

A hidden pane keeps running, so pause timers and polling while it's dormant:

```js
import { useVisibility } from "/agentmux/widget-sdk/v1.js";
useVisibility(am, { onActive: startPolling, onDormant: stopPolling });
```

## Commands and status bar items

A widget can add entries to the command palette and items to the status bar, declared in `widget.json` (above). They need no permission, and they're there only while the widget is installed and turned on.

A command shows in the palette under **Widgets** as "PR Dashboard: Refresh pull requests". Running it focuses the widget's pane in the current tab, or opens one, and sends that pane the `command` event:

```js
am.on("command", ({ id }) => {
  if (id === "refresh") refresh();
});
```

A pane opened for the command gets it right after it connects, even if the widget subscribes a moment later. Commands run only when you click them: they can't be bound to keys, and agents can't run them.

A status bar item shows its `widget.json` text and icon until one of the widget's panes changes it, and again once that pane closes. Its tooltip always starts with the widget's name, so it can't pass for one of AgentMux's own items:

```js
await am.ui.setStatusItem("count", { text: `${prs.length} PRs`, tone: prs.length > 20 ? "warning" : undefined });
```

A widget runs only while one of its panes is open, so an item it updates shows live values only then.

## The theme

`{ mode, vars }`: `mode` is `dark` or `light`. `vars` are CSS custom properties, set on the document by `connect()`:

- `--am-bg`
- `--am-fg`
- `--am-fg-faint`
- `--am-muted`
- `--am-accent`
- `--am-border`
- `--am-surface-raised`
- `--am-error`
- `--am-warning`
- `--am-success`
- `--am-info`
- `--am-font`
- `--am-font-mono`
- `--am-radius`
- the pane's hue as `--am-pane-hue`

In a pane you gave a [backdrop](/pane-types/#pane-and-tab-colors), the colours are the backdrop's, `mode` is its side, and the variables are sent again when the backdrop changes. `--am-fg` and `--am-muted` are for text. `--am-fg-faint` is for hints, placeholders and large text, and `--am-surface-raised` is for a surface that stands above `--am-bg`.

## Errors

A refused call rejects with an `AgentMuxError`, which has a `code`, a `name`, a `message` and sometimes `data`:

| Code | Name | When |
|---|---|---|
| 1001 | `permission_denied` | The widget wasn't granted what the method needs; `data.permission` names it |
| 1002 | `limit_exceeded` | A size, count or rate limit; `data.limit` names it |
| 1003 | `not_found` | An unknown agent, view or key |
| 1004 | `network_error` | `net.fetch` failed before a response: DNS, refused, timeout, a redirect it may not follow |
| 1005 | `unavailable` | AgentMux can't do it here, or the widget changed or was turned off (reload it) |
| 1006 | `cancelled` | The user cancelled a dialog |
| 1007 | `not_ready` | A call before the handshake |
| 1099 | `internal` | AgentMux failed; `message` says how |
| -32601, -32602 | `method_not_found`, `invalid_params` | An unknown method, or wrong parameters |

## Versions

The protocol is version 1. Within it, AgentMux only adds: new methods, new optional parameters, new fields in results, new events. A widget should ignore fields it doesn't know. `am.info.agentmux.version` says which AgentMux it runs in, and an unknown method rejects with `method_not_found`.
