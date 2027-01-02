---
title: "The window"
description: "What's in an AgentMux window: the top bar with its tabs and widget bar, the panes, and the status bar with the panels each item opens."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

An AgentMux window has three parts: the **top bar**, the **panes** of the current tab, and the **status bar** along the bottom.

![An AgentMux window: the top bar, three panes (Agent, CPU and Fleet), and the status bar](../../assets/screenshots/chrome/chrome-window.png)

## Top bar

![The top bar: the AgentMux logo menu, a window tab, the widget bar (Agent, Fleet, Mind, Connectors, Files, Browser, Settings, Help and more) and the window buttons](../../assets/screenshots/chrome/chrome-top-bar.png)

From left to right:

- **AgentMux logo menu:** global actions and preferences. See [Main menu & command palette](/main-menu/).
- **Window tabs:** each tab holds its own layout of panes. **New Tab** (`Ctrl+Shift+T` / `⌘T`) adds one, which opens with a [start screen](#a-new-tab); drag a tab below the tab bar to [tear it off](/pane-types/#tab-tear-off) into a new window.
- **Widget bar:** one icon per pinned widget; click one to open it. Widgets that aren't pinned are under **more** at the end of the bar. Right-click a pinned icon to unpin it.
- **Window buttons:** minimize, maximize and close.

**Switching window tabs.** A click on a tab covers the whole tab area at once with the theme's background and the AgentMux mark, with its four blocks turning, and the switch finishes behind the cover. When the new tab has settled, the cover fades out. A tab that doesn't settle is shown after about a second and a half anyway, so a pane stuck loading doesn't hold you up.

The main window reopens where you left it, and maximized if it was, after a quit, a crash or an upgrade, on Windows, macOS and Linux. On macOS the other windows of the workspace reopen where they were too.

A window saved on a display that has since been unplugged isn't placed there. On Linux under native Wayland only the size and the maximized state come back, because the compositor decides where windows go.

### The widget bar's More list

Hover **more** (or click it) to list the widgets that aren't pinned to the bar. Click one to open it.

![The More list open under the widget bar, listing the widgets that aren't pinned: Kanban, Terminal, Editor, Messengers, Sysinfo, Drone, Vault, Toolchain, Tower, Audit and Atlas](../../assets/screenshots/chrome/chrome-more-dropdown.png)

### A tab's menu

Right-click a window tab to colour it or rename it:

- Pick one of the 14 palette colours (12 hues, Black and White: the same ones panes, widgets and browser profiles use).
- **Clear color** removes it.
- **Rename** renames the tab.

The colour is stored with the tab (`tab:color`).

No two tabs in a window share a name, ignoring case. A new, renamed or moved tab whose name is taken gets a counter: "Tab 4 (2)", "Report (2)". A new tab is named with the next free "Tab N".

A name that ends in a year, such as "Report (2024)", keeps it, and the counter goes after it: "Report (2024) (2)".

![A window tab's menu: tab colours, Clear color, Rename and Close menu](../../assets/screenshots/chrome/chrome-tab-menu.png)

### Closing a tab

A tab's close button (×) closes the tab at once. To have it ask first, because the tab's panes close with it, turn on **Confirm before closing a tab** in [Settings → Window & Panes](/settings/#window--panes).

The question's **Don't ask again** turns that back off.

![The Close tab dialog: "This tab and all its panes will be closed", with Don't ask again, Cancel and Close tab](../../assets/screenshots/chrome/chrome-close-tab-confirm.png)

### A new tab

**New Tab** (`Ctrl+Shift+T` / `⌘T`, or the menu) opens a tab with no panes and a start screen:

- **A box for your foreman**, the agent that takes your requests. The box has the keyboard when the tab opens, and Enter sends what you typed as your own message. The foreman's pane opens in this tab; if it is already open somewhere, AgentMux takes you there.
- **Suggestions** under the box, such as **What did I miss?**. A click sends that one.
- **Pick up again:** up to three of your agents, those waiting for you first. Click one to go to it.
- **New agent**, **Open a folder**, **Terminal** and **Browser**.

With no foreman yet there is no box; in the desktop app a **Choose your AI** button sets one up. The screen also says when the foreman's AI is signed out or your plan's limit is used up.

**Don't show this on new tabs**, at the bottom of the screen, turns it off, as does **Start screen on new tabs** in [Settings › Appearance](/settings/#appearance) (`window:emptytabstart`). New tabs then open with three panes: Agent, CPU and Fleet.

A tab whose last pane you close shows the same screen. A window's first tab, and tabs opened for a pane or by an agent, open with their panes. An agent that presses the new-tab keys gets the screen, as you would.

## Panes

### The pane header

Each pane has a header that is also its tab strip: a pane can hold several tabs of any widget type. The buttons at the right of the header minimize the pane, maximize it to fill the tab, and close it. Right-click the header for the pane's menu.

Minimizing a pane in a split puts its tabs into the other open panes as background tabs (hold `Shift` to keep a header chip instead). Drag the tab's pill out onto a pane's body to bring it back as a pane of its own.

See [Pane Management](/pane-types/#pane-management) for splitting, pane tabs, moving panes and floating them.

### Finding a pane

Clicking an agent (in [Fleet](/fleet/), say) shows its pane, in whichever window holds it. When the pane is in a [workspace](/workspaces/) that no window has open, AgentMux opens a window on that workspace and shows the pane there. If it can't open one, a notice says the pane is in a workspace no window has open.

The status bar's **Waiting on you** list does the same for the agents it names: **Go** reveals an agent's open pane, even when it moved to another window, and **Open** on a parked agent or one with no pane opens it. If the agent's pane is gone, AgentMux opens the agent in a new pane instead.

The mouse's Back and Forward side buttons re-select the panes you had selected before and after, in any tab (see [Pane selection history](/pane-types/#pane-selection-history)).

**A window that stopped switching tabs.** If a window shows nothing or stops following its tabs, AgentMux first tries to repair it. If that doesn't work, a notice at the bottom of the window says "This window stopped switching tabs." with a **Reload** button.

**Reload Window** is in the command palette, for a window that shows nothing for another reason.

### Tooltips, dates and times

**Hover tooltips** show once the pointer has rested on a button, pill or truncated label for 40 ms, and at once when you move along a row of them.

A status bar tooltip goes away when its item is redrawn or removed, when the pointer leaves the window, when the window loses focus, and when you press `Esc`.

**Dates and times.** Relative times ("5 min. ago", "now") and dates follow your language and regional format, not fixed English wording or a US date order. This covers:

- the update check's last-checked time
- the input-history search
- notifications (which show their date once they are over a week old)
- the history size panel's "measured" time
- a LAN peer's last-seen time

### Zoom

`Ctrl`+scroll over a pane zooms that pane. Over the title bar, the status bar or a pane header it zooms the interface itself. That level is saved (`window:zoom`), so a new window, a new tab, a restart or an upgrade starts at it. `Ctrl+Shift`+scroll zooms every pane in the window. See [Keybindings](/keybindings/#find--zoom) and [Zoom system](/internals/zoom/).

An agent can read and set the same zooms with the `Zoom` tool; every change it makes shows a notice with **Undo** (see [MuxAPI](/internals/muxapi/)).

### Pinned panes

Pin a pane to keep it on screen, in the same place, in every tab of its window. Do one of these:

- Choose **Pin to window tab** in the pane's menu.
- Press `Ctrl+Shift+J` (`Cmd+Shift+J` on macOS).

A pinned pane stays where it is and is drawn over the other tabs of its window, so switching tabs does not reload it.

**Unpin from window tab** (the same menu and shortcut) leaves it as an ordinary pane in the tab it is in. An agent pins and unpins with the `Pane` tool's `pin` and `unpin` actions.

## Status bar

![The status bar: uptime, CPU, memory, disk, network and disk activity, graphics mode, history size, token usage, host name and version](../../assets/screenshots/chrome/chrome-status-bar.png)

From left to right:

| Item | Shows | Click it for |
|------|-------|--------------|
| Backend status | A status dot and how long the backend has been up. Its tooltip shows the uptime counting up as you hover, and holds still while the backend is offline | The backend panel |
| **CPU** | Total CPU use | The load on each core |
| **GPU** | GPU use, where the platform reports it | The graphics panel |
| **Mem** | Memory used and total | — |
| **PF** | Commit charge used and total: RAM plus the page file budget (Windows) | — |
| **Disk** | How much of the system drive is used and how much is free, for example "Disk 13%/45GB free" (its colour warns as it fills) | Free space on each drive |
| ↑ ↓ | Network upload and download | — |
| **R** **W** | Disk reads and writes | — |
| **GFX** | Whether the window is drawn by the GPU (`HW`), in software (`SW`), or without WebGL. It turns red while this window's page is busy | The graphics panel |
| **Waiting on you** | One small button for each count above zero: a robot with the agents running (an agent counts as running when it has a process, with or without a pane), then, in the warning colour, the agents that ask you something, the Browser panes that need you, the Vault requests that wait on you, and the Kanban tasks that need you. A narrow bar shows one bell with the total instead. A bell-slash with a count shows asks that ended in the last 2 minutes | Each count opens its own list, with who asks, what, how long it has waited and a button (**Go**, **Open** or **Answer**). **Tasks** names each task that needs you; a row opens its card. The robot opens the list of agents, with a button under it to [Fleet](/fleet/) |
| **History** (clock icon) | How much agent history is kept on this computer. It sits just left of the token count | Where the history is kept |
| ↑ ↓ (right) | Tokens your agents have sent and received this session in this window; other windows count their own | Token usage by service |
| **Offline** or **Connection issues** | Shown only when a service AgentMux needs can't be reached. **Offline** (red): MuxBus or a model provider's API can't be reached at all. **Connection issues** (amber): some requests to one have kept failing for more than 30 seconds. Hover it for each service and since when. It clears when the service answers | — |
| **Running without your accounts** | A warning chip shown when another AgentMux of a different version holds the shared folder, so this one started without it | Which AgentMux holds the folder (its version, channel and process id), what to do about it, and **Version & updates** |
| Host name | This computer's name, with the LAN discovery indicator (◇) and the MuxBus Cloud dot | The host panel |
| Version | The AgentMux version | The instance panel |

While LAN discovery is searching, the ◇ shows a blue highlight running along its border, and so does the cloud dot while AgentMux connects to the cloud. The cloud dot also follows a sign-in or sign-out made in another window.

On AgentMux Web, a hosted workspace that is about to stop shows **Stops in** and the time left at the right of the bar. Click it to see why it stops, and choose **Keep running** or **Stop now**. While work is running, the workspace stays up: the bar shows an hourglass with **Work running** instead, and its hint reads "Work is still running, so this workspace is staying up. It will stop the idle minutes after the work ends, or after 4 hours of the same work." An in-flight turn (even while it writes no output), a running command, or agent output in the last 10 minutes holds it up; a work hold has no **Keep running** or **Stop now** buttons.

Hover an item for a short description. Each panel closes with `Esc` or a click outside it. A panel taller than the room in the window scrolls inside itself.

**A narrow window.** The bar takes as little room as it can, and gives up as little as it must, in this order:

1. Long figures get short forms (memory in whole units such as `11G/32G`, no **R** and **W** letters, no **GFX** label).
2. Items that only show now and then are hidden.
3. The bar goes onto up to three rows, the items on the left and the group on the right sharing the same rows (the right group sits on the last row of the left items when it fits there).
4. Only a bar still too tall hides items, the least needed first.

A separator never ends or starts a row. While something waits on you, **Waiting on you** is never hidden.

AgentMux watches MuxBus and the model API of each provider your agents use:

- the **Anthropic API** (Claude)
- the **OpenAI API** (Codex)
- the **Google AI API** (Gemini)

Codex and Gemini join once one of their turns has reported. If an agent's CLI is pointed at a proxy or gateway, that address is watched as a service of its own, named with its host.

On Windows, a change of network (a Wi-Fi switch, a VPN) is checked at once. Messages you type to an agent while its model API is out are held and sent when it answers; the agent's row in [Fleet](/fleet/) says how many are held.

### The token pill

The token count at the right of the status bar (the **↑ ↓ (right)** row above) opens a popover with the tokens agents have used.

Its **AgentMux internal** row counts the model requests AgentMux makes on its own (session titles, subagent and workflow names, prompt suggestions, agent previews, narration, running summaries and Supervisor verdicts), not your agents' turns. Open it for one line per purpose with a count of failures; open a purpose for how its requests ended:

| Column | Meaning |
|---|---|
| **Requests** | All requests, including ones that never reached the model |
| **Accepted** | The model's answer passed AgentMux's checks and was taken. The pane can still keep the old title if the new one only rewords it |
| **Kept** | The model chose to leave things as they were. This is a normal answer, not a failure |
| **Refused** | The answer was rejected: blank, the wrong shape (several lines, too long, no letters), a non-answer such as "none" or "untitled", or a refusal |
| **Skipped** | No answer was needed: there was nothing to send, or a newer request replaced this one |
| **Failed** | The model's CLI couldn't run, failed, timed out, or the request was dropped before it ran |

A purpose is failing when its refused and failed requests together outnumber the accepted and kept ones. The token indicator then shows a small red dot.

The counts start again when AgentMux's server restarts.

These requests write the line under each agent in [Fleet](/fleet/) and in the pane tab's tooltip, so this is where you see whether that line is working.

### Backend

The backend's status, process id, uptime and endpoint, and how the window is drawn: whether graphics are hardware accelerated, the WebGL version, and the graphics driver. Its uptime counts live while the panel is open and stays frozen while the backend is offline.

The dot in the status bar turns to the warning colour while the backend is connecting or has a performance signal active. The panel lists each signal at its top, worst first, with how long it has lasted and what to do:

- **Low RAM**
- **Low page file**
- **Slow backend**
- **Low disk space**
- **srv panics**

**srv panics** appears when the backend's server is panicking repeatedly, which can leave agents unable to hear each other; restarting AgentMux clears a stuck messaging path. It goes away when the backend restarts.

![The backend panel: status running, PID, uptime and endpoint, and the GPU section with WebGL and driver](../../assets/screenshots/chrome/chrome-status-backend.png)

### CPU cores

The load on each CPU core, and the average.

![The CPU Usage panel: one bar per core with its percentage, and the average](../../assets/screenshots/chrome/chrome-status-cpu.png)

### Disk space

Each drive's free space and size. The **Disk** figure in the bar is the system drive's free share.

![The Disk Space panel: one bar per drive with its free space and size](../../assets/screenshots/chrome/chrome-status-disk.png)

### Token usage

Tokens sent and received since the time shown, by service. **Reset counter** starts the count again.

![The Token Usage panel before any turn has completed, with Reset counter](../../assets/screenshots/chrome/chrome-status-tokens.png)

### Graphics

**GPU** and **GFX** open the same panel, titled **Graphics**. Its first line says how this window is drawn:

- "Drawn by the GPU"
- "Software rendering: no GPU is in use"
- "GPU disabled: WebGL is unavailable"

Under it, each graphics adapter with its kind (**Integrated**, **Discrete** or **Software**), its use, and its memory in two parts:

- **Dedicated:** the memory on the graphics card itself (for a built-in GPU, a small slice set aside for it).
- **Shared:** the computer's own memory that the GPU may use.

Hover either for what it means.

**Processes using the GPU** lists the processes that use it, in three columns:

| Column | Meaning |
|---|---|
| **Process** | The program. AgentMux's own processes are named as in [Tower](/tower/), and clicking one opens them there |
| **GPU time** | The share of the last few seconds (the interval shown at the bottom) that the GPU spent working for this process. A process can hold memory and still show 0% |
| **GPU memory** | The video memory the process holds, drawing or not, on the card plus in the computer's memory (hover for the split). It stays held while the process is idle, so it is not a measure of work |

Further processes are counted in one row ("3 other processes"). A system that does not say which process uses the GPU shows only the adapter's figures. A computer with no GPU counters, or an operating system whose figures AgentMux does not read yet, says so.

At the bottom the panel says how often the figures are read ("Every 2 s", longer when a read was slow).

It also shows **UI busy**: the share of the last second this window's page spent drawing slow frames. It is the same figure that turns **GFX** red, and it shows only while this window is in front.

### History size

The figure in the status bar is the **Conversation history**: the compacted conversation history AgentMux keeps on this computer, the same for every agent. Click it to see its size and the **Largest pane histories**.

The CLI's own session files, archived sessions and the jekt audit trail are listed too, under **Not in the total**, so nothing is hidden. The free space inside the history file is listed as **Reclaimable free space** when there is some.

AgentMux keeps history forever, so the total only grows. The panel says when it was measured. **Measure again** measures anew, and **Open Storage** opens [Mind](/memory/#conversation-history) on its **Conversation history** tab, where the conversation history storage is shown.

### Host

The panel opens from the computer's name. At the top: the name, and, when the window runs on this computer, its OS, address, the backend's process id and the version's data folder (click the path to open it in your file manager). Then the network part, which is the same on every page, the [AgentMux Headless](/headless-server/) page in a browser included:

- **This computer** and **LAN**: the computer's name, and one line that says where it stands on the local network, such as "On and listening" or "Off: other computers can't find this one".
- The [LAN discovery](/lan-discovery/) switch, with its warnings and the peers it found. On Windows a firewall warning has a **Set up** button.
- **Pair**: **Pair a computer** and **Pair a mobile device**, two different things (see [Pairing](/pairing/)).
- **Publish to my devices**: whether this computer tells your signed-in devices it is online when they are not on this network (`cloud:publishpresence`).
- [MuxBus Cloud](/auth/) sign-in.
- **All network settings**, which opens the Devices settings.

Below that, on the computer that runs AgentMux, the local endpoints (IPC, backend, WebSocket, DevTools).

![The host panel: OS, IP, PID and data folder; LAN discovery switched off with Pair a mobile device; MuxBus Cloud with Sign in; and the IPC, backend and WS endpoints](../../assets/screenshots/chrome/chrome-status-host.png)

### Instance panel

This AgentMux instance. The panel shows:

- its version, channel, commit, CEF version, runtime and build time (each with a copy button)
- how AgentMux was installed
- what the last update check found
- the update settings and the data folder, with **Copy details** to copy all of it for a bug report (see [The version panel](/installation/#the-version-panel))
- the windows of the open [workspace](/workspaces/)
- its floating panes
- maintenance (whether this version is up to date, with **Check for update**)

**Open another window** opens a new window in the workspace.

The window list is headed by the workspace's name and how many windows it has ("Default Workspace — 3 windows"); double-click the heading, or press `F2` on it, to rename the workspace. Below it is one list of the workspace's windows, open and closed together:

- **Open windows** (● this window, ○ the others): click one to focus it, double-click (or `F2`) to rename it. Each has an opacity slider and **Remove from workspace**, which closes the window and deletes its tabs and panes (disabled on the only open window).
- **Closed windows**, greyed (◌), with when they closed: click one, or its **Reopen** button, to open it where it was, its agents resuming. Right-click one for **Remove from workspace**.

Every window keeps its place in the list for good. Closing a window greys its row where it is, reopening it brings it back to the same row, and a window opened for the first time goes at the end. Only removing a window closes its gap.

The order is kept by AgentMux, so it is the same in every window, and it comes back after a restart and an upgrade. When you close a window from another window, its row stays where it is and greys, instead of disappearing and coming back.

#### Maintenance and updating

The **Maintenance** part of the panel shows whether a newer release is out. AgentMux checks in the background (a minute after start and about every six hours, unless `update:auto` is off), and **Check for update** (or **Check again**) asks at once.

When one is out, the row reads "v*x* is out" with **What's new**, which opens that release's page on GitHub in your browser (the list of releases when the version isn't known), and **Download**. On a server that AgentMux Cloud updates, this browser has no installer, so no update chip or download and upgrade buttons appear; the row reads "Updated by AgentMux Cloud: restart your workspace to get the newest" instead.

**Download** works for:

- the Windows installer and portable builds
- the AppImage
- the Linux portable build
- a `.deb` or `.rpm`
- the macOS app, when it sits in a folder you can write to

For any other install it opens the release page, and you install the release yourself.

On the Microsoft Store build the button reads **Update in the Store** and asks the Store to install the update, or opens the Store page when it can't. The Store gets each release after GitHub does, so it may not be there yet.

When your version is older than the oldest one a release upgrades from, the row says to install that version first.

After **Download** the row shows the progress ("Downloading v*x*… 40%", then "Unpacking"). AgentMux checks the file against the release's signed manifest before it keeps it, and refuses a file that doesn't match.

Then the row reads "v*x* is ready" with **Show folder** or **Show installer** (**Show file** for an AppImage) and **Upgrade & restart**. The first only reveals the file in your file manager and never runs it; **Upgrade & restart** is what installs it. A failed download says why, with **Try again** and **Release page**.

**Upgrade & restart** doesn't interrupt an agent. The row reads "Waiting for 3 agents to finish…" and keeps waiting for as long as it takes, reading the count again each time; an agent whose process has ended doesn't count.

The exception is an agent on an ACP harness such as the DeepSeek Harness, whose turn cannot be asked to pause.

The row says "Waiting for *name*, an ACP harness that can't be asked to pause. Its turn is cancelled in *n* s unless it ends first.", and after 2 minutes the restart cancels that turn. A harness that has not ended it 30 seconds later is stopped as **Stop** stops it, and your next message to the agent picks the session up again.

It lists what the restart would also stop, such as commands agents left running. **Restart now** skips the wait, and **Cancel** stops the upgrade.

When the agents are done, the launcher asks you in a dialog: "Restarting: answer the AgentMux dialog (No cancels)". Your agents resume after the restart, and an agent whose turn was cut off is told to carry on. The cut-off turn ends with "This turn was cut off mid-tool, so it didn't finish." instead of an error.

On a Windows installer install, answering Yes starts a small window shaped like the splash: **Updating AgentMux…**, with **Updating to v*x*** and **AgentMux opens again by itself**; after 90 seconds it says **Still updating…**. A hidden PowerShell script waits for the old AgentMux to exit (up to two minutes), checks the downloaded installer's SHA-256, runs the installer silently and logs the setup to `setup.log` in a temporary folder under `%TEMP%`. It then checks that the new version's runtime program and frontend (`runtime/frontend/index.html`) exist and that the root launcher reports the new version, and writes the checks and outcomes to `result.txt` beside the log. If everything passes, AgentMux opens. If not, the updating window says **The update was not installed**, and a dialog names the setup's exit code and the log's path. The launcher first tries to start the previous version if its frontend is still in place; the dialog says whether that version was started, or that it could not start. If the installed files are incomplete, nothing is started and the dialog says to run the installer again. A confirmed upgrade quit ends the old launcher instead of restarting the old program over the install.

If AgentMux starts with an incomplete install (a packaged install with no `runtime/frontend/index.html`, for example after an upgrade that stopped partway), the launcher refuses to start the main window and shows an **AgentMux — install incomplete** dialog naming the missing file and, when one is staged, the installer to run again (the newest staged installer in the install's updates folder, including one left in an earlier version's data folder on the same channel). Otherwise it says to reinstall AgentMux. It then exits without starting the old version. Source builds skip this check.

A `.deb` or `.rpm` upgrade asks for your password in your desktop's own prompt. If the new version can't be kept running, AgentMux offers, for 7 days after the upgrade, to go back to the version before it; that asks for your password too.

An agent can ask for an upgrade through the `App` tool, on this computer or, with `host`, on another one on your network. It goes to the super agent as a sensitive request, and the person at that computer sees a banner with a countdown that they can veto (see [Interagent communication](/internals/interagent-comms/) and [MuxAPI](/internals/muxapi/)).

Closing a window keeps it in the workspace as a closed window (see [Workspaces](/workspaces/#windows-in-a-workspace)). See [Window appearance](/window-appearance/) for the opacity slider and [Report issues](/report-issues/) for what to copy into a bug report.

![The instance panel: version, channel, commit, CEF, runtime and build time; the Default Workspace's one window, Window 1 (this window), with its opacity slider and trash button; floating panes; maintenance with Check for update; and Open another window](../../assets/screenshots/chrome/chrome-status-instance.png)

## See also

- [Main menu & command palette](/main-menu/)
- [Pane types](/pane-types/) and [Pane Management](/pane-types/#pane-management)
- [Settings reference](/settings/)
- [System metrics](/system-metrics/): the Sysinfo widget's graphs
