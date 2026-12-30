---
title: "settings.json reference"
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

Every key AgentMux reads from `settings.json`, in one place: its type, its default, the values it accepts, the platform it applies to and what it does. The tables are generated from the same settings list AgentMux builds its starting `settings.json` from, so a key here is a key the file can hold. For how each group of settings looks in the Settings pane, and the settings that have a longer story, see the [Settings reference](/settings/).

## Opening the file

In the Settings pane, **Open raw settings.json** (at the bottom) opens the file in the Editor. The command palette has **Open Settings File**. Both open the file the running AgentMux reads, so use them rather than looking for it.

Where the file is depends on the channel the running AgentMux belongs to:

- The `stable` channel keeps one `settings.json` for every stable version: in the `channels` folder under AgentMux's data folder, beside the channel folders, not inside one.
- Every other channel, such as a `task dev` build or a locally built package, has a `settings.json` of its own in that channel's `config` folder, so changing it there does not change another build.
- `AGENTMUX_ISOLATED_SETTINGS=1` gives a channel a file of its own; any other value makes it share the one above the channel folders. `AGENTMUX_SETTINGS_DIR` names the folder outright.

## Reading the file

The file is JSON with `//` comments. A new install starts from a file that lists every key below, grouped, with its description and its default commented out: remove the leading `//` to set one. A key you leave out uses its default.

### What happens when something is wrong

- **A wrong type or a value out of range** does not stop the file. That key uses its default and every other key applies.
  - The Settings pane shows a message at the top for it, with the file and the line, and **Fix in editor** opens the file there.
- **A file that is not valid JSON** (a half-finished edit, a missing comma, a bad paste) is never overwritten. AgentMux runs on the last settings that read cleanly, or on the defaults when there are none, and keeps that copy as `settings.json.lastgood` beside the file.
  - The message at the top gives the line.
  - Fix the file and save, and the new settings apply at once.
- **A key that is not a setting** stays in the file and does nothing.
  - Settings > Advanced lists it under **Unrecognized settings**, with the line it is on, what it holds, and **Did you mean** the key it is a few characters away from, when there is one.
  - **Remove** takes it out of the file. AgentMux never removes one by itself.
- **A change that cannot be written** (a read-only file, a full disk) shows **Not saved: the setting could not be written**, and the file is left as it was.

### Copying, secrets and platforms

- **Copy and paste work on the whole file.** Copy `settings.json` to keep your settings, paste it over the file on another machine or a later version, and save: it applies at once.
  - Keys that do not belong are kept and flagged, a wrong value falls back key by key, and a paste that is not valid JSON changes nothing and says where it is broken.
- **A secret key** has no default here, and its value is hidden in logs, error messages and exports. The file itself holds it as plain text: remove secrets, such as chat bridge tokens, before you copy `settings.json` to someone else or commit it.
- **Platform:** a key marked for one platform applies there only. On another platform it stays in the file and is not flagged as unrecognized.

