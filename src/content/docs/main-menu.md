---
title: Main menu & command palette
description: The AgentMux logo menu in the top tab bar lists global actions and preferences; the command palette (Ctrl+Shift+P / ⇧⌘P) searches commands, places in the app, settings, agents, tasks, workspace files, Vault labels and what you typed into agents.
---

AgentMux groups global actions into two surfaces:

- The **AgentMux logo menu** (the AgentMux logo) at the start of the top tab bar — mouse-friendly, organized by category.
- The **command palette** (`Ctrl+Shift+P` / `⇧⌘P`) — keyboard-driven, searchable launcher for commands, views and sections, settings, agents, tasks, workspace files, Vault labels and input history.

## AgentMux logo menu

Click the AgentMux logo at the start of the tab bar (at the far right of the title bar on macOS). Items, top to bottom:

![The AgentMux logo menu open: New Tab, New Window, Theme, Opacity, Workspaces, Command Palette, DevTools, Online Docs and Exit](../../assets/screenshots/chrome/chrome-logo-menu.png)

| Item | Shortcut | What it does |
|------|---------|--------------|
| **New Tab** | `Ctrl+Shift+T` / `⌘T` | Adds a new tab to the current window, with its [start screen](/window/#a-new-tab). |
| **New Window** | `Ctrl+Shift+N` / `⇧⌘N` | Opens another AgentMux window in the open [workspace](/workspaces/), with its own tabs and the starting panes. It starts with this window's theme and opacity. |
| **Theme** | — | Submenu listing the 24 color themes, in the order the Omarchy project lists them; the first, **Anduril Bluechip**, is the default. It changes only this window, and the choice is saved with the window. Settings ▸ Appearance sets the default for windows without their own. See [Window appearance](/window-appearance/). |
| **Opacity** | — | Submenu of preset levels: 100, 98, 96, 94, 92 and 90%, then every 5% down to 50%. It changes only this window, on Windows, macOS and Linux. It is the same value as this window's slider in the status bar's Instance Panel, so each follows the other. See [Window appearance](/window-appearance/). |
| **Workspaces** | — | Submenu: **New Workspace…**, **Open Workspace** › (every workspace, the open one checked), **Rename workspace…** and **Delete workspace…**. A workspace is the set of windows you work in, saved as you go; opening another one closes this one first. Export and import are in Settings → Window & Panes → Workspaces: **Export this workspace** writes it to a `*.agentmux-workspace.json` file; **Import a workspace** opens one, or a `*.agentmux-layout.json` file, as a new workspace. See [Workspaces](/workspaces/). |
| **Command Palette** | `Ctrl+Shift+P` / `⇧⌘P` | Opens the command palette (see below). |
| **DevTools** | — | Toggles Chromium DevTools. It appears only while [Dev mode](/settings/#app-settings) is on (`app:devmode`; **Toggle Dev Mode** in the command palette switches it). |
| **Online Docs** | — | Opens this documentation site (docs.agentmux.ai) in your default browser. |
| **Exit** | — | Reads **Close Window** instead when closing the last window would leave AgentMux running, as with **Keep running after all windows are closed** on. Closes the current window. Other windows stay open, and this one stays in the workspace as a closed window you can reopen from the status bar's instance panel. Closing the last window quits AgentMux, unless it is set to keep running. Closing keeps a window's agents running; it asks first only when closing would stop a working agent (the last window when that quits AgentMux, or `agents:always_available` turned off). See [Closing a window keeps it](/workspaces/#closing-a-window-keeps-it). |

**New Window** appears only where AgentMux can open several windows, and **Opacity** only where windows can be see-through (`frontend/app/window/logo-menu.tsx`).

Settings, Connectors, Mind and Toolchain aren't in this menu. Open them from the widget bar (Settings, Connectors and Mind are pinned by default; Toolchain is under **more**) or from the command palette (**Settings**, **Connectors**, **Mind**, **Open Toolchain**). Settings also opens with `Ctrl+,` / `⌘,`. See [Settings reference](/settings/), [Connectors](/connectors/) and [Mind](/memory/).

The Theme and Opacity submenus check-mark this window's current value, so you can see at a glance what you're on. A submenu opens when you hover its row.

![The Theme submenu: the list of themes, with the current theme checked](../../assets/screenshots/chrome/chrome-logo-theme.png)

![The AgentMux logo menu with its Workspaces submenu open: New Workspace…, Open Workspace, Rename workspace… and Delete workspace…](../../assets/screenshots/chrome/chrome-logo-workspaces.png)

## Reopening your windows at the next launch

Quitting AgentMux doesn't close its windows: the next launch opens every window that was open, with its tabs and split panes, and agent panes resume their conversations. The open workspace is saved as you work, not only when you quit, so the same is true after a crash. There's nothing to turn on. See [Workspaces](/workspaces/).

## Command palette (Ctrl+Shift+P / ⇧⌘P)

Press `Ctrl+Shift+P` (Windows/Linux) or `⇧⌘P` (macOS) from anywhere to open the palette; `Ctrl+P` / `⌘P` also work outside a terminal, where `Ctrl+P` is the shell's history key. Each row shows its name and where it lives (a breadcrumb for places, settings and tasks), with a shortcut when it has one. Type to filter, arrow keys to navigate, Enter to run. Press `Shift+Enter` (or hold `Shift` and click) to open a destination, setting or file in a new pane or window where that applies.

While the box is empty, rows are grouped: **recently used** first (the last picks, up to eight), then **open**, **view**, **settings**, **split**, **window**, **tab**, **pane**, **agent**, **tasks**, **files**, **vault**, **dev** and the rest. Typing ranks all results together: an exact name comes first, then a prefix, a word start or a word anywhere, then a match in the breadcrumb or keywords, with fuzzy matching for typos. Multi-word queries match across the breadcrumb ("sounds volume" finds **Volume** under **Sounds › Tool-call tones**).

![The command palette before typing: a search box and the list of commands, each with its category and shortcut](../../assets/screenshots/chrome/chrome-command-palette.png)

![The command palette filtered by "split": Split Down and Split Right](../../assets/screenshots/chrome/chrome-command-palette-filtered.png)

The palette finds:

- **Commands** — every command below, in its category. Press `Shift` with an entry to open a new pane.
- **Views and sections** — every destination in the [deep-link](/deep-links/) registry, down to its section, with its full breadcrumb, such as **Connectors › Accounts**. Choosing one opens that pane or section; if it can't open, the refusal is shown.
- **Settings** — every row of the Settings pane, with its path above it (for example **Volume** over **Sounds › Tool-call tones**). Choosing one opens Settings on its section and marks the row; a setting that lives in another pane opens that pane, and a setting that exists only in dev mode appears only while dev mode is on.
- **Agents** — found by name, seat or state, each marked in the agent's colour with its provider's logo. Choosing one brings its pane forward, in whichever tab or window it is, or opens it if it has none.
- **Kanban tasks** — each task's title and board, found by its title, number, board, stage, holder or the agents it names. Choosing one opens the Kanban on its board with the card marked. A task's prompt and result are never searched.
- **Workspace files** — the files under the folder an open local Files pane is showing, by name and workspace-relative path, with the Files pane's own exclusions (hidden entries, `.git`, `node_modules`). Choosing one opens it in the Editor; `Shift+Enter` opens it in a new window. They appear only while you type, and no file contents are searched.
- **Vault entries** — the labels of **Login**, **API key** and **Note** entries only, from the list a Vault view has already loaded, with the entry's section as its detail. Cards, bank accounts and ID entries, entries tagged `master` or `person-only`, and archived entries are left out. Choosing one opens the Vault on the entry and marks it; no value is ever fetched or shown. While the Vault is locked, its list has not loaded, or it changed since it was read, no Vault rows appear; opening the palette never asks for the Vault's unlock.
- **Input history** — what you typed into agents, each row naming the agent it was sent to. These join only while you type, after a short pause, at most 20 and below the local results. Choosing one brings that agent's pane forward.

Registered commands are grouped by category:

| Category | Commands |
|----------|----------|
| **Open** | Open Terminal, Open Agent, Open System Info, Open Tower (Task Manager), Open Kanban, Open Vault, Open Audit, Open Runs, Open Help, Open Atlas, Open Fleet, Open Files, Open Remotes, Open Toolchain, Open Editor, Open Browser, Open Drone, and one entry for each other widget in the bar, such as Discord or Slack. Open Tower, Kanban, Vault, Audit, Help, Fleet, Atlas, Toolchain and Drone bring back the pane that is already open (with it in another tab of the window, they open a new one here); Open Runs opens the Drone pane on its Runs section; New Tower, New Kanban, New Help and New Fleet always open another. Press `Shift` with an entry to open a new pane. |
| **Split** | Split Left, Split Right, Split Up, Split Down |
| **Window** | New Window, Close Window, Minimize Window, Toggle Maximize, Reload Window, Reload Window (Free Memory), Sign Out of This Browser and Sign Out of Every Browser (only in a browser signed in to a [headless server](/headless-server/)), Hibernate Hidden Browser Panes, Wake Sleeping Browser Panes, Restart Backend, Open Settings File, Open Widgets File, Open Settings File in System Editor |
| **Workspace** | New Workspace…, Open Workspace…, Rename Workspace…, Delete Workspace… |
| **Tab** | New Tab, Close Tab, Next Tab, Previous Tab |
| **Pane** | Close Pane, Toggle Magnify, Dock Pane Left, Dock Pane Right, Back to Previous Pane, Forward to Next Pane, Focus Pane Right / Left / Up / Down, Redock floating pane |
| **View** | Command Palette, Animations: Off / Quick / Smooth / Slow, Toggle Status Bar, Toggle Dev Mode, Zoom In, Zoom Out, Actual Size |
| **App** | Connectors, Mind, Settings, Customize keyboard shortcuts, Pause all agent browsing, Resume agent browsing (only the one that applies shows) |
| **Dev** | Toggle DevTools (only while Dev mode is on) |
| **Help** | Online Docs |

Searching for "accounts", "mcp" or "remotes" also finds **Connectors**, and "skills" finds **Mind**.

The palette is **not exhaustive** — navigation shortcuts without a command or destination (Focus Pane N, raw tab-switching, and so on) are reachable only via [keybindings](/keybindings/), not from the palette.

## Why two surfaces?

The AgentMux logo menu is the discoverable surface — open it once and you know what's in there. The command palette is the speed surface — once you know the command name, typing two or three letters and hitting Enter is faster than menu-and-mouse.

If you find yourself wanting an action from the palette that isn't there, [file an issue](/report-issues/) — the registry is small enough that adding new commands is straightforward.
