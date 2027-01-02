---
title: Settings reference
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

What each tab of the Settings pane holds, and the `settings.json` keys behind it. Change a setting in the pane, or edit `settings.json` in AgentMux's Editor. This page explains the keys you are most likely to change; the [settings.json reference](/settings-json-reference/) lists every one.

![The Settings widget when it first opens, on Appearance](../../assets/screenshots/widgets/widget-settings-small.png)

## Opening Settings

Settings is a **pane view** with fifteen tabs (see [The Settings tabs](#the-settings-tabs)):

- Appearance
- Animations
- Window & Panes
- Browser
- Terminal
- Keyboard shortcuts
- Sounds
- Notifications & Tray
- Recording
- Paired devices
- Widgets
- Agents
- Supervisor
- Kanban
- Advanced

It's registered as `defwidget@settings` in the widget bar. Each of these opens (or focuses) the Settings pane:

- Click **Settings** in the widget bar. It is pinned by default.
- Press `Ctrl+,` (`⌘,` on macOS).
- Run **Settings** from the command palette.

Editing `settings.json` directly still works and updates the pane. To open the raw file instead of using the UI, run "Open Settings File" from the command palette or click **Open raw settings.json** at the bottom of the pane.

A wide pane shows the settings in several columns of readable width; a narrow pane shows one.

### Searching settings

Type in **Search settings…** at the top of the pane to find a setting on any tab. Each result shows where the setting lives, for example **Sounds › Tool-call tones › Volume**, so settings with the same name can be told apart.

The path is searched too: typing a tab or group name finds the settings under it. Hover a result for its full path.

![Searching Settings for "font": Font size and Font family, from the Terminal tab](../../assets/screenshots/settings/settings-search.png)

### How rows look

Settings rows are compact. A text field shows its heading as its ghost text, inside the box; once the field has a value, hover it or put the cursor in it to see the heading again.

A longer explanation of a setting opens at once when you hover its row or while a control in it has focus. On a touch screen it opens when you tap the small **i** mark at the end of the row. An explanation held open keeps its own links clickable.

A switch or a drop-down keeps its heading beside it. An error stays under the field, never only in a hover.

### Theme and opacity

The AgentMux logo menu also has submenus for the two things you change most, for the window you open it in:

- **Theme** ▸ Pick one of the 24 Omarchy themes, from **Anduril Bluechip**, the default and the first on the list, to **White**. It changes only this window, and is saved with the window, not in `settings.json`. See [Window appearance](/window-appearance/#theme).
- **Opacity** ▸ This window's translucency: 100, 98, 96, 94, 92 and 90%, then every 5% down to 50%. It is the same value as the window's slider in the status bar's Instance Panel.

Settings ▸ Appearance holds the defaults for windows that have no theme or opacity of their own (`window:theme`, `window:opacity`). See [Window appearance](/window-appearance/).

## The Settings tabs

### Appearance

This tab holds:

- the default theme and opacity for windows without their own
- the startup splash screen
- window transparency and blur
- the gap between panes
- whether a new tab opens with the [start screen](/window/#a-new-tab) (**Start screen on new tabs**)
- a custom background colour
- how a pane looks while it's hover-magnified
- the colour of each widget type's panes
- the **Agent watermark**: the agent's name, large and faint in its own colour, behind each agent pane's conversation, set to **Off**, **Subtle** or **Strong** (`agent:watermark`, **Subtle** by default). It shows in screenshots and recordings, so turn it off before a demo.

![Settings, Appearance tab](../../assets/screenshots/settings/settings-appearance.png)

### Animations

How much the interface moves. Choose **Follow system**, **Off**, **Quick**, **Smooth** (the default) or **Slow**; a change applies at once in every window, and there is no Save.

Under the choice, a line says how long a menu takes to open at the current setting, for example "Menus open in 160 ms" at Smooth, or "Menus open instantly" when animations are off.

A **Preview** plays a card that slides and fades in, a switch and button press, and a panel that collapses, with the chosen settings; **Replay** runs it again.

- **Follow system** uses your computer's reduced-motion setting (Windows: Settings, Accessibility, Visual effects, Animation effects; macOS: Accessibility, Display, Reduce motion). With no preference it behaves like Smooth.
  - Every other choice ignores the system setting, in both directions.
  - If your system asks for reduced motion and you chose something else, a notice says so and has a **Follow system** button.
- **Off** stops all movement and fades: changes happen instantly.
- **Quick**, **Smooth** and **Slow** run animations at 50%, 100% and 150% of their designed length.

**Advanced** shows the numbers behind the choice, and you can edit them:

- **Animation duration (%)**: how long animations take, as a percent of their designed length. `0` is off; otherwise 25 to 300, in steps of 5.
- **Hover and fade polish (%)**: the length of hover and focus fades and hover lifts, in the same range. `0` turns them off.
- **Reduce movement**: replace slides, zooms and bounces with fades.

Any out-of-range number you type is corrected: 1 to 24 becomes 25, more than 300 becomes 300, and anything else snaps to a step of 5. A line under the numbers says what value it used.

Editing a number switches the choice to **Custom**. Choosing a preset again keeps your numbers stored, and **Use my custom values** brings them back.

**Reset to default** returns to Smooth with 100%, 100% and Reduce movement off. Under **Follow system** the numbers are shown but not editable.

The command palette has **Animations: Off**, **Animations: Quick**, **Animations: Smooth** and **Animations: Slow**, which set the same choice.

![Settings, Animations tab: Follow system, Off, Quick, Smooth and Slow, the preview, and the advanced timings](../../assets/screenshots/settings/settings-animations.png)

### Window & Panes

This tab holds:

- pane block ids in headers (a debugging aid)
- the view a new tab or pane opens with
- the numbered overlay for jumping to a pane
- whether the mouse side buttons select the previous or next pane (**Mouse side buttons select the previous / next pane**)
- **Show the status bar**
- whether closing a tab asks first
- **Warn before closing a window with working agents** (see [Workspaces](/workspaces/#when-an-agent-is-working))
- **Export this workspace** and **Import a workspace**, under **Workspaces** (see [Export and import](/workspaces/#export-and-import))

![Settings, Window & Panes tab](../../assets/screenshots/settings/settings-window-panes.png)

### Browser

**Search suggestions while typing** (`browser:searchsuggestions`, on by default): the address bar also asks your search engine for suggestions as you type, as Chrome does, which sends it what you type before you press Enter.

Turn it off to keep suggestions to this computer (your history and the addresses you typed). Incognito tabs never ask, as in Chrome. See [Suggestions as you type](/browser-pane/#suggestions-as-you-type).

**Ask where to save each download** (`browser:askdownloadlocation`, on by default): a download opens the system Save As dialog. Turn it off to save straight into your Downloads folder.

**Hibernate hidden browser panes** works with **Minutes hidden before it sleeps** and **Sites that never sleep**. A browser pane out of sight for a while frees its memory and loads again when you are about to look at it. See [Browser settings](#browser-settings).

**Browser profiles**: each keeps its own sign-ins, cookies and site data, so one site can be open as two accounts side by side. The **Personal** profile is the one every tab starts with and can't be removed; add others by name.

For each profile you can:

- rename it
- pick its colour
- delete it (which closes its tabs, and asks whether to move its saved [Vault](/vault/) sign-ins to Personal or delete them too)
- switch on **Agents may use it**: an agent can browse as a profile only if you allow it

See [Browser pane](/browser-pane/#profiles-and-incognito).

**Remembered sign-ins**: under each profile, the saved sign-ins you approved for a site's own sign-in box, with **Forget** to make the next prompt ask again. See [Using a saved credential](/browser-pane/#using-a-saved-credential).

**Pause all agent browsing**: an emergency stop. While it is on, every browser pane an agent drives refuses every call the agent makes, and the clocks of Auto-approve grants stand still. It stays on after a restart until you turn it off here, in the status bar or from the command palette. See [Pause all agent browsing](/browser-pane/#pause-all-agent-browsing).

**Agents on sites**: the standing powers you have given an agent on a site, from an **Always** answer to its auto-approve request or added here. Each row has **Revoke**, a **Terminal** checkbox for running commands in a web terminal there, and the agent and site it covers.

Under it, add a row with an agent, a site and **Allow**, or use the **Google Cloud Shell** and **Azure Cloud Shell** presets.

Under that, **Page permissions** lists the sites where a page may use the camera, microphone, location or notifications in a pane an agent drives. Add one with an agent, a site and **Allow on this site**. See [Standing powers](/browser-pane/#standing-powers).

![Settings, Browser tab: browser profiles, Pause all agent browsing and Agents on sites](../../assets/screenshots/settings/settings-browser.png)

### Terminal

This tab holds:

- the default shell, font size and family, and the terminal colour theme
- scrollback, copy on select, Shift+Enter, and **Option as Meta (macOS)**
- keeping SSH sessions alive, falling back to tmux and where tmux is, and installing AgentMux's helper on new SSH hosts
- **Mirror tmux sessions as tabs** (`tmux:control`, off by default): lets you attach a tmux session (3.2 or newer, on this computer, in WSL or over SSH) so each of its windows becomes a tab and each pane a terminal (see [tmux](/tmux/))
- bracketed paste, transparency, scroll speed, the CPU/memory badge, and predictive echo
- the agent pane watchdog limits

See [Terminal Settings](#terminal-settings) for the matching `settings.json` keys.

![Settings, Terminal tab](../../assets/screenshots/settings/settings-terminal.png)

#### Default shell

The first row of the Terminal tab picks the shell new local terminals open with. Its list holds:

- **Automatic: *name***, the default, naming the shell it picks on this machine now: on Windows PowerShell 7 (`pwsh`) if it's installed, else Windows PowerShell, else Command Prompt; on macOS and Linux your `$SHELL`, else `/bin/bash`.
- **The shells installed on this machine**, each with its name and version, for example PowerShell, Command Prompt, Git Bash, zsh or fish.
- **Custom…**, for a full path or a name on your PATH (`nu`, `pwsh`), with an optional field for its arguments, separated by spaces.

The line under the list says which shell new terminals open with, and why. If the shell you chose can't be found, terminals open with the automatic one instead, and the line says so as a warning. Click **Open a terminal with it** to open a terminal in the current tab and try it.

The choice is saved as `term:localshellpath` (and `term:localshellopts` for Custom… arguments). It applies to new terminals; open ones keep their shell.

It doesn't change agents' shells or SSH and WSL terminals, which keep their own.

### Keyboard shortcuts

Every command appears with its keys and its default, in a list you can filter. Use **Search by action or key** to find a command by name or by its keys, narrow the list with the category filter, or toggle **Changed only**. To find a shortcut by pressing it, use the key filter and press the keys to look for.

To set a command's shortcut, choose its **Set the shortcut** button and press the new keys. AgentMux names anything the keys would clash with.

- If another command already has them, the panel says "<keys> is taken by <command>. Replace it, or choose where this shortcut works." **Replace** takes the keys over, and **Works** limits the shortcut to one place so both can keep theirs.
- **Keep the current keys too** adds the new keys beside the old ones instead of replacing them.
- A plain key with no modifier is allowed only outside text fields and terminals, with **Allow plain keys** switched on.
- A key that the system or the app reserves is refused, or asks you to switch on **Use it anyway**.

**Save** (or **Replace**) writes it; **Cancel** leaves things as they were.

A command you changed shows **Changed**, and one you unbound shows **Not set**. Each row has **Reset** to go back to the default and **Unbind** to remove the keys. **Reset all** goes back to the defaults for every command; it asks you to click again.

**Export** copies your changes as the `keybindings` list, and **Import…** takes such a list pasted in, shows what it would change, and merges it, or replaces all of yours after a second click. Entries that can't be used are listed under **Other entries**, where you can remove them.

The changes are saved as the `keybindings` setting, which you can also edit by hand: see [Keybindings](/keybindings/#your-own-shortcuts).

### Sounds

This tab holds:

- notification sounds and their volume
- whether to stay quiet for a pane you're already looking at
- flashing the tab and pane a sound came from
- a switch for each event (turn complete, error or interrupted; a queued message accepted or rejected)
- tool-call tones
- the looping tone while an agent waits for you (including browser hand-offs and approvals)
- the shutdown warning chime

![Settings, Sounds tab](../../assets/screenshots/settings/settings-sounds.png)

### Notifications & Tray

**Desktop notifications:**

- when to notify, and for which events (an agent has a question, finished, stopped with an error or unexpectedly, a message needs your review, signed out of MuxBus, agents out of quota or signed out, a job failed, a Vault entry is expiring)
- alerts while notifications are paused
- quiet hours
- the taskbar badge
- the agent's summary line
- how much of a question a notification shows
- a test notification

**Notification history and review:** whether each toast is kept for 30 days in the bell in the status bar (`notify:history`), and whether things worth a look, such as an expired Vault entry, are listed there under **To review** (`notify:notices`).

**The system tray:** the tray icon, staying in the tray after the last window closes, and starting at login. On macOS the tab is named **Notifications & Menu Bar**.

See [Desktop notification settings](#desktop-notification-settings) and [App Settings](#app-settings).

![Settings, Notifications & Tray tab](../../assets/screenshots/settings/settings-notifications-tray.png)

### Recording

Voice input: the microphone button on agent and terminal panes, the transcription engine (whisper.cpp runs offline; Groq sends audio to Groq's API, with a key from your Vault), the input device, and a microphone test.

**Send by voice** (`voice:sendEnabled`, on by default) sends the message when a dictation in an agent pane ends with the **Send phrase** (`voice:sendPhrase`, "send it"), after a full stop or on its own. So saying "send it" at the end sends the message without a key press; turn it off to keep those words as text.

With the Groq engine, **Groq API key** is a list of the API keys in your [Vault](/vault/) plus **Add a key to the Vault…**; settings.json holds only the name of the entry you chose. See [Voice input](/pane-types/#voice-input).

![Settings, Recording tab](../../assets/screenshots/settings/settings-recording.png)

### Paired devices

This tab holds:

- devices paired with this computer over your local network, each of which you can revoke
- whether they can watch this computer's terminals
- **Allow computers paired by link to watch agents here** (`viewer:allowcomputers`), for computers that paired with a link; a computer of yours that you ticked in the network panel follows that tick instead. Phones are not affected
- **Block every computer** (`viewer:blockcomputers`), which stops all watching and driving by other computers at once, whatever was ticked or paired. Phones are not affected
- MuxBus sign-in
- cloud presence, and whether to publish this computer to your devices
- whether to share what your agents are working on
- the **Lobby**, for message requests from people you haven't accepted, which your agents never see (requests from other people can't arrive yet)
- whether a program on this computer may send an agent a message without a token (**Let a local program send messages without a token**)
- whether the status bar shows AgentMux Cloud (**Show AgentMux Cloud in the status bar**)
- **Hidden from devices**: agents that paired devices can't see or watch
- **AgentMux Cloud gateway** (below)

See [What a paired device can see](/lan-discovery/#what-a-paired-device-can-see).

#### Pinned senders

**Pinned senders** lists the keys and installs AgentMux has pinned to the names of agents speaking to it from elsewhere. Each entry records either the key pinned to a name on your network, which a computer you trust vouched for or you accepted, or the first of your installs seen speaking for a name through your cloud account.

A message from anything else for a pinned name still arrives, but it fails verification: it is marked sensitive and the receiving agent is told to stop and ask you. Beside each pin it shows what failed (a different key or install, how many times, when).

- **Accept the new one** pins that key or install instead, for when the agent really was recreated or moved.
- **Forget** drops the pin. A name from your cloud account is then pinned to the next install seen speaking for it; a name from your network is pinned again when a computer you trust vouches for its key, or when you accept the key.

Both take two presses, only this window can change a pin without a vouch or a review (both below), and each change is logged in `logs/pin-changes.log`.

#### Pins that move by themselves

<!-- rules: TRUST-16 -->

A key that changes for an ordinary reason (a new channel store, a recreated agent) doesn't have to wait for you. For a name pinned from your network, the new key is accepted and the pin moves by itself when the AgentMux install that hosts the agent vouches for it. It must be the install the pin belongs to, or one that install handed over to, and this computer must still trust it. A vouch from any other install doesn't move the pin, and a pin that belongs to no install yet waits for you.

The vouch is a short-lived certificate from the hosting install, so an old one can't move a pin back to a retired key. A moved pin never makes a message count as verified by itself: the message's own signature must still verify under the new key. A host that doesn't send a certificate is refused until you accept.

Each automatic move is logged in `logs/pin-changes.log` with the agent, the old and new key fingerprints and which install vouched.

An agent can ask AgentMux to accept a key it was refused, and AgentMux does so only when the same vouch holds; **Forget** and the unconditional **Accept the new one** stay in this window.

#### Agents asking to move a pin

An agent can also ask to move or forget one pin, with its reason. The super agent reviews the request. If it approves, you see a banner with a countdown and a **Veto** button. If no super agent is running, or it doesn't answer within 2 minutes, the countdown starts anyway, normally twice as long, and the banner says that no super agent reviewed it. Either way the pin changes when the countdown ends without a veto. It changes only to exactly what the request shows.

#### AgentMux Cloud gateway

**AgentMux Cloud gateway** (`cloud:gateway`) picks which AgentMux Cloud gateway this computer signs in to and gets messages from: **Production** (the default, AgentMux's own) or **Your own**. A gateway of your own is an `https` host address such as `https://gateway.example.org` that serves the AgentMux Cloud settings document, with no port, path, user name, password or IP address.

Each gateway keeps its own sign-in: switching never sends one gateway's sign-in to another, and switching back finds the old one. A change applies the next time AgentMux starts. A line under the setting shows which gateway is in use and where it came from, and the status bar names any gateway other than production or a change waiting for a restart. The `AGENTMUX_MUXBUS_REST_URL` environment variable wins over this setting when set.

![Settings, Paired devices tab](../../assets/screenshots/settings/settings-paired-devices.png)

### Widgets

The **Widget bar** section: every widget, with a switch to pin it to the bar, keep it in **More**, or hide it everywhere; arrows to reorder pinned widgets; **Show icons only**; and **Reset widget bar**. See [Pin, keep in More, or hide](/pane-types/#pin-keep-in-more-or-hide).

Then your own widgets: install one from a `widget.json` or a `.zip`, rescan, open the widgets folder, or install one from the AgentMux widget catalog. A widget runs only after you approve it here. See [Your own widgets](/widgets/).

![Settings, Widgets tab](../../assets/screenshots/settings/settings-widgets.png)

### Agents

**Agent view**: the default for what an agent pane shows (`agent:view`). Pick **Full**, **Standard** or **Replies** at the top; **Custom** lights when the switches below match none of them.

Below are the switches, one row per kind of row: **Thinking**, **Tool calls**, **Jekts and agent messages**, **AgentMux notes** and **Context and setup**. Each change is saved at once. Panes that follow the default pick it up, and a pane with its own view keeps it. See [Choosing what the pane shows](/agent-pane-messages/#choosing-what-the-pane-shows).

**Outdated agent ids**: forks made by older builds got an id that repeats every generation (`loap-loap-2-loap-3`). Updating gives each the id it would get today (`loap-3`).

- The old id still receives messages and review notices for 30 days and is never given to another agent.
- Running agents are stopped first, and **Undo** reverses an update.
- AgentMux tells you once at startup when some agents have such an id (`agent:outdatedidsnotice`).
- If an agent's new id is already taken, its row says "Not now: *reason* (the next free id is *id*)" with **Use *id*** and **Choose another id**; type an id and click **Use this id**. Update the other agents first.

**Agent browsers float** (`agent:floatbrowsers`): off by default, an agent's first browser opens in a pane below its own and later ones are tabs of it. Turn it on to open every browser an agent opens in a floating window of its own, up to 4 at a time. An agent that asks for a split or a docked browser keeps its choice.

**Let agents look at and control desktop apps** (`desktop:enabled`): off by default, and Windows only for now. Even when it is on, an agent needs a grant for each app. See [Desktop Settings](#desktop-settings).

**Agents may start agents**: off by default. The first time an agent starts another agent, its pane shows a card with a 30 second countdown that goes ahead on its own, with **Stop it**, **Start now** and **Always allow** for that agent.

Turn the switch on to skip the card for every agent; the pane still shows a one-line notice (`agent:maystartagents`).

**Sign-in test mode** (`browser:signintestmode`): off by default. Turn it on, on a computer you test on, and an agent's **Log in** opens its sign-in page in an AgentMux browser pane that agent owns, instead of your own browser, so the agent can sign in with nobody there. Use it with test accounts only. **Agents that may drive test sign-in panes** (`browser:signintestdrivers`) lists the agent ids whose `take_control` of such a pane goes ahead without asking you; every other pane still asks. The pane keeps the profile of the agent that opened it.

**Debug attach** (`debug:attach:enabled`): on by default. **Let agents read this AgentMux's performance** lets an agent attach read-only with the `Debug` tool and read timings, re-run counts, stalls and process load while you work; the status bar shows each attach with a Stop button. Turn it off to refuse every attach and end the ones running. To keep only some agents out, list their ids under `debug:attach:blocked` in `settings.json`. See [Agents reading this AgentMux](/internals/debugging/#agents-reading-this-agentmux-debug-attach).

**Advanced → Instruction sets** is where you create, edit, import and delete reusable starting instructions and skills you can give any agent. See [Instruction sets](/instruction-sets/).

### Supervisor

The [Fleet](/fleet/) Supervisor's switch and its settings. **Supervisor** turns it on. You set an agent's mode, **Steady** or **Drive**, from its row in Fleet.

**Workers holding a task: Steady** (`supervisor:autoworkers`) is on by default. So once the Supervisor is on, a worker or specialist agent is kept in Steady by itself while it holds a [Kanban](/kanban/) task, unless you set its mode. An **Off** you set stays Off. Turn this switch off to choose every agent's mode yourself.

Under **Judge** you choose who runs the judge, which reads the end of an agent's conversation (see [Who judges](/fleet/#who-judges)).

Under **Limits** are the continuations in a row and the time cap for each mode, plus how many turns in a row without a tool stop it. It also sets the quiet time before judging, the wait before a continuation, and the **Fleet budget**: judge calls and continuations per hour, and daily caps on judge calls. Under **Stuck turns** are the minutes after which a running turn with no output is flagged, and in Drive may be cancelled and continued. Under **Initiatives** is how often an agent with an initiative is looked at. Under **Notices** are the four notifications. See [Supervisor Settings](#supervisor-settings) for the keys.

### Kanban

**Section heading size** (`kanban:headingsize`, 18 pixels by default, 12 to 32) sets how large a section's name is when the Kanban pane shows one list of sections, as a narrow pane does. The board's other views keep their own size.

**Kanban stages**: the columns of a board (choose the **Board** first): how many there are (2 to 8), what each is called, its colour and which of the built-in columns it shows. See [Stages](/kanban/#stages).

**Close a task when its PR merges** (`kanban:closeonmerge`) accepts a task in review by itself when its pull request merges; turn it off to accept each one yourself.

**Review limit** (`kanban:reviewlimit`): past this many tasks, the stage that shows Review turns amber in its header; `0` is no limit and nothing is blocked.

### Advanced

Power-user settings, in groups:

- **Developer**: **Dev mode**.
- **Terminal (power user)**: WebGL terminal rendering.
- **Agent panes**:
  - the auto-answer timeout
  - when Claude agents compact (**Compact agents at** and **Suggest compacting**)
  - the **OpenRouter daily cap**, **Bedrock daily cap** and **Anthropic API key daily cap**, and the Bedrock region and profile
  - **Google Cloud billing**: the monthly cap for Antigravity on Vertex
  - the memory and CPU limits of container agents
  - the models of Claude's sub-agents and Explore sub-agents
  - overlap notes between agents
  - **Preview scroll skid**, **Retry after the API is back**, and **Remind idle agents of their backlog**
- **Privacy level**: how far each provider and model route is trusted with your material. An agent on a **Limited** one gets only the [Global Memory](/memory/) entries you mark for limited providers. OpenRouter, Gemini, Antigravity, Grok, Muse, DeepSeek Harness, Copilot, Pi, OpenCode and Hermes start as Limited. Pi, OpenCode and Hermes on a model route take the route's level.
- **Sysinfo widget**: the sample interval and history.
- **Drag & drop**.
- **Files sent to agents**: how much disk the files you sent agents take. You can remove those of conversations that are gone, and second copies no agent changed for 30 days.
- **Environment**: environment variables for every shell.
- **Conversation history**: **Bring your history in** opens the [Move in](/move-in/) pane. **Where history is kept** has **Open Storage**, which opens [Mind](/memory/#conversation-history) on its **Conversation history** tab, where you see how much disk the recorded conversations, what you typed and the event history use.

![Settings, Advanced tab: the agent panes group, with the compaction and container limit settings](../../assets/screenshots/settings/settings-advanced.png)

## Settings File Location

**Open raw settings.json** at the bottom of the Settings pane, or **Open Settings File** in the command palette, opens the file the running AgentMux reads.

Where it is depends on the channel:

- The `stable` channel keeps one `settings.json` for every stable version, in the `channels` folder under AgentMux's data folder (beside the channel folders, not inside one).
- Every other channel, such as a `task dev` build or a locally-packaged build, keeps its own in that channel's `config` folder.

See [settings.json reference](/settings-json-reference/#opening-the-file) for the overrides.

A build's channel is `stable` by default for Installed and downloaded Portable builds, `local-<branch>` for locally-packaged builds, or whatever `AGENTMUX_CHANNEL=<name>` overrides to. Dev mode keys on the git branch plus a per-clone hash so two checkouts of the same branch don't collide.

Override the `~/.agentmux/` root with `AGENTMUX_HOME_OVERRIDE`. `task dev` does this by default: it runs on a home of its own, so its `dev/...` folder sits under that home and not under your real `~/.agentmux` (see [Which home `task dev` uses](/multi-instance/#which-home-task-dev-uses)). See [Multi-instance & dev mode](/multi-instance/) for the full layout.

### The generated file

A new install starts from a `settings.json` that lists every setting, grouped by section, with its description and its default commented out: remove the leading `//` to override one.

AgentMux generates that file from its settings schema, so it names every setting in this reference. Every key, with its type, default, allowed values and platform, is in one table in the [settings.json reference](/settings-json-reference/).

### When the file doesn't parse

If `settings.json` doesn't parse when AgentMux starts (such as from a half-finished edit or bad paste), AgentMux leaves the file untouched. It runs on the last settings that read cleanly, or on the defaults when there are none.

A banner at the top of the Settings pane gives the error, with its line, and says when it is running on the last settings that worked; **Fix in editor** opens the file. AgentMux keeps that copy as `settings.json.lastgood` beside `settings.json`, updated each time the file loads cleanly.

Fix the file and save it, and the new settings apply at once.

A value of the wrong type or out of range is milder: only that key falls back to its default, and the message names the file and line. Keys that are not settings are listed under Settings > Advanced > **Unrecognized settings**, with **Did you mean** and **Remove**.

All of this, and copying a whole file between machines, is in the [settings.json reference](/settings-json-reference/#reading-the-file).

### Defaults

A key you don't set uses the default shown below. "Unset" in the Default column means the key has no single default value: the description says what happens when it isn't set.

## Terminal Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `term:localshellpath` | string | unset | The shell new local terminals open with: a full path, or a name on your PATH. Unset: chosen for the platform (on Windows `pwsh`, else `powershell`, else Command Prompt; on macOS and Linux `$SHELL`, else `/bin/bash`). A shell that can't be found falls back to that choice. See [Default shell](#default-shell). |
| `term:localshellopts` | array of strings | `[]` | Extra arguments for that shell. They are added to the ones AgentMux's shell integration uses, not put in their place. Picking a listed shell in Settings clears them. |
| `term:fontsize` | number | `15` | Font size in pixels (Settings allows 8–32) |
| `term:fontfamily` | string | `"Hack"` | Font family, as a CSS font list such as `"Hack, Consolas, monospace"`. When unset, a connection's own font comes first, then Hack. |
| `term:theme` | string | `"default-dark"` | Terminal color theme. Settings lists the installed themes. |
| `term:scrollback` | integer | `2000` | Scrollback buffer lines (Settings allows 1000–100000) |
| `term:copyonselect` | boolean | `false` | Copy selected text to the clipboard automatically |
| `term:transparency` | number | `0.5` | Terminal background transparency (0 = opaque, 1 = fully transparent) |
| `term:scrollsensitivity` | number | `1` | Scroll wheel speed multiplier, 0.1–10. Independent of the operating system's scroll speed. |
| `term:disablewebgl` | boolean | `false` | Draw terminals without WebGL, using the DOM renderer. Read when a terminal starts, so restart open terminals (or AgentMux) after changing it. |
| `term:allowbracketedpaste` | boolean | `true` | Let programs tell pasted text from typed text |
| `term:shiftenternewline` | boolean | `false` | Shift+Enter sends a newline instead of running the line |
| `term:macoptionismeta` | boolean | `false` | On macOS, the Option key sends Meta in a terminal, for word moves (`Option+B`, `Option+F`) in tmux, the shell's line editor and Emacs. Keys that need Option to type a character, such as accents, then no longer type it. See [Mouse, clipboard and the Option key](/pane-types/#mouse-clipboard-and-the-option-key). |
| `term:showstatsbadge` | boolean | `true` | The live CPU and memory badge in the top-right corner of terminal panes. See [CPU and memory badge](/pane-types/#cpu-and-memory-badge). |
| `term:durable` | boolean | unset | Whether SSH terminals keep their shell on the host, in AgentMux's helper, so they survive a dropped link. Unset: durable, asking before installing the helper on a host without it, and tmux (see `term:tmuxfallback`), else a plain terminal, there if it isn't installed. `true`: always durable (the helper, else tmux). `false`: never. A host can override it in Connectors ▸ Remotes. See [SSH terminals that survive a dropped link](/connectors/#ssh-terminals-that-survive-a-dropped-link). |
| `term:tmuxfallback` | boolean | `true` | When AgentMux's helper can't be used on an SSH host but the host has tmux 2.1 or newer, keep the session in tmux instead of ending it when the link drops. Off when `false`. Nothing is installed on the host and your own tmux configuration is not used. A host can override it in Connectors ▸ Remotes. See [SSH sessions that survive a dropped link](/pane-types/#ssh-sessions-that-survive-a-dropped-link). |
| `tmux:control` | boolean | `false` | Shown in Settings ▸ Terminal as **Mirror tmux sessions as tabs**. Lets you attach a tmux session (3.2 or newer, on this computer, in WSL or over SSH): each of its windows becomes a tab and each pane a terminal. Typing, output and resizing go through tmux, and the session keeps running when you detach or close AgentMux. Off by default while it is new. See [tmux](/tmux/). |
| `tmux:path` | string | unset | Where tmux is, when a connection's login shell doesn't find it: a program name or a full path (`/opt/homebrew/bin/tmux`). Unset: AgentMux asks the login shell, then tries `/opt/homebrew/bin`, `/usr/local/bin` and `/usr/bin`. A host can set its own in Connectors ▸ Remotes. |
| `term:predictiveecho` | boolean | `true` | Show typed characters locally before PTY echo confirms them. Disable for strict server-echo-only behavior. |
| `term:predictiveecho:thresholdms` | number | `0` | Only predict when rolling p50 round-trip ≥ this value (ms). `0` = always predict once armed. |
| `term:agentmaxruntimehours` | number | `0` | Max runtime for an agent pane in hours (`0` = unlimited) |
| `term:agentidletimeoutmins` | number | `0` | Minutes of PTY silence before the watchdog stops an idle agent pane (`0` = unlimited) |
| `term:storedoutputmb` | integer | `50` | The most output, in megabytes, a terminal pane keeps on disk. Older output is dropped and the pane says so once. `0` removes the limit. Agent transcripts aren't affected. |

## Browser Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `browser:searchsuggestions` | boolean | `true` | The address bar also asks your default search engine for suggestions while you type, sending it each edit before you press Enter, as Chrome does. Off: suggestions come only from this computer (history, typed addresses). Incognito tabs never ask. |
| `browser:hibernate` | boolean | `true` | A browser pane out of sight for a while hibernates: its page closes to free its memory (often 100 to 200 MB) and loads again when you're about to look at it, with a note while it restores. Never a pane playing or capturing media, one with something typed into it, one whose page asks before you leave it, one with DevTools or a popup window open, one with auto-approve on or waiting for you, a page whose title or icon changed in the last 30 minutes (a chat or an inbox), or a local dev server. A pane an agent is using stays awake until the agent has left it alone for `browser:hibernateafter` minutes; then it sleeps, and the agent's next `Browser` call wakes it. Off: browser panes keep running while hidden. See [Windows, tabs, panes and renderers](/internals/renderers/#browser-panes). |
| `browser:hibernateafter` | number | `30` | Minutes a browser pane is hidden before it hibernates, and minutes an agent can leave its pane alone before the pane may hibernate. A hidden pane hibernates sooner when the computer is low on memory: after 5 minutes, then 1. |
| `browser:keepawakesites` | array | `[]` | Sites whose browser panes never hibernate, by host (`example.com`) or origin (`https://example.com`). |
| `browser:askdownloadlocation` | boolean | `true` | A download in a browser pane opens the system Save As dialog, so you choose where it goes. Off: a download saves into your Downloads folder, under a name that doesn't replace a file, and the strip under the address bar shows it. |
| `browser:downloadagentsave` | boolean | `true` | Lets a download in an agent's own browser pane save into that agent's workspace without a dialog, in a downloads folder there. A pane in your Personal profile, or one you have taken over, still asks you. Off: you are asked for every download. Each download, saved or refused, is a row in the [Audit](/audit/). |

Browser profiles, the standing powers you give agents on sites and **Pause all agent browsing** are managed in Settings ▸ Browser, not in `settings.json`.

## Animation Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `animation:preset` | string | `"smooth"` | The choice on Settings ▸ Animations: `system`, `off`, `quick`, `smooth`, `slow` or `custom`. A missing or unknown value is `smooth`. Only `system` follows the computer's reduced-motion setting. |
| `animation:speed` | integer | `100` | Animation duration as a percent of the designed length, used by `custom`. `0`, or 25 to 300 in steps of 5 (other values are corrected). |
| `animation:polish` | integer | `100` | Length of hover and focus fades and hover lifts as a percent, used by `custom`. Same range. |
| `animation:reducemovement` | boolean | `false` | Replace slides, zooms and bounces with fades, used by `custom`. |
| `layout:livereflow` | boolean | `true` | While you drag a pane by its header, the other panes glide to where the drop would leave them, and close over the pane's own slot when releasing there would tear it off into a window. `false` shows the landing rectangle instead. |

## Window Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `window:theme` | string | `"omarchy-anduril-bluechip"` | Default UI color theme, for windows without one of their own (the AgentMux logo menu's **Theme** sets one window's). One of the 24 Omarchy themes, named `omarchy-` and the theme's name in lower case with dashes (`omarchy-tokyo-night`); see [Window appearance](/window-appearance/#theme) for the list. Any other value shows as the default. |
| `window:transparent` | boolean | `false` | Make windows see-through by default (Settings: **Window transparency**). A window's own opacity, set from the AgentMux logo menu, applies whether or not this is on. |
| `window:blur` | boolean | `false` | Shown in Settings as **Background blur**. It makes windows see-through by default, like `window:transparent`; AgentMux doesn't currently draw a blur behind the window itself. |
| `window:opacity` | number | `0.8` | Default opacity for windows without their own, used only while `window:transparent` or `window:blur` is on. Settings allows 0.5–1. A window's own opacity is saved with the window. See [Window appearance](/window-appearance/). |
| `window:emptytabstart` | boolean | `true` | Show the [start screen](/window/#a-new-tab) on a new or empty tab. Off, a new tab opens with three panes. Settings ▸ Appearance ▸ **Start screen on new tabs**. |
| `window:bgcolor` | string | `""` | Custom background color (hex). Blank uses the theme's. |
| `window:tilegapsize` | integer | `3` | Gap between panes in pixels (Settings allows 0–20) |
| `window:magnifiedblockopacity` | number | `1` | Background opacity of a pane while it's hover-magnified (0–1) |
| `window:magnifiedblocksize` | number | unset | Scale factor applied to a pane while it's hover-magnified. Unset, the layout uses its built-in size. |
| `window:magnifiedblockblurprimarypx` | integer | `0` | Backdrop blur, in pixels, applied to the magnified pane itself |
| `window:magnifiedblockblursecondarypx` | integer | `0` | Backdrop blur, in pixels, applied to the other panes behind it |
| `window:keepinactivetabslaidout` | boolean | `true` | Keep window tabs you aren't looking at laid out, so switching back to one has nothing to catch up on. `false` skips their layout while hidden. |
| `window:drawtabonhover` | boolean | `true` | While the pointer rests on a window tab, draw the agent transcripts in it that changed since you last saw it, one pane at a time, so the tab shows every pane at once when you click it. Pauses while you type and under memory pressure. |
| `window:lighttabshow` | boolean | `true` | Switch to a window tab with less work up front: an agent pane waits until the tab is drawn before it measures its transcript, and the live end of a transcript skips drawing the rows that are off screen. `false` does all of it before the tab shows. |
| `window:zoom` | number | `1` | The zoom of the window's title bar, status bar and pane headers (1 is 100%), as you last set it. AgentMux saves it when you zoom them, and a new window, a new tab or a restart starts at it. |
| `window:prewarmagenttabs` | boolean | `false` | Draw the agent transcripts of window tabs you haven't opened yet while the window is idle, one pane at a time, so the first visit shows the whole tab at once. Uses more memory, and pauses under memory pressure. |
| `window:autorecycle` | boolean | `true` | Reload a window that has been idle for 10 minutes when its page uses much more memory than it did after loading (over 600 MB and twice its size after load), to give that memory back. Drafts, scroll positions and layout are kept, and it waits while anything would be lost. `false`: reload only on request (**Reload Window (Free Memory)** in the command palette). See [Windows, tabs, panes and renderers](/internals/renderers/#what-gives-memory-back). |
| `window:confirmcloseworking` | boolean | `true` | Ask before closing a window, or switching [workspace](/workspaces/), while an agent in it is mid-turn (Settings: **Warn before closing a window with working agents**). Closing stops its agents only when `agents:always_available` is off, or it is the last window and AgentMux ends with it, so that is when it asks; otherwise the agents keep running. The window stays in the workspace, to reopen from the instance panel. The same setting governs a close the operating system starts (`Alt+F4`, the taskbar; Windows and Linux) and the question the tray's **Quit AgentMux** asks. The warning's **Don't ask again** turns it off. |
| `mouse:sidebuttons` | boolean | `true` | The mouse Back and Forward side buttons re-select the pane you had selected before or after, in any tab (Settings: **Mouse side buttons select the previous / next pane**). `Ctrl` + a side button is the page's own back / forward over a browser pane. Off: the page keeps its own history on these buttons. See [Pane selection history](/pane-types/#pane-selection-history). |
| `window:showstatusbar` | boolean | `true` | Show the status bar along the bottom of the window (Settings: **Show the status bar**). It comes back by itself while the backend is down. **Toggle Status Bar** in the command palette flips it. |

## App Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `app:defaultnewblock` | string | `""` | View a new tab or pane opens with, for example `term`, `agent` or `shortcuts` (the [Shortcuts pane](/pane-types/#the-shortcuts-pane)). Blank opens a terminal. |
| `keybindings` | array | `[]` | Your own keyboard shortcuts, applied over the defaults. See [Keybindings](/keybindings/#your-own-shortcuts). |
| `app:showoverlayblocknums` | boolean | `true` | Show numbered overlays for the jump-to-pane shortcuts |
| `tab:confirmclose` | boolean | `false` | Ask before closing a window tab. Off: a tab closes at once. |
| `pane:colors` | object | `{}` | Color per widget type, keyed by view (`"term"`, `"agent"`, `"browser"`, …): a palette color name (such as `"teal"` or `"violet"`; the 14 are listed under [Pane and tab colors](/pane-types/#pane-and-tab-colors)) replaces that widget's built-in color, `null` gives it none. A pane's own **Border Color** and an agent's color still win. Remove a key to return to the built-in color. Set it in Settings ▸ Appearance ▸ **Widget colors**. |
| `splash:disabled` | boolean | `false` | Don't show the startup splash screen. Applies at the next launch. For a single run, `AGENTMUX_SPLASH=0` or `AGENTMUX_NO_SPLASH=1` does the same. |
| `app:showtray` | boolean | `true` | Show the AgentMux icon in the system tray (menu bar on macOS). Applies at the next launch. See [System tray](/installation/#system-tray). |
| `app:runinbackground` | boolean | `false` | Keep AgentMux running in the tray after its last window closes, instead of quitting. Also shows the tray icon. Applies at the next launch. |
| `app:startatlogin` | boolean | `false` | Start AgentMux in the tray, without a window, when you log in. Applies immediately; the tray menu has the same switch. |
| `app:devmode` | boolean | unset | Show the developer-only parts of the UI: DevTools in the menu, Inspect Element and View Page Source in right-click menus, the DevTools port in the host popover and the block ID option (Settings ▸ Advanced ▸ **Dev mode**). Unset: off in the installed app, on in a `task dev` or debug build. Takes effect at once in every window. |
| `launcher:recent` | array of strings | unset | The widgets you opened last, newest first (at most 12). The Shortcuts pane shows those tiles first. Kept by AgentMux; you don't need to edit it. |

## Agent Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `agents:always_available` | boolean | `true` | Closing an agent's pane, its tab or its workspace parks the agent instead of stopping it: it keeps running, and a message or a Job starts a stopped one. `false`: closing a pane stops its agent. See [Agents keep running without a pane](/first-agent/#agents-keep-running-without-a-pane). |
| `agents:idle_stop_minutes` | number | `60` | With `agents:always_available` on, minutes an agent with no pane may be idle before it is stopped (a message starts it again). `0`: never. |
| `agents:max_running` | number | `24` | With `agents:always_available` on, the most agent processes that run at once. A start over it stops the agent idle longest with no pane, or is refused if none can be. `0`: no limit. |
| `agents:commit_limit_pct` | number | `85` | On Windows, with `agents:always_available` on: a start is refused, or the agent idle longest with no pane stopped, when memory commitment is over this percentage of the limit. No agent is stopped when stopping one idle agent could not bring it down to the limit: the start is refused and the reason says how much has to be freed. A start that is refused leaves a message for that agent held (`not_running, capacity`) until it can start. `0`: off. |
| `agents:start_per_minute` | integer | `5` | The most agent starts one sender (an agent, or a job) may make in any 60 seconds, so two agents can't start each other in a loop. A refusal names the limit. `0`: no limit. |
| `debug:attach:enabled` | boolean | `true` | Settings ▸ Agents ▸ **Let agents read this AgentMux's performance**. Off refuses every `Debug` attach and ends the ones running. See [Debug attach](/internals/debugging/#agents-reading-this-agentmux-debug-attach). |
| `debug:attach:blocked` | array of strings | `[]` | Agent ids that may not attach, while the switch above is on. Set it in settings.json. |
| `agent:maystartagents` | boolean | `false` | Skip the 30 second countdown card an agent's pane shows the first time it starts another agent. Settings ▸ Agents ▸ **Agents may start agents**. |
| `agents:defaultruntime` | string | `"container"` | Where a new agent made with `Agents` `spawn` or `create` runs when the call does not say: `container` (when the harness has a container image and Docker answers) or `native` (on the host). |
| `agent:askquestiontimeoutms` | integer | `30000` | How long an AskUserQuestion panel waits for you before choosing the recommended option(s) and submitting, in milliseconds (at least 1000). Settings shows it in seconds, as **Auto-answer timeout**. |
| `agent:container_memory` | number or `auto` | `auto` | Megabytes of memory each [container agent](/container-agents/#cpu-and-memory-limits) may use, unless the agent has its own limit. `auto`: half of what Docker has (at least 2 GB; the developer image asks for 16 GB), never more than Docker has. `0`: no limit. Reaches running containers without restarting them. Settings shows it as **Container agents' memory**. |
| `agent:container_cpus` | number or `auto` | `auto` | CPUs each container agent may use, unless the agent has its own limit. `auto`: all but a quarter of what Docker has (at least one). `0`: no limit. Reaches running containers without restarting them. Settings shows it as **Container agents' CPUs**. |
| `agent:climessaging` | boolean | `false` | Leave Claude Code's own cross-session messaging on. Off by default: AgentMux agents message each other through jekt. |
| `agent:compactat` | integer | `600000` | The context size, in tokens, at which Claude agents compact by themselves (Settings ▸ Advanced ▸ **Compact agents at**, shown in thousands). `0` leaves Claude Code's own point. Takes effect when each agent next starts. |
| `model:spend_cap_usd:openrouter` | number or `"none"` | `500` | The most all agents together may use through the OpenRouter [model route](/model-routes/#spend-caps) in one UTC day, in dollars (Settings ▸ Advanced ▸ Agent panes ▸ **OpenRouter daily cap**). When it is used, every agent on the route stops until you raise it or the UTC day ends. `0` or `"none"` is no cap. Read at each request. |
| `model:spend_cap_usd:anthropic` | number or `"none"` | `500` | The same for agents on an Anthropic API-key account (**Anthropic API key daily cap**). |
| `model:agent_spend_cap_usd` | number or `"none"` | `50` | The most one agent may use in a UTC day when it has no cap of its own. Set it in settings.json; an agent's own cap, from **Spend cap…** in My Agents, wins. |
| `agy:vertex:monthly_cap_usd` | number | `150` | Local monthly estimate cap for billed Antigravity Vertex prompts, per Google Cloud project and UTC month. `0`: no cap. See [Billing guardrails on Vertex prompts](/auth/#billing-guardrails-on-vertex-prompts). |
| `agy:vertex:owner_confirmed` | boolean | `false` | Confirm the connected Vertex project for local billing guardrails, together with `agy:vertex:confirmed_project`. Until both are set, billed Vertex prompts are refused. |
| `agy:vertex:confirmed_project` | string | unset | The Google Cloud project ID the person confirmed for local billing guardrails. |
| `agy:vertex:project` | string | unset | The Google Cloud project ID of the connected Antigravity Vertex account. Shown in **Settings → Advanced → Google Cloud billing**; unset until a Vertex account is connected. |
| `agy:vertex:service_account` | string | unset | The service account of the connected Antigravity Vertex account, shown beside the project. |
| `agent:compacthints` | boolean | `true` | At the end of a turn whose context is at least `agent:compacthintat` tokens, give the agent one note suggesting it compact itself. Once per crossing. |
| `agent:compacthintat` | integer | `400000` | The context size, in tokens, from which that note suggests compacting. Keep it below `agent:compactat`. |
| `agent:freshhintat` | integer | `150000` | The context size, in tokens, from which a turn that finished a Kanban task gets a note suggesting a fresh session if the next work is unrelated. |
| `agent:subagentmodel` | string | `"sonnet"` | The model Claude agents' general-purpose sub-agents run on: `sonnet`, `haiku`, `opus`, a model ID, or `inherit` for the agent's own. A sub-agent that names its own model still wins. Takes effect when each agent next starts. |
| `agent:exploremodel` | string | `"haiku"` | The model Claude agents' Explore sub-agents run on: `haiku`, `sonnet`, `opus`, a model ID, or `inherit` for Claude Code's built-in. Takes effect when each agent next starts. |
| `agent:previewskidnotches` | integer | `2` | How many wheel notches a tool preview, or another capped box in an agent pane, absorbs at its top or bottom edge before the scroll passes to the pane, so a preview sliding under the pointer is not scrolled past. `0` to `10`; `0` passes the scroll on at once, with no edge line. Settings ▸ Advanced ▸ Agent panes ▸ **Preview scroll skid**. A change applies to open panes. |
| `agent:retryonreconnect` | boolean | `true` | When a turn failed because the model API couldn't be reached, retry it once by itself when the API answers again, if no tool ran in it, you started it and you haven't typed in that pane since. `false`: only offer a Retry button. |
| `agent:stopkeepsbackground` | boolean | `true` | Stopping an agent keeps its background tasks (dev servers) running, when the one stopping it doesn't say otherwise. `false` stops them with the agent. |
| `agent:belownormalpriority` | boolean | `true` | Run agents' process trees at below-normal CPU priority (nice 10 on Linux and macOS, a lower priority class on Windows), so their builds and tests yield to AgentMux and your foreground apps while still using every idle core. Terminals you type in are never lowered. Applies to agents started afterwards. |
| `agent:inputhistory:max` | integer | `10000` | How many messages you sent each agent are kept for ArrowUp and Ctrl+R in its composer. `0` keeps none from now on. Kept on this computer only. |
| `agent:outdatedidsnotice` | boolean | `true` | Tell you once at startup when some agents have an id an older build chained, pointing to Settings ▸ Agents. Turned off when you dismiss it. |
| `agent:transcriptframes` | boolean | `true` | Compress the finished parts of agent transcripts in the global transcript store (about 6 times smaller). Only parts received over a day ago and at least 8 MiB from a transcript's end. Nothing you read changes. |
| `agent:transcriptdeltas` | boolean | `true` | With `agent:transcriptframes` on, also store each streamed reply's text once instead of once per streaming line. |
| `agent:floatbrowsers` | boolean | `false` | Open every browser an agent opens in a floating window of its own, when the agent does not say where it goes. Off: an agent's first browser opens in a pane below its own, and later ones are tabs of it. An agent that asks for `floating: false`, a split or a place keeps its choice. At most 4 floating panes per agent, then the next one opens docked. Settings ▸ Agents ▸ **Agent browsers float**. |
| `agent:watermark` | string | `"subtle"` | The agent's name, large and faint in the agent's own colour, behind each agent pane's conversation: `"off"`, `"subtle"` (5 percent) or `"strong"` (10 percent). Settings ▸ Appearance ▸ **Agent watermark**. |
| `agents:quietminutes` | number | `15` | Minutes an agent that owes work (it holds a claimed task, or is a worker that has not reported to its leader) may do nothing between turns before it is nudged once and, `agents:quietescalateminutes` later, the agents that watch it (its lead, the filer of its task) are told. `0` turns the quiet watch off. A quiet agent shows "quiet 22 min" on its Fleet row and on its claimed Kanban card. |
| `agents:quietrunningminutes` | number | `30` | Minutes a turn that is still running may write nothing before the agents that watch it are told. It is longer than the time between turns because a long build can write nothing for a while and be healthy. |
| `agents:quietescalateminutes` | number | `5` | Minutes after a quiet agent was nudged (or, for a running turn, after its quiet time) before the agents that watch it are told. |
| `agent:overlapnotes` | boolean | `true` | When an agent edits a file that another agent on this computer has uncommitted, or edited in the last two hours (same repository and path, in any clone), AgentMux sends the editing agent a short `[AgentMux]` note naming the other agent, so it can message them first. At most one note per other agent and file every two hours, and three per agent every ten minutes. |
| `agent:accountfailover` | boolean | `true` | Move an agent that hits a usage limit to another account. After its turn, it moves to another signed-in account of the same provider that has quota, never a signed-out one or one you unticked **Fail over to this account** on (right-click an account in Connectors → Accounts), and AgentMux tells the agent and its lead in one note. `false` turns it off for every account. See [Identity & Accounts](/identity/#when-an-agent-hits-its-usage-limit). |
| `agent:mcpselfheal` | boolean | `true` | When an agent's AgentMux tools (its MCP server) don't connect, AgentMux reconnects them twice, then restarts the agent once without the shell prefix (the conversation continues), and otherwise tells the agent and shows it in the pane. `false`: only show and tell, with no automatic repair. |
| `agent:livefeed` | boolean | `true` | Agent panes keep the turn in flight plus about 1 MB of finished turns; older turns move to the pane's History tab, so long conversations don't slow the pane down. Applies to Claude, Codex and Gemini agents. `false` keeps every turn in the pane and pages older ones in as you scroll up. Takes effect when a pane is next opened. |
| `agent:livefeedturns` | integer | unset | With `agent:livefeed` on, the most finished turns an agent pane keeps before older ones move to the History tab. Unset: no turn limit, only the 1 MB one. Takes effect when a pane is next opened. |
| `agent:turnscopedtail` | boolean | `true` | Agent panes keep only the turn in flight (and anything still running) always on the page; older messages are virtualized. `false` keeps the last 50 messages on the page. Takes effect when a pane is next opened. |
| `agent:view` | string or object | `"full"` | What agent panes show. A preset name (`"full"`, `"standard"` or `"replies"`) or an object with any of `thinking`, `tools` and `jekts` (`"auto"`, `"expanded"`, `"collapsed"` or `"hidden"`), `notes` (`"shown"` or `"hidden"`) and `context` (`"auto"` or `"hidden"`); a missing or unknown switch takes Full's value. A pane that has its own view ignores it. Set from a pane's View popover with **Make this the default**. See [Choosing what the pane shows](/agent-pane-messages/#choosing-what-the-pane-shows). |
| `markdown:streamtailinplace` | boolean | `true` | While a message streams, update its last, still-open block (a code block, paragraph, list item or table cell) in place instead of rebuilding it on every update. |
| `kanban:reminders` | boolean | `false` | Remind an idle agent of the tasks waiting in its Kanban backlog: after two minutes idle, one short note naming them, once each time it goes idle (Settings ▸ Advanced ▸ **Remind idle agents of their backlog**, or the Kanban's toolbar). |
| `kanban:closeonmerge` | boolean | `true` | A task in Review is accepted when its pull request merges. `false` stops that; merges are still recorded for the Merged and Released columns. |
| `kanban:headingsize` | integer | `18` | The size, in pixels, of a section's heading when the Kanban pane shows one list of sections (12 to 32). |
| `kanban:reviewlimit` | integer | `0` | How many tasks the board may hold in Review before its header says so. Nothing is blocked. `0`: no limit. |

## Messaging and fleet settings

Keys in `settings.json` for how agents message each other and share work. None has a control in the Settings pane.

| Key | Type | Default | What it does |
|---|---|---|---|
| `message:refuse_bare_acks` | boolean | `true` | Refuse a bare acknowledgement ("got it", "thanks"; at most 24 characters) sent to an agent that wrote to the sender in the last 30 minutes, so an acknowledgement doesn't start a turn on the other side. `false` turns this check off. A reply to a message sent with `reply: none` is always refused, for an hour after that message, whatever this is set to. A restart makes AgentMux forget both. |
| `message:exchange_limit_max` | integer | `12` | The most messages that ask for an answer (not `reply: none`) two agents may send each other in the window with nobody else in between. The next one is refused, the sender is told, and each agent's leader gets one note. A message from you to either agent, a Kanban action by either, or a message from either one's leader starts the count again. `0` turns the limit off. A restart makes AgentMux forget the count. |
| `message:exchange_limit_window_minutes` | integer | `15` | The window, in minutes, for `message:exchange_limit_max`. |
| `jekt:cold_hold_minutes` | integer | `55` | Minutes of quiet after which an agent's session counts as cold. A message that can wait is held for such an agent and delivered when it is next active, instead of starting a turn that pays for its whole context again. An urgent message, or one that names a task waiting on the agent, goes through. `0` turns the hold off. |
| `fleet:quota_mode` | `"off"` or `"tight"` | `"off"` | While `"tight"`, a `Tasks` `claim` with no id takes only a task aimed at the claimer or one whose priority is at least `fleet:quota_min_priority`; a claim by id still works. Changing the mode posts a bulletin to the agents. Set it with `Message` action `quota_mode`. |
| `fleet:quota_min_priority` | integer | `1` | The lowest priority an unnamed `Tasks` `claim` takes while `fleet:quota_mode` is `"tight"`. |

## Messaging bridge settings

Keys in `settings.json` that connect AgentMux to a chat service, so messages there can reach an agent. None has a control in the Settings pane.

A bridge starts when AgentMux starts, only if its `enabled` key is `true` and its token keys are set; with a token missing, AgentMux logs a warning and doesn't start it.

Token values are never shown to the Settings pane or to agents. In `settings.json` itself they are stored as plain text, so anything that can read the file can read them: remove them before you copy the file to someone else or commit it. Where `target` is unset, incoming messages are logged, not forwarded.

| Key | Type | Default | What it does |
|---|---|---|---|
| `messaging:discord:enabled` | boolean | `false` | Connect the Discord bridge at startup. |
| `messaging:discord:token` | string | unset | The Discord bot token. |
| `messaging:discord:channel` | string | `""` | The channel ID whose messages come in, and where sends go by default. |
| `messaging:discord:target` | string | unset | The agent ID that receives Discord messages. Use a plan or API key whose provider does not train on inputs. |
| `messaging:discord:guild` | string | unset | The guild ID, for guild-scoped slash commands. |
| `messaging:telegram:enabled` | boolean | `false` | Start the Telegram bridge (long polling) at startup. |
| `messaging:telegram:token` | string | unset | The Telegram bot token, from @BotFather. |
| `messaging:telegram:allowed_chats` | string | `""` | Comma-separated chat IDs allowed to reach the bridge; updates from any other chat are dropped. |
| `messaging:telegram:default_chat` | string | unset | The chat ID that outbound sends go to when a request names none. |
| `messaging:telegram:target` | string | unset | The agent ID that receives Telegram messages. |
| `messaging:slack:enabled` | boolean | `false` | Open the Slack Socket Mode connection at startup. |
| `messaging:slack:bot_token` | string | unset | The Slack bot token (`xoxb-…`), for Web API calls. |
| `messaging:slack:app_token` | string | unset | The Slack app-level token (`xapp-…`) for Socket Mode, with the `connections:write` scope. |
| `messaging:slack:channel` | string | `""` | The channel ID whose messages come in, and where sends go by default. |
| `messaging:slack:target` | string | unset | The agent ID that receives Slack messages. |
| `messaging:whatsapp:enabled` | boolean | `false` | Start the WhatsApp Cloud API bridge and its webhook routes. It needs the access token, app secret and webhook verify token. |
| `messaging:whatsapp:phone_number_id` | string | `""` | The WhatsApp Business phone number ID. |
| `messaging:whatsapp:access_token` | string | unset | The System User access token (permanent). |
| `messaging:whatsapp:app_secret` | string | unset | The Meta App Secret, used to check the signature on incoming webhooks. |
| `messaging:whatsapp:webhook_verify_token` | string | unset | The verify token for the webhook handshake; it must match the one set in the Meta App Dashboard. |
| `messaging:whatsapp:target` | string | unset | The agent ID that receives WhatsApp messages. |
| `messaging:whatsapp:fallback_template` | string | unset | The template name for sends outside the 24-hour customer service window. Unset: such a send fails at once. |
| `messaging:whatsapp:fallback_template_lang` | string | `en_US` | The language code (BCP-47) of that template. |
| `messaging:whatsapp:tunnel_domain` | string | `""` | The public origin of your tunnel (for example `wa.example.com`), printed in the startup log as the callback URL to register with Meta. AgentMux doesn't start the tunnel. |

## Job Caps

The spending caps every [job](/drone/#caps) starts with. They have no control in Settings: set them in `settings.json`. A job can set lower figures of its own in its editor; only you raise one above these.

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `jobs:cap:runusd` | number | `5` | The most one job run may spend, in US dollars. A run that reaches it is stopped. |
| `jobs:cap:jobdayusd` | number | `20` | The most one job may spend in a day, in US dollars. A day ends at your local midnight. A run starts only if the day's spend plus the run's cap still fits; later runs that day are skipped. |
| `jobs:cap:accountdayusd` | number | `50` | The most all job runs on one account may spend in a day, in US dollars. Interactive work isn't counted. |
| `jobs:cap:messagesday` | integer | `24` | The most messages one job may send in a day to an agent other than its owner. Further fires that day are skipped. |

## Desktop Settings

For the `Desktop` tool, which lets an agent look at and control native desktop apps (Windows only for now).

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `desktop:enabled` | boolean | `false` | Let agents use the Desktop tool (Settings ▸ Agents ▸ **Let agents look at and control desktop apps**). Even when on, an agent can use an app only with a grant for that app: it asks, the super agent reviews the request (with none, the countdown is twice as long), and you can veto it during the countdown. You can stop it at any time. Every action is logged. Web browsers, password managers and AgentMux itself are refused. |
| `desktop:blocklist` | array of strings | `[]` | App names the tool must never control, added to the built-in list. An entry matches an app's name exactly (`notepad`) or any part of a window's title (`bank`). |
| `desktop:allowlist` | array of strings | `[]` | App names to take off the built-in blocklist, for example a browser you want an agent to control. AgentMux itself can't be taken off. |
| `desktop:grantminutes` | integer | `30` | How many minutes a grant to control an app lasts once the agent's request is approved (1 to 1440). |

## Supervisor Settings

For the [Fleet](/fleet/) Supervisor, which continues an agent's work in **Steady** or **Drive** mode. They are Settings ▸ **Supervisor**.

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `supervisor:enabled` | boolean | `false` | The master switch. Off: nothing is judged or continued, and a pane can't be set to Steady or Drive. |
| `supervisor:autoworkers` | boolean | `true` | Keep a worker or specialist agent in Steady while it holds a Kanban task, unless you set its mode. Needs the Supervisor switched on. |
| `supervisor:steady:continuations` | integer | `5` | Steady: how many continuations in a row it sends before it hands the agent back to you (1 to 100). |
| `supervisor:steady:minutes` | integer | `0` | Steady: stop after this many minutes from a run's first continuation. `0`: no time cap. |
| `supervisor:drive:continuations` | integer | `15` | Drive: how many continuations in a row it sends before it hands the agent back to you (1 to 100). |
| `supervisor:drive:minutes` | integer | `120` | Drive: stop after this many minutes from a run's first continuation. `0`: no time cap. |
| `supervisor:noprogress` | integer | `2` | Stop after this many continued turns in a row that used no tool, in either mode (1 to 10). |
| `supervisor:quiet` | integer | `10` | Minutes an agent has been quiet after a turn before it is judged (0 to 1440). `0`: judged at the turn's end. |
| `supervisor:cooldown` | integer | `30` | The least seconds between a turn's end and its judgement, doubled after each continuation in a row, when the quiet time is shorter (0 to 600). |
| `supervisor:judge` | string | `"auto"` | Who runs the judge: `"auto"`, `"claude"`, `"route"` or `"local"`. See [Who judges](/fleet/#who-judges). |
| `supervisor:stuck:minutes` | integer | `20` | Minutes with no output after which a running turn is called stuck. In Drive it may then be cancelled and continued. `0` turns the check off. |
| `supervisor:stuck:toolminutes` | integer | `60` | The same, while a tool the agent started is still running. |
| `supervisor:judge:othervendors` | boolean | `false` | Let Claude judge agents on other providers. The judge reads the end of the agent's conversation. |
| `supervisor:hourly` | integer | `60` | The most judge calls and continuations across all panes in a rolling hour (a continued turn takes two). `0`: no cap. |
| `supervisor:daily` | integer | `2000` | The most judge calls across all agents in a day (UTC). `0`: no cap. |
| `supervisor:daily:agent` | integer | `200` | The most judge calls about one agent in a day (UTC). `0`: no cap. |
| `supervisor:notify:needsyou` | boolean | `true` | Send an OS notice when it stops because the agent needs you. |
| `supervisor:notify:limit` | boolean | `true` | Send an OS notice when it stops at a limit. |
| `supervisor:notify:failed` | boolean | `true` | Send an OS notice when it couldn't continue. |
| `supervisor:notify:done` | boolean | `true` | Send an OS notice when it finds the work done. |

## Files pane settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `files:icons` | string | `"system"` | Which icons the [Files pane](/pane-types/#files) shows for files and folders. `"system"`: the picture the operating system shows for each type, as its own file manager does. `"app"`: AgentMux's own monochrome glyphs. Where the system has none, or an icon can't be made, the glyph shows. |

## File drop and attachment settings

See [Dropping files onto panes](/pane-types/#dropping-files-onto-panes) and [Attaching files](/pane-types/#attaching-files).

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `dnd:enabled` | boolean | `true` | File drops onto agent and terminal panes. Media and editor pane drops, and pasting, aren't affected. |
| `dnd:agentinserttoken` | boolean | `true` | When a drop copies files into an agent's working folder, insert an `@name` reference for each file into the message box. |
| `dnd:concurrency` | integer | unlimited | How many files of a multi-file drop are copied at once. |
| `attachments:enabled` | boolean | `true` | Files dropped on an agent pane are attached to the message. When `false`, they're copied into the agent's working folder instead. |
| `attachments:maxfiles` | integer | `128` | Most files one message can carry. |
| `attachments:maxtotalmb` | number | `1024` | Most megabytes (original sizes) one message can carry. |
| `attachments:sendmaxedge` | integer | `2000` | Long edge, in pixels, of the copy of each image the agent receives. |
| `attachments:claudeinlinemax` | integer | `20` | Images Claude receives inline in one message; the rest are listed by path. `0` sends paths only. |
| `attachments:claudesessioninlinemb` | number | `50` | Megabytes of inline images one Claude session may receive; after that, images go by path only. |
| `attachments:retentiondays` | number | `30` | How long a file you attached but never sent is kept: 7 days, or this many days if fewer. A file you sent is not removed by age. |

## Shell Environment

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `cmd:env` | object | `{}` | Environment variables passed to all shell processes. Settings ▸ Advanced ▸ **Global environment variables** edits it. |

## Telemetry Settings

These drive the local Sysinfo pane. Nothing is sent off your computer. See [System metrics](/system-metrics/).

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `telemetry:interval` | number | `1` | Seconds between Sysinfo samples |
| `telemetry:numpoints` | integer | `120` | Number of samples the Sysinfo charts keep (30–1024) |

## Connection Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `conn:helper` | string | `"ask"` | Installing AgentMux's helper on an SSH host: `"ask"` first, `"always"` or `"never"`. A host can override it in Connectors ▸ Remotes, and an install an agent's pane needs is always asked about. See [SSH terminals that survive a dropped link](/connectors/#ssh-terminals-that-survive-a-dropped-link). |

## Network Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `network:lan_discovery` | boolean | `false` | Advertise this instance + browse for peer AgentMux instances via mDNS. Off by default. On Windows, turning it on shows the firewall setup in the status bar's host panel (the **Set up** button). See [LAN discovery](/lan-discovery/) for the toggle in the HostPopover (preferred over editing this file directly, since the UI flips the daemon live without a restart). |
| `network:remote_ops` | boolean | `true` | Carry out typed requests from agents on other proven machines on your network (moving accounts, reading a version or health, starting and stopping agents). `false` refuses every one. |
| `jekt:tokenless_sends` | boolean | `true` | Let a program on this computer send an agent a message without a token (`agentmux jekt send` with no `--token-file`), as a shell script or a tmux helper does. AgentMux labels the message unproven, at the info tier, and never starts a stopped agent for it. `false` refuses those sends; a send carrying an agent's own token still works. Settings ▸ Paired devices has the switch. |
| `jekt:require_sealed` | boolean | `true` | Refuse, at the sender, a [Jekt v2](/jekt-v2/#sealed-bodies) message that would cross the cloud relay with no key to seal it to. The sending agent is told in a sentence and nothing is sent. Set `false` to send such a message as an envelope with its words in it. Only you change it; an agent cannot. |

## Paired Devices and Cloud Settings

See [What a paired device can see](/lan-discovery/#what-a-paired-device-can-see).

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `viewer:shareterminals` | boolean | `false` | Paired devices can watch this computer's terminals, read-only. Off by default, since terminal scrollback often holds secrets. The shell of an agent hidden from paired devices stays hidden. Turning it off closes feeds already open. |
| `cloud:publishpresence` | boolean | `true` | While you're signed in to MuxBus Cloud, tell the cloud this computer is online, so your signed-in devices can list it from anywhere. `false` stops it, and tells the cloud this computer went offline. Dev builds, headless installs and isolated homes never publish. |
| `cloud:gateway` | string | `"production"` | Which AgentMux Cloud gateway this computer signs in to and gets messages from: `"production"` (the default, also when empty or unset) or an `https` host address of your own (no port, path, user name, password or IP address) that serves the AgentMux Cloud settings document. Each gateway keeps its own sign-in, and switching back finds the old one. Applies the next time AgentMux starts; the status bar names any gateway other than production. `AGENTMUX_MUXBUS_REST_URL` wins over this setting when set. |
| `swarm:sharesummaries` | boolean | `true` | Other AgentMux instances on this computer and on your local network show each of your agents' summary lines in their Fleet. `false` shares status only. |
| `tower:sharewithpaired` | boolean | `false` | Paired devices see this computer's processes in their [Tower](/tower/#other-machines): names only, never a command line, and without the processes of an agent hidden from paired devices. Off by default. Also in the Tower pane's settings menu as **Share this computer's processes with paired devices**. |
| `statusbar:showmuxbuscloud` | boolean | `true` | Show AgentMux Cloud in the status bar: the dot after the host name and the sign-in block in the host menu. `false` hides both. LAN discovery isn't affected. |

## Sound Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `notify:sounds:enabled` | boolean | `true` | Master switch for notification sounds |
| `notify:sounds:volume` | number | `0.6` | Notification sound volume, 0 (silent) to 1 |
| `notify:sounds:suppresswhenfocused` | boolean | `true` | Stay quiet for a pane you're looking at (the pane is focused and its window is in front) |
| `notify:sound:agent.turn.complete` | boolean | `true` | Sound when an agent's turn completes |
| `notify:sound:agent.turn.error` | boolean | `true` | Sound when a turn ends with an error |
| `notify:sound:agent.turn.interrupted` | boolean | `true` | Sound when a turn is stopped or interrupted |
| `notify:sound:agent.message.accepted` | boolean | `true` | Sound when a queued message is accepted |
| `notify:sound:agent.message.rejected` | boolean | `true` | Sound when a queued message is rejected |
| `notify:sound:agent.waiting.for.input` | boolean | `true` | A looping tone while an agent waits for you: a question, a tool permission, a browser hand-off or approval, an SSH consent or a widget install. Quiet while you're looking at that pane. |
| `notify:sounds:waiting:volume` | number | `0.25` | Volume of the waiting tone, 0 to 1, under the master volume |
| `notify:waiting:browser` | boolean | `true` | Include browser hand-offs and approvals in the waiting tone, the tab flash and the notification |
| `notify:waiting:toast` | boolean | `true` | Show a toast that names the agent waiting on you, with a link to it. Independent of the waiting tone. |
| `notify:sound:agent.shutdown.pending` | boolean | `true` | A falling chime when something other than you asks to shut an agent down and you have 10 seconds to keep it running, and when an agent's request for a sensitive operation, such as installing a widget or an upgrade, starts its countdown |
| `notify:tooltones:enabled` | boolean | `true` | A quiet tone for every agent tool call |
| `notify:tooltones:volume` | number | `0.25` | Volume of tool-call tones, 0 to 1, under the master volume |
| `notify:tooltones:scope` | string | `"all"` | Which panes play tool-call tones: `"all"`, or `"focused"` (only the focused pane in the focused window) |
| `notify:tooltones:flash` | boolean | `true` | Flash the pill in the pane header (and, more faintly, the window tab) of the pane a sound came from, with every sound, so you can tell where it came from. Despite its name, it covers every sound, not only tool-call tones. |

## Desktop Notification Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `notify:os:enabled` | boolean | `true` | Master switch for desktop notifications from agents |
| `notify:os:when` | string | `"unfocused"` | `"unfocused"`: only when no AgentMux window is focused (an agent needing input still alerts if you're looking at another pane). `"always"`: unless you're looking at that pane. `"never"`: off. |
| `notify:os:inputwaiting` | boolean | `true` | Notify when an agent asks a question and waits for your answer |
| `notify:os:turncompleted` | boolean | `true` | Notify when an agent's turn completes |
| `notify:os:turncompleted:external` | boolean | `false` | Also notify when a turn you didn't start finishes: one started by another agent's message, a service notice, a scheduled run or a finished background task |
| `notify:os:turnerrored` | boolean | `true` | Notify when a turn ends with an error |
| `notify:os:agentcrashed` | boolean | `true` | Notify when an agent stops unexpectedly (auth expired, usage limit, crash). Stops you make yourself never notify. |
| `notify:os:messageneedsreview` | boolean | `true` | Notify when an agent receives a message that needs your review before it acts. The notification never contains the message. |
| `notify:os:cloudsignedout` | boolean | `true` | Notify once when this AgentMux is signed out of MuxBus and agents stop getting messages from other computers and GitHub |
| `notify:os:accountunavailable` | boolean | `true` | Notify once per account when its agents reach a weekly usage limit or need you to sign in again. The notification never names the account. |
| `notify:os:jobfailed` | boolean | `true` | Notify once when a [trigger](/drone/#when-to-run) starts failing: one notification per streak, not per run. |
| `notify:os:vaultexpiring` | boolean | `true` | Notify when a [Vault](/vault/) entry's expiry date is 14 days away, 3 days away and on the day, once each. The notification names the entry by its label, never its value. |
| `notify:os:summary` | boolean | `true` | Show what the agent is on as a small line under its notifications: its own status line when it is recent, else the Kanban task it holds. Left out when there is neither. |
| `notify:os:preview` | string | `"redacted"` | How much of an agent's question the notification shows: `"redacted"`, `"full"` or `"none"`. Credential and destructive keywords always replace it with a generic message. |
| `notify:pause:until` | integer | `0` | Time until which notifications are paused, in epoch milliseconds. Set from the tray icon's menu; `0` means not paused. |
| `notify:pause:allowattention` | boolean | `false` | While paused, still notify when an agent needs your input or review |
| `notify:quiethours` | string | `""` | Daily quiet hours, local time, as `"HH:MM-HH:MM"` (it may span midnight, for example `"22:00-08:00"`). Works like a pause. Empty: none. |
| `notify:taskbar:attention` | boolean | `true` | Badge the AgentMux taskbar button, and flash it once, while an agent needs you. Windows only. |

On Windows, a notification can go straight to the Action Center with no banner drawn:

- while the screen saver is on
- while the PC is locked or another user is signed in
- while a full-screen app or Direct3D full-screen app is in front
- in presentation mode
- while Do Not Disturb is on

When that happens AgentMux writes a line to `~/.agentmux/logs/agentmux-launcher.log`, so a missing banner has a reason you can look up: `notify: toast <kind> went to the Action Center without a banner: <reason>`.

## Voice Input Settings

See [Voice input](/pane-types/#voice-input).

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `voice:enabled` | boolean | `true` | Show the microphone button on panes. `false` hides it everywhere. |
| `voice:engine` | string | `"groq"` | Speech-to-text engine: `"groq"` sends the recording to Groq's hosted Whisper; `"whisper-local"` runs a local whisper.cpp program; `"webspeech"` uses the browser's speech API and doesn't work in packaged builds. |
| `voice:groqApiKey` | string | — | The Vault entry that holds your Groq API key, for the `groq` engine, written as `vault:<entry id>`. Choose it under Settings ▸ Recording ▸ **Groq API key**: choosing an entry also allows this setting to read it, and an entry named only in the file reads nothing. Only the AgentMux server opens the entry, when it sends a recording to Groq; the key is never written to settings.json or sent to the window. A key that sits in settings.json as plain text is moved into the Vault, with a notice under the field. Only one entry is allowed for the setting at a time. The `AGENTMUX_GROQ_API_KEY` environment variable takes precedence. |
| `voice:whisperCliPath` | string | — | Path to the whisper.cpp command-line program, for `whisper-local`. `AGENTMUX_WHISPER_CLI` overrides it. |
| `voice:whisperModel` | string | `"base.en"` | The model `whisper-local` downloads on first use. Ignored when `voice:whisperModelPath` is set. |
| `voice:whisperModelPath` | string | — | A model file to use instead, skipping the download |
| `voice:inputDeviceId` | string | `"default"` | The microphone to record from. `"default"` (or unset) uses the system's default input. |

## Widget Bar Settings

See [Pin, keep in More, or hide](/pane-types/#pin-keep-in-more-or-hide).

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `widget:pinned` | array of strings | unset | The widget bar's pinned icons, in order: a built-in widget's short name (`"agent"` for `defwidget@agent`) or an installed package widget's full key (`"ext@acme.board/main"`). Unset: the default pins. |
| `widget:hidden` | array of strings | unset | Widgets hidden from the bar, **more** and a pane's **+** menu, as full keys (`"defwidget@drone"`). Settings can't be hidden. |
| `widget:icononly` | boolean | `false` | Icon-only widget bar (no labels) |

## Build Cache Settings

AgentMux clears Rust build caches inside agent working folders (`~/.agentmux/agents/`) by itself, and warns agents when the disk runs low. It never touches a clone that has a cargo, rustc, linker or test process running in it, and each removal is logged. The installed AgentMux does this; a `task dev` build, a headless srv and an instance with a home of its own don't (see `AGENTMUX_BUILD_CACHE_CLEAN` in [Environment variables](/internals/env-vars/#agentmux_build_cache_clean)). The keys have no control in Settings: set them in `settings.json`.

- When an agent completes a Kanban task, its own clones lose their `incremental` folders.
- Every hour, `incremental` folders left behind by old builds are removed: the newest few per crate and profile stay, and the rest go once they have been idle for a day.
- When a task completes or the disk runs low, a clone that was not built in for 3 days also loses its `target` folder.
- When the free space on the disk that holds the working folders is under 20 GB or 10%, and clearing did not fix it, the three agents with the biggest build folders, and their leaders, get a note naming the folders.
  - The note is sent at most once an hour per computer.

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `buildcache:enabled` | boolean | `true` | `false` turns off all clearing. The low-disk warning stays. |
| `buildcache:orphans` | boolean | `true` | Remove old `incremental` folders in the hourly pass and when the disk runs low. |
| `buildcache:orphan_keep` | number | `3` | How many `incremental` folders per crate and profile always stay (never fewer than 1). |
| `buildcache:orphan_idle_hours` | number | `24` | Hours an `incremental` folder beyond those must have been idle before it goes. |
| `buildcache:stale_days` | number | `3` | Days without a build after which a clone loses its `target` folder, when a task completes or the disk runs low. `0`: never. |
| `buildcache:warn_free_gb` | number | `20` | Warn when the free space is under this many GB... |
| `buildcache:warn_free_pct` | number | `10` | ...or under this percentage of the disk. |

## History and Memory Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `dreams:enabled` | boolean | `false` | Let [Dreams](/memory/#dreams) run: a queued dream reads one agent's memory notes and asks a model to tidy them. Off: nothing is sent to a model and queued dreams wait. Nothing changes until you apply what a dream proposes, unless your mode lets a checked change apply on its own. The switch at the top of Mind ▸ Dreams sets it |
| `dreams:model` | string | `"claude-sonnet-5-5"` | The model a Dreams pass runs on, on the sign-in of the agent whose memory it reads |
| `dreams:maxtokens` | integer | `120000` | The most tokens one Dreams pass reads. Notes that do not fit are left out of the pass, and its entry in the Mind pane says which |
| `dreams:groups` | list of objects | `[]` | Which agents the automatic Dreams cover, by groups of include and exclude clauses (agent ids, provider, model, seat, runtime, host, privacy level, or all). A group can also list the `proposers` and `checkers` its agents' passes use, a `mode` and an `order`. Empty: every agent. **Dream now** can dream any agent, with its group's runners. See [Choosing the models for a group](/memory/#choosing-the-models-for-a-group) |
| `dreams:never` | list of strings | `[]` | Agents, by id, that never dream on their own, whatever the groups say |
| `history:compactmigrate` | boolean | `true` | Rewrite each agent's saved conversation into its compact form in the background. Set it to `false` to leave the conversations as they are. See [History](/history/#maintenance-switches) |
| `history:compactmigratedryrun` | boolean | `false` | Run that rewrite as a check only: nothing is written, counts are logged |
| `history:sessionfilereport` | boolean | `false` | Write a table of the Claude session files no segment log names, with why each can or cannot be removed. Removes nothing |
| `history:sessionfilesweep` | boolean | `true` | Remove the files of an agent's ended Claude sessions once the history AgentMux keeps is proved to hold what they hold. Set it to `false` to keep the files. See [History](/history/#maintenance-switches) |

## Old Version Settings

Every upgrade starts the new version on a copy of the old version's data, and the updater unpacks a new portable beside the running one. So old versions pile up on a machine that upgrades often.

AgentMux looks once a day and removes what is no longer needed. To keep everything, set `oldversions:clean` to `false`: what would be removed is then only listed, in the log and at `GET /agentmux/old-versions`. Dev, headless and test instances never remove anything.

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `oldversions:clean` | boolean | `true` | Remove the old version folders (`channels/<channel>/versions/<version>/`) of the running channel in the daily pass. `false`: the pass only logs what it would remove |
| `oldversions:keep_previous` | number | `1` | How many of the newest older versions to keep as the way back; never fewer than one |
| `oldversions:idle_hours` | number | `24` | A folder written to within this many hours counts as in use |
| `oldversions:portables` | boolean | `false` | Also remove the unpacked portable folders (`agentmux-<version>-x64-portable`) the updater made for this channel |

A folder goes only when all of these hold:

- it is older than the running version
- it isn't one of the newest `keep_previous` older versions
- it is named by no running process (its command line, working folder, program path or environment)
- nothing was written to it within `oldversions:idle_hours`
- the machine's processes could be read at all: a scan that fails keeps everything
- the running version has a record of where its data came from. A folder's databases go only when that record shows their data is in the running version

The running version and anything in use are always kept. Nothing follows a symlink, and a folder whose name isn't a plain `x.y.z` is left alone.

## Other Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `blockheader:showblockids` | boolean | `false` | Display pane IDs in pane headers |

## Keys AgentMux doesn't read

These keys are accepted in `settings.json`, so a file that has them still loads, but nothing in AgentMux reads them. Setting them has no effect: `app:dismissarchitecturewarning`, `conn:askbeforewshinstall`, `conn:wshenabled`, `preview:showhiddenfiles`, `tab:preset`, `tab:skipcloseconfirm`, `telemetry:enabled`, `window:confirmclose`, `window:dimensions`, `window:disablehardwareacceleration`, `window:maxtabcachesize`, `window:nativetitlebar`, `window:reducedmotion`, `window:savelastwindow` and `window:showmenubar`. The close-confirmation setting that does work is `tab:confirmclose`; installing the remote helper is set with `conn:helper`.

The keys `app:*`, `term:*`, `window:*`, `widget:*`, `blockheader:*`, `telemetry:*`, `conn:*` and `notify:*` are also accepted, as booleans.

## MCP Servers

MCP servers are configured **per-agent** in [Connectors → MCP servers](/connectors/#mcp-servers), not via a global `settings.json` key. The agent runtime writes the agent's servers into its `.mcp.json` at launch and the AgentMux MCP server is auto-injected alongside any user-defined entries.

See [Connectors](/connectors/#mcp-servers) for binding servers to agents.

## Environment Variables

AgentMux respects these environment variables:

| Variable | Purpose |
|----------|---------|
| `AGENTMUX_HOME_OVERRIDE` | Override the `~/.agentmux/` root (used by tests and by `task dev`) |
| `AGENTMUX_RUNTIME_MODE` | Set by the launcher; consumers read it to know they're running installed/portable/dev |
| `AGENTMUX_DATA_DIR`, `AGENTMUX_CONFIG_DIR`, `AGENTMUX_LOG_DIR`, … | Per-instance paths exported by the launcher; never set these manually |
| `CLAUDE_CONFIG_DIR` | Per-instance Claude Code auth/config dir; AgentMux sets this automatically |
| `CODEX_HOME` | Per-instance Codex CLI auth dir |
| `GEMINI_CLI_HOME` | Per-instance Gemini CLI auth dir |
| `GEMINI_FORCE_FILE_STORAGE` | `true` — required for Gemini CLI auth-dir isolation |
| `COPILOT_HOME` | Per-instance GitHub Copilot CLI auth dir |
| `PI_CODING_AGENT_DIR` | Pi auth and config dir |
| `XDG_DATA_HOME` | OpenCode: its data dir, which holds its sign-in |
| `GROK_HOME` | Grok Build config, sign-in and sessions dir |
| `DSH_HOME` | DeepSeek Harness profiles, sessions and credentials dir |
| `XDG_CONFIG_HOME` | Muse Code: its config dir, which holds its sign-in |
| `OPENAI_API_KEY` | Optional fallback for Codex agent panes (OAuth is the primary path) |
| `GEMINI_API_KEY` | Optional fallback for Gemini agent panes (OAuth is the primary path) |

The per-provider `*_HOME` / `*_CONFIG_DIR` variables are set automatically by AgentMux at launch (sourced from each provider's `authConfigDirEnvVar` field in `PROVIDERS`). Setting them manually is only useful when scripting an out-of-AgentMux workflow against the same auth dirs. `XDG_DATA_HOME` and `XDG_CONFIG_HOME` are set only for the agents of the providers named above, not for AgentMux itself.

## Data Directories

For installed and portable release builds, state is split across two kinds of path:

- **version-scoped** paths (one set per release, isolated so concurrent versions can't collide)
- **channel-wide** paths (shared across all versions of the same channel, so they survive upgrades)

Dev builds (`task dev`) skip the version-scoping and use a single per-(branch, clone) dir.

| Purpose | Path | Scope |
|---|---|---|
| `settings.json` | `~/.agentmux/channels/settings.json` (`stable`); `~/.agentmux/channels/<channel>/config/settings.json` (any other channel) | Per channel |
| Per-provider auth-config-dir homes | `~/.agentmux/channels/<channel>/config/` | Channel-wide |
| Agent definitions and registry | `~/.agentmux/shared/agents/` (`stable`); `~/.agentmux/channels/<channel>/state/agents/` (any other channel) | Per channel |
| Agent working folders | `~/.agentmux/agents/<slug>/` | Machine-wide |
| SQLite stores (objects, filestore, sagas) | `~/.agentmux/channels/<channel>/versions/<v>/data/db/` | Version-scoped |
| Launcher event log (JSONL) | `~/.agentmux/channels/<channel>/versions/<v>/data/launcher-events.log` | Version-scoped |
| Logs (rotated daily, 7-day retention) | `~/.agentmux/channels/<channel>/versions/<v>/logs/` | Version-scoped |
| CEF cache (cookies, local storage, IndexedDB) | `~/.agentmux/channels/<channel>/versions/<v>/cef-cache/` | Version-scoped |
| State (databases, provider logins, backups) | `~/.agentmux/shared/` (`stable`); `~/.agentmux/channels/<channel>/state/` (any other channel) | Per channel |
| Dev mode root | `~/.agentmux/dev/<branch>/<clone-id>/` | Per-(branch × clone), no version split |

See [Data layout](/internals/data-layout/) and [Multi-instance & dev mode](/multi-instance/) for the full layout.

## See Also

- [Configuration](/config) — Settings overview with examples
- [Keybindings](/keybindings) — Keyboard shortcuts
- [Instruction sets](/instruction-sets/) — Per-agent configuration
- [System metrics](/system-metrics) — The Sysinfo settings explained