The families `app:*`, `term:*`, `window:*`, `widget:*`, `blockheader:*`, `telemetry:*`, `conn:*` and `notify:*` are also accepted, as booleans. Keys nothing reads are listed under [Keys AgentMux doesn't read](/settings/#keys-agentmux-doesnt-read), and are not repeated here.

"Unset" in the Default column means the key has no single default: when it is left out, what happens is in the description.

<!-- generated: node scripts/gen-settings-reference.mjs -->

## Terminal

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `term:fontsize` | number | `15` | — | All | Terminal font size in pixels (8 to 32). |
| `term:fontfamily` | string | `"Hack"` | — | All | Terminal fonts as a comma-separated list, tried in order. |
| `term:theme` | string | `"default-dark"` | — | All | Color theme of terminals, by theme name. Blank uses the default. |
| `term:disablewebgl` | boolean | `false` | — | All | Draw the terminal on a canvas instead of with WebGL. Takes effect after a restart. |
| `term:localshellpath` | string | Unset | — | All | The shell new local terminals open with. Agents' shells and SSH or WSL terminals keep their own. When left out: unset uses your shell. |
| `term:localshellopts` | list of strings | `[]` | — | All | Extra arguments for the shell a new local terminal starts, as a list of strings. A terminal's own value, even an empty list, wins. |
| `term:scrollback` | integer | `2000` | — | All | Lines a terminal keeps in its scrollback (1000 to 100000). |
| `term:durable` | boolean | Unset | — | All | Keep an SSH terminal's shell running on the host, in AgentMux's small helper there, so a dropped link, sleep or a restart reconnects instead of ending it. Unset (auto) lets AgentMux decide. On a host without the helper the first terminal asks before installing it, and is a plain terminal if it is not installed. Connectors &gt; Remotes can set it per host. When left out: unset (auto): AgentMux decides. |
| `term:tmuxfallback` | boolean | `true` | — | All | When AgentMux's helper cannot be used on an SSH host but the host has tmux (2.1 or newer), keep the session in tmux instead of ending it when the link drops. On unless false. Nothing is installed on the host and the person's own tmux configuration is not used. Connectors &gt; Remotes can set it per host. |
| `tmux:path` | string | Unset | — | All | Where tmux is, when a connection's login shell does not find it (a program name or an absolute path). Unset: AgentMux asks the connection's login shell, then tries the usual Homebrew and system directories. A connection can set its own. When left out: unset (auto): the login shell, then the usual install directories. |
| `tmux:control` | boolean | `false` | — | All | Let an attached tmux session be mirrored as AgentMux tabs: each tmux window is a tab and each pane a terminal. Needs tmux 3.2 or newer. Your own tmux keys and bindings do not run in a mirrored pane; the AgentMux ones do. Off by default while the feature is new. |
| `term:copyonselect` | boolean | `false` | — | All | Copy selected text to the clipboard as you select it. |
| `term:transparency` | number | `0.5` | — | All | Terminal background transparency: 0 is opaque, 1 is fully transparent. |
| `term:scrollsensitivity` | number | `1` | 0.1 to 10 | All | Scroll wheel speed multiplier for terminal panes (xterm.js scrollSensitivity). Default 1 (unchanged from xterm.js's own default). Independent of the OS-level scroll-speed setting — AgentMux does not read or mirror it. |
| `term:allowbracketedpaste` | boolean | `true` | — | All | Let programs tell pasted text from typed text (bracketed paste). |
| `term:shiftenternewline` | boolean | `false` | — | All | In a terminal, Shift+Enter sends a newline instead of running the line. |
| `term:macoptionismeta` | boolean | `false` | — | All | On macOS, turn this on for word moves (Option+B, Option+F) in tmux, the shell's line editor and Emacs in a terminal. Off, Option types a symbol instead. On, keys that need Option to type a character, such as accents, no longer type it. |
| `term:predictiveecho` | boolean | `true` | — | All | Show typed characters locally at once while waiting on a slow or remote shell. |
| `term:predictiveecho:thresholdms` | number | `0` | — | All | Round-trip latency, in milliseconds, above which predictive echo starts. 0 predicts all the time. |
| `term:showstatsbadge` | boolean | `true` | — | All | Show the live CPU%/memory usage badge in the top-right corner of terminal panes. |
| `term:storedoutputmb` | integer | `50` | 0 or more | All | How many megabytes of output a terminal pane keeps. The file is circular: past the cap the oldest output is dropped and the pane says so once. 0 keeps everything. Values above 100,000 count as 100,000. Agent transcripts are not affected. |

## Drag and drop

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `dnd:enabled` | boolean | `true` | — | All | Enable dropping files onto agent and terminal panes. |
| `dnd:concurrency` | integer | Unset | 1 or more | All | Max number of files uploaded/attached concurrently on a multi-file drop. Absent means unlimited. When left out: unset means no limit. |
| `dnd:agentinserttoken` | boolean | `true` | — | All | Insert a file-reference token into the composer on drop (in addition to attaching the file). |

## Animations

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `layout:livereflow` | boolean | `true` | — | All | Live reflow while a pane is dragged: the other panes glide to where the drop leaves them, and close over the slot of a pane that is about to be torn off. Default true; set false for the landing rectangle. |
| `animation:preset` | string | `"smooth"` | `"system"`, `"off"`, `"quick"`, `"smooth"`, `"slow"`, `"custom"` | All | Animations: which choice Settings shows. smooth is the designed timing, quick and slow scale it, off turns animations off, system follows the computer's setting, custom uses the numbers below. |
| `animation:speed` | integer | `100` | — | All | Animation duration as a percent of the designed timing, with the custom choice: 0 (off), or 25 to 300 in steps of 5. |
| `animation:polish` | integer | `100` | — | All | Hover and fade polish as a percent, with the custom choice: 0, or 25 to 300 in steps of 5. |
| `animation:reducemovement` | boolean | `false` | — | All | With the custom choice, replace slides, zooms and bounces with fades. |

## Window

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `statusbar:showmuxbuscloud` | boolean | `true` | — | All | Show MuxBus Cloud in the status bar: the dot after the host name and the sign-in block in the host menu. Default true (absent means shown); set false to hide both. LAN discovery is unaffected. |
| `window:transparent` | boolean | `false` | — | All | Enable background transparency and blur. |
| `window:autorecycle` | boolean | `true` | — | All | Reload a window that has been idle for 10 minutes when its page uses much more memory than it did after loading (over 600 MB and twice its size after load), to give that memory back. Drafts, scroll positions and layout are kept, and it waits while anything would be lost. Default true; set false to only reload on request (Reload Window (Free Memory)). |
| `window:blur` | boolean | `false` | — | All | Blur the content behind the window. |
| `window:opacity` | number | `0.8` | — | All | Default window opacity (35 to 100 percent) for windows without one of their own; the menu sets one window's. |
| `window:bgcolor` | string | `""` | — | All | Window background color override, as a hex color. Blank uses the theme's. |
| `window:tilegapsize` | integer | `3` | — | All | Pixels between tiled panes (0 to 20). |
| `window:showstatusbar` | boolean | `true` | — | All | Show the status bar along the bottom of the window. Default true; set false to hide it. It comes back by itself while the backend is down. The "Toggle Status Bar" palette command flips it. |
| `window:magnifiedblockopacity` | number | `1` | — | All | Background opacity of a pane while it is magnified (0 to 1). |
| `window:magnifiedblocksize` | number | `0.9` | — | All | Size of a magnified pane as a fraction of its tab, held to the allowed range. |
| `window:magnifiedblockblurprimarypx` | integer | Unset | — | All | Backdrop blur, in pixels, applied to the magnified pane itself. When left out: unset applies no blur. |
| `window:magnifiedblockblursecondarypx` | integer | Unset | — | All | Backdrop blur, in pixels, applied to the other panes behind a magnified one. When left out: unset applies no blur. |
| `window:confirmcloseworking` | boolean | `true` | — | All | Ask before closing a window, or switching workspace, while an agent in it is mid-turn and closing would stop it: when agents:always_available is off, or it is the last window and AgentMux ends with it. Otherwise the agents keep running. The window stays in the workspace, to reopen from the instance panel. |
| `window:keepinactivetabslaidout` | boolean | `true` | — | All | Keep the tabs you are not looking at laid out, so switching back is fast. Off when false, which hides them with content-visibility: hidden instead. |
| `window:prewarmagenttabs` | boolean | `false` | — | All | Draw the agent transcripts of window tabs you have not opened yet while the window is idle, one pane at a time, so the first visit shows the whole tab at once. Uses more memory; pauses under memory pressure. |
| `window:lighttabshow` | boolean | `true` | — | All | Switch to a window tab with less work up front: an agent pane waits until the tab is drawn before it measures its transcript, and the live end of a transcript skips drawing the rows that are off screen. |
| `window:drawtabonhover` | boolean | `true` | — | All | While the pointer rests on a window tab, draw the agent transcripts in it that changed since you last saw it, one pane at a time, so the tab shows every pane at once when you click it. Pauses while you type and under memory pressure. |
| `window:zoom` | number | `1` | — | All | The zoom of the window's title bar, status bar and pane headers (1 is 100%), as you last set it. AgentMux saves it when you zoom them, and a new window, a new tab or a restart starts at it. |
| `window:theme` | string | `"omarchy-anduril-bluechip"` | `"omarchy-anduril-bluechip"`, `"omarchy-catppuccin"`, `"omarchy-catppuccin-latte"`, `"omarchy-ethereal"`, `"omarchy-everforest"`, `"omarchy-flexoki-light"`, `"omarchy-gruvbox"`, `"omarchy-hackerman"`, `"omarchy-jade-horse"`, `"omarchy-kanagawa"`, `"omarchy-last-horizon"`, `"omarchy-lumon"`, `"omarchy-lupine"`, `"omarchy-matte-black"`, `"omarchy-miasma"`, `"omarchy-nord"`, `"omarchy-retro-82"`, `"omarchy-ristretto"`, `"omarchy-rose-pine"`, `"omarchy-solitude"`, `"omarchy-starship"`, `"omarchy-tokyo-night"`, `"omarchy-vantablack"`, `"omarchy-white"` | All | UI color theme: one of the 24 Omarchy palettes, shown in the order Omarchy lists them. The first, omarchy-anduril-bluechip, is the default, and any other value shows as the default. The look (flat, monospace, sharp corners) is Omarchy's in every palette. |
| `agent:watermark` | string | `"subtle"` | `"off"`, `"subtle"`, `"strong"` | All | The agent's name, large and faint in the agent's own colour, repeated behind each agent pane's conversation: off, subtle (5 percent) or strong (10 percent), so which agent a pane belongs to is clear from across the screen. It shows in screenshots and recordings, so turn it off before a demo. Default: subtle. |

## Panes and tabs

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `pane:colors` | object | `{}` | — | All | Color per widget type, keyed by view ("term", "agent", "browser", ...): a palette color name ("azure", "amber", ...) replaces that widget's built-in color, null gives it none; a number 0-360 is read as the palette color nearest that hue. A pane's own Color pick and an agent's color still win. Remove a key to return to the built-in color. |
| `blockheader:showblockids` | boolean | `false` | — | All | Show each pane's internal block ID in its header (a debugging aid). |
| `tab:confirmclose` | boolean | `false` | — | All | Ask before closing a tab. Off by default: a tab closes at once. |
| `mouse:sidebuttons` | boolean | `true` | — | All | The mouse side buttons (Back / Forward) re-select the previous / next pane you selected, across tabs. Off leaves them to the page. |
| `widget:icononly` | boolean | `false` | — | All | Show icons without text labels on the widget bar. |
| `widget:pinned` | list of strings | Unset | — | All | The widget bar's pinned icons, in order: a built-in's short name ("agent" for defwidget@agent) or an installed package widget's full key ("ext@acme.board/main"). Absent means the fresh-install default. When left out: absent means the fresh-install default. |
| `widget:hidden` | list of strings | `[]` | — | All | Widget-bar entries hidden from the bar, More and the pane + picker, as full keys ("defwidget@drone"). Set in Settings &gt; Widgets. |
| `launcher:recent` | list of strings | Unset | — | All | The widget keys opened last, newest first (at most 12): the Shortcuts pane shows these tiles first. Kept by the app; empty until a widget is opened. |

## Keyboard

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `keybindings` | list of objects | `[]` | objects with `command` and optionally `key`, `when`, `platform` | All | Your own keyboard shortcuts, applied over the defaults. Each entry: {"key": "ctrl+shift+e", "command": "split:right"}. A command starting with - unbinds it: {"command": "-tab:new"} removes every key, or add "key" to remove one. Optional "when" (e.g. "!terminalFocus") and "platform" ("mac" or "other"). Command ids are listed in the keyboard shortcuts help. |

## Shell environment

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `cmd:env` | object | `{}` | — | All | Environment variables injected into every shell. |

## App

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `app:defaultnewblock` | string | Unset | — | All | View type opened by default for new tabs and panes (for example term, agent, shortcuts). Blank or unset opens a terminal. When left out: blank and unset both open a terminal. |
| `app:showoverlayblocknums` | boolean | `true` | — | All | Show numbered overlays on panes for the quick pane-jump shortcuts. |
| `update:auto` | boolean | `true` | — | All | Check for a newer AgentMux release in the background (a minute after start, then every few hours). Set false and AgentMux asks GitHub only when you or an agent does (Check for update). |
| `update:autodownload` | boolean | `true` | — | All | Download and verify a newer release in the background once one is found, so the status bar offers Restart to update. A desktop install installs nothing until you restart; a Headless user install applies it by itself (see update:autoapply). Set false to download only when you click Download. |
| `update:autoapply` | boolean | `true` | — | All | On a Headless user install, apply a downloaded release automatically after it has been ready for 30 minutes. Desktop installs still wait for Restart to update. |
| `debug:layoutreadprobe` | boolean | `false` | — | All | Measuring aid, off by default. While on, a call that makes the page lay out during a websocket message (getBoundingClientRect, offsetWidth and the like) and takes 1 ms or more is written to the log as a [perf] layout-read line: the message's kind, the call, the place in the code and the milliseconds. Never message content; at most 20 lines per 10 seconds. |
| `app:showtray` | boolean | `true` | — | All | Show an AgentMux icon in the system tray / menu bar while AgentMux is running. On by default. Always shown while app:runinbackground is on (a process that keeps running must show an icon). Read by agentmux-launcher at startup, so a change applies at the NEXT launch. |
| `app:runinbackground` | boolean | `false` | — | All | Keep AgentMux running with a system-tray / menu-bar icon when all windows are closed (background-service mode; implies the tray icon regardless of app:showtray). Off by default (opt-in); if the tray cannot be shown (e.g. Linux without a StatusNotifier host), closing the last window quits even when this is on. Read by agentmux-launcher at startup, so a change applies at the NEXT launch. Env AGENTMUX_BACKGROUND_SERVICE / AGENTMUX_TRAY and the --background flag also enable it. |
| `app:startatlogin` | boolean | `false` | — | All | Start AgentMux when you log in. Off by default. The Settings toggle and the tray menu's 'Start at login' item both set this; agentmux-launcher applies it to the OS login entry (XDG autostart / LaunchAgent / Scheduled Task). |
| `app:devmode` | boolean | Unset | — | All | Show the developer-only parts of the UI: DevTools in the menu, Inspect Element and View Page Source in right-click menus, the DevTools port in the host popover and the block ID option. Off by default in the installed app; when unset, a task dev or debug build has it on. Takes effect at once in every window (the macOS menu bar item at the next start). When left out: unset: on in a task dev or debug build, off in an installed app. |
| `app:locale` | string | `"system"` | — | All | The language of AgentMux's own screens: "system" (the default) follows the operating system's language list, or a BCP 47 tag such as "ja", "pt-BR" or "zh-Hans". A language with no dictionary, or only part of one, shows English for what is missing. It does not change what agents reply in, and the hosted CLIs' own terminal text stays in their language. A change applies at once in the app; native menus and dialogs follow at the next launch. |
| `splash:disabled` | boolean | `false` | — | All | Suppress the startup splash screen entirely (no window is created). Read by agentmux-launcher BEFORE the host and backend exist, so a change applies at the NEXT launch, not the current one. Env AGENTMUX_SPLASH=0 / AGENTMUX_NO_SPLASH=1 override this for a single run. |

## Telemetry

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `telemetry:interval` | number | `1` | — | All | Seconds between samples of the system-info widget. |
| `telemetry:numpoints` | integer | `120` | 30 to 1024 | All | How many system-info widget samples are kept (30 to 1024). |

## Connections

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `conn:helper` | string | `"ask"` | `"ask"`, `"always"`, `"never"` | All | Installing AgentMux's helper on an SSH host: ask first (the default), always, or never. |

## Notifications

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `notify:sounds:enabled` | boolean | `true` | — | All | Master enable for notification sounds. |
| `notify:sounds:volume` | number | `0.6` | 0 to 1 | All | Notification sound volume, 0.0 (silent) to 1.0 (full). Default 0.6. |
| `notify:sounds:suppresswhenfocused` | boolean | `true` | — | All | Suppress a pane's sound when that pane is focused AND the OS window is in foreground (the user can already see the visual signal). |
| `notify:sound:agent.turn.complete` | boolean | `true` | — | All | Play a sound when an agent turn completes normally. |
| `notify:sound:agent.turn.error` | boolean | `true` | — | All | Play a sound when an agent turn ends with an error (errored, submit-timed-out). |
| `notify:sound:agent.turn.interrupted` | boolean | `true` | — | All | Play a sound when an agent turn is stopped or interrupted. |
| `notify:sound:agent.message.accepted` | boolean | `true` | — | All | Play a sound when the backend accepts a queued pending message. |
| `notify:sound:agent.message.rejected` | boolean | `true` | — | All | Play a sound when the backend rejects a queued pending message. |
| `notify:sound:agent.waiting.for.input` | boolean | `true` | — | All | Play a looping tone while an agent waits for you: a question, a tool permission, a browser hand-off or approval, an SSH consent or a widget install. Quiet while you're looking at that pane. |
| `notify:waiting:browser` | boolean | `true` | — | All | Include browser hand-offs and approvals in the waiting tone, tab flash and notification. |
| `notify:waiting:toast` | boolean | `true` | — | All | Show a toast that names the agent waiting on you, with a link to it. Independent of the waiting tone. |
| `notify:history` | boolean | `true` | — | All | Keep each toast in the notifications history (the bell in the status bar), on this computer, for 30 days. Turning it off keeps what is already there. |
| `notify:notices` | boolean | `true` | — | All | Look for things worth reviewing, such as Vault entries that have expired, and list them under To review in the notifications panel. |
| `notify:notices:toast` | boolean | `true` | — | All | Show one toast at start that says how many things there are to review, with a button that opens the list. |
| `notify:sound:agent.shutdown.pending` | boolean | `true` | — | All | Play the falling shutdown chime when something other than you asked to shut an agent down and you have 10 seconds to keep it running. |
| `notify:sounds:waiting:volume` | number | `0.25` | 0 to 1 | All | Independent gain for the waiting-for-input sound, 0.0 (silent) to 1.0. Layered below the shared master gain. Default 0.25. |
| `notify:os:enabled` | boolean | `true` | — | All | Master switch for OS desktop notifications (native toasts) from agents. |
| `notify:os:when` | string | `"unfocused"` | `"unfocused"`, `"always"`, `"never"` | All | When to show OS notifications. unfocused: only when no AgentMux window is focused (an agent needing input still alerts if you're looking at a different pane). always: unless you're looking at that pane. never: off. |
| `notify:os:inputwaiting` | boolean | `true` | — | All | Notify when an agent asks a question and waits for your answer ("&lt;agent&gt; has a question"). |
| `notify:os:turncompleted` | boolean | `true` | — | All | Notify when an agent's turn completes. |
| `notify:os:turncompleted:external` | boolean | `false` | — | All | Also notify when a turn you didn't start finishes: one another agent's message, a service notice, a scheduled run or a finished background task started. Off: such a turn ends quietly unless it needs you. |
| `notify:os:turnerrored` | boolean | `true` | — | All | Notify when an agent's turn ends with an error. |
| `notify:os:agentcrashed` | boolean | `true` | — | All | Notify when an agent stops unexpectedly (auth expired, usage limit, crash). User stops are never notified. |
| `notify:os:messageneedsreview` | boolean | `true` | — | All | Notify when an agent receives a message that needs your review before it acts (ESCALATE=required). The notification never contains the message. |
| `notify:os:cloudsignedout` | boolean | `true` | — | All | Notify once when this AgentMux is signed out of MuxBus and agents stop getting messages from other computers and GitHub. |
| `notify:os:accountunavailable` | boolean | `true` | — | All | Notify once per account when its agents hit a weekly usage limit or need you to sign in again. A session limit shows only in the Kanban and Fleet strip. The notification never names the account. |
| `notify:os:jobfailed` | boolean | `true` | — | All | Notify once when a job starts failing (one notification per incident, not per run). Further failures of the same job add to its Kanban task instead. |
| `notify:os:vaultexpiring` | boolean | `true` | — | All | Notify when a Vault entry's expiry date is 14 days away, 3 days away and on the day, once each. The notification names the entry by its label, never its value. |
| `notify:pause:until` | integer | `0` | — | All | Epoch milliseconds until which OS notifications are paused (set from the tray's Pause notifications menu). 0 = not paused. |
| `notify:pause:allowattention` | boolean | `false` | — | All | While paused, still notify when an agent needs your input or review. |
| `notify:quiethours` | string | `""` | — | All | Daily quiet hours for OS notifications, local time, as "HH:MM-HH:MM" (may span midnight, e.g. "22:00-08:00"). Behaves like a pause; notify:pause:allowattention applies. Empty = off. |
| `notify:taskbar:attention` | boolean | `true` | — | Windows | Badge the AgentMux taskbar button (and flash it once) while an agent needs you. Windows only for now. |
| `notify:os:summary` | boolean | `true` | — | All | Show what the agent is on as a small line under its notifications: its own status line when it is recent, else the Kanban task it holds. Left out when there is neither. |
| `notify:os:preview` | string | `"redacted"` | `"redacted"`, `"full"`, `"none"` | All | How much of an agent's question appears in the notification body. Credential/destructive keywords always replace the body with a generic message. |
| `notify:tooltones:enabled` | boolean | `true` | — | All | Play a subliminal synth tone for every agent tool call. |
| `notify:tooltones:volume` | number | `0.25` | 0 to 1 | All | Independent gain for tool-call tones, 0.0 (silent) to 1.0. Layered below the shared master gain — turning the master off silences both. Default 0.25. |
| `notify:tooltones:scope` | string | `"all"` | `"all"`, `"focused"` | All | Which panes play tool-call tones. 'all' (default) plays for every pane in every window; 'focused' plays only for the focused pane in the focused OS window. |
| `notify:tooltones:flash` | boolean | `true` | — | All | Pair every sound from a pane (tool-call tones and the turn/message event sounds) with a flash on the source pane's pill in its pane header (a brightened version of the pane's color) and a subtler one on its window tab, so a sound from a pane you can't see can be traced. One pulse per strike of the sound, timed to the audible sound, brighter for louder sounds. Follows each sound's own enable/scope/focus gates. It covers all sounds. |

## Voice input

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `voice:enabled` | boolean | `true` | — | All | Globally controls whether the per-pane microphone button is rendered. Default true (absent means enabled) — set false to fully hide the buttons across all panes. |
| `voice:engine` | string | `"groq"` | `"groq"`, `"whisper-local"`, `"webspeech"` | All | Speech-to-text engine. 'groq' (the default, and what an absent key means) sends captured audio to the hosted Groq Whisper backend; 'whisper-local' uses a local whisper.cpp binary; 'webspeech' uses the browser API, which only development builds support. |
| `voice:groqApiKey` | string | — | — | All | The Groq API key for the hosted Whisper backend (voice:engine = 'groq', the default), kept in the Vault: this names the entry as vault:&lt;entry id&gt;, chosen in Settings &gt; Recording. Read server-side only, never sent to the renderer. The AGENTMUX_GROQ_API_KEY env var takes precedence. |
| `voice:groqApiKeyMoved` | boolean | Unset | — | All | Set when AgentMux moved a Groq key that sat in settings.json as plain text into the Vault, so Settings &gt; Recording can say so once. Dismissing the notice removes it. When left out: unset until a key is moved. |
| `voice:whisperCliPath` | string | Unset | — | All | Path to a local whisper.cpp CLI binary (voice:engine = 'whisper-local'). Env override: AGENTMUX_WHISPER_CLI. When left out: unset. |
| `voice:whisperModel` | string | `"base.en"` | — | All | GGML model name to auto-download on first use for the local whisper.cpp backend (default 'base.en'). Ignored when voice:whisperModelPath is set. Env override: AGENTMUX_WHISPER_MODEL. |
| `voice:whisperModelPath` | string | Unset | — | All | Explicit path to a GGML model file for the local whisper.cpp backend, skipping the auto-download. Env override: AGENTMUX_WHISPER_MODEL. When left out: explicit override; skips auto-download. |
| `voice:sendEnabled` | boolean | `true` | — | All | Saying the send phrase (voice:sendPhrase) at the end of a dictation sends the message in an agent pane, as Enter would. Default true (absent means on); set false to keep those words as text. |
| `voice:sendPhrase` | string | `"send it"` | — | All | The words that send the message when they end a dictation, after a full stop or on their own: not in the middle of a sentence. Case and punctuation do not matter. The words are taken out of the text. |
| `voice:inputDeviceId` | string | Unset | — | All | Preferred microphone input device (from navigator.mediaDevices.enumerateDevices). Absent or 'default' means the OS default input. When left out: absent means the OS default input. |

## Attachments

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `attachments:enabled` | boolean | `true` | — | All | Paste or drop files (images and any other kind) into the agent composer as attachments, shown as tiles above the text. When false, pasted and dropped files are copied into the working folder. |
| `attachments:maxfiles` | integer | `128` | 1 or more | All | Most images one message can carry. Default 128. |
| `attachments:maxtotalmb` | number | `1024` | more than 0 | All | Most megabytes of images (original sizes) one message can carry. Default 1024 (1 GB). |
| `attachments:sendmaxedge` | integer | `2000` | 256 to 8000 | All | Long edge, in pixels, of the copy of each image the agent receives. Default 2000, the most Claude accepts once a request has more than 20 images. |
| `attachments:claudeinlinemax` | integer | `20` | 0 to 100 | All | Images Claude receives inline in one message; the rest are listed by path for it to open. 0 sends paths only. Default 20. |
| `attachments:claudesessioninlinemb` | number | `50` | 0 or more | All | Megabytes of inline images (base64) one Claude session may receive; after that images go by path only. Bounds the size of Claude Code's own transcript. Default 50. |
| `attachments:retentiondays` | number | `30` | more than 0 | All | How long a file you attached but never sent is kept: 7 days, or this many days if fewer. A file you sent is not removed by age. |

## Agents

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `term:agentmaxruntimehours` | number | `0` | 0 or more | All | Maximum wall-clock runtime (hours) before the watchdog kills an agent pane. 0 (default) disables the limit. |
| `term:agentidletimeoutmins` | number | `0` | 0 or more | All | Minutes of PTY silence before the watchdog kills an idle agent pane. 0 (default) disables the limit. |
| `agent:inputhistory:max` | integer | `10000` | 0 or more | All | How many messages you sent each agent are kept for ArrowUp and Ctrl+R in its composer, newest first. Default 10000; 0 keeps none from now on (what is kept stays until cleared with Ctrl+R's Clear history). Kept on this computer only. |
| `agent:turnscopedtail` | boolean | `true` | — | All | Agent panes keep only the turn in flight (plus anything still running) always mounted; older messages are virtualized. When false, the last 50 messages stay mounted. Takes effect when a pane is next opened. |
| `agent:livefeed` | boolean | `true` | — | All | Agent panes keep the turn in flight plus about 1 MB of finished turns (and at most agent:livefeedturns turns, if set); older turns roll off into the History tab, which follows the conversation, so long conversations don't slow the pane down. Applies to Claude, Codex, Kimi and Gemini agents (not ACP). Set false to keep every turn in the pane and page older ones in by scrolling up. Takes effect when a pane is next opened. |
| `agent:livefeedturns` | integer | Unset | 1 or more | All | Optional cap on how many finished turns an agent pane keeps before older ones roll off into the History tab (with agent:livefeed on). Unset: no turn limit; the pane keeps about 1 MB of finished turns. Takes effect when a pane is next opened. When left out: unset: no turn limit. |
| `agent:previewskidnotches` | integer | `2` | 0 to 10 | All | How many wheel notches a tool preview or other capped box in an agent pane absorbs at its top or bottom edge, once the wheel has scrolled it there, before the scroll passes to the pane, so the end of a preview is felt and not overshot. A box the wheel only passes over hands the scroll straight on. 0 passes the scroll on at once, with no edge line. A change applies to open panes. |
| `agent:toolrowlineheight` | number | `1.25` | 1 to 2 | All | The line height of the tool-call rows in an agent pane, as a multiple of the row's text size: 1 is the tightest, 2 the roomiest. It follows the pane font and the zoom. A change applies to open panes. |
| `agent:container_memory` | string or integer | `"auto"` | — | All | The memory limit, in MB, of every container agent that has none of its own: a number, 0 for no limit, or "auto" (half of what Docker has, at least 2 GB, never more than Docker has). A change reaches running containers the next time their agent starts a turn, without restarting them. |
| `agent:container_cpus` | string or number | `"auto"` | — | All | The CPU limit, in CPUs, of every container agent that has none of its own: a number (fractions allowed), 0 for no limit, or "auto" (all but a quarter of the CPUs Docker has, at least one). A change reaches running containers the next time their agent starts a turn, without restarting them. |
| `agent:view` | string or object | `"full"` | `full`, `standard`, `replies`, or an object (see the description) | All | What agent panes show: a preset name (full, standard or replies) or an object with the five switches. A view only changes what the pane lists; the rows, the history, search, copy and the agent's context stay complete. A pane can have its own view (View menu in the pane); one without follows this setting. Default: full. |
| `markdown:streamtailinplace` | boolean | `true` | — | All | While a message streams, update the still-open last block's text in place instead of rebuilding that block on every update (a growing code block, paragraph, list item or table cell). Set false to restore rebuilding it each time. Takes effect when a message is next rendered. |
| `agent:retryonreconnect` | boolean | `true` | — | All | When an agent's turn failed because its model API couldn't be reached, retry it once by itself when the API answers again, if no tool ran in it, you started it, and you haven't typed in that pane since. Set false to only offer a Retry button. |
| `agent:compactat` | integer | `600000` | 0 or more | All | The context size, in tokens, at which Claude agents compact automatically. AgentMux writes Claude Code's autoCompactWindow (this plus 33,000, between 100,000 and 1,000,000) into each Claude config dir it prepares, unless a person set their own value there; it takes effect when each agent next starts. 0 leaves Claude Code's own point, about 967,000 on a 1M window. |
| `agent:rawsessionidledays` | integer | `7` | 1 to 30 | All | How many days an agent's newest Claude session may go unused, with nothing running it, before AgentMux ends it: it checks that the history it keeps holds everything in the session's files, keeps whatever it lacks, and removes the files by session id. The agent then continues from its history in a new session. A shorter limit removes the files sooner; the most it accepts is 30. A stop, a restart or a quit does not end a session. |
| `agents:retire:auto` | boolean | `false` | — | All | Let AgentMux propose lost agents for retirement by rule: idle 14 days with no seat, 30 days with one, or a finished worker stopped 7 days. A proposal is a 24 hour countdown that anyone can stop with Keep; at its end the agent is stopped, archived and hidden from the lists, and Restore brings it back. Nothing is deleted. Off by default; an agent asked for by a leader or the person is retired the same way whatever this says. |
| `dreams:enabled` | boolean | `false` | — | All | Let Dreams run: a queued dream reads one agent's memory notes and asks a model to tidy them (merge duplicates, drop stale notes). Off by default; while off nothing is sent to a model and queued dreams wait. A finished dream waits in the Mind pane until you apply it. With a key for the private cloud route in the Vault that changes: a second model checks each dream, and one that passes both checks is applied on its own, unless dreams:mode says otherwise. A dream that was applied can be undone. |
| `dreams:model` | string | `"claude-sonnet-5-5"` | — | All | The model a Dreams pass runs on. It runs on the sign-in of the agent whose memory it reads. |
| `dreams:maxtokens` | integer | `120000` | — | All | The most tokens one Dreams pass reads. The prompt is counted at the measured rate of memory text; notes that do not fit are left out of the pass, and its entry in the Mind pane says which. |
| `dreams:mode` | string | `""` | `""`, `"off"`, `"review"`, `"autonomous"` | All | Have a Dreams pass checked by a second model from another maker. "off": no second check, a pass waits for you. "review": the checker's verdicts are shown and a pass still waits for you to apply it. "autonomous": a pass that passes both checks is applied on its own, and any pass can be undone. Empty, not chosen: autonomous where a second model can check a pass, and off where none can. |
| `dreams:route` | string | `"cli"` | `"cli"`, `"bedrock"` | All | Where a Dreams pass's model call goes. "cli": the sign-in of the agent whose memory it reads. "bedrock": AgentMux's private cloud route. |
| `dreams:history` | boolean | `false` | — | All | Let Dreams also read an agent's finished conversations and write what they show (decisions, outcomes, open questions, facts) into a separate history layer, never into the memory notes. Needs Dreams on and AgentMux's private cloud route; the conversation text is sent only to that route, with secrets removed. Off by default. |
| `dreams:reviewfirst` | list of strings | `[]` | — | All | Agents whose Dreams passes wait for you even when Dreams apply on their own (the mode above): each of these agents' passes runs both checks and then waits with the checker's verdicts shown. List an agent by its id; it is set in Dreams, under how a dream is applied. Empty: none. |
| `dreams:groups` | list of objects | `[]` | — | All | Which agents the automatic Dreams (the nightly pass and the pass after a compaction) cover. Each group is an object with an id, a name, a selector (include and exclude lists of clauses), proposers and checkers (lists of runners), a mode and an order; a clause names agent ids, a provider, a model (a leading ! means not), a seat word, a runtime (native or container), a host, a privacy level (private, trusted, limited), or all. The proposers and checkers are the runners the group's passes use, in the order they are tried; each is a harness, a route or a connected assistant, with a model and a credential, and a group with none keeps the pass's own runner. A harness runner is called only as a proposer, and only the Claude harness on the agent's own sign-in; any other is recorded as skipped. mode is autonomous, review or wait. order is fixed or quota, and only fixed is used today: runners are tried in the listed order. An agent goes to the group that names it most closely (ids, then any other clause, then all), and to the one listed first on a tie. Empty: every agent dreams. A dream you queue yourself is not held back by who the groups cover, but it runs on its group's runners. |
| `dreams:assistantmaxpasses` | integer | Unset | 0 or more | All | The most Dreams passes one connected assistant is offered in 24 hours. Unset: no limit. A pass past a limit goes to the next runner of the group. 0 offers none. When left out: unset means no limit. |
| `dreams:never` | list of strings | `[]` | — | All | Agents, by id, that never dream on their own, whatever the groups say. |
| `pollination:enabled` | boolean | `false` | — | All | Let agents offer a note to the agent whose area it matches, and let that agent keep, merge or decline it in its next Dreams pass. A kept note is written by AgentMux under a line saying which agent reported it and that this agent has not checked it, and it is never passed on again. Nothing is deleted from the agent that offered it. Needs Dreams on. Off by default. |
| `debug:attach:enabled` | boolean | `true` | — | All | Let agents attach, read-only, to this AgentMux with the Debug tool and read its timings, re-run counts, stalls and process load while you work (numbers only; a chip in the status bar shows each attach and ends it). Turn it off to refuse every attach and end the ones running; once off, only you can turn it on again. On by default. |
| `debug:attach:blocked` | list of strings | `[]` | — | All | Agents that may not attach with the Debug tool, by id; the rest may, while debug:attach:enabled is on. An attach this agent holds ends at once. Only you can change this list. Empty: none. |
| `dreams:lessons` | boolean | `false` | — | All | Let Dreams turn what the history layer found into lessons for an agent's memory notes: a nightly pass reads the few messages the history entries stand on and proposes a note only for something that recurred, a mistake not to repeat or a standing preference you stated. It can only add a note or rewrite one, and it goes through the same checks as any dream. Needs Dreams and history dreaming on and the private cloud route available (AgentMux Cloud connected); the text is sent only to that route, with secrets removed, whichever route the notes' own dreams use. Off by default. |
| `dreams:checkmodel` | string | `"openai.gpt-oss-120b-1:0"` | — | All | The model that checks a Dreams pass, on the private cloud route. It must be from another maker than the model that proposed the pass, or the pass is held. |
| `history:sessionfilesweep` | boolean | `true` | — | All | Remove the files of an agent's ended Claude sessions (it moved to another session, or its newest session went unused for agent:rawsessionidledays) once the history AgentMux keeps is proved to hold what they hold. On unless you turn it off; a session whose files the history does not provably hold is left alone. |
| `history:sessionfilereport` | boolean | `false` | — | All | Write a table beside the history store that lists the Claude session files no segment log names, with each one's size and age and why it can or cannot be removed, and log the totals. It removes nothing and changes nothing. |
| `history:compactmigrate` | boolean | `true` | — | All | Rewrite each agent's saved conversation into its compact form in the background (the streaming fragments are removed; every other line is kept byte for byte), one file at a time, never editing the old file in place. On unless you turn it off; a conversation that fails a check is left as it was. |
| `history:compactmigratedryrun` | boolean | `false` | — | All | Run the compact-form rewrite as a check only: read every agent's saved conversation, plan and verify the result, write nothing, and log counts. Runs without history:compactmigrate. |
| `cli:usepath` | list of strings | `[]` | — | All | Agent CLIs to run from your own copy on PATH instead of the one AgentMux installs and pins, by provider id (for example goose). Off for every CLI by default: AgentMux runs only its own copy and never touches yours. Set it from a harness's row in Toolchain (Use my own installed harness). |
| `agent:subagentmodel` | string | `"sonnet"` | — | All | The model Claude agents' general-purpose sub-agents run on: sonnet, haiku, opus, a model ID, or inherit to leave Claude Code's own (the agent's model). AgentMux sets CLAUDE_CODE_SUBAGENT_MODEL when an agent starts, so a sub-agent that names its own model, or a model the agent passes per call, still wins. A pane's block meta agent:subagentmodel overrides it for that agent. |
| `agent:exploremodel` | string | `"haiku"` | — | All | The model Claude agents' Explore sub-agents run on: haiku, sonnet, opus, a model ID, or inherit to remove AgentMux's Explore definition and leave Claude Code's built-in (the agent's model). AgentMux writes a user-level Explore agent into each Claude config dir it prepares, unless a person wrote one there. It takes effect when each agent next starts. |
| `agent:compacthints` | boolean | `true` | — | All | At the end of a turn whose context is at least agent:compacthintat tokens, give the agent one [AgentMux] note suggesting it compact itself (Agents compact, with what to keep) if its next work continues the task. Once per crossing: again only after the context has dropped below 250,000 tokens. Set false to turn the notes off. |
| `agent:usagenoticeat` | integer | `75` | 0 to 100 | All | The percent of an account's usage window (the 5-hour or the weekly one, as Claude Code reports it with every request) from which the leaders of the agents on that account get one [AgentMux] note, once per window. The note is held for the leader's next turn and never starts one. 0 turns it off. Identity accounts shows the same figures any time. |
| `agent:usagenoticehighat` | integer | `90` | 0 to 100 | All | The percent of an account's usage window from which the leaders of its agents get a second, stronger note (agent:usagenoticeat is the first), once per window. 0 turns it off. |
| `agent:freshhintat` | integer | `150000` | 0 or more | All | The context size, in tokens, from which a turn that finished a Kanban task (Tasks complete or submit) gets the agent:compacthints note suggesting a fresh session (Agents fresh, with a handoff) if its next work is unrelated. |
| `agent:compacthintat` | integer | `400000` | 0 or more | All | The context size, in tokens, from which the agent:compacthints note suggests compacting. Keep it below agent:compactat, so the agent can compact at the end of a turn before Claude Code compacts on its own mid-task. |
| `agent:compactbackstopat` | integer | `600000` | 0 or more | All | The context size, in tokens, over which AgentMux compacts a container agent itself, between turns, when the agent has not acted on the agent:compacthints note: at the head of the container's queue, ahead of the messages waiting. Two tries; if the context is still over after them, the agent's pane shows a warning and its leader is told. 0 turns it off. A route agent has its own limit, from its model's budget. |
| `agent:overlapnotes` | boolean | `true` | — | All | When an agent edits a file another agent on this computer has uncommitted or edited in the last two hours (same repository and path, in any clone), AgentMux sends the editing agent a short [AgentMux] note naming the other agent, so it can message them first. Rate-limited: one note per other agent and file every two hours, three per agent per ten minutes. Set false to turn the notes off. |
| `agent:mcpselfheal` | boolean | `true` | — | All | When an agent's AgentMux MCP server (its AgentMux tools) doesn't connect, AgentMux reconnects it twice, then restarts the agent once without the shell prefix (the conversation continues), and otherwise tells the agent and shows it in the pane. Set false to only show and tell, with no automatic repair. |
| `agent:outdatedidsnotice` | boolean | `true` | — | All | Tell you once, at startup, when some agents have an id an older build chained (loap-loap-2), pointing to Settings › Agents, where they can be updated. Turned off when the notice is dismissed. |
| `agent:maystartagents` | boolean | `false` | — | All | Let agents start other agents (workers, or a new agent in My Agents) without showing you a notice first. Off by default: the first time an agent starts one, its pane shows a card with a 30 second countdown that goes ahead on its own, with Stop it, Start now and Always allow this agent. Turn this on to skip the card for every agent. |
| `agent:floatbrowsers` | boolean | `false` | — | All | Open every browser an agent opens in a floating window of its own, when the agent does not say where it goes. Off by default: an agent's first browser opens in a pane below its own, and later ones are tabs of it. An agent that asks for floating: false, a split or a place keeps its choice; at most 4 floating panes per agent, then the next one opens docked. |
| `browser:signintestmode` | boolean | `false` | — | All | Sign-in test mode. Off by default. On, an agent's Log in opens its sign-in page in an AgentMux browser pane that agent owns, instead of your own browser, so the agent can sign in with nobody present. Meant for test accounts on a computer you test on. |
| `browser:signintestdrivers` | list of strings | `[]` | — | All | Agents allowed to drive a sign-in test mode pane without asking you, by agent id. Empty by default. A listed agent that takes control of a pane test mode opened is not asked; every other pane still asks, and the pane keeps the profile of the agent that opened it. Has no effect while sign-in test mode is off. |
| `agent:accountfailover` | boolean | `true` | — | All | On by default; set false to turn it off. When an agent hits its usage limit, AgentMux moves it, after its turn, to another signed-in account of the same provider that has quota, and tells the agent and its lead in one note. It never picks a signed-out account or one marked "never fail over to this" (right-click an account in Connectors). |
| `agent:transcriptframes` | boolean | `true` | — | All | On by default; set false to turn it off. Compress the finished parts of agent transcripts in the global transcript store, 1 MiB at a time (about 6x smaller). Only parts at least 8 MiB from a transcript's end and received over a day ago; nothing a reader sees changes. Waits while an AgentMux build that can't read compressed history runs on this machine. |
| `agent:transcriptdeltas` | boolean | `true` | — | All | With agent:transcriptframes on, also store each streamed reply's text once instead of once per streaming line (about 11% smaller again). Off: compression alone. |
| `agent:askquestiontimeoutms` | integer | `30000` | 1000 or more | All | How long an AskUserQuestion panel waits for a human before auto-selecting the recommended option(s) and submitting, in milliseconds. Default 30000 (30s). |
| `message:refuse_bare_acks` | boolean | `true` | — | All | Refuse a message that is only an acknowledgement ("ok", "thanks", "on it") to an agent that wrote to the sender in the last 30 minutes, since every message starts a turn that reads the recipient's whole context. |
| `message:exchange_limit_max` | integer | `12` | — | All | The most messages that ask for an answer two agents may send each other in the window, with no person's message, Kanban action or leader's message in between; the next one is refused and both leaders are told. 0 turns the limit off. |
| `message:exchange_limit_window_minutes` | integer | `15` | — | All | The window, in minutes, for message:exchange_limit_max. |
| `agents:always_available` | any | `true` | — | All | Closing an agent's pane does not stop the agent: it keeps running and can still be messaged, until the idle and cap limits stop it. Off by false, "false", "off", "no", "0" or 0. |
| `agent:climessaging` | boolean | `false` | — | All | Leave the Claude CLI's own cross-session messaging on for Claude agents. Off, agents message each other through AgentMux only. |
| `agent:claudeaiconnectors` | boolean | `false` | — | All | Load the signed-in claude.ai account's connectors (Gmail, Calendar, Drive, Docs) into Claude agents. Off, agents use AgentMux's own Google tools, which the person turns on per agent in Connectors. Takes effect at an agent's next launch. |
| `agents:quietminutes` | number | `15` | 0 or more | All | Minutes an agent that owes work (it holds a claimed task, or is a worker that has not reported to its leader) may do nothing between turns before it is nudged once and, five minutes after, the agents that watch it (its lead, the filer of its task) are told. 0 turns the quiet watch off. |
| `agents:quietrunningminutes` | number | `30` | 0 or more | All | Minutes a turn that is still running may write nothing before the agents that watch it are told (a long build can write nothing for a while and be healthy, so this is longer than the time between turns). |
| `agents:quietescalateminutes` | number | `5` | 0 or more | All | Minutes after a quiet agent was nudged (or, for a running turn, after its quiet time) before the agents that watch it are told. |
| `jekt:cold_hold_minutes` | number | `55` | 0 or more | All | Minutes of quiet after which an agent's session counts as cold: a message that can wait is then held until the agent is next active, so it does not start a turn that pays for the whole context again. 0 turns the hold off. |
| `agent:belownormalpriority` | boolean | `true` | — | All | Run agents' process trees at below-normal CPU priority, so their builds and tests yield to AgentMux and your foreground apps. |
| `agent:hostcredentialcheck` | boolean | `true` | — | All | Refuse an agent's credential when it is used by a process outside that agent's own processes. |
| `agent:jobmemorylimitgb` | number | `-1` | -1 or more | Windows, Linux | The most memory, in GB, that one agent's processes may use together (Windows and Linux only; not macOS). Past it, the agent's own processes are refused memory or ended, so a runaway build cannot take the whole machine. -1 (automatic): 30% of what the machine can commit (RAM plus swap, or page file), at least 8 GB. 0 turns the limit off. Applies from an agent's next start. |
| `fleet:quota_mode` | string | `"off"` | — | All | While "tight" (any case, spaces ignored), a routine message to an idle agent is held and an unnamed task claim takes only tasks at or above fleet:quota_min_priority. Anything else is off. |
| `fleet:quota_min_priority` | integer | `1` | — | All | The lowest task priority an unnamed claim takes while fleet:quota_mode is "tight". |
| `agent:stopkeepsbackground` | boolean | `true` | — | All | Stopping an agent keeps what it runs in the background (a server, a build) running when the caller does not say. |
| `agents:idle_stop_minutes` | number | `60` | 0 or more | All | Minutes an agent that is in no pane may sit idle before it is stopped (a message starts it again). 0 never stops it. |
| `agents:max_running` | integer | `24` | 0 or more | All | The most agent processes running at once. Over it, the agent idle longest with no pane is stopped to make room, or the start is refused. 0 means no cap. |
| `agents:commit_limit_pct` | number | `85` | 0 to 100 | Windows | Windows only: memory commit, as a percent of the limit, above which the agent idle longest with no pane is stopped to make room. 0 turns the check off. |
| `agents:defaultruntime` | string | `"container"` | — | All | Where a new agent runs when nothing else says: container, or native (host also means native). Applies to agents created after the change. |
| `turn_gate` | string | `"shadow"` | `"off"`, `"shadow"`, `"enforce"` | All | What AgentMux does when an agent that a message it could not prove reached (a message marked ESCALATE=required) calls a dangerous operation before the person has spoken in its pane: shadow only counts the call, enforce refuses it, off does nothing. |
| `agents:start_per_minute` | integer | `5` | 0 or more | All | The most agents one sender (an agent, a job) may start in a minute; a start over it is refused. 0 turns the limit off. |
| `model:agent_spend_cap_usd` | number or string | `50` | — | All | The most one agent may spend through a model route in a UTC day, when it has no cap of its own (Spend cap… in My Agents sets one). When it is reached the agent's requests stop until the day ends or the cap is raised. Dollars a day. A value of 0, "none", "unlimited" or "off" is no cap; a negative or non-numeric value is ignored and the default applies. |
| `model:spend_cap_usd:openrouter` | number or string | `500` | — | All | The most all agents together may spend through the OpenRouter model route in a UTC day. When it is reached every agent on the route stops until the day ends or the cap is raised. Dollars a day. A value of 0, "none", "unlimited" or "off" is no cap; a negative or non-numeric value is ignored and the default applies. |
| `model:spend_cap_usd:anthropic` | number or string | `500` | — | All | The most all agents together may spend through Anthropic API keys (the accounts under Connectors ▸ Accounts) in a UTC day. When it is reached every agent on a key account stops until the day ends or the cap is raised. Dollars a day. A value of 0, "none", "unlimited" or "off" is no cap; a negative or non-numeric value is ignored and the default applies. |
| `model:spend_cap_usd:bedrock` | number or string | `500` | — | All | The most all agents together may spend through the Bedrock model route in a UTC day. When it is reached every agent on the route stops until the day ends or the cap is raised. Dollars a day. A value of 0, "none", "unlimited" or "off" is no cap; a negative or non-numeric value is ignored and the default applies. |
| `memory:share_with_limited` | list of strings | `[]` | — | All | The ids of the Global Memory entries you marked to share with limited providers: an agent on a limited route or harness gets these and the entries AgentMux ships, and no other entry. Set it with the switch on each entry in Global Memory. |
| `privacy:private_task_kinds` | list of strings | `["vault","signin","jekt-trust"]` | — | All | The task kinds you treat as private. When a task of one of these kinds is filed for an agent on a limited provider or route, the one who filed it gets a notice that the provider receives what the agent reads for it. The task is filed either way, and its text is not scanned. An empty list turns this notice off. |
| `model:privacy:openrouter` | string | `"limited"` | `"private"`, `"trusted"`, `"limited"` | All | How far the OpenRouter model route (it passes a request on to the model's host) is trusted with your material: private keeps the material on an account or machine you own; trusted is a vendor you chose to give your work to; limited is a provider you trust less, and its agents get only the Global Memory entries marked for limited providers. An agent takes the lower of its provider's and its route's level, and a change applies at the agent's next start. This narrows what AgentMux puts in an agent's context; it is not a sandbox and does not stop an agent reading files in its working folder. |
| `model:privacy:anthropic` | string | `"trusted"` | `"private"`, `"trusted"`, `"limited"` | All | How far the Anthropic API-key model route is trusted with your material: private keeps the material on an account or machine you own; trusted is a vendor you chose to give your work to; limited is a provider you trust less, and its agents get only the Global Memory entries marked for limited providers. An agent takes the lower of its provider's and its route's level, and a change applies at the agent's next start. This narrows what AgentMux puts in an agent's context; it is not a sandbox and does not stop an agent reading files in its working folder. |
| `model:privacy:bedrock` | string | `"private"` | `"private"`, `"trusted"`, `"limited"` | All | How far the Bedrock model route (your own cloud account) is trusted with your material: private keeps the material on an account or machine you own; trusted is a vendor you chose to give your work to; limited is a provider you trust less, and its agents get only the Global Memory entries marked for limited providers. An agent takes the lower of its provider's and its route's level, and a change applies at the agent's next start. This narrows what AgentMux puts in an agent's context; it is not a sandbox and does not stop an agent reading files in its working folder. |
| `model:privacy:own` | string | `"private"` | `"private"`, `"trusted"`, `"limited"` | All | How far the own-endpoint model route (a model server you run) is trusted with your material: private keeps the material on an account or machine you own; trusted is a vendor you chose to give your work to; limited is a provider you trust less, and its agents get only the Global Memory entries marked for limited providers. An agent takes the lower of its provider's and its route's level, and a change applies at the agent's next start. This narrows what AgentMux puts in an agent's context; it is not a sandbox and does not stop an agent reading files in its working folder. |
| `provider:privacy:claude` | string | `"trusted"` | `"private"`, `"trusted"`, `"limited"` | All | How far the Claude harness is trusted with your material: private keeps the material on an account or machine you own; trusted is a vendor you chose to give your work to; limited is a provider you trust less, and its agents get only the Global Memory entries marked for limited providers. An agent takes the lower of its provider's and its route's level, and a change applies at the agent's next start. This narrows what AgentMux puts in an agent's context; it is not a sandbox and does not stop an agent reading files in its working folder. |
| `provider:privacy:codex` | string | `"trusted"` | `"private"`, `"trusted"`, `"limited"` | All | How far the Codex harness is trusted with your material: private keeps the material on an account or machine you own; trusted is a vendor you chose to give your work to; limited is a provider you trust less, and its agents get only the Global Memory entries marked for limited providers. An agent takes the lower of its provider's and its route's level, and a change applies at the agent's next start. This narrows what AgentMux puts in an agent's context; it is not a sandbox and does not stop an agent reading files in its working folder. |
| `provider:privacy:gemini` | string | `"limited"` | `"private"`, `"trusted"`, `"limited"` | All | How far the Gemini harness is trusted with your material: private keeps the material on an account or machine you own; trusted is a vendor you chose to give your work to; limited is a provider you trust less, and its agents get only the Global Memory entries marked for limited providers. An agent takes the lower of its provider's and its route's level, and a change applies at the agent's next start. This narrows what AgentMux puts in an agent's context; it is not a sandbox and does not stop an agent reading files in its working folder. |
| `provider:privacy:agy` | string | `"limited"` | `"private"`, `"trusted"`, `"limited"` | All | How far the Antigravity harness is trusted with your material: private keeps the material on an account or machine you own; trusted is a vendor you chose to give your work to; limited is a provider you trust less, and its agents get only the Global Memory entries marked for limited providers. An agent takes the lower of its provider's and its route's level, and a change applies at the agent's next start. This narrows what AgentMux puts in an agent's context; it is not a sandbox and does not stop an agent reading files in its working folder. |
| `agy:vertex:monthly_cap_usd` | number | `150` | 0 or more | All | Local monthly estimate cap for billed Antigravity Vertex prompts, applied per Google Cloud project and UTC month. |
| `agy:vertex:owner_confirmed` | boolean | `false` | — | All | Whether the person confirmed the connected Vertex project for local billing guardrails. |
| `agy:vertex:confirmed_project` | string or array | Unset | — | All | The Google Cloud project IDs the person confirmed for local billing guardrails: a list, or a single ID. |
| `agy:vertex:project` | string | Unset | — | All | The Google Cloud project ID connected to the running Antigravity Vertex account. When left out: unset until a Vertex account is connected. |
| `agy:vertex:service_account` | string | Unset | — | All | The service account (authentication principal) of the connected Antigravity Vertex account, not the project's billing owner. When left out: unset until a Vertex account is connected. |
| `provider:privacy:grok` | string | `"limited"` | `"private"`, `"trusted"`, `"limited"` | All | How far the Grok harness is trusted with your material: private keeps the material on an account or machine you own; trusted is a vendor you chose to give your work to; limited is a provider you trust less, and its agents get only the Global Memory entries marked for limited providers. An agent takes the lower of its provider's and its route's level, and a change applies at the agent's next start. This narrows what AgentMux puts in an agent's context; it is not a sandbox and does not stop an agent reading files in its working folder. |
| `provider:privacy:muse` | string | `"limited"` | `"private"`, `"trusted"`, `"limited"` | All | How far the Muse harness is trusted with your material: private keeps the material on an account or machine you own; trusted is a vendor you chose to give your work to; limited is a provider you trust less, and its agents get only the Global Memory entries marked for limited providers. An agent takes the lower of its provider's and its route's level, and a change applies at the agent's next start. This narrows what AgentMux puts in an agent's context; it is not a sandbox and does not stop an agent reading files in its working folder. |
| `provider:privacy:dsh` | string | `"limited"` | `"private"`, `"trusted"`, `"limited"` | All | How far the DeepSeek Harness is trusted with your material: private keeps the material on an account or machine you own; trusted is a vendor you chose to give your work to; limited is a provider you trust less, and its agents get only the Global Memory entries marked for limited providers. An agent takes the lower of its provider's and its route's level, and a change applies at the agent's next start. This narrows what AgentMux puts in an agent's context; it is not a sandbox and does not stop an agent reading files in its working folder. |
| `provider:privacy:copilot` | string | `"limited"` | `"private"`, `"trusted"`, `"limited"` | All | How far the Copilot harness is trusted with your material: private keeps the material on an account or machine you own; trusted is a vendor you chose to give your work to; limited is a provider you trust less, and its agents get only the Global Memory entries marked for limited providers. An agent takes the lower of its provider's and its route's level, and a change applies at the agent's next start. This narrows what AgentMux puts in an agent's context; it is not a sandbox and does not stop an agent reading files in its working folder. |
| `provider:privacy:pi` | string | `"limited"` | `"private"`, `"trusted"`, `"limited"` | All | How far the Pi harness is trusted with your material when it runs without a model route (on a route it takes the route's level unless you set one here): private keeps the material on an account or machine you own; trusted is a vendor you chose to give your work to; limited is a provider you trust less, and its agents get only the Global Memory entries marked for limited providers. An agent takes the lower of its provider's and its route's level, and a change applies at the agent's next start. This narrows what AgentMux puts in an agent's context; it is not a sandbox and does not stop an agent reading files in its working folder. |
| `provider:privacy:opencode` | string | `"limited"` | `"private"`, `"trusted"`, `"limited"` | All | How far the OpenCode harness is trusted with your material when it runs without a model route (on a route it takes the route's level unless you set one here): private keeps the material on an account or machine you own; trusted is a vendor you chose to give your work to; limited is a provider you trust less, and its agents get only the Global Memory entries marked for limited providers. An agent takes the lower of its provider's and its route's level, and a change applies at the agent's next start. This narrows what AgentMux puts in an agent's context; it is not a sandbox and does not stop an agent reading files in its working folder. |
| `provider:privacy:hermes` | string | `"limited"` | `"private"`, `"trusted"`, `"limited"` | All | How far the Hermes harness is trusted with your material when it runs without a model route (on a route it takes the route's level unless you set one here): private keeps the material on an account or machine you own; trusted is a vendor you chose to give your work to; limited is a provider you trust less, and its agents get only the Global Memory entries marked for limited providers. An agent takes the lower of its provider's and its route's level, and a change applies at the agent's next start. This narrows what AgentMux puts in an agent's context; it is not a sandbox and does not stop an agent reading files in its working folder. |
| `model:bedrock_region` | string | `"us-east-1"` | — | All | The AWS region the Bedrock model route sends its requests to, such as us-east-1 or eu-west-1. A value that is not a region's name is ignored and the default applies. It must be a region that serves the models the route lists. |
| `model:bedrock_profile` | string | `"global"` | `"global"`, `"us"` | All | The cross-region inference profile the Bedrock model route asks for: global (any commercial region, no premium) or us (US regions only, about 10 percent more per token, for people who need their requests to stay in the US). Anything else is read as global. |

## Fleet supervisor

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `supervisor:enabled` | boolean | `false` | — | All | The Fleet Supervisor's master switch. While off, nothing is judged or continued, a pane can't be set to Steady or Drive, and a mode set earlier is not read. |
| `supervisor:steady:continuations` | integer | `5` | 1 to 100 | All | Steady: how many continuations in a row the Supervisor sends before it stops and hands the agent back to you. Takes effect at the next decision. |
| `supervisor:steady:minutes` | integer | `0` | 0 to 1440 | All | Steady: stop after this many minutes from a run's first continuation. 0 is no time cap. |
| `supervisor:drive:continuations` | integer | `15` | 1 to 100 | All | Drive: how many continuations in a row the Supervisor sends before it stops and hands the agent back to you. Takes effect at the next decision. |
| `supervisor:drive:minutes` | integer | `120` | 0 to 1440 | All | Drive: stop after this many minutes from a run's first continuation. 0 is no time cap. |
| `supervisor:noprogress` | integer | `2` | 1 to 10 | All | Stop after this many continued turns in a row that used no tool, in either mode. |
| `supervisor:quiet` | integer | `10` | 0 to 1440 | All | Minutes an agent has been quiet after a turn before the Supervisor judges it. Most agents get their next message within minutes, so a turn's end is not judged at once: any new turn cancels the look. A question asked with the question tool pauses at once. 0 judges at the turn's end. |
| `supervisor:initiatives:quiet` | integer | `60` | 0 to 1440 | All | Minutes an agent with an initiative is idle before the Supervisor looks at it and, when an initiative has slipped, reminds it. The wait then doubles up to 4 hours until the agent runs again. 0 looks only when a turn ends. |
| `supervisor:initiatives:busy` | integer | `180` | 0 to 1440 | All | Minutes without a look after which an agent that keeps working gets one at its next turn's end. 0 turns this off. |
| `supervisor:cooldown` | integer | `30` | 0 to 600 | All | The least seconds between a turn's end and its judgement, doubled after each continuation, for when supervisor:quiet is shorter than this. 0 adds no wait of its own. |
| `supervisor:hourly` | integer | `60` | 0 to 1000 | All | The most judge calls and continuations the Supervisor makes across all panes in a rolling hour (a continued turn takes two). At the cap it stops judging and continuing until the hour rolls. 0 is no cap. |
| `supervisor:daily` | integer | `2000` | 0 to 100000 | All | The most judge calls the Supervisor makes across all agents in a day (UTC). At the cap nothing is judged until the next day. 0 is no cap. |
| `supervisor:daily:agent` | integer | `200` | 0 to 100000 | All | The most judge calls the Supervisor makes about one agent in a day (UTC). At the cap that agent is not judged until the next day. 0 is no cap. |
| `supervisor:judge` | string | `"auto"` | `"auto"`, `"claude"`, `"route"`, `"local"` | All | Who runs the Supervisor's judge, for agents of every harness. auto: a signed-in Claude account's small model, else the route model named in supervisor:judge:route and supervisor:judge:model, else the model server named in supervisor:judge:local. claude, route and local use only that one. With none available the Supervisor judges nothing and the pane says so. |
| `supervisor:judge:route` | string | Unset | — | All | The model route the judge asks when supervisor:judge is route (or auto with no Claude account): a route id from the model catalog, such as openrouter. Its key is the one in the Vault; the call counts to the supervised agent's spend and daily caps on that route. Empty for none. When left out: unset: no route model. |
| `supervisor:judge:model` | string | Unset | — | All | The model the judge asks: a model that supervisor:judge:route serves, or the model on the server named in supervisor:judge:local (when that is empty and supervisor:judge is local, one of the models found on this computer). Empty for none. When left out: unset: no model named. |
| `supervisor:judge:local` | string | Unset | — | All | The address of a model server the judge asks (Chat Completions, as Ollama and LM Studio serve it), such as http://127.0.0.1:11434. An address on this computer or on your own network, written as an IP address or localhost: an agent's conversation is sent there. Needs supervisor:judge:model. Empty for none. When left out: unset: no server named. |
| `supervisor:judge:othervendors` | boolean | `false` | — | All | Whether Claude may judge an agent that is not on Claude. The judge reads the end of the agent's conversation, so while this is off such an agent is judged only by the route model or the local model server you named; while it is on, a signed-in Claude account reads it too, and the pane's Supervisor chip names that account and whose sign-in it is. |
| `supervisor:autoworkers` | boolean | `true` | — | All | Keep a worker or specialist agent in Steady while it holds a Kanban task, unless someone set its mode. Leaders, the super agent, analysts, testers and your own agents are never put in a mode this way. Needs the Supervisor switched on. |
| `supervisor:stuck:minutes` | integer | `20` | 0 to 1440 | All | Minutes with no output after which the Supervisor calls a running turn stuck, says so on the agent's row, tells its lead and has the judge look at it. 0 turns the check off. In Drive it may then cancel the turn and continue it. |
| `supervisor:stuck:toolminutes` | integer | `60` | 1 to 1440 | All | The same, while a tool the agent started has not returned (a build or a long test run). |
| `supervisor:stuck:overlong` | integer | `45` | 1 to 1440 | All | The fewest minutes a turn runs to be called overlong: it also has to run over three times the median of the agent's last turns, even if it keeps writing. |
| `supervisor:notify:needsyou` | boolean | `true` | — | All | Send an OS notice when the Supervisor stops because the agent needs you (a question, needs you, blocked). |
| `supervisor:notify:limit` | boolean | `true` | — | All | Send an OS notice when the Supervisor stops at a limit (continuations, time, no progress, the same reply twice, the fleet budget). |
| `supervisor:notify:failed` | boolean | `true` | — | All | Send an OS notice when the Supervisor couldn't continue (the message couldn't be delivered, the agent can't run). |
| `supervisor:notify:done` | boolean | `true` | — | All | Send an OS notice when the Supervisor finds the work done. |

## Kanban

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `kanban:reminders` | boolean | `false` | — | All | Remind an idle agent of the tasks waiting in its Kanban backlog: after two minutes idle, one short [AgentMux] note naming them, once each time it goes idle. Off by default; also switched in the Kanban's toolbar. |
| `kanban:closeonmerge` | boolean | `true` | — | All | A task is closed when its pull request merges. |
| `kanban:headingsize` | integer | `18` | 12 to 32 | All | The size, in pixels, of a section's heading when the Kanban pane shows one list of sections (a narrow pane). |
| `kanban:reviewlimit` | integer | `0` | 0 or more | All | How many tasks the board may hold in Review before its header says so. 0 means no limit. |
| `factory:offer` | string | Unset | — | All | Whether the one-time factory offer has been answered. Absent or "unseen" shows the card. "dismissed" (with or without the release it was dismissed at), "chosen" and "done" hide it, and a later release does not show it again. The Factory pane and the command palette keep the same types available. When left out: absent shows the card once. |

## Browser panes

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `browser:hibernate` | boolean | `true` | — | All | A browser pane out of sight for a while hibernates: its page closes to free its memory (often 100 to 200 MB) and loads again when you're about to look at it, with a note while it restores. Never one playing or capturing media, one with something typed into it, or a local dev server. An agent's pane stays awake until the agent has left it alone for browser:hibernateafter minutes. Off: browser panes keep running while hidden. |
| `browser:hibernateafter` | number | `30` | 1 or more | All | Minutes a browser pane is hidden before it hibernates. Sooner when the computer is low on memory: 5 minutes, then 1. |
| `browser:keepawakesites` | list of strings | `[]` | — | All | Sites whose browser panes never hibernate, by host (example.com) or origin (https://example.com). |
| `browser:searchsuggestions` | boolean | `true` | — | All | A browser pane's address bar also asks the default search engine for suggestions while you type, sending it each edit before you submit, as Chrome does. On by default. Incognito tabs never ask (Chrome refuses suggest requests from off-the-record profiles). Off: suggestions come only from this computer (history, typed addresses). |
| `browser:askdownloadlocation` | boolean | `true` | — | All | A download in a browser pane opens the system Save As dialog, so you choose where it goes. On by default. Off: a download saves into your Downloads folder, under a name that doesn't replace a file, and the strip under the address bar shows it. |
| `browser:downloadagentsave` | boolean | `true` | — | All | Lets a download in an agent's own browser pane save into that agent's workspace without a dialog, in a downloads folder there. A pane in your Personal profile, or one you have taken over, still asks you. Turn it off to be asked for every download. Each download, saved or refused, is a row in the Audit view. |

## Jobs

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `jobs:cap:runusd` | number | `5` | 0 or more | All | The most one job run may spend, in US dollars. A run that reaches it is stopped. A job can set a lower figure of its own; only you raise it. |
| `jobs:cap:jobdayusd` | number | `20` | 0 or more | All | The most one job may spend in a day, in US dollars. A day ends at your local midnight. A run starts only if the day's spend plus the run's cap still fits; later runs that day are skipped. |
| `jobs:cap:accountdayusd` | number | `50` | 0 or more | All | The most all job runs on one account may spend in a day, in US dollars. A day ends at your local midnight. Interactive work isn't counted. |
| `jobs:cap:messagesday` | integer | `24` | 0 or more | All | The most messages one job may send in a day to an agent other than its owner. Further fires that day are skipped. |

## Disk cleanup

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `buildcache:enabled` | boolean | `true` | — | All | Clears the cargo build caches that agents leave in their workspaces, and warns when a disk runs low. Off turns off everything under buildcache: except the low-disk warning. |
| `buildcache:orphans` | boolean | `true` | — | All | Removes old incremental build folders, keeping the newest few of each crate and profile. A folder in a clone with a cargo, rustc, linker or test process running is never touched. |
| `buildcache:orphan_keep` | integer | `3` | 1 or more | All | How many incremental build folders per crate and profile are always kept. A smaller value is read as 1: the newest one is the live one. |
| `buildcache:orphan_idle_hours` | number | `24` | 0 or more | All | A folder beyond the newest ones is removed only after nothing has written to it for this many hours. |
| `buildcache:stale_days` | number | `3` | 0 or more | All | A clone nobody has built in for this many days loses its whole target folder, when a task finishes or the disk is low. 0 turns this off. |
| `buildcache:warn_free_gb` | number | `20` | 0 or more | All | Warns when a disk has less than this many gigabytes free. |
| `buildcache:warn_free_pct` | number | `10` | 0 to 100 | All | Warns when a disk has less than this percentage free. |
| `oldversions:clean` | boolean | `true` | — | All | Removes the version folders an upgrade leaves behind, once a day. Set it to false to keep them: what would be removed is then only written to the log. |
| `oldversions:keep_previous` | integer | `1` | 1 or more | All | How many of the newest older versions are kept as the way back. A smaller value is read as 1. |
| `oldversions:idle_hours` | number | `24` | 0 or more | All | A version folder written to within this many hours counts as in use and is kept. |
| `oldversions:portables` | boolean | `false` | — | All | Also removes the portable folders the updater unpacked for this channel, once they are older than the running version. |

## Desktop control

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `desktop:enabled` | boolean | `false` | — | Windows | Let agents look at and control native desktop apps with the Desktop tool (Windows only for now). Off by default. Even when on, an agent can use an app only after you allow it, for a while or for its session, and you can stop it at any time; every action is logged. Web browsers, password managers and AgentMux itself are refused. |
| `desktop:blocklist` | list of strings | `[]` | — | All | App names the Desktop tool must never control, added to the built-in list. An entry matches an app's name exactly (notepad) or any part of a window's title (bank). |
| `desktop:allowlist` | list of strings | `[]` | — | All | App names to take off the built-in Desktop blocklist, for example a browser you want an agent to control. AgentMux itself can't be taken off. |
| `desktop:grantminutes` | integer | `30` | 1 to 1440 | All | How many minutes "Allow for a while" lasts when you allow an agent to control an app. |

## Files pane

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `files:icons` | string | `"system"` | `"system"`, `"app"` | All | Which icons the Files pane shows for files and folders: "system" is the picture the operating system shows for each type (the same as Windows Explorer), made by srv; "app" is AgentMux's own monochrome glyphs. Where the system has no source yet, or an icon can't be made, the glyph shows. |

## Editor

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `editor:lsp.enabled` | boolean | `true` | — | All | Language-server features in the Editor (diagnostics, hover, completion). false turns them off. |

## Network

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `network:lan_discovery` | boolean | `false` | — | All | Enable mDNS-based discovery of other AgentMux instances on the same host and LAN. Defaults to false to avoid the Windows Firewall prompt; toggle from the HostPopover panel. |
| `network:remote_ops` | boolean | `true` | — | All | Carry out typed requests from agents on other proven machines (account moves, version and health reads, and the operations that follow). Default true (absent means on); set false to refuse every one. |
| `network:vault_sync` | boolean | `false` | — | All | Share Vaults with your other machines on this network. Off by default: while it is off no Vault is shared, offered or taken on this computer and the Vault pane has no sharing switch. Only you change it. |
| `jekt:tokenless_sends` | boolean | `true` | — | All | Let a program on this computer send an agent a message without a token (agentmux jekt send with no --token-file), as a shell script or a tmux helper does: AgentMux labels it unproven, at the info tier, and never starts a stopped agent for it. Default true (absent means on); set false to refuse those sends, which leaves a send carrying an agent's own token working. |
| `jekt:require_sealed` | boolean | `true` | — | All | Refuse, at the sender, a Jekt v2 message that would cross the cloud relay with no key to seal it to: the sending agent is told in a sentence and nothing is sent, and the message is never sent unsealed instead. Default true (absent means on); set false to send such a message as an envelope with its words in it. Only the person changes it. |

## Cloud and sharing

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `viewer:shareterminals` | boolean | `false` | — | All | Share terminals with paired devices: a device paired with this computer can watch its terminals, read-only (GET /agentmux/viewer/terminals/:block_id/feed). Default false (absent means off), since terminal scrollback often holds secrets. The shell of an agent hidden from paired devices stays hidden. Turning it off closes feeds already open. |
| `viewer:allowcomputers` | boolean | `false` | — | All | Allow computers paired by link to watch agents here: another computer can pair with this one by a link and show its agents in remote panes, seeing what this computer's agent panes show. Default false (absent means off): while it is off, a computer can't pair by link, and one that did is refused and its open views close. A computer of yours that you ticked in the network panel follows its tick instead. Phones are not affected. Only the person at this computer changes it. |
| `viewer:blockcomputers` | boolean | `false` | — | All | Block every other computer from watching and driving agents here, whatever each computer's own list says, the lists left as they are. Default false (absent means off). Phones are not affected. Only the person at this computer changes it. |
| `away:allow` | boolean | `false` | — | All | Allow AgentMux Away: let a browser you pair, signed in to the same AgentMux Cloud account as this computer, see this computer's agents. Default false (absent means off): while it is off, this computer makes no pairing code and no paired browser is let in. Only the person at this computer changes it. |
| `cloud:publishpresence` | boolean | `true` | — | All | Publish this computer to my devices: while signed in to MuxBus Cloud, tell the cloud this computer is online so your signed-in devices can list it from anywhere. Default true; set false to stop, which also tells the cloud this computer went offline. Dev builds, headless installs, isolated homes and test harnesses never publish, whatever this says. |
| `cloud:gateway` | string | `"production"` | — | All | Which AgentMux Cloud gateway this install talks to: production (AgentMux's own, the default) or the https address of a gateway someone runs (a bare host name, no port or path), which has to serve /.well-known/agentmux-cloud.json. A sign-in belongs to one gateway: switching signs this install out of the old one and in to the new one's, never sends one gateway's tokens to another, and switching back finds the old sign-in. The environment variable AGENTMUX_MUXBUS_REST_URL (tests, a local relay) wins over this. Read when AgentMux starts: a change applies the next time it starts. |
| `swarm:sharesummaries` | boolean | `true` | — | All | Share what my agents are working on: other AgentMux instances on this computer and on the local network show each agent's summary line in their Fleet pane, from GET /agentmux/reactive/agent-names (readable with the LAN key). Default true (absent means on); set false to share status only. |
| `tower:sharewithpaired` | boolean | `false` | — | All | Let paired devices see this computer's processes in their Tower. |
| `audit:sharewithpaired` | boolean | `false` | — | All | Let paired computers on your network read this computer's Audit in theirs: which agents did what, never message text. |

## Messaging

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `messaging:discord:enabled` | boolean | `false` | — | All | Connect the Discord bridge at startup. |
| `messaging:discord:token` | string | — | — | All | Discord bot token (discord.com/developers/applications, Bot, Token). |
| `messaging:discord:channel` | string | `""` | — | All | Channel ID whose messages come in, and where sends go by default. |
| `messaging:discord:target` | string | Unset | — | All | Agent ID that receives Discord messages. Unset: they are logged, not forwarded. Use a plan or API key whose provider does not train on inputs. When left out: unset forwards to no agent. |
| `messaging:discord:guild` | string | Unset | — | All | Guild ID for guild-scoped slash commands. When left out: unset registers none. |
| `messaging:telegram:enabled` | boolean | `false` | — | All | Start the Telegram bridge (long polling) at startup. |
| `messaging:telegram:token` | string | — | — | All | Telegram bot token from @BotFather. |
| `messaging:telegram:allowed_chats` | string | `""` | — | All | Comma-separated chat IDs allowed to reach the bridge; updates from any other chat are dropped. |
| `messaging:telegram:default_chat` | string | Unset | — | All | Chat ID that outbound sends go to when a request names none. When left out: unset requires the request to name a chat. |
| `messaging:telegram:target` | string | Unset | — | All | Agent ID that receives Telegram messages. Unset: they are logged, not forwarded. When left out: unset forwards to no agent. |
| `messaging:slack:enabled` | boolean | `false` | — | All | Open the Slack Socket Mode connection at startup. |
| `messaging:slack:bot_token` | string | — | — | All | Slack bot token (xoxb-...) for Web API calls. |
| `messaging:slack:app_token` | string | — | — | All | Slack app-level token (xapp-...) for Socket Mode, scope connections:write. |
| `messaging:slack:channel` | string | `""` | — | All | Channel ID whose messages come in, and where sends go by default. |
| `messaging:slack:target` | string | Unset | — | All | Agent ID that receives Slack messages. Unset: they are logged, not forwarded. When left out: unset forwards to no agent. |
| `messaging:whatsapp:enabled` | boolean | `false` | — | All | Start the WhatsApp Cloud API bridge and its webhook routes. |
| `messaging:whatsapp:phone_number_id` | string | `""` | — | All | WhatsApp Business phone number ID (Meta App Dashboard, WhatsApp, API Setup). |
| `messaging:whatsapp:access_token` | string | — | — | All | System User access token (permanent). |
| `messaging:whatsapp:app_secret` | string | — | — | All | Meta App Secret, used to check the signature on inbound webhooks. |
| `messaging:whatsapp:webhook_verify_token` | string | — | — | All | Verify token for the webhook handshake; must match Meta App Dashboard, WhatsApp, Configuration. |
| `messaging:whatsapp:target` | string | Unset | — | All | Agent ID that receives WhatsApp messages. Unset: they are logged, not forwarded. When left out: unset forwards to no agent. |
| `messaging:whatsapp:fallback_template` | string | Unset | — | All | Template name for sends outside the 24 hour customer service window. Unset: such a send fails at once. When left out: unset fails sends outside the window. |
| `messaging:whatsapp:fallback_template_lang` | string | `"en_US"` | — | All | Language code (BCP-47) of that template. |
| `messaging:whatsapp:tunnel_domain` | string | `""` | — | All | Public origin of your tunnel (for example wa.example.com), printed in the startup log as the callback URL to register with Meta. AgentMux does not start the tunnel. |

## Remembered choices

| Key | Type | Default | Allowed values | Platform | Description |
|---|---|---|---|---|---|
| `palette:recent` | list of strings | `[]` | — | All | The commands you ran from the command palette, newest first (the last 20), by command id. Kept by AgentMux; clear them with the palette command Clear Recently Used Commands. |
| `agentpicker:sortby` | string | Unset | `"recent"`, `"name"`, `"type"` | All | The order you last chose in the agent picker. Kept by AgentMux. When left out: unset until you choose one. |
| `agentcreate:lastruntime` | string | Unset | `"host"`, `"container"` | All | The runtime you last chose yourself in the new-agent form, which the form preselects next time. Kept by AgentMux. When left out: unset until you choose one. |
| `nativememory:sortby` | string | Unset | `"tokens"`, `"name"`, `"count"`, `"provider"` | All | The order you last chose in the Mind pane's agent list. Kept by AgentMux. When left out: unset until you choose one. |
| `files:pinnedplaces` | list of objects | `[]` | — | All | The folders pinned in the Files sidebar, in the order they were pinned: a path, and the SSH connection it is on when it is not on this computer. Kept by AgentMux. |
| `files:recentplaces` | list of objects | `[]` | — | All | The folders most recently opened in Files, newest first, in the same form as files:pinnedplaces. Kept by AgentMux. |
| `memoryeditor:split` | object | `{}` | — | All | Where you dragged the divider in each memory editor surface, as a fraction of its width, by surface name. Kept by AgentMux. |
| `swarm:retiredrows` | list of arrays | `[]` | — | All | The finished rows you dismissed in the Fleet view, each a row key and the time of its last event, so they stay dismissed. Kept by AgentMux. |

<!-- end generated -->
