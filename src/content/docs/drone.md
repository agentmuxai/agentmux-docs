---
title: Drone
description: "The Drone pane: its Drones section builds and runs drone graphs with loops, branches, waits, approvals, error edges, checkpoints and templates, and gives each drone its triggers; its Runs section lists every run with its history, caps and failures."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

**A drone is what runs; its triggers are when it runs.** A **drone** is a saved graph of blocks: each block does one thing (run an agent, send a message, file a task, call a web API, test a condition), edges say what runs next, and a block reads what the blocks before it said. A drone runs without anyone at the keyboard. Its **triggers** (by hand, on a schedule, every so often, once, or when something happens) are saved with it, under **When to run**. A drone with no trigger starts nothing by itself: run it by hand, or add a trigger. A **run** is one time a drone ran, whoever started it.

Everything that runs by itself is a drone. One prompt, task or worker on a schedule is a drone of a single step, which an agent makes with the `Schedule` tool (see [The `Schedule` tool](#the-schedule-tool-for-agents)). Use an **Agent** block when a step needs an agent's judgement on each run (read a console, compare, recommend). Use the other blocks for steps that are the same every time: check a list, call an API, file a task, or message someone.

## Where to find it

Open the **Drone** pane from **more** at the end of the widget bar, or pin it there. In the command palette, **Open Drone** opens it on **Drones** and **Open Runs** on **Runs**; a saved link or layout opens it too (see [Deep links](/deep-links/#other-panes)).

The pane has two sections at the top: **Drones** first and by default, then **Runs**. On **Drones** the title reads **Drones**, or the open drone's name when one is on the canvas; on **Runs** it reads **Runs**, and **Runs · N failing** when N recent runs are failing. It is one pane either way: **Open drone** on a run switches to **Drones** with that drone on the canvas.

## Drones

The **Drones** section holds the cards and the builder. Choose **Drones** at the top of the Drone pane.

### The cards

The **Drones** section opens on cards, not on the canvas. A **Filter drones** box and a sort menu (**Recently used** or **Name**) sit at the top, and two groups of cards follow:

- **My drones** lists each drone you or an agent saved. Click a card to open the drone on the canvas. With no drone yet, the group explains what a drone is. A card shows:
  - the drone's name,
  - its description (or "{n} steps"),
  - whether it is **On** (one of its triggers is on), **Off**, **Running** or **Needs you**,
  - when it last ran and how it ended ("Ran {time} · ok", "Running now", "Has not run yet"),
  - and "Made by {agent}" when an agent made it.
- **Templates** lists the [templates](#drone-templates) AgentMux ships, then **Blank**. A template card shows:
  - what it does,
  - what starts it (**On a schedule**, **When something happens**, **When a request arrives**, **When a file changes**, **When a web address changes**, **When AgentMux does something** or **From a button**),
  - what it touches (**Tells an agent**, **Files a task**, **Changes something outside**, **Uses a Vault credential**, **Runs an agent**),
  - and its state: **Approved**, **Asks first**, **Changed since approved** or **Invalid**.

  Click a template that is **Approved** to make your own copy of it at once: it opens on the canvas, switched off, and is listed under **My drones**. Click one that **Asks first** or has **Changed since approved** to read what it will do under the card and approve it; approving makes the drone and opens it the same way. Settings you have not given are left empty, to fill in on the canvas. **Blank** opens a new drone with one empty **Agent** block. The templates for developing AgentMux itself are folded under **For developing AgentMux ({count})**.

Above the cards a line says you can ask any of your agents to make a drone, and it appears here. A note under the templates says that a block that changes something outside AgentMux, or reads a credential from the Vault, is listed on its card. It asks for your OK the first time it runs.

### The open drone

An open drone shows a top bar, the **When to run** card, the layout controls and a canvas:

- **Untitled Drone**: the drone's name.
- One chip per block type, all eighteen: **Variables**, **Agent**, **Message**, **Task**, **Notify**, **App query**, **Spawn**, **API**, **Run**, **Transform**, **Condition**, **Once**, **Join**, **For each**, **Wait**, **Drone**, **Approval** and **Response**. Drag a chip onto the canvas, or click it to add the block at the centre. In a thin pane the chips collapse to icons.
- **Back to drones** returns to the cards. **New** starts a blank drone, **From a template…** opens [New from a template](#drone-templates), and **Save** saves the drone with its triggers.
- **▶ Run** saves the drone and runs it by hand. It is off until the drone has exactly one **Response** block, and its tooltip says what is missing. A run by hand has no dollar cap.

A run that waits for your answer shows an **Approval needed** card above the canvas.

### When to run

**When to run** is a card above the canvas that lists what starts the drone. Each trigger is saved with the drone.

- **By hand** is always there, with a **▶ Run** button.
- Each trigger the drone has shows as a tile: its icon, its name and its kind (**On a schedule**, **Every**, **Once**, **app event**, **file change**, **local webhook**, **poll** or **expect**). A paused trigger says **Paused**, or why. A **By hand** trigger that carries limits of its own (a cap, a timeout or a policy) has a tile as well.
- With no trigger, the card says "Nothing starts this drone on its own yet. Add a trigger, or press Run."

A tile has four buttons:

| Button | What it does |
|---|---|
| **Run now** | Runs the trigger once, at once, as a run of its own. Off while the trigger is paused |
| **Pause** / **Resume** | Stops or restarts the trigger. It takes effect at once, without **Save**. **Resume** asks first when the drone changes things outside AgentMux |
| **Edit** | Opens the trigger in the editor under the tiles |
| **Delete** | Removes the trigger from the drone when you save it |

**Run now**, **Pause** and **Resume** are off for a trigger the drone has not saved yet.

**Add trigger** opens the same editor for a new one. **Save trigger** keeps your change in the open drone, and **Save** in the top bar saves the drone and its triggers together; **Cancel** closes the editor.

The card also lists **Agents that may fire it**, the agents that made the drone or were given it (**made by** an agent). **Stop {agent} firing it** removes one, and **Give it to an agent…** adds one. When there is none, the card says "No agent made this drone or was given it, so an agent that fires it asks you first."

#### What the trigger editor asks for

- **Name**: left empty, the trigger is named after the drone and its kind.
- **Runs**:
  - **On a schedule**: a **Cron expression** (minute, hour, day of month, month, weekday) and a **Time zone**, an IANA name such as Europe/Berlin (your own zone to start with). The days of the week are numbered as in standard cron: `0` and `7` are Sunday, `1` is Monday and `1-5` is Monday to Friday.
  - **Every**: **Every (minutes)**.
  - **Once**: **At**, in your time zone.
  - **By hand**: a by-hand entry that keeps its own caps and policy.
  - **On an event**: **When this happens** (an app event, a file change, a local webhook, a poll or an expect), **Delay (minutes)**, **At most per hour**, and the fields of that source (see [Event triggers](#event-triggers)).
- **If the last run is still going**: **Skip the new run**, **Run one after, buffered** or **Cancel the run still going**.
- **If a run was missed**: **Skip it**, or **Run the latest** one when the agent is back (see below).
- **Timeout (minutes)**.
- **Group**: runs of one group go one at a time.
- **Cap per run ($)**, **Cap per day ($)** and **Messages per day** (see [Caps](#caps)).
- **Run at most this many times**, and **Stop after this long (seconds)**.
- **Run on host** or **Run on** (such as `os:linux`): where the drone runs (see [Running a drone on another computer](#running-a-drone-on-another-computer)).

Other policy rules:

- A drone's trigger can't ask for retries.
- At most three agent runs that nobody is watching go at once, across all triggers; the others wait for a place.
- A drone that declares a `deploy` output runs in the group `deploy`, so deploys go one at a time.
- A trigger on a schedule or **Every** runs its drone at most every 15 minutes.

**Missed runs and catch-up.** A scheduled run is skipped when the agent it would wake isn't running (a missed run, "agent not running"), unless the trigger's catch-up is `latest`: then the missed run waits as pending and starts once when the agent is back (if the trigger's next fire time comes first, the waiting run is superseded). A slot missed while AgentMux was off is skipped as "AgentMux was off". With `Schedule`, set `catch_up` to `latest`.

#### Turning on a trigger that runs a drone

AgentMux checks the drone against the [Rule of Two](#what-a-drone-may-do-on-its-own) when a trigger is turned on or resumed, and when you save a drone that has a trigger on, for that drone and for every drone with a trigger that is on and calls it. It refuses the drone with the reason when outside text could reach a write with no Approval on the way.

#### Running a drone on another computer

A trigger can run its drone on another computer of your [LAN](/lan-discovery/). Its **Run on host** is the computer's name; its **Run on** is a label of the form `os:windows`, `os:macos` or `os:linux`. Set one, never both. A label picks the first computer by name that runs that operating system.

The other computer runs its own drone of the same name; AgentMux never sends the graph. The start is the same one an agent's `Drone` `fire` with `host` makes, signed by the agent that owns the trigger, so the drone's owner there is asked first unless the drone was given to that agent on that computer, and that computer's own check and caps apply. The run here stays running and follows the other run, then ends with it. The run is skipped when no computer matches or the other computer has no drone of that name, and it ends as interrupted when the computer stops answering.

### Event triggers

A trigger can start a drone when something happens instead of on a clock. It is an **On an event** trigger with a **source** and a small **filter** that says which events count. The run reads what happened as `{{trigger.<field>}}`.

You make one in the trigger editor. An agent makes one with the `Schedule` tool's `create`, giving a `drone_id` and an `event` of `source` (`app_event`, `file_watch`, `webhook_local` or `poll`), `filter`, and optionally `delay` and `max_per_hour`, or with the `triggers` of the `Drone` tool's `create` and `update`. The trigger is on when it is made.

| Source | Starts a run when | The run reads |
|---|---|---|
| `app_event` | AgentMux reports an event named in the filter's `event` | The event's fields, below |
| `file_watch` | Files change in a folder | `root`, `paths`, `count`, `first`, `change` |
| `webhook_local` | A script on this computer POSTs to the trigger's address | `body`, `received_ms` |
| `poll` | AgentMux asks its own state a question every so often and an item is new | `query`, `key`, `item` |
| `expect` | A trigger you name has had no good run within a set time | `expected`, `within_minutes`, `last_ok_ms`, `job_found`, `last_seen` |

Every event trigger also takes:

- `delay`: minutes to wait between the event and the run, at most 10,080 (a week).
  - The run waits as a scheduled row ("waiting out its delay") and starts when due.
  - The event's data is kept with it, so a restart doesn't lose it.
  - The trigger's policy and caps are checked when the run is due.
  - Without a delay the run starts at once.
- `max_per_hour`: the most runs the trigger starts in any hour, 1 to 1,000, 30 when left out.
  - The events beyond it are one collapsed **skipped** row with the reason "too many events this hour".
  - The first raises the usual cap alert.

A filter has at most 8 entries. Its keys and text values are at most 200 characters, and a value is plain text, a number, or true or false: never an expression.

A trigger that already heard an event id starts nothing for it again, and an id is forgotten after a week.

#### `app_event`

The filter names the event and may name any of its fields; an event matches when every entry equals its field. In the editor, **Event** offers the five below.

| `event` | Fields | When |
|---|---|---|
| `agent.turn_ended` | `agent`, `outcome` (`completed`, `errored` or `cancelled`), `cost_usd` | An agent's turn ends. AgentMux's own hidden turns don't count |
| `agent.crashed` | `agent`, `reason` | An agent's process fails (a limit, a sign-in, a crash) |
| `app.started` | `version`, `upgraded`, `upgraded_from` | AgentMux starts. `upgraded` is true when this start followed an upgrade, and `upgraded_from` is the version it came from |
| `peer.online` | `peer`, `os` | A computer appears on your [LAN](/lan-discovery/) that was not there before. The first list AgentMux reads after it starts only says who is there, so computers already on the network are not news |
| `peer.offline` | `peer`, `os` | A computer has been missing from the LAN for two looks in a row (about 20 seconds) |

#### `file_watch`

The filter has `path` (**Folder**, the folder to watch), and optionally `glob` (**Glob**) and `change` (**Change**).

- `path` is an absolute folder at least three levels deep (a project, not a home folder or a drive), with no `..` in it.
- `glob` is a pattern relative to the folder, such as `**/*.rs`: `*` and `?` stay inside one folder level and `**` crosses levels.
- `change` is `created`, `modified` or `removed`.

Changes are debounced: the run starts once the folder has been quiet for two seconds, or the first change is thirty seconds old, with one event for the whole burst.

The event carries names only, never contents:

- `paths` holds at most twenty names under the folder (each cut to 200 characters).
- `count` is how many files changed.
- `first` is the first name.
- `change` is the kind of change, or `mixed`.

Files under a `.git` folder never count.

#### `webhook_local`

The filter has one key, `secret_sha256` (**Secret hash**): the SHA-256 of a secret, as 64 lowercase hex characters. The trigger keeps only the hash. A script starts a run with a POST to `http://127.0.0.1:<port>/agentmux/hook/<trigger id>`, where `<port>` is the port of AgentMux's local server, with:

- `Content-Type: application/json`, and a JSON object as the body, at most 64 KiB.
- The secret in the `x-agentmux-hook-secret` header.
- Optionally an `x-agentmux-hook-id` header (at most 200 characters), so a script that retries a call it didn't hear back from starts one run.

The answer is `202` with `{"ok": true, "status": ..., "run_id": ...}`, where `status` is `started`, `waiting` or `not_started`.

A request is refused when it:

- doesn't come from this computer,
- carries an `Origin` or `Sec-Fetch-*` header (a web page's),
- has another content type,
- or has no secret or the wrong one.

A wrong secret, a trigger that doesn't exist and a disabled trigger all get the same answer.

The run reads the body as `{{trigger.body}}` and the time as `{{trigger.received_ms}}`.

#### `poll`

The filter says what to ask (**Query**) and how often (**Poll every (minutes)**). `query` is `tasks`, `jobs`, `agents`, `lan_peers` or `api`, and `every_minutes` is 1 to 1,440. Polling spends no agent tokens. Each new item starts one run, which reads `{{trigger.query}}`, `{{trigger.key}}` (the item's id) and `{{trigger.item}}`.

| `query` | An item is | Other filter keys |
|---|---|---|
| `tasks` | A Kanban task, by its number | `holder`, `state`, `pr`, `limit` (1 to 200) |
| `jobs` | A run of the trigger named in `job` (**Trigger it watches**, required), by its id | `job`, `limit` (1 to 200) |
| `agents` | An agent that should be running and isn't, by its name and state | None |
| `lan_peers` | A machine on the LAN, by its host name | None |
| `api` | An entry in a list at an address you give | `url`, `auth`, `headers`, `items`, `id`, `limit` |

The first poll of a trigger only takes note of what is already there, so turning a trigger on doesn't start a run for everything that happened before; `include_existing: true` runs those too.

An item is never reported twice. A poll that finds more than 20 new items starts 20 and leaves the rest for the next look. A poll whose question fails is skipped and asked again at the next time.

A poll of `api` asks one `https` address (**Address (https URL)**), at most every 5 minutes, with no `{{reference}}` in its `url`, `headers` or `auth`.

- `items` is the dotted path to the list in the answer (empty when the answer is the list).
- `id` is the path of an item's id inside each entry (`id` when left out).
- `limit` keeps at most that many entries (100 when left out, at most 200).
- `auth` is `{"vault": "<entry>", "as": "bearer"}`. A poll never asks you, so it uses a Vault credential only when you already answered **Always** for that drone and site, which you do by running the drone by hand once.

#### `expect`

A dead man's switch. The filter has `job` (**Trigger it watches**), the name or id of the trigger to watch, `within_minutes` (**Within (minutes)**, 1 to 43,200, thirty days) and optionally `every_minutes` (**Check every (minutes)**, how often to look, 1 to 1,440, 5 when left out).

A good run is one that finished with the outcome **ok** or **findings**. While a run of the watched trigger is still going, nothing starts.

When the last good run is older than `within_minutes`, or there has never been one, the trigger's run starts once for that gap; a good run followed by a new gap starts another. The check reads this computer's run history, so it can't fire while AgentMux is off.

### Caps

Every trigger has spending caps, on by default and low. The defaults are $5 per run, $20 per trigger per day and $50 per account per day, and 24 messages to other agents a day.

A run starts only if the caps leave room for its whole per-run cap, and one that reaches its cap is stopped. A trigger can set lower figures of its own in the editor (**Cap per run ($)**, **Cap per day ($)** and **Messages per day**), and a higher figure that an agent sets is clamped to the default. The defaults themselves are `settings.json` keys, listed under [Job Caps](/settings/#job-caps).

### Editing on the canvas

Drag from a block's output port to another block's input port to wire them. Click a block to select it: its fields open in an overlay beside the tile, and the tile and its wires stay where they were. A field's heading is the ghost text inside it, and its example or explanation shows at once when you hover it. The fields that name an agent (**To**, **For**, **Leader**, **Agent** and **Instance**) suggest your agents as you type: choose one with the arrow keys and Enter, or the pointer, and Escape closes the list. They stay ordinary text boxes, so a name that is not in the list can still be written.

The overlay opens to the right of the tile, or to its left when there is no room. In a pane too narrow for the tile and its overlay side by side, the overlay docks to the bottom of the canvas.

A **Runs** panel at the bottom lists the drone's runs with their status, a short id and the output or the error. A run that is still going shows the steps it has got through so far, not only when it started. The zoom buttons zoom in, zoom out and fit the view.

When an agent saves the drone you have open, a notice appears under the top bar.

- With no unsaved edits, the pane shows their version and says "{agent} changed this drone. You are looking at their version." with **OK**.
- With unsaved edits, it keeps them and says "{agent} changed this drone while you were editing. Your edits are not saved yet." with **Use theirs** and **Keep mine**.

Nothing you typed is replaced unless you choose **Use theirs**.

Every block has a chip. A block's first field is **Label**, a name for the step of up to 80 characters that the canvas shows in place of the block's kind; left empty, it shows the kind. [Error edges](#errors-retries-and-timeouts) and [loops](#loops) are part of the graph, and an agent can save a graph with all of them through the [`Drone` tool](#the-drone-tool-for-agents) (each node's `label` is optional there too), as can a graph saved through the `upsertdrone` command.

### Layout

A strip above the canvas holds the layout controls: **Auto** and **Manual**, and beside them **Tidy up** in Auto or **Arrange to fit** in Manual.

- **Auto** places the tiles for you. AgentMux lays the graph out in rows that wrap to fit the pane, reading left to right and then down, and lays it out again when the graph changes (a step added or removed, an edge rewired) or the pane's width changes. The selected tile keeps its place on screen through a resize. Tiles glide to their new places. In Auto you can select a tile but not drag it.
- **Tidy up** (in Auto) keeps the arrangement as the tiles' own positions and switches to **Manual**.
- **Manual** keeps the positions you gave the tiles: drag them where you want them. **Arrange to fit** switches back to Auto.
- A graph with no positions of its own (a new drone, or one an agent saved without positions) opens in Auto. A graph with positions opens in Manual, as its author left it.

Every step is one tile of the same size, whatever it holds. A long label is cut with an ellipsis (its full name is in the hover tip), and the one-line summary under it is clamped. While a run of the drone touches a step, a status row appears under its name: **Pending**, **Running**, **Waiting**, **Waiting for you**, **Needs attention**, **Done**, **Failed** or **Skipped**, with the pass of a loop (**Running · loop 2**).

When a new layout leaves tiles past an edge of the canvas (steps an agent adds while you watch, or a pane narrowed until the rows wrap to fewer columns), AgentMux frames the graph again. A layout that stays in view leaves your pan and zoom alone. **Fit view** frames the whole graph at any time.

## Runs

The **Runs** section lists what ran, across every drone: runs a trigger started, runs you started by hand, runs an agent started, and runs that a cloud service reported. It also lists the times a run was meant to happen and didn't (skipped or missed), each with its reason. Choose **Runs** at the top of the Drone pane, or open it with **Open Runs** in the command palette.

At the top, **Pause all runs** pauses every trigger at once, and a banner says so ("Every trigger is paused (since {when}, by {by})"). Choose **Resume all runs** to start them again. **Cloud reporters** opens the panel for [cloud runs](#cloud-runs). A line says how many cloud events AgentMux has dropped since it started, and why (for example a bad signature). A dropped event is never shown as a run.

**Next runs** lists each trigger, with its drone's name, its kind and when it runs next (or "When its event arrives"). A pill says whether it is **Idle** or **Running**, or **Paused** and why. **Run now** runs the trigger once, at once, and a click on the row opens the drone.

Three filters narrow the list:

- **Drone**: **All drones**, or one.
- **Started by**: **All**, **Triggers**, **Manual** or **Cloud**.
- **Result**: **All results**, **Failing**, **Running**, **Done**, **Failed**, **Cancelled**, **Waiting**, **Needs attention**, **Skipped**, **Missed**, **Pending** or **Lost**.

One row per run, newest first:

| Column | What |
|---|---|
| **When** | When the run started |
| **Drone** | The drone's name, a **Cloud** mark and the reporter for a cloud run, or **Drone gone** when the drone was deleted |
| **Started by** | The trigger's name (or its kind), **By hand**, **Agent**, **Catch-up**, **Retry** or **Cloud** |
| **Took** | How long it ran, so far when it is still going |
| **Result** | How it ended |
| **Cost** | What the run cost. A dash means no run reported a cost: the provider's own figure is the only source, and not every provider reports one |

A step that was running when AgentMux stopped waits for your answer in the run's row: run the step again, skip it, or cancel the run. **Run again** asks first, because the step may have done part of its work. What a run's steps read is kept for 30 days after it ends; the run's row and its steps stay.

**Older runs** pages back, fifty at a time. A run that didn't happen shows **Skipped**, **Missed** or **Lost**, with the reason. The reasons include:

- "AgentMux was off"
- "agent not running"
- "previous run still going"
- "trigger's daily cap reached"
- "account's daily cap reached"
- "daily message limit reached"
- "run cap reached"
- "too many events this hour"
- "waiting out its delay"
- "waiting for its group"
- "timed out"

A run that wakes an agent with a prompt ends as **ok**, **findings** (it finished and reported something to look at) or **failed** only when the agent reports with `Schedule` `report`; a finished turn isn't proof of success, so without a report the outcome stays unknown.

Click a row to open the run. Its detail shows who started it, when it started and was scheduled, how long it took, the reason, the cost, the **Account**, and a **Summary**. **Links** lists the links a run reported, the **Agent transcript** and the **Kanban task** a failure went to. **Steps** lists each block of the drone with its status and what it said or its error. **Open drone** switches the pane to **Drones** with that drone on the canvas and the run selected, and **Close** closes the detail. A link of the form `agentmux://drone/run/<run-id>` opens the Runs section with that run's detail open, finding it even when it is on an older page.

### Cloud runs

A cloud service runs somewhere else and reports each run to AgentMux as a signed event. AgentMux starts nothing for it. Its runs appear in the list with a **Cloud** mark and the reporter's name. A run that is expected and doesn't report within its grace period is **Missed**, and one that goes quiet for too long is **Lost**. The detail of a cloud run has **Run now**, which opens the page the cloud service names, or, when there is none, tells you whom to ask to run it.

**Cloud reporters** opens a panel of the reporters whose keys you have pinned. Each row shows the reporter's name, the fingerprint of its key and the approved cloud templates that report as it:

- **Pin reporter** adds one: a **Name** (lowercase letters, digits and dashes) and its **Public key** (an Ed25519 public key, base64).
- **Forget** removes a reporter, after a second question (**Forget it** or **Keep**). Its approved templates stop receiving events.

Pinning a key lets no event in by itself: an approved cloud template has to name the same key.

Agents can list, pin and forget reporters too (`jobs.reporters.list`, `jobs.reporters.add`, `jobs.reporters.forget`).

### When a run fails

A failed run raises one alert per streak of failures, not one per run: a [Kanban](/kanban/) task for the trigger's owner's leader, and a note to that leader.

Later failures of the same trigger add to the open task, and the trigger shows as recovered at its next success. The task's number is in the run's links. Failing runs count in the pane's title (**Runs · N failing**).

## Blocks

A block's output is read by later blocks as `{{<block id>.<field>}}`. The pane's labels are in bold; fields only a saved graph can set are in code.

| Block | What it does | Output |
|---|---|---|
| **Variables** | Writes named values, read as `{{var.<name>}}`. Each entry has a name and a value, and a saved graph can give an entry a `reducer` (see [Variables and state](#variables-and-state)) | `vars`, what the block wrote |
| **Agent** | Runs one agent with a task and waits for its reply. **Instruction set** picks an instruction set (blank is a plain agent), **Instance** names an agent to continue (blank is a one-shot run), **Task** is the prompt, and **Reply fields** declares fields the reply must carry (see below). A saved graph can set `max_turns` and `allow_commands` (see [Agent tools](#agent-tools)) | `response`, `tokens`, `cost_usd`, `status`, and `output` when **Reply fields** is set |
| **Message** | Sends a message to an agent: **To** (an agent's id) and **Message**. It goes the way an ordinary message does: to an agent here or in another instance, over the LAN or the relay, and held when the agent is out of quota or not running. A held message is not a failed run: its step reads **held**. `reply` set to `ok` lets the agent answer; the default is no answer | `delivered`, `held`, `to`, `id` |
| **Task** | Files a Kanban task: **Title**, **Text**, **For** (an agent's id; empty is the backlog), **Board** (a board's name or slug; empty is the default board) and **Key**. A second run with the same key adds a line to the open task instead of filing another; the key is kept per block and per target. With **Note on task** set to the number of a task this drone filed, and **Note** filled in, the block adds that line to the task instead of filing one; a task filed by anyone else is refused | `filed`, `task`, `work_id`, or `updated`, `task`, `work_id` for a note |
| **Notify** | Asks AgentMux to tell you with an OS notification: **Title** and **Text**. The text is cut to 300 characters. Your notification settings still apply, so it can be held back (notifications off or paused, quiet hours, a limit) | `requested`: the notification was requested, not that you saw it |
| **App query** | Reads AgentMux's own state without starting an agent (see [App queries](#app-queries)) | By query |
| **Spawn** | Starts a worker of an agent: **Leader**, **Brief**, **Model** and **Account**. It takes the path an agent's own spawn takes: the leader must be running, and unless your settings let agents start agents, you are told first | `spawned`, `agent_id`, `name`, `message_to`, `block_id`, `asked_user` |
| **API** | Makes an HTTP request: **Method** (GET, POST, PUT, PATCH or DELETE), **URL**, **Body**, and optionally a **Vault entry** sent as `Authorization: Bearer` or as a named **Header** | `status`, `body`, `headers` |
| **Condition** | Tests an expression, **if**, and sends the run down its `true` or `false` edge (see [Conditions](#conditions)) | `result` |
| **Once** | Does something once for a **key**: the first run to reach it with a key goes out of its `first` edge, a later run with the same key goes out of `seen`. Give it something that names the thing done once, such as `{{trigger.run_id}}`. The key is at most 200 characters and is kept for this drone on this computer until the drone is deleted. The drone has to be saved | `result`, `first`, `key` |
| **Approval** | Stops the run and asks you (see [Approvals](#approvals)) | `approved` |
| **Response** | Ends the run: its **Template** becomes the run's output | `value` |
| **Transform** | Shapes a list or an object with a chain of operations. No code runs (see [Transform](#transform)) | `value` |
| **Wait** | Stops the run for a time or an event (see [Waiting](#waiting)) | By kind of wait |
| **Join** | Brings branches that split back together (see [Branches and Join](#branches-and-join)) | `arrived`, `outputs`, `failed`, `errors`, `pruned` |
| **For each** | Runs one block once per item of a list (see [For each](#for-each)) | `results`, `errors`, `count`, `capped` |
| **Drone** | Calls another drone as a step (see [Calling another drone](#calling-another-drone)) | `value`, `run_id`, `version`, `cost_usd` |
| **Run** | Runs a fixed command in a container, or on this computer once you let it (see [Run](#run)) | `exit_code`, `stdout`, `stderr`, `duration_ms`, `truncated` |

**Reply fields** is a JSON object of `field: type`, up to 12 fields. A type is one of:

- `string` (cut to 200 characters, or `{"type": "string", "max": N}` up to 500),
- `number`,
- `boolean`,
- or `{"enum": [...]}` with 1 to 20 values.

The block adds the reply format to the prompt and takes the JSON object the agent ends its reply with. The next block reads each field as `{{<block id>.output.<field>}}`.

Every declared field is required, a field you didn't declare is dropped, and a reply that doesn't fit fails the block. Branch on an `enum` field and not on prose.

The **API** block refuses a literal address that is loopback, private or link-local, and `localhost`. It reads at most 8 MB of a response, and a request times out after 30 seconds.

A call that carries a Vault credential must name its `https` site in the graph, with no `{{reference}}` in the host, and follows no redirect. The first call asks you; an api-key entry's value or a login's password can be used.

**GitHub repo** and **GitHub preset** fill the method, URL, headers and body of a common GitHub read or write, and a preset that changes something on GitHub says so.

### App queries

**Query** picks one of:

| **Query** | Reads | Output |
|---|---|---|
| **MuxBus** | Whether cloud messages reach this computer | `state`, `connected`, `signed_in`, `since_ms`, `last_ok_ms`, `last_error` |
| **All agents** | Every agent here, and which of those that should be running are not | `count`, `wanted_running`, `up`, `all_up`, `problem_count`, `problems`, `problem_names` |
| `agents_selected` | The agents on this computer that a `selector` picks (a saved graph sets it; it is written in the graph, never a `{{reference}}`): `{"include": [clause], "exclude": [clause]}`. A clause holds every key it names: `all`, `ids`, `provider`, `model` (a leading `!` leaves a model out), `seat`, `runtime` (`native` or `container`), `host`, `privacy`, `state` (`running` or `stopped`), `account` and `group`. The include clauses are united and the exclude clauses taken away. It is read when the block runs, so an agent made since the drone was saved is in the next run's list | `count`, `truncated`, `agents` (at most 200: `id`, `name`, `host`, `seat`, `provider`, `model`, `runtime`, `privacy_level`, `matched_by`), `excluded` (`id`, `name`, `excluded_by`) |
| **One agent** | One agent's availability (**Agent**: its name) | `found`, `state`, and the availability fields |
| **Kanban tasks** | Tasks, filtered by **Holder**, **State** and **PR link**; each may be empty. A saved graph can also set `idle_days`, a whole number of days: only tasks nobody has updated for that long are listed (0 or left out lists all). Each task in the answer says its `num`, `title`, `state`, `holder`, who it is for (`target_agent`), its `board`, its `note` (the first 300 characters of the holder's last note), its `branch`, its pull request (`pr`, when it merged as `pr_merged_at`, and the release it went out in as `pr_released_in`), and `updated_at` and `idle_days` | `count`, `tasks` (default 50, at most 200) |
| **LAN peers** | The other AgentMux computers on the LAN, and whether each answered this computer's last polls | `count`, `answered`, `peers` |
| **Trigger runs** | Recent runs of one drone or trigger (**Trigger**: a name or id), or the newest run of every trigger when empty. Scheduled, drone and cloud runs alike | `found`, `count`, `runs`, `last_ok` (default 20, at most 100) |
| **Global Memory entry** | One Global Memory entry, read-only: **Entry** (its name or id, written in the graph) and **Characters** (how much to read; 4,000 when empty, at most 20,000). An entry of the system tier is not offered | `found`, `id`, `name`, `content`, `chars`, `truncated` |
| **Who is working on** | The agents on this computer working on a repository, a path or a branch: **Repo** (`owner/repo`), **Path** (needs a repo) and **Branch**, any of which may come from the trigger. It lists names, state and how each matched, never goals or file names | `count`, `agents` |

What an App query reads is outside text to the run.

An agent is up when it should be running and is idle, working or waiting on you. A stopped, starting, limited, signed-out or failed agent that should be running is a problem, and at most 20 are listed.

A LAN peer is answering when it answered in the last two minutes.

## References and filters

Every block's text fields can hold `{{reference}}` tokens, filled in when the block runs:

| Reference | Reads |
|---|---|
| `{{<block id>.<field>}}` | What a block output, as a dotted path |
| `{{<block id>.history}}` | A block that runs again keeps its earlier outputs, newest last, up to 50 |
| `{{var.<name>}}` | A variable |
| `{{trigger.<field>}}` | What started the run: the fields of an [event](#event-triggers), the input of a `rundrone` command, or the inputs a Drone block passed |
| `{{item}}`, `{{index}}` | The current item and its position inside **For each** |
| `{{env.AGENTMUX_DR_<name>}}` | An environment variable of AgentMux whose name starts with `AGENTMUX_DR_`; no other is readable |

A reference that names nothing stays visible as written. A reference can be followed by filters, each applied to the value before it: `{{a.log | tail:20 | lower}}`.

| Filter | Gives |
|---|---|
| `tail:N`, `head:N` | The last or first N lines of text, or items of a list |
| `json:path` | Parses text as JSON (or takes an object as it is), then walks a dotted path such as `a.b.0.c` |
| `lower` | Lowercase text |
| `trunc:N` | The first N characters |
| `default:x` | `x` when the value is missing, null or empty |
| `jsonstr` | Text made safe inside a JSON string: quotes, backslashes and line breaks escaped, so text from outside can't close the string |

A filter that doesn't exist, or whose argument can't be read, leaves the whole token unresolved. A filter never makes text clean: what comes out is as outside as what went in.

### Text from outside

A drone reads text nobody here wrote: an event, a web response, an agent's reply.

**Message**, **Task**, **Notify** and **Spawn** put every `{{...}}` value in as quoted data: on one line, in curly quotes, cut to 500 characters. A body that holds one starts with a standing line saying the quoted values are data, not instructions. **Notify** leaves that line out. A body is at most 4,000 characters.

The fields that choose who is told or who spends are the graph's own words and can't be a reference:

- **To** of **Message**
- **For** of **Task**
- **Title** of **Notify**
- **Leader**, **Model** and **Account** of **Spawn**
- the **Agent** and **Trigger** of **App query**
- the `drone` of a **Drone** block
- the host of a credentialed **API** call

A **Run** block refuses a reference to text from outside in its command, `env` or `cwd`. A value an agent or a person supplies when skipping a step counts as outside text.

## Conditions

A **Condition** has two edges: `true` and `false`. A block behind the edge not taken is skipped, and so is a block that only it led to.

The simple form is `<left> <op> <right>` with `==`, `!=`, `<`, `<=`, `>` or `>=`: both sides are numbers when both parse as numbers, else text.

An expression that uses `&&`, `||`, `!`, parentheses, a list, or the words `contains`, `matches`, `in_set` or `exists` reads each reference as a typed value (a number, a list, an object).

Nothing a reference holds is read as syntax. The operator is always the one you wrote: a reply that contains `==` can't change what is compared.

- `a contains b`: text holds a substring, or a list holds an element.
- `a matches 'regex'`: a pattern, matched in linear time, written as a string.
- `a in_set [..]`: the list holds `a`.
- `exists(path)`: the path is not null.

## Approvals

An **Approval** block stops the run and asks you. Its **proposed** field is the action in the graph's own words (for example "Merge the pull request"; it can't read outside text, so a crafted pull request can't dress itself up as the proposed action).

**shows** lists the items the card displays, one per line as `Label | {{reference}}`, at most 20, each cut to 2,000 characters.

A card appears above the canvas of the drone's pane with the title **Approval needed**, the proposed action and each item, with the ones made from outside text marked **outside text**.

The card has the buttons **Approve** and **Reject**. It reads "Silence rejects it at" and the time.

- **Approve** ends the block with `approved: true`, and the run goes on.
- **Reject**, and silence, fail the block as `approval_rejected` and `approval_timeout`, so an [error edge](#errors-retries-and-timeouts) can take them. A saved graph can set `timeout_seconds`; a day is the default.
- Only your own window can answer. An agent can't, and the answer is not a message.

An Approval is the one block that clears outside text: after you have read the card, the nodes behind it may act on what it showed (see [What a drone may do on its own](#what-a-drone-may-do-on-its-own)).

## What a drone may do on its own

A drone that reads outside text must not let it reach a block that changes things outside AgentMux without you in between. Outside text is, for example, a pull request title, a CI log, a webhook body, an API response or an agent's reply.

AgentMux checks this when a trigger is turned on or resumed, and when a drone's graph is saved, for every trigger that is on and runs it:

- A block that **writes outside** AgentMux is an **API** call that is not a read, a **Run** block, an **Agent** block that may run commands, and a **Drone** block.
  - One may not read outside text unless an **Approval** block stands on every path from where that text came in.
- Outside text never goes into any of these:
  - a header name,
  - the address of a request that carries a credential or changes something,
  - a Vault credential,
  - the target of a **Message** or **Task**,
  - or the place a command runs.

  It may go into the text of a **Message**, **Task** or **Notify**.

A drone that breaks a rule is refused, and the refusal names the block and why.

### Agent tools

An **Agent** block starts its CLI with only the tools it is allowed.

- With no `allow_commands`, or `false`, that is the reading tools (Read, Grep and Glob) and no MCP servers.
- `allow_commands` can hold one command line or a list of them. The agent then also gets Bash for exactly those lines, still with no MCP servers, and none of your user, project or local settings.
- `true` gives AgentMux's own limit up and leaves only the provider's permission settings, which are not a sandbox.

A `{{reference}}` in a command line is filled in before the run, so the line that runs is the line that was allowed.

## Variables and state

A variable's `reducer` says how a write combines with the value already there. A name with no reducer replaces.

| `reducer` | A write |
|---|---|
| `replace` | Becomes the value |
| `append` | Is pushed on a list as one element |
| `merge` | Is merged over an object, its keys winning |
| `add` | Is added to a number |

A write that doesn't fit its reducer fails the block, and the entries before it in the same block are put back as they were. Once a variable has a value its reducer can't change.

A run's variables are at most 256 KB. A write never makes a tainted variable clean: a variable that ever held outside text stays outside text.

### Transform

**Transform** takes `input`, a template for what to shape (one `{{...}}` gives the value itself, a list or an object), and `ops`, a chain read top to bottom. Inside `map`, `filter` and the `by` expressions, `item` is the current element and `index` its position.

| Operation | Does |
|---|---|
| `map`, `filter` | `expr` per element; keep the elements where `expr` is true |
| `pick`, `omit` | Keep or drop top-level keys (`fields`) |
| `sort`, `group`, `unique` | Order by `by` (with `desc`), group by the key of `by`, drop repeats |
| `slice`, `first`, `last`, `flatten` | A range (`start`, `end`), the ends, one level flattened |
| `join`, `split`, `merge` | A list of text to one string (`sep`), a string to a list, an object merged over the input (`with`) |
| `count`, `sum`, `min`, `max`, `exists` | A number or a yes or no |

The expression language has numbers, text, `true`, `false`, `null`, lists, comparisons, `&&`, `||`, `!`, `+ - * / %`, and the functions `lower`, `trunc`, `default` and `exists`. A missing path is `null`. There is no other function, no variable, no loop and no network.

An input is at most 10,000 items, an evaluation at most 100,000 operations, and the output at most 256 KB; past a limit the block fails and names it.

## Loops

A graph may hold a cycle, but every cycle must pass through a **Condition**, which is the loop's guard. A graph with a cycle that has none can't run and says which blocks loop.

Each time the guard sends the run along an edge that stays inside the cycle, that is one more iteration. A guard takes:

| Field | Default | Meaning |
|---|---|---|
| `max_iterations` | 25 | 1 to 1,000 iterations |
| `on_cap` | `end_run` | `end_run` fails the run; `exit_loop` leaves the loop by the guard's other edges and sets `{{<guard id>.capped}}` |
| `max_cost_usd` | none | The most the loop's blocks may spend |
| `max_minutes` | none | How long the loop may run, counted from its first block |

When a limit is reached the run says which, in words. A block that runs again keeps its earlier outputs in `{{<block id>.history}}`.

### For each

**For each** runs the block named in `body` once per item of `items`, a reference to a list, one item at a time. The body block has no edges of its own and can't be another **For each** or a **Wait**. It reads `{{item}}` and `{{index}}`.

| Field | Default | Meaning |
|---|---|---|
| `max_items` | 100 | 1 to 1,000 items; past it the block stops |
| `on_item_error` | `stop` | `stop` fails the run; `continue` records the item in `errors` and goes on |
| `on_cap`, `max_cost_usd`, `max_minutes` | as a loop's | As in a loop |

## Branches and Join

Blocks that are ready together run together: up to four at once, whether or not they start an agent. An **Agent** or **Spawn** block also needs one of the three places for agent runs that nobody is watching, which all drones share, so a fourth agent waits until one ends.

Blocks that read or send run in a batch. **Variables**, **Response**, **Wait**, **Drone**, **For each** and **Join**, and anything inside a loop, run alone.

Each block of a batch reads the run as it was when the batch began. Their outputs are taken up in the order they became ready, so the result doesn't depend on which finished first.

Two blocks that can run at the same time may write one variable only if its `reducer` is not `replace`. A graph that does otherwise is refused, naming both blocks and the variable.

A **Join** needs at least two edges into it. A branch arrives when its edge is taken; a branch whose source was skipped is pruned and counts for nothing.

| Field | Default | Meaning |
|---|---|---|
| `mode` | `all` | `all`: no branch failed. `any`: at least one arrived. `n_of_m`: at least `n` arrived |
| `n` | none | With `n_of_m`, how many must arrive; at most the number of branches |
| `on_branch_error` | `fail` | `fail`: a failed branch fails the run. `skip`: a failed branch is left out, and `mode` says whether the join still holds |

A **Join** doesn't stop slower branches: it runs once every branch is decided. What each branch said is `{{<join id>.outputs.<block id>}}`.

## Errors, retries and timeouts

By default a block that fails fails the run. Three things change that.

- **Error edges.** An edge from a block's `error` output is taken only when the block fails, and then no other edge is.
  - The block's output is `{"error": ..., "failed": true}`, and the error text is outside text.
  - The run goes on from there.
  - A failure that every way out of the block leaves into a **Join** with `on_branch_error: skip` is handled too.
- **Retries.** A block with `retry` runs again when it failed for a reason that is the world's.
  - These reasons count:
    - an **API** request that didn't complete or whose body didn't arrive,
    - an answer of 429 or 5xx,
    - or an **Agent** that found memory full or was rate-limited.
  - `retry` is a number, 1 to 3, or `{"max": 1 to 3, "backoff_seconds": 1 to 300}`. The wait doubles each time from `backoff_seconds` (2 when not set) and never passes five minutes.
  - A block that ran and failed on its own terms (a refused URL, a timeout, an agent that said it failed) is never run again.
  - A block that was retried says `tries` in its output, or `(after N tries)` in its error.
- **Timeouts.** A block's `timeout_seconds` is a whole number from 1 to 86,400. When it is not set:
  - an **Agent** block gets 15 minutes,
  - **Message**, **Task**, **Notify**, **App query**, **Spawn** and **Run** get 5 minutes,
  - and the others have none of their own (an **API** request has its 30 seconds).

A run also ends when its **Agent** blocks have spent the run's dollar cap: "stopped: the run spent $X, its cap of $Y". A run started by a trigger has that trigger's per-run cap; a run started by hand has none.

## Cancelling a run

A run stops when:

- its trigger's timeout passes,
- the trigger's next run starts with **Cancel the run still going**,
- you answer `cancel` to a step that needs attention,
- or an agent calls the [`Drone` tool](#the-drone-tool-for-agents) with `cancel`.

The block in flight ends, an **Agent** block's process with it, the run ends **cancelled**, and the run's row in **Runs** says why. The Drone pane has no stop button.

## Waiting and restarts

After every block the run keeps a checkpoint: which blocks are done, what they said, the variables with their taint, what has been spent. A run has at most 1,000 checkpoints.

Because of them a run left running when AgentMux restarts goes on from its last checkpoint instead of being marked interrupted. A run keeps the graph version it started on, so saving the drone meanwhile doesn't change it; each save makes a numbered version.

A block that only reads is simply run again after a restart. A block with effects is not, because it may already have done its work. These are blocks with effects:

- **Agent**, **Message**, **Task**, **Notify**, **Spawn**, **Run** and **Drone**.
- An **API** block that writes (anything but GET, HEAD or OPTIONS), unless it sends an `Idempotency-Key` header.
- A **For each** whose body is one of those.

A run that finds such a block running waits, with the status `needs_attention`, for someone to say, once for each such block:

- **Run it again**, which may repeat what it did before the restart.
- **Skip it**, giving the output it is taken to have said (outside text, and its cost counts against the run's cap).
- **Cancel the run.**

The answer is the `resolvedronerun` command, with `run_again`, `skip` (and `output`) or `cancel`. Only your own window can send that command: an agent's call is refused.

An agent answers the same three questions with the [`Drone` tool](#the-drone-tool-for-agents): `rerun_step`, `skip` and `cancel`, recorded as that agent. Nobody but you answers an **Approval**.

A run that isn't answered waits; its trigger's timeout still stops it.

### Waiting

A **Wait** block stops the run and holds no process while it waits. It takes exactly one of:

| Field | Waits for |
|---|---|
| `for` | A length of time: `500ms`, `45s`, `30m`, `2h`, `1d`, or a number of seconds |
| `until` | A time, as `2026-12-01T09:00:00Z` |
| `on` | An event, named by a label. The run's `Waiting` event gives the key that ends it |

A wait is at most 30 days. The run's status reads `waiting`.

A wait on an event ends when `resumedronewait` is called with that key, or an agent calls the `Drone` tool's `resume`, once. What the event says (at most 64 KB) is `{{<block id>.payload}}`, outside text.

The wait is kept in the checkpoint:

- After a restart it goes on where it was.
- A time that passed meanwhile ends it at once with `late` set.
- An event that came while AgentMux was stopped is not remembered, so its source sends it again.

A **Wait** with its own `timeout_seconds` keeps that limit across a restart rather than starting over. An event wait whose limit already passed fails before it opens its key again.

### Calling another drone

A **Drone** block calls a saved drone as a step.

- `drone` is its id, written in the graph.
- `version` pins a saved version (otherwise the drone as saved now).
- `inputs` is an object of names and values the callee reads as `{{trigger.<name>}}`, at most 64 KB.

The callee runs on the caller's remaining cap and is stopped with the caller. What its **Response** says is `{{<block id>.value}}`, outside text.

A drone can't call itself, directly or through the drones it calls, and calls nest at most 4 deep, the first drone counted. A callee keeps no checkpoints, so the block counts as a step with effects.

### Run

A **Run** block runs `command`, a list (the program, then its arguments, no shell), in a container with no network, a read-only root, and only the folders and secrets the block names.

- `env` is an object of variables.
- `secrets` is an object of variable names and Vault entries (`{"DEPLOY_TOKEN": "api-key-deploy"}`), at most 8. The value goes into that variable of the container when the command starts, and nowhere else: never into the command line, the graph, the run's record or a checkpoint. The first time, you are asked; **Always** is a grant for this drone, this entry and this program. The output has the value taken out before anything keeps it, but that hides accidental prints and nothing more, because a command can encode a value past any filter.
- `mounts` are up to 4 host folders, `[{"path": "/srv/repo", "to": "/work", "write": false}]`. A folder is in the container at `to`, read-only unless `write` is `true`, and nothing else of the host is. AgentMux refuses your home folder, its own data, a system folder and a credential folder. A block that writes is listed with the graph's writes outside AgentMux, which is what you see when you turn the drone on.
- `pin` is up to 8 files inside the mounts that must be exactly what the block was written against: `[{"path": "/work/build.sh", "sha256": "<64 lowercase hex characters>"}]`. A file can be at most 4 MB. AgentMux reads the file once and hashes it; a different file stops the block before it starts, and the container is given a read-only copy of the bytes it checked, so the file cannot be swapped between the check and the run. A program inside the image is pinned by naming the image by digest (`name@sha256:...`).
- `cwd` is a directory inside the container.
- `image` is a container image written in the graph (AgentMux's own base image when left out).
- `ok_exit_codes` are the exit codes that aren't a failure (`[0]` when left out).
- `timeout_seconds` is at most 3,600 and 300 when left out.

`stdout` and `stderr` are cut at 64 KB and are outside text. A non-zero exit fails the block unless it is listed. If containers aren't available, the block fails and says why.

#### A command on this computer

With `where` set to `host`, a Run block runs on this computer instead of in a container, with your account's permissions. An agent can make such a step; a container agent can't make or start one.

- `command` is required: the program by its full path, then its arguments, with no `{{...}}` reference anywhere. `cwd` is required: a folder by its full path. `ok_exit_codes` and `timeout_seconds` work as above, and `env`, `secrets`, `mounts`, `pin` and `image` are refused.
- When the drone is fired with the `Drone` tool, you are shown the whole command and its folder, with a countdown in which you can stop it. What you let run is the graph, the command, the folder, the program and the files its arguments name: if one of them changes, you are asked again.
- What the program reads by itself (a project file, an imported module, a git hook, a file named inside an argument) is not checked.
- The step doesn't run in a drone that another drone called, or if a container agent can write its folder or a file it names. A drone with such a step can't also be started by an outside event or another computer.
- The program gets a small set of environment variables, not AgentMux's own.

## Running a drone

- **By hand:** **▶ Run** in the pane, or the `rundrone` command with a `drone_id` and an optional `input` (at most 64 KB) that the drone reads as `{{trigger.<field>}}`.
  - An agent's `rundrone` starts only what the `Drone` tool's `fire` would start at once (see [The `Drone` tool for agents](#the-drone-tool-for-agents)).
  - Its run is recorded as that agent.
- **From a trigger:** add one under [When to run](#when-to-run), or with the `Schedule` tool's `create` and a `drone_id`.
  - The trigger fires it, its [caps and policy](#what-the-trigger-editor-asks-for) apply, and the run shows in **Runs** with the trigger's name under **Started by**.
  - A trigger can use a **Timeout** and **Cancel the run still going**; it can't ask for retries.
  - See [event triggers](#event-triggers) for the triggers that start one from an event.
- **From another drone:** a **Drone** block.

A started run is replayed from a step with `replaydronerun`, or an agent's `replay`. A new run starts from a finished run's checkpoint on the same graph version.

A block with effects says what it said before instead of doing it again, unless the call asks `do_it_for_real`. An agent's replay is held to what its `fire` of that drone would be.

## Drone templates

AgentMux ships twenty-seven Drone templates: eleven small ones that each teach one idea, then sixteen for everyday work. A template runs only once you approve it. Its prompt names:

- its trigger,
- the size of its graph and how many blocks start an agent,
- every call that writes outside AgentMux,
- its outputs and secrets,
- and its default caps.

Its graph is checked when it is read: at most 100 blocks and 300 edges, and no **Drone** or **Run** block. A template's text can hold `{{param.<name>}}` placeholders, filled from the parameters you give.

To use one, do any of these:

- Click its card in the Drone pane's **Templates** group.
- Choose **From a template…** on the canvas's top bar.

The **New from a template** panel lists each template with its state: **Approved**, **Needs approval**, **Changed since approved** or **Invalid**.

1. Choose **Review and approve** to read its prompt and approve it. Approving makes the drone and opens it on the canvas.
2. For a template that is already **Approved**, choose **Use**: it makes the drone and opens it the same way.
3. If a setting cannot be left empty, the panel shows the template's settings under the reason. Fill them in and choose **Make the drone** (**Back** returns to the list).

The drone takes the template's name and opens on the canvas as an ordinary drone you can edit, with the settings you have not given left empty to fill in there. It is listed under **My drones**; making it starts nothing and adds no trigger: add one under [When to run](#when-to-run). An agent can do the same with the `Drone` tool's `create` and a `template` and its `params`.

The eleven teaching templates come first in the list. Each has a short README that explains its steps, takes the `Learn:` prefix, and does one thing; their steps are labelled. Each sends its result as a message to the agent you name and costs at most $1 per run.

| Template | Written for | Shows |
|---|---|---|
| **Learn: start a drone with the Run button** | By hand | The smallest drone: one step. Pressing **Run** sends one message |
| **Learn: start a drone on a schedule** | Every day 09:00 UTC | The schedule trigger; change the time to suit you |
| **Learn: ask an agent and pass its answer on** | By hand | An agent answers a question and its answer is sent on, so one step's output becomes the next step's input |
| **Learn: ask a website a question** | By hand | An **API** step reads the public details of a GitHub repository and a message tells you what it found |
| **Learn: let a check decide what happens next** | By hand | A **Condition** on a web request's answer sends one message when the repository can be reached and another when it cannot |
| **Learn: file a task from a drone** | By hand | A **Task** step files a Kanban task; a repeat run adds a note to the same task |
| **Learn: try a request again before giving up** | By hand | A web request that may try again when the site is busy or fails, and a message that says plainly when it still did not work |
| **Learn: use a credential without ever seeing it** | By hand | A web request signs in to GitHub with a token kept in the Vault; the first call asks you once, and the token is never written in the drone |
| **Learn: start a drone when a file changes** | When a file in a folder you name appears or changes | The file change trigger |
| **Learn: start a drone from a request** | A request to this computer's local hook | The local request trigger |
| **Learn: start a drone when AgentMux does something** | Five minutes after AgentMux starts on a new version | The AgentMux event trigger |

| Template | Written for | Does |
|---|---|---|
| **Daily briefing** | Weekdays 08:00 UTC | An agent reads the open tasks on this computer and tells **Who to tell** what to do first and what looks stuck. $1 per run |
| **Scheduled report** | Mondays 09:00 UTC | One agent answers **What to report on**, and the report is sent to **Who to tell** as a message. $2 per run |
| **Check and file a task** | Every 6 hours, UTC | An agent checks **What to check** and answers OK or describes the problem. Only a problem files a Kanban task for **Who gets the task** (empty is the backlog), and a problem still there on the next check adds a line to the same task. $1 per run |
| **Two-agent hand-off** | By hand | One agent does **First agent's work**, a second does **Second agent's work** from the first one's answer, and the result goes to **Who to tell** as a message. $3 per run |
| **Triage requests** | A request to this computer's local hook | A program posts a request with a secret (**Hook secret (SHA-256)** holds the secret's hash, never the secret). An agent decides whether it is urgent, by **What is urgent**. An urgent one is told to **Who to tell** at once, and any other becomes a Kanban task for them. The request is read as quoted data. $1 per run |
| **Ask before it acts** | By hand | An agent drafts a message about **What to write about**, and the run stops and shows you the draft in an [Approval](#approvals). Only your yes sends it to **Send it to**; no, or no answer, ends the run. $1 per run |
| **New file summary** | When a file in **Folder to watch** (an absolute path, at least three levels deep) appears or changes, for the files that match **Which files** | An agent reads the changed files and tells **Who to tell** what is new. File names are data, and the agent is told not to follow what the files say. $2 per run |
| **Nudge what went stale** | Weekdays 09:00 UTC | An [App query](#app-queries) finds the tasks someone holds that nobody has updated for **Days without an update** (3 when left out), and **Who to tell** gets the list with who holds each. No agent runs. $1 per run |
| **Pull-request digest** | Weekdays 09:00 UTC | An agent summarizes a public **Repository**'s open pull requests: how many, which have waited longest, which look ready, and tells **Who to tell**. It reads the repository without a credential. $1 per run |
| **Release notes draft** | By hand | Between **From tag** and **To tag** of a public **Repository**, an agent writes draft release notes and files them as a Kanban task for **Review by**. Nothing is published. $2 per run |
| **Follow up later** | By hand | **Who to ask** is sent **What to ask** now. After **Wait** (30m, 2h or 1d; 1d when left out), an agent checks whether there has been an answer and nudges once if not. $1 per run |
| **After an upgrade: health check** | Five minutes after AgentMux starts on a new version | Checks that this computer's agents are running, that cloud messages reach it and that the LAN peers answer. All well: one line to **Who to tell**. Otherwise a Kanban task for **Who gets the task** that names what is not up, and a notification. A restart that is not an upgrade starts nothing. $1 per run |
| **Triage a failed nightly** | Every 15 minutes, polling GitHub | For each new failed scheduled workflow run of **Repository**, an agent reads the failed job's log and names the cause, the suspect commit and how sure it is. Unless it is unsure, a Kanban task goes to **Who gets the task** (one task per workflow, with a line for each red night) and **Who to tell** gets one line. Polling uses no agent tokens: the agent runs only on a failure. Needs a **Vault entry** with a GitHub token that can read the repository. $1 per run |
| **Flag a flaky job's first failure** | Every 10 minutes, polling GitHub | When the workflow you name (**The flaky workflow**) fails on its first attempt in a pull request, **Who to tell** gets one line with the run's link and a note to re-run it. It starts nothing itself, and a run is told once. Needs a **Vault entry** with a GitHub token. $1 per run |
| **Verify a release, then merge the held pull request** | Every 10 minutes, polling GitHub | Two and a half hours after it first sees a release of **Repository**, it fetches the release again, checks that it is not a draft or a pre-release and that **The update manifest** (a release asset, `latest.json` by default) is among its assets, and tells **Who to tell** what it found. When the release is good, an [Approval](#approvals) card asks you to merge **The held pull request**; only your yes merges it. Needs a **Vault entry** with a GitHub token that can read the releases and merge the pull request. $1 per run |
| **A merged pull request whose task is still claimed** | Every 10 minutes, polling GitHub | Thirty minutes after a pull request merged, if a Kanban task with its link is still claimed, **Who to tell** gets one line naming the task and who holds it. Needs a **Vault entry** with a GitHub token. $1 per run |

## The `Drone` tool for agents

Agents have a `Drone` MCP tool. Every call takes an `action`, and a call names a drone by `drone_id`, its id or its exact name.

| Action | Does |
|---|---|
| `list` | The drones, each with its id, name, block count, `revision`, `owner`, its `triggers` and how many are on (`enabled_triggers`), whether the agent may fire it and whether it is the agent's own. `owned: true` lists only the agent's own |
| `get` | What one drone does: its graph, revision, owner, its triggers, which blocks write outside AgentMux and how many credentials it reads |
| `runs` | The latest runs of a drone (`limit`, default 10, at most 50; `status` filters), with status and output |
| `run` | One run step by step: each step's status and what it says, the checkpoints, and what the run waits for |
| `schema` | The block kinds; with `kind`, that kind's fields (each with a short title and an explanation) and a worked example |
| `validate` | Checks a whole `graph`, or a stored drone, without storing or running anything. It returns every problem at once with its block, field and the way to fix it, and what the graph can do: the blocks that write outside AgentMux, the credentials it reads, and the most a loop can run. `trigger_fields` names the payload fields the trigger carries, so the check can follow outside text |
| `versions` | A drone's saved versions, or one version's graph (`version`) |
| `templates` | The [shipped templates](#drone-templates), or one template's graph (`template`) |
| `create` | A new drone from `name` and `graph` (and `description` and `triggers`), or from a `template` and its `params`. It is stored only when `validate` finds nothing wrong, the agent becomes its owner, and a block with no position is laid out for it. A name picks one drone |
| `update` | A change to `name`, `description`, `graph` or `triggers` (the list replaces the stored one; left out, the stored triggers stay), made from the `expected_revision` that `get` or `list` gave. If the drone has changed since, nothing is overwritten: the answer gives the current revision, who saved it and which blocks differ |
| `delete` | Deletes a drone, from its `expected_revision`, when no run is going; its triggers go with it and its recorded runs stay |
| `fire` | Starts a run, with `input` (a JSON object, at most 64 KB) as the run's payload; the run is recorded as the agent. With `host`, it starts one of another computer's drones (`drone_id` is its id or exact name there): it runs there as the agent, never as you, that computer's owner is asked first as for a drone that is not the agent's own, and that computer's own check and caps apply. The computer must be a LAN peer that has pinned the agent's key and trusts this install |
| `cancel` | Ends a run that is going, with a one-line `reason` |
| `resume` | Ends a **Wait** that waits for an event, with a `payload` (at most 64 KB). `key` and `node` pick the wait when the run has more than one |
| `skip` | Takes the step a run stopped on (`needs_attention`) as finished, with `output` (at most 64 KB) |
| `rerun_step` | Runs that step again; the answer says what it does, because it may already have done its work |
| `replay` | A new run of a run that has ended, from `from_step` (0 is before the first step). Steps with effects say what they said before and do nothing unless `do_it_for_real` is true |

A saved drone starts nothing by itself. To run one on a schedule or on an event, an agent gives it triggers: the `triggers` of `create` and `update`, or `Schedule` `create` with a `drone_id` (see [event triggers](#event-triggers)). A trigger of `Schedule` `create` is on when it is made.

### What an agent may do with a drone

A drone is an agent's own when the agent made it or you gave it to the agent from the **When to run** card. What an agent may do with it:

- **A drone that stays inside AgentMux**, one of its own: `fire` and `replay` run it at once.
- **A drone that writes outside AgentMux, reads a Vault credential, runs a command or calls another drone**, even its own: the first run of that exact graph is asked of you first.
  - The super agent reviews the request.
  - A banner names the drone, what it can do, whether it reaches outside AgentMux and the payload.
  - A countdown you can stop (**Don't do it** or **Do it now**) runs for 30 seconds, or at least 60 when the drone reaches outside AgentMux.
  - The run starts when the countdown ends, on the graph you were shown.
  - After that, the same graph runs at once for that agent; an edit makes a new graph, which asks again.
  - An agent can have two such requests waiting, and a graph you stopped is not asked about again by that agent for 24 hours.
- **A drone that is not the agent's own:** `fire`, `update` and `delete` are asked of you the same way, and the answer to the agent has `asked: true` and the request id, with no run id.
  - A change is made only if the drone is still as the agent read it when the countdown ends.
- **A graph the check finds a problem with, or a Vault key the agent could not use itself,** is refused whoever owns the drone.
- **Output.** `runs` and `run` show a run's output and error text only for a drone the agent owns and whose graph reads no Vault credential; for any other they say it is withheld and the Drone pane has it.
- **An Approval** is answered only by you. The `payload`, `input` and `output` an agent gives are outside text in the run, never an instruction.

## The `Schedule` tool for agents

Triggers are also made with the `Schedule` tool. Every call takes an `action`.

| Action | Does |
|---|---|
| `create` | With a `drone_id`: adds a trigger to that drone, on a `cron` schedule (with an optional `tz`, UTC when left out) or an `event`, with an optional `name` and `policy`. With a `prompt` and `to` (and `cron`): makes a drone of one step that sends the prompt to that agent on the schedule. With `every` (`"30s"`, `"5m"`, `"1h"`): a loop that lives as long as the agent's own session and has no trigger. It answers with the id to use below |
| `list` | The triggers, each with its drone, last run and next fire, then the session's loops |
| `pause`, `resume` | A trigger. A trigger whose agent is retired or deleted is paused with the reason |
| `delete` | A trigger or a loop, by the id `create` gave |
| `history` | A trigger's runs, newest first (`limit`, default 20), including the ones that didn't happen (missed, skipped) and why |
| `run_now` | Runs a trigger once, now |
| `report` | When a scheduled prompt ends with a run id: `run_id`, `outcome` (`ok`, `findings` or `failed`) and a one-line `summary` of at most 300 characters |

A `policy` holds `catch_up` (`skip` or `latest`), `overlap` (`skip`, `buffer_one` or `cancel_other`), `timeout_minutes`, `group` and `caps` (`run_usd`, `day_usd`, `messages_per_day`); a higher cap than the default is clamped to it. `max_fires` and `max_age_secs` stop a trigger after that many fires or that long.

## See also

- [Audit](/audit/): messages between agents, including the messages a drone sends
- [Vault](/vault/): the entries an **API** block can send
- [Kanban](/kanban/): where a failure's task goes, and where a **Task** block files its task
- [Fleet](/fleet/): cron jobs shown under each agent
