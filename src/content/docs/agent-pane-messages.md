---
title: What the agent pane shows
description: "Every kind of row an agent pane can show, with one name for each: where it comes from, what it looks like, whether it opens and closes, how much room it takes, and which providers produce it."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

An [agent pane](/pane-types/#agent) shows a lot more than the conversation. This page names every kind of row it can show, so that "the explainer text", "the italic text" and "the grey line about the cloud" each have one name. The names here are the ones the other docs use. Each row also gives the name the code uses, for anyone reading the source or a bug report.

The pane has three places where things appear:

1. **The transcript**, the scrolling list in the middle. Everything in [the transcript table](#the-transcript) lives here, in the order it happened.
2. **The strip above the message box**: things waiting for you, running work, and status. See [Around the transcript](#around-the-transcript).
3. **Overlays**: a hover preview and the `/btw` side question.

By default AgentMux shows **everything** the agent does. The pane's **View** chooses how much of the routine work you see: see [Choosing what the pane shows](#choosing-what-the-pane-shows).

## How rows open and close

Most rows are one line that you can open. The same four rules apply to all of them (`frontend/app/view/agent/virtualization/disclosure.ts`):

- **Fixed**: always shown in full, with nothing to open. Replies, your own messages and most notes are fixed.
- **Open, you can close it**: shown in full; click the row's header (or press `e` with it focused) to fold it to one line.
- **Closed, you can pin it open**: one line; click the header (or press `e`) to pin it open, and again to close it.
- **Held open while it is on screen**: a row that arrives while you are looking at it, such as a tool call that finishes or a message from another agent, stays open until it scrolls off the top of the pane.
  - It is a closed line from then on.
  - Nothing is closed under your eyes, and nothing needs a timer.
  - Leaving the pane and coming back changes nothing.
  - A row held open this way stays open through a restart or an upgrade, until it has been on screen again and has scrolled off the top.
  - One that stays off screen is let go after a minute with the pane shown.

Hovering over a row that has a time shows a small preview with the exact time, how long ago it was, and an estimate of its size in tokens.

Where a row's body is long, it is capped: a body inside a row scrolls within a box of about one sixth of the window height (about 13 lines on a tall window). The reply text itself is never capped.

## Links

A link in a reply, or anywhere AgentMux shows Markdown, opens inside AgentMux when it points at something in it (`frontend/app/element/link-target.ts`, `link-open.ts`, `link-destinations.ts`):

| Link | What it opens |
|---|---|
| A web page (`https://…`) | Your system browser. A middle-click opens it in an AgentMux browser pane |
| A local file: `C:/…`, `C:\…`, `/…`, `~/…`, `\\host\share\…` or a `file:` URL | The **Editor**: a tab of the Editor on screen, else a new Editor pane. A file that isn't there is for the Editor to say so |
| A local folder (a path that ends in `/`, or one that lists) | A **Files** pane on it |
| `agentmux://task/<n>` | The **Kanban** (the one open, else a new one) with task #n's card open |
| `agentmux://agent/<id>` | That agent's pane |
| A place in AgentMux, such as `agentmux://settings/recording` or `agentmux://vault` | That place: a Settings section, a Vault section, a Mind section, a file at a line and so on. A pane already open in the window is reused |
| Any other `agentmux:` link | Nothing: a link only navigates, so AgentMux never hands one to the system |
| `mailto:`, `ssh:` and the like, and a relative link | The system's own handler, as before |

**Ctrl+click** (**Cmd+click** on macOS) on a link, a widget in the bar, a palette entry or a file opens the pane it would open as a [floating window](/pane-types/#floating-panes) instead.

- A task link opens a new Kanban in its own window.
- A host without multiple windows ignores the modifier.
- The middle button on a place link opens it in a new pane.

### Places

A **deep link** names a place with ids, never labels, in the form `agentmux://view/place`.

- A link has one written form, is at most 512 bytes and never names a pane, tab or window.
- A link to a view or place this AgentMux doesn't have opens nothing.

[Deep links](/deep-links/) lists every place. A few examples:

| Link | Opens |
|---|---|
| `agentmux://settings/<section>` | A Settings tab: `appearance`, `animations`, `window`, `browser`, `terminal`, `keyboard`, `sounds`, `notifications`, `recording`, `devices`, `widgets`, `agents`, `supervisor`, `kanban` or `advanced` |
| `agentmux://memory/<section>` | Mind on `global`, `personal`, `skills`, `dreams`, `pollination` or `conversation-history`; `history` and `metrics` open Dreams at their group |
| `agentmux://kanban/task/<n>` | Task #n's card (`agentmux://task/<n>` is the same) |
| `agentmux://kanban/pulls` | The Kanban on the cards with open pull requests |
| `agentmux://audit/<section>` | Audit on `events`, `conversations`, `typed` or `storage` |
| `agentmux://editor/<path>?line=<n>` | A file at a line |

Text in AgentMux that names a place, such as the notice that points you at the setting that fixes it, is a link to it. An agent opens a place with the `Pane` tool's `open` and its `link`: see [Deep links](/deep-links/).

In an agent's reply, a place link keeps the words the agent wrote and, when they aren't the place's own name, shows the real place beside them in muted text: "the docs (Vault)". A link whose words spell a different `agentmux://` address shows the real address instead.

A bare `agentmux://` address in a reply is linked as it is, and one that isn't a place stays text. Shell output and a file's preview never draw a place as a link.

### Names, tasks, pull requests and files

AgentMux finds these in a message and links each to the thing it names, built from the thing itself, never from the text around it:

- **An agent's name** opens its pane. It links only when the name is a whole agent name on your roster, so an ordinary word isn't linked as an agent.
  - A numbered name such as one ending in `#3` links to that agent, never to the plain name.
  - A name two agents share isn't linked.
- **A task number** opens its Kanban card, and a **pull request** or **issue** (`PR #12`, `pull 345`, `owner/repo#12`) opens its page.
- **A web address** opens in your browser.
- **A file** an agent's message names, with a known extension and an optional `:line`, such as `parser.rs`, `todo.md` or an absolute path. It links when it is in the agent's own folders.
  - AgentMux checks it read-only when you hover it.
  - A missing file or one outside the agent's folders is a muted word with the reason.
  - A click opens it as those folders allow.
  - A name that is also a web site, such as one ending in `.rs` or `.sh`, links to the site when the agent has no such file.

The same links appear in a Kanban card's text. A message from another computer makes no file links.

## The transcript

| Name | What it is, and where it comes from | Looks like | Open or closed | Room |
|---|---|---|---|---|
| **Your message** (`user_message`) | What you typed, or a message AgentMux sent as you. | Inverted colours (your text colour as the background) with a thick bar on the left; long lines scroll sideways instead of wrapping. Images you attached show as thumbnails. | Fixed | A few lines |
| **Startup context** (`user_message`, startup) | The text AgentMux gives the agent when a session starts: the session context, [Global Memory](/memory/), the workspace rules. Recognised by its `# Session Context` heading. | One summary line in the same style as your message | Closed; hover to peek, click to pin | One line, or up to the whole text when pinned |
| **Broadcast message** (`user_message`, broadcast) | A message you sent to several agents at once from [Fleet](/fleet/). AgentMux strips the `[BROADCAST:…]` line it wrote and shows a badge in its place. | Your message, with a broadcast badge and the number of recipients | Fixed | A few lines |
| **Supervisor message** (`system_note`, supervisor) | The nudge the [Supervisor](/fleet/#supervisor) sends to keep an agent going. It is not your turn. See [Messages that are not yours](#messages-that-are-not-yours). | A quiet container (thin edge, no inverted colours) headed **Supervisor**, with the mode and the count after it ("drive 2 of 5"), then the nudge as text | Fixed | A few lines |
| **Reply** (`markdown`) | The agent's own words: the explanation between tool calls and the final answer. Text from the model, streamed as it arrives. In bug reports this is "assistant text" or a markdown block. | Normal text with Markdown rendering and highlighted code | Fixed | As long as the answer: from a line to most of the pane |
| **Thinking** (`markdown`, thinking) | The model's reasoning, for providers that send it. | Italic, dimmed to about 60% opacity, with a thin bar on the left and a faint tint | Fixed (always shown) | A few lines to many; as long as the reasoning |
| **Canceled thought** (`markdown`, canceled) | A thought or reply that was cut off when the turn ended or the agent stopped. | Dimmed, headed "Canceled — partial thought" | Closed; click to open | One line |
| **Tool row** (`tool`) | One call the agent made to a tool: a command, a file read or edit, a search, an MCP tool. Created when the call starts and updated in place with its output and result. See [Tool rows](#tool-rows). | One line: status icon, tool name, the path or command, how long it took | Open while it runs; held open when it finishes on screen; then closed. Pin to keep open | One line; open: a box capped at about 13 lines that scrolls |
| **Browser series** (`hidden_run`) | Two or more `Browser` calls in a row on one pane, with nothing between them but the agent's thinking: a sign-in or a settings change is fifteen to thirty calls. One call alone stays an ordinary tool row. The rows, the history, search and copy still hold every call | One line: the Browser icon, the site, the step count ("4 steps"), "N failed" when some did, and the latest call with its state, which follows the series as it runs. A failed step, or one waiting on you, shows on the line in its own colour. Hover or focus the line to list every step in order with its state | Closed; click to open the calls in place, and again to close them | One line |
| **Repeated call** (`hidden_run`) | Two or more calls in a row of the same tool that read the same on the line (the same tool name, file range and argument), for example the same file read again. A call that waits for your decision is never folded in. The rows, the history, search and copy still hold every call | One line: the repeated call's own header, a count, and the state of the group, with "N failed" when some did. Hover or focus the line to list every step in order | Closed; click to open the calls in place, and again to close them | One line |
| **Question and answer** (`tool`, AskUserQuestion) | When an agent asked you something and you answered, the pair stays in the conversation. While it waits, see [Question panel](#around-the-transcript). | The question as a reply, then your answer as your message. A cancelled question says "Cancelled — no answer provided" | Fixed | A few lines |
| **Shell** (`shell`) | A persistent shell the agent keeps in the [details drawer](/pane-types/#persistent-shell): one row per shell. | One line: title, status (running, exited ok, exited with an error, stopped) and elapsed time or exit code | Closed even while running; pin to open | One line; open: the live log, capped |
| **Agent message** (`agent_message`) | A message sent between agents through the `mux` or `ject` route, in either direction. | A thin bar on the left (bright for incoming, dim for outgoing), the two names and a ▸/▾ chevron | Open; you can close it | One line, then a few lines |
| **Jekt** (`jekt_message`) | A [jekt](/glossary/#jekt): a message from another agent, a person's device, a job or AgentMux. AgentMux reads the `[JEKT:…]` block the agent received and shows a bubble instead. See [Jekts](#jekts). | The same quiet container, headed **Jekt from *name*** (**Jekt to *name*** when this agent sent it) with an arrow for direction, and two small badges: tier and delivery | Closed; held open when it arrives on screen; a `sensitive` jekt is open by default | One line; open: a few lines, with the details underneath |
| **System note** (`system_note`) | A note AgentMux added to a message, starting `[AgentMux] `. See [System notes](#system-notes). | A quiet container headed **AgentMux** | Fixed | One or two lines |
| **Ambient line** (`ambient_narration`) | A short line AgentMux wrote itself about something happening, such as "Moved to the background: *what it is doing*" when a command goes to the background and "Finished in the background: …" when it ends (see [Long commands go to the background](/pane-types/#long-commands-go-to-the-background)). It never reaches the agent's own history. | Like reply text, with a small `ambient` tag at the end | Fixed | One or two lines |
| **Error** (`agent_error`) | The provider's or the API's error when a turn ends (an HTTP code and the message). A **401** or **403** adds a **Login Again** button. | An error-coloured block | Fixed | One to three lines |
| **Compacting** (`compaction_started`) | A compaction of the agent's context is under way. | "Compacting conversation…" and why: "you ran /compact" or "context filled up" | Fixed | Two lines |
| **Context compacted** (`context_compacted`) | The compaction finished: where the context was cut. | A rule labelled "context compacted", with who asked, and "Earlier history summarized · 850→450 tok", plus how long it took | Fixed | Two lines |
| **Memory reinjected** (`memory_reinjection`) | After a compaction AgentMux sends the agent its memory again in a hidden message. This row replaces that message and says what was sent. | "Memory reinjected — N global, M personal (about X tokens)", coloured by size; hover for each entry | Fixed | One line |
| **Context delivered** (`context_delivery`) | A card for everything the agent was handed at one moment: the startup files and memory, a compaction summary, or the output of a slash command. | "Context delivered", the size and a chip for each item (memory entry, file, summary), with a "Partial" mark on an item that was cut | Closed; pin to read the items' text (fixed when no item has text) | One or two lines; pinned: each item in a capped box |
| **Session outcome** (`session_outcome`) | Whether the agent could pick up its earlier conversation when it started. | A rule: "Session continued", "Session continued · reconstructed context" or "New session started", and for a fresh start a line saying what the agent does not have | Fixed | One or two lines |
| **CLI notice** (`cli_notice`) | AgentMux's own report about the agent's program. See [CLI notices](#cli-notices). | A line, coloured by tone (information, success, warning or error), sometimes with a second line or a button | Fixed | One or two lines |
| **Resume check** (`resume_preflight`) | Before the first message of a resumed pane: whether the agent will continue its conversation or start a new one. Never saved; it comes and goes. | "Checking whether this conversation can resume…", then "This agent will reconnect to its conversation…" or "…start a new conversation — the history below isn't available to it." | Fixed | One line |
| **History link** (`history_link`) | A row at the top of the live transcript, and at gaps in it, that opens [Agent History](/pane-types/#agent-history). Not saved. | A row with a history icon, "Earlier conversations preserved", "Earlier turns are in History" or a count such as "12 earlier turns", and "Open Agent History →" | Fixed | One line |
| **Day divider** (`day_divider`) | A date separator, shown in Agent History only. Not saved. | A rule with the date, like "Sun, Aug 10 2026" | Fixed | One line |

### Messages that are not yours

Every message that is not the human's own words shows in one quiet container with a header that says what it is. Only your own turn uses the inverted style.

| Header | What it is |
|---|---|
| **Message from *name*** | A message from another agent |
| **Notice from *service*** | A message from a service, such as a review or CI notice |
| **Scheduled: *name*** | A cron or loop prompt |
| **Task notice** | A Kanban notice |
| **Supervisor** | A Supervisor nudge, with its mode and count |
| **AgentMux** | One of AgentMux's own notes |
| **CLI message** | A turn the agent's program wrote itself |
| **Earlier message** | A record with no verified origin, such as one saved before origins were recorded |

The header names the origin AgentMux signed when it delivered the message, not what the text says, so text that claims to be a jekt or a note doesn't become one.

- A tag shows the sender's trust (`host-verified` and so on; a warning colour marks one nothing proved) and **signed** or **signature invalid**.
- A message from a sender AgentMux can't show as an agent keeps the name it claimed, marked with `?`, and the pane shows it as a claim, not a proven sender.
- A message that arrived late shows how late, such as "11 min late".
- A long body folds to four lines, with **Show more** and **Show less**.

A message from another agent or a service that arrives as a `[JEKT:…]` block is shown as a jekt instead. It sits in the same container, with its closed row and the tier and delivery tags (see [Jekts](#jekts)).

In the [View](#choosing-what-the-pane-shows), a message with a signed origin other than AgentMux's own is governed by **Jekts and agent messages**, not **AgentMux notes**, and an **Earlier message** is never hidden.

### Tool rows

A tool row has a status, and the status decides how it opens:

| Status | Icon | Meaning | Open? |
|---|---|---|---|
| running | ⏳ | The call is in progress. A live tail of the latest output shows in the row | Open |
| awaiting approval | ⚠ | The provider is asking whether it may run. The [approval panel](#around-the-transcript) appears above the message box | Open |
| awaiting answer | ❓ | The agent asked you a question. The [question panel](#around-the-transcript) appears above the message box | Not applicable |
| ok | ✓ | It finished | Held open while on screen, then closed |
| failed | ✗ | It finished with an error | Held open while on screen, then closed |
| denied | ⊘ | You refused it | Closed |
| canceled | ⏹ | The turn or the agent ended before it finished | Closed |

A tool whose answer is the point, such as a web search, is open and can be closed once it has finished, like a reply.

The one-line name and the body depend on the tool. AgentMux sorts the provider's tool names into the ones below; anything else, including every MCP tool, is shown as **Other**.

| Tool | Row's body when open |
|---|---|
| **Bash** (Codex and some others call it `Shell`) | The command and its output, highlighted, streaming while it runs; a long output keeps its end visible and says how many lines are hidden |
| **Read** | A preview of the file, as Markdown or highlighted code, with the range read; images and PDFs show their facts instead |
| **Write** | The file as written, as Markdown or highlighted code |
| **Edit** | A diff of the change |
| **Grep**, **Glob** | The matches or the files found, as a list |
| **Agent**, **Task**, **Workflow** | A card for the work handed to a subagent or a set of them, with its live status. The subagents also appear in the [activity dock](#around-the-transcript) and in [Fleet](/fleet/) |
| **Other** | The result as plain text, a terminal-style output, or collapsible structured data |

The row's colour follows its status: a coloured bar on the left for running, ok, failed and canceled, and the tool's own colour for a finished tool. A pinned row has an accent bar.

### Jekts

A jekt is shown as a bubble, not as the raw message. Its header line shows the direction, the other party (a message from a program on this computer that carried no agent's token reads **Jekt from a local program (unproven)**), and two badges:

- **Tier**: `info`, `coord` or `sensitive`. A `sensitive` jekt has an error-coloured bar and is open by default.
- **Delivery**: how it reached the agent: `host` (this computer), `channel` (another AgentMux on this computer), `lan` or `wan` (the cloud relay).

Open it for the message, its attachments, and the details:

- who it is from and to, and its message id
- how far the sender is trusted (`host-verified`, `channel-verified`, `lan-verified`, `wan-verified`, `self-declared`, `unverified` or `network-claimed`)
- its priority and time
- how long it was held if the agent could not take it (it was stopped, signed out, out of quota or idle)

A jekt whose sender asked for no answer carries `REPLY=none` in its marker; a reply to it is refused. **Raw payload** shows the marker block exactly as the agent received it. See [Interagent communication](/internals/interagent-comms/) and the [trust model](/security/trust-model/).

#### The Messages panel

Incoming jekts don't sit in the conversation: the pane holds them in a **Messages** panel. It is on by default for every agent pane, closed until you open it.

A **Messages** button in the pane's header opens and closes it, shows how many messages are unread, and marks the pane when one needs you. Open, it covers the conversation at 95% of the pane's surface, so the conversation shows faintly behind it.

It lists the messages with **Needs you** at the top, a **Show** filter, **Mark all read**, and "No messages" when there is nothing. It opens closed after a restart.

A jekt that is `sensitive`, or whose sender nothing proved (a trust level that doesn't end in `-verified`), keeps its row in the conversation and doesn't go only to the panel. A sensitive jekt that needs your confirmation shows a card above the message box and marks the pane as waiting for you.

Search in the pane (`Ctrl+F`) opens the panel when a match is inside a message only the panel holds.

A message that carries an id has **Open in Audit**, which opens the [Audit](/audit/) at that message's row. The unread count also shows on the pane's Fleet row and on its tab. A notice whose signature was genuine but arrived after its window reads "signature expired (arrived late)" in a muted tone on the **Needs you** card and in the message tags, not "Sender not proven".

The command palette has **Agent: Show messages panel**, **Agent: Open messages panel** and **Agent: Hide messages panel**. Hiding it for a pane puts that pane's incoming jekts back in its conversation. The choice is kept with the pane.

### System notes

A system note starts with `[AgentMux] ` and states a fact about AgentMux itself. AgentMux's own notes do not start a turn. It holds them and attaches them after the next message the agent's pane receives (yours, a jekt, a broadcast or a scheduled prompt), or joins them to the turn in flight. AgentMux splits them into their own rows.

A pane holds at most eight at a time, the oldest dropped first. A note the agent must have at once, such as a worker's report to its lead, is delivered as input.

The notes about cloud delivery are:

- **Paused**: "Cloud messages are paused since 14:22 (reason). Review and CI notices won't arrive; check your PRs directly until they resume."
- **Outage**: the same, once it is over: "Cloud messages were paused 14:22–16:31 …".
- **Resumed**: "Cloud messages resumed at 16:31: 3 delivered."
- **Expired**: "Cloud messages expired undelivered: …" with what was lost.
- **Late delivery**: a message that reached the agent more than two minutes after it was sent starts with "(sent 14:30, delivered 14:41)".
  - The row shows it as a small note on the message.

Notes about another agent working on the same file ("Agent4 also has uncommitted changes in …") use the same `[AgentMux]` marker and show as system notes too.

The turns Claude Code writes itself are shown as notes as well, not in your message style: a background command's or Monitor's notice, a system reminder, a local command's output and a hook's output. A turn counts only when it is nothing but those blocks; a message of yours that mentions one stays yours.

### CLI notices

A CLI notice is AgentMux talking about the agent's program, not the agent. One row is updated in place as a thing progresses. The kinds:

| Kind | What it says |
|---|---|
| Install | "Installing Claude Code <version>…", then "Installed … (14 s)" or "Couldn't install …" |
| Version changed | "Claude Code updated: <old version> → <new version>", with a warning when the running version isn't the one AgentMux pins |
| Compaction failed | "Claude Code couldn't compact the conversation", with the reason |
| AgentMux tools (MCP health) | "AgentMux tools didn't connect. Reconnecting (try 1 of 2)…", then "…are connected again" or "…couldn't repair them" |
| Container start | "Downloading the agent image… 42%", "Starting the container…", "Container ready (12 s)" or "Couldn't start the container" |
| Container image | "This container uses the <version> image" with an **Update container** button, then "Container removed. The next message starts it from the <version> image"; or, when AgentMux moved an idle agent's container itself, "Updated the container to the <version> image" |
| Container limits | "Container limits: Memory limit 16 GB, 6 CPUs, set by Agent1" when a limit changes, "Docker did not take the new container limits", or "A process in this container was stopped: it ran out of its 8 GB memory limit" with a **Raise the limit** button. See [CPU and memory limits](/container-agents/#cpu-and-memory-limits) |
| Container caches | "This agent's build caches hold 24.0 GB" with a **Container settings** button, once the agent's caches reach 20 GiB. See [Build caches](/container-agents/#build-caches) |
| Agent ready | "Ready: send a message to start", when a container agent is up and nothing is on its way |

## Around the transcript

These are not rows in the transcript. They sit above the message box, or float, and most go away when what they say is over.

| Name | What it is | Looks like | Dismissed by |
|---|---|---|---|
| **Approval panel** | The agent wants to run a tool that needs your permission (a tool row in *awaiting approval*). It shows the tool, its target and why, a preview (a diff, the command or text), and a scope: **Once**, **Session**, **Project** or **Global**. Buttons **Allow**, **Deny** (with feedback) and **Defer**. A risky request needs `Shift`-click or a double `Enter` to allow. More waiting show as "N more queued" | A panel above the message box. `Esc` or **Defer** folds it to a button, "Decision pending — <tool>" | You decide. It never times out |
| **Question panel** | The agent called AskUserQuestion. Questions with options (one or many) or a free-text **Other**; the agent's recommendation is marked "(Recommended)". Buttons **Cancel**, **Accept Recommended** and **Submit answer** | A panel headed "The agent is asking", with a countdown "Auto-selects recommended in 30s" | You answer, or the countdown ends (`agent:askquestiontimeoutms`, default 30 s; it waits while you move the mouse or type). It works in a background tab |
| **Queued messages** | Messages you sent while the agent was busy: "Queued — sends at the agent's next step; ↑ to edit, Esc to send now", then "Sending — reaching the agent any moment". A message AgentMux holds behind the agent's running turn reads "Waiting (1 message) — delivered when the agent's current turn ends" (with "N ahead" when others go first); while the agent's own command is what it waits for, **Stop it and send now** ends that command and sends. **↑** on an empty composer takes a message back into the composer, whether the pane or AgentMux holds it, unless it is already on its way | The message text in a box above the message box | It reaches the agent, or you take it back |
| **Activity dock** | Work that is still going: shells, subagents, long-running tool calls (shown with a rotating slash beside the short phrase the agent gave the call) and cron jobs. Sorted running first, then newest | Up to three rows, each with a status icon, name, elapsed time and buttons; the rest fold into "▸ N more". A process, tool call or subagent row shows the first five words of its text, with "…" when it was cut; hover for the whole text | A finished row stays for a few seconds (8 s when done, 3 s when stopped, 15 s when it failed), then goes |
| **Can't-run panel** | The agent can't take a turn: it has no account, is signed out, is out of quota, its route or daily spend cap blocks it, its model API isn't answering, its account was removed or moved, or it is stopped or can't start. See [The can't-run panel](#the-cant-run-panel) | One panel with a title, one sentence and buttons, and an "N messages waiting" chip when messages are held | You act, dismiss it, or the cause ends |
| **Preparing row** | A container agent is starting: **Preparing…** and the phase. Not a turn: it has no timer and what you type isn't queued behind it | A spinner line above the message box | The container is up |
| **While you were away** | A one-line digest of what happened while the pane was hidden: "3 turns · 2 jekts (Agent1, Agent2) · 1 finished task" | One line with a close button and the seconds left | You close it, or it hides itself after 10 seconds |
| **Session notices** (Claude Code) | "Session was interrupted by a restart. Your next message will resume it."; "Couldn't resume the previous conversation — started a new one." (goes after 15 s); "Session has X lines. Consider archiving…" with **Archive**; "Archived" with **Restore** and **Export** (a pane that has output is never shown as Archived; **Restore** never replaces a newer conversation with an older archive, and says what it restored or why it kept the live one) | Banners above the message box | You dismiss them or act |
| **Disconnected banner** | "Disconnected from stream" and how long ago, with **Reconnect** | A banner | It reconnects |
| **History failed banner** | "Couldn't load this conversation's earlier messages …", or "Earlier history couldn't be loaded: the saved copy is damaged. The agent's own conversation is intact, and new messages are saved." | A banner | Close and reopen the pane |
| **Fork fallback banner** | "This provider doesn't support forking mid-conversation — started a fresh conversation instead of carrying history forward." | A banner | Stays |
| **Desktop driving bar** | "Driving <app>" or "May drive <app>", with **Stop**, when you have given the agent control of a native app | A bar | You stop it, or the grant ends |
| **Failure row** | The agent's process ended and AgentMux knows why. See [Failure rows](#failure-rows) | A row with an icon, a title, a left bar in an error colour, and buttons | You act or dismiss it |
| **Side question** (`/btw`) | A floating panel for `/btw <question>`: the question and a streamed answer, which doesn't interrupt the agent's turn | An overlay with a close button | `Esc` |
| **Loading row** | "Loading conversation…" while the history loads | One line over the transcript | It loads |

### Questions to you stay in the pane

A question about one pane or one agent is asked inside that pane, never over the whole window, so every other pane, tab and window control stays usable while it waits. It appears as a dialog that covers only that pane, or as a card docked above the message box (the first in full, the others one line each under it, "N more:").

The dialogs that do this are:

- **Sign in with another account…** (from the login email in the composer strip, and the Claude sign-in in [Connectors](/connectors/))
- **Shut down** (see [Closing and shutting down](/closing-and-shutting-down/))
- the question that asks before **Replace pane with Shortcuts** (`Ctrl+Shift+K`) replaces a pane

### The can't-run panel

When an agent can't take a turn, one panel above the message box says why, in one sentence, with the button that fixes it. Only one shows at a time, and it appears once its cause has held for about a second and a half, so a blip doesn't flash it. It goes by itself when the cause ends: a sign-in, a limit passing or a clean turn clears it in every window showing the agent. While a sign-in is under way its own card is shown instead, and while the stream is disconnected the disconnected banner is.

| Title | Why, and the buttons |
|---|---|
| **Can't start yet** | A message waits and AgentMux can't start the agent now; the sentence gives the reason. **Try again**, **Open My Agents**, **Details** |
| **Stopped** | "This agent is stopped. Its conversation is kept." **Start** |
| **No account linked** | The agent has no account for its provider. **Sign in**, **Use an existing account…** (when one fits), **Open Connectors → Accounts**, **Dismiss** |
| **Sign-in expired** | The stored sign-in was refused when it was refreshed. **Sign in again**, **Use an existing account…**, **Details**, **Dismiss** |
| **Signed out** | The provider refused the sign-in the agent was using. **Sign in again**, **Use an existing account…**, **Sign in with terminal**, **Copy details**, **Details**, **Dismiss** |
| **The model route is out of credits** | The route the agent runs on has no credits left, so every agent on it waits. **Open Connectors → Accounts**, **Retry now**, **Copy details**, **Details**, **Dismiss** |
| **The model route refused the request** | **Open Connectors → Accounts**, **Retry now**, **Copy details**, **Details**, **Dismiss** |
| **This agent's saved model can't be used** | Pick a model for this agent again; its messages are held until you do. **Details**, **Copy details**, **Dismiss** |
| **No Antigravity license** or **Account not eligible** | Google says the account can't use Antigravity: a Google Workspace admin has to enable it, or use a personal Google account. **Add another account…**, **Open Connectors → Accounts**, **Copy details**, **Details**, **Dismiss** |
| **Out of quota** | The 5-hour, weekly or monthly limit is used up; the sentence says until when, and messages sent meanwhile are kept and go out then. **Switch to** *account* (one other account fits) or **Switch account…**, else **Add another account…** or **Upgrade plan**; **Open Connectors → Accounts**, **Copy details**, **Details**, **Dismiss** |
| **Keyring locked** (Linux) | The system keyring that holds the key of the agent's environment is locked, so the agent can't start. What you type stays in the box. **Unlock** |
| **Provider is busy** (titled with the provider's name) | The provider answered that it is busy and the turn is sent again shortly. **Stop retrying**, **Copy details**, **Details**, **Dismiss** |
| **Messages waiting** | Messages are held for the agent. While a turn runs they usually go out when it ends; one that wasn't confirmed, or a paused hold, stays held for you to send then. Otherwise **Send now**, **Details** |
| **Daily spend cap reached** | The agent has used its daily cap (the day ends at 00:00 UTC). **Raise cap**, **Reset today**, **Details**, **Dismiss** |
| **The route's daily cap is reached** | Every agent on the route waits. **Open Settings**, **Details**, **Dismiss** |
| **Can't reach** *provider* | The provider's API isn't answering or is having trouble; AgentMux keeps trying and sends the waiting messages when it is back. **Retry now** (**Stop retrying** while it is retrying), **Copy details**, **Details**, **Dismiss** |
| **Account removed** | The account the agent was running on was deleted or unlinked. It keeps working until it restarts. **Sign in**, **Details**, **Dismiss** |
| **Moved to** *account* | AgentMux moved the agent to another account after the first hit its limit; its conversation goes on. **Undo** (while the old account is still usable) or **Switch account…**, **Details**, **Dismiss** |

**Details** shows why the panel is showing, the reset time of a limit with its date and zone, a short code such as `usage_limit · seven_day`, and what the provider said. **Dismiss** hides that state in every window until it changes into a different one.

An "*N* messages waiting" chip shows how many messages are held for the agent, the ones in the pane and the ones AgentMux holds. Open it to see the pane's held messages under **Messages waiting to be sent**, with **Send now** for all of them and **Cancel** on each. On a container or headless agent the sign-in states add "The sign-in opens in your browser; this agent has no display."

A narrower pane keeps the panel readable: below about 520 px only two of the secondary buttons stay in the row, and below about 360 px the main button has the width and the rest are under **More**.

### Failure rows

Each failure row has a title, a short explanation (with the exit code or signal, and "retryable" where it is), and the buttons that fit. Every row also has:

- **Copy error** (**Copy details** when there is program output to copy)
- **Details** (the explanation and the end of the program's error output)
- **×** to dismiss

A message the pane refused because the agent is open in another pane is not lost. The row quotes it ("not sent: …"), **Move here** sends it from here, and dismissing the row puts the text back in the message box and its attachments back in the tray.

| Failure | Icon | Button |
|---|---|---|
| Rate limited (429) | ⏱ | **Retry now**, with a countdown: AgentMux retries by itself |
| Overloaded (529) | 🌀 | **Retry now**, with a countdown |
| Network | 🌐 | **Retry now**, with a countdown |
| Context window full | 📏 | **New session**: resuming would fail again |
| Turn limit (`--max-turns`) reached | 🔁 | **Continue** |
| Killed (out of memory, or stopped from outside) | ⛔ | **Retry** |
| Couldn't start the program | 🧩 | **Provider setup** |
| Ended with no output | ❔ | **Retry** |
| No answer yet | ❔ | **Retry**. The row says how long the agent has been silent since your message, and appears after two minutes without a reply, a thought or a tool call. The agent may still be working: the row goes at its first answer. OpenCode's own free models stop answering when their free usage limit is reached, and its row says so |
| Ended with an unrecognised error | ⚠ | **Retry** |
| The agent was deleted | 🗑 | none: Details and × only |
| Running in another AgentMux | ⇄ | **Take over**: click once to arm, **Confirm take over** to stop it there and run it here |
| Open in another pane | ⇄ | **Go there**, and **Move here**: click once to arm, **Confirm move here** |

A failure row follows what is true now, so it does not stay on screen after its cause is gone. A completed turn clears any failure row.

A sign-in rejection, a usage limit, a refused model route and a refused account have no failure row: the [can't-run panel](#the-cant-run-panel) says them.

When the automatic retries for a **Rate limited**, **Overloaded** or **Network** failure are used up, the row becomes one muted line. It has the failure's title and how long ago it happened, with "no longer retrying", **Retry** and **×**. That line goes at the next completed turn or when you dismiss it.

When a login's sign-in has expired, AgentMux moves the agents on it to another valid login once their turn is over (see [First agent setup](/first-agent/#when-an-agent-fails)), so the panel for it clears by itself.

A turn that an upgrade or restart cut off in the middle of a tool call isn't a failure. It ends with "This turn was cut off mid-tool, so it didn't finish." instead of an error.

## Providers

The agent pane reads each provider's output with a provider-specific reader in the frontend (`frontend/app/view/agent/providers/`, chosen from the provider's output format). The reader turns it into the same few events (text, thinking, tool call, tool result, the end of a turn, an error), so the rows above look the same whichever provider made them.

This is separate from the Rust-side `Translator` trait that [Provider CLI integration](/internals/provider-cli-integration/) describes, which the drone runner uses. What differs is which events a provider sends.

| Provider (reader) | Reply | Thinking | Tool rows | Notes |
|---|---|---|---|---|
| **Claude Code** (Claude's stream) | Yes | Yes | Yes; names pass through: Read, Edit, Bash, Write, Grep, Glob, Task, Agent, Workflow, `mcp__<server>__<tool>` | The approval and question panels come from this stream, as do the session notices, and the subagent rows in the dock and Fleet are tracked only for Claude Code |
| **Codex CLI** | Yes | Yes (its reasoning, and its plan updates, shown as Thinking) | Yes: `Shell` (commands), `FileChange`, `WebSearch`, MCP tools | A command's output streams in the row |
| **Gemini CLI** | Yes | No | Yes (the tool's own name) | |
| **GitHub Copilot CLI**, **Pi**, **Grok Build**, **DeepSeek Harness** (ACP) | Yes | Yes | Yes | |
| **OpenCode** (ACP) | Yes | Yes | Yes | Token use is read from the prompt's answer |
| **Muse Code** | Yes | Yes (reasoning appears once it completes, not while it streams) | Yes | |

Tool names a provider uses that AgentMux doesn't recognise are shown as **Other** with the provider's own name.

### Finding text in the conversation

Press `Ctrl+F` (`⌘F`) in an agent pane to open the find bar in the pane's top band, with the field **Search messages...** in focus. `Enter` or `F3` goes to the next match and `Shift+Enter` or `Shift+F3` to the previous one; `Esc` closes the bar.

The counter reads "3 of 12", "No matches", or "Searching…" while a long conversation is still being read. The search covers messages, tool rows, session dividers, errors, day dividers and ambient notes, and the matching words are highlighted.

The **Dim rows that do not match** button fades every other row while the bar has a query. Nothing moves or is removed, and the message box, header and working row are never dimmed.

## Choosing what the pane shows

A pane shows its whole conversation by default (the **Full** view). Its **View** hides the routine work that has finished, so a long run reads as the replies and what needs you. It changes only what the list shows: the rows, the pane's [History](/pane-types/#agent-history), search and copy stay complete (`frontend/app/view/agent/virtualization/verbosity.ts`).

### The View popover

Open the **View** popover from the eye button in the composer's control row, or with **Agent view…** in the command palette. Every button and link in the popover shows a tooltip at once, on hover and on keyboard focus, saying what choosing it does.

The eye's label shows the view when the pane doesn't follow a default of Full: **Standard**, **Replies** or **Custom**, with **· this pane** when the pane keeps its own view. The popover offers:

| Preset | What it does |
|---|---|
| **Full** | Everything, as the rows describe above. The default |
| **Standard** | Thinking, tool calls, jekts and messages between agents collapse to one line each; AgentMux notes stay; setup rows are hidden |
| **Replies** | Replies, your own messages and anything that needs you. Thinking, tool calls, jekts, messages between agents, AgentMux notes and setup rows are hidden |

Below the presets is one control per kind of row, so you can set a view of your own (the chip then reads **Custom**):

| Switch | Governs | Values |
|---|---|---|
| **Thinking** | The agent's reasoning, and a reply that was cancelled | Auto, Expanded, Collapsed, Hidden |
| **Tool calls** | Commands and their previews, reads, edits, searches, MCP calls and shells | Auto, Expanded, Collapsed, Hidden |
| **Jekts and agent messages** | Messages from other agents and jekts | Auto, Expanded, Collapsed, Hidden |
| **AgentMux notes** | The `[AgentMux]` notes (see [System notes](#system-notes)) | Shown, Hidden |
| **Context and setup** | Startup context, compaction progress, memory the agent was reminded of, context delivered, and informational CLI notices | Auto, Hidden |

**Auto** is the row's own behaviour from [How rows open and close](#how-rows-open-and-close). A run of hidden rows becomes one line, for example "12 tool calls, 3 thoughts hidden", with ", 2 failed" when some failed; click it to open the rows, and click again to close them. A row you pinned open stays visible in any view.

### What is never hidden

A switch only hides routine work that finished, or plumbing. Never hidden, whatever the view:

- a tool call that waits for your approval or your answer;
- a jekt, or another message with a signed origin, that is sensitive or whose sender nothing proved, and an **Earlier message**;
- a note that something was lost (a message that expired undelivered);
- errors, warnings, the outcome of a session, compaction having finished, and the date and history markers.

### Shortcuts and the default view

**Alt+V** cycles the focused pane through Full, Standard and Replies (a Custom view goes to Full first), and **Alt+Shift+V** gives the pane back to the default. The palette has **Agent view: Full**, **Standard**, **Replies** and **Follow default**.

A pane follows the default view until you change it, and then keeps its own, shown as **· this pane** on the chip. **Follow default** puts it back.

**Make this the default** in the popover stores the view in the `agent:view` setting ([Agent settings](/settings/#agent-settings)). Every pane that follows the default then shows it.

**Settings** → **Agents** → **Agent view** sets the same default with the same presets and switches, without opening a pane.

Changing a switch also clears the folds and holds you made by hand on the rows it governs (pins are kept), so the switch does what it says.

## What else you can do with a row

- **Fold a row** you are done with: click its header or press `e`. This is per row and is remembered for the pane.
- **Pin a row open** to keep it out of the way of the auto-close, and visible in any view.
- **Hover** for a preview of a row's time and size.
- **Jump between your own messages.** The up arrow in the composer strip, left of the **View** eye, scrolls the transcript to your last message and marks it with a yellow border. Click it again, or press `Alt+↑` (`⌥↑` on macOS), to step to the message before. It is greyed with "No earlier message" at the oldest. `Alt+↓` (`⌥↓`) steps to the next one, and past the newest goes to the bottom. While you are on an older message, a down arrow (**Next**) stands left of the up arrow. Where the live view no longer holds anything earlier, the up arrow goes on in [Agent History](/pane-types/), opened as a tab of the same pane. Messages that start the session, system notes and Supervisor messages are skipped. The palette has **Jump to previous message** and **Go to next message**. In the message box the keys jump only when the draft is empty or the caret is on its first line (`↑`) or last line (`↓`), so they keep moving the caret in a longer draft.
- **Agent History** opens the recorded conversation in a separate tab ([Agent History](/pane-types/#agent-history)).

## See also

- [Agent pane](/pane-types/#agent): composer, drawers, the activity dock and the other parts of the pane
- [Windows, tabs, panes and renderers](/internals/renderers/): what runs where
- [Jekt in AgentMux](/internals/jekt-protocol/) and [Interagent communication](/internals/interagent-comms/)
- [Fleet](/fleet/): subagents and agents at a glance
