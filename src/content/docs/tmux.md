---
title: tmux
description: "Use tmux with AgentMux: attach a tmux session so each window becomes a tab, keep SSH terminals alive in tmux, what survives a restart, and the terminal settings tmux users need."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

AgentMux works with tmux in two ways. You can **attach a tmux session** you already have, so its windows open as tabs and its panes as terminals. And AgentMux can **keep an SSH terminal alive in tmux** on a host where its own helper can't run.

This page covers both, what survives a restart, and the terminal settings that tmux users tend to need.

## Attach a tmux session

Attaching mirrors a session into AgentMux. Each tmux window becomes a tab, and each tmux pane becomes a terminal in that tab. Typing, output and resizing all go through tmux, so the session stays the one tmux knows.

It needs tmux 3.2 or newer. It is off until you switch it on.

1. Open **Settings ▸ Terminal** and turn on **Mirror tmux sessions as tabs**.
2. Open the command palette and choose **Attach tmux session: *name***. The row shows how many windows the session has.
3. The session's windows open as tabs in your window.

The palette lists the tmux sessions on this computer. It offers **Attach** for a session AgentMux isn't mirroring and **Detach** for one it is. A session you start in another terminal later shows up the next time you open the palette.

If an attach fails, AgentMux says **Couldn't attach *name*** and gives the reason.

### What a mirrored tab looks like

A mirrored tab carries a **tmux** chip. Hover it for the session's name.

If the link to tmux drops, the chip says so, and a line in the tab reads *The link to the tmux session … is down. AgentMux is reconnecting; the panes show what they last had.* AgentMux reconnects by itself. When it is back, the panes catch up.

### Closing a tab

Closing a mirrored tab asks what you mean, in a panel in the tab:

| Choice | What happens |
|---|---|
| **Hide tab** | The tab goes away. The tmux window keeps running. |
| **Kill window** | The tmux window ends, and whatever runs in it. |
| **Cancel** | Nothing changes. |

Choose **Detach tmux session: *name*** in the palette to stop mirroring the whole session. Its tabs go, and tmux keeps the session running.

### Where tmux is

AgentMux asks your login shell for tmux. When that doesn't find it, name the program in **Settings ▸ Terminal ▸ Where tmux is**, for example `/opt/homebrew/bin/tmux`. Left empty, AgentMux also looks in `/opt/homebrew/bin`, `/usr/local/bin` and `/usr/bin`. A host's row in **Connectors ▸ Remotes** can set its own.

## Keep an SSH terminal alive in tmux

An SSH terminal can keep running on the host when the link drops. AgentMux uses its own small helper for that. On a host where the helper can't be used but tmux 2.1 or newer is installed, AgentMux keeps the session in tmux instead.

The pane shows a **tmux** chip, and the session lives in a tmux server of its own, so your `.tmux.conf` and plugins are not loaded. Nothing is installed on the host. **Fall back to tmux** is on by default.

The details, the per-host settings and the Windows case are in [SSH sessions that survive a dropped link](/pane-types/#ssh-sessions-that-survive-a-dropped-link).

## What survives

| What you do | The tmux session |
|---|---|
| Detach a mirrored session | Keeps running |
| Hide a mirrored tab | The window keeps running |
| Close AgentMux | Keeps running, both for a mirrored session and one kept by the SSH fallback |
| SSH link drops or sleep, with the fallback | Keeps running. The pane reattaches and tmux repaints the screen |
| Kill a mirrored window | The window ends |
| Close an SSH fallback pane | The session ends |

Output that went by while an SSH link was down is in tmux's own history, not in AgentMux's scrollback. After a restart, attach a mirrored session again from the palette.

## Terminal settings for tmux users

These all live in **Settings ▸ Terminal**, or work without one.

- **Option as Meta (macOS)** makes Option send Meta, for word moves such as Option+B and Option+F in tmux, the shell and Emacs. It is off by default: with it on, keys that need Option to type a character, such as accents, don't type it.
- **Mouse in tmux.** While tmux has mouse on, a right-click goes to tmux. Shift+right-click opens AgentMux's pane menu instead.
- **Clipboard.** A program in a terminal, such as tmux in copy mode, can set your clipboard. It can only write to it, never read it.
- **Colour and text.** Terminals on a host or in a durable session tell the shell they support 24-bit colour, so tmux there keeps it. A pane started with no locale gets a UTF-8 character set, so tmux draws non-ASCII text instead of underscores.

For the matching `settings.json` keys, see the [settings reference](/settings/#terminal-settings).
