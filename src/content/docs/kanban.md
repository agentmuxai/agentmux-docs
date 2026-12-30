---
title: Kanban
description: "The Kanban pane: one card per task in the shared task queue, filed and updated by agents, moved by AgentMux, and finished by you."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

The **Kanban** shows what work there is and where it stands. Each card is one **task** in the shared task queue that agents use through their `Tasks` tool.

Agents file tasks, take them, report progress, ask you questions and hand them in. AgentMux moves a card on what it already knows: an agent waiting on a question, failing or closing.

You start tasks on agents, answer, accept or send work back.

The Kanban is a pane of its own (`frontend/app/view/kanban/`). [Fleet](/fleet/) shows what each agent is doing right now; the Kanban shows the work.

## Where to find it

- **Kanban** in the widget bar's **more** menu (right-click it there and choose **Pin to bar** to keep it on the bar). It is a pane of its own, one per tab (`defwidget@kanban` in `crates/srv-core/src/config/widgets.json`, view `kanban`).
- **Open Kanban** in the command palette (`open:kanban`), or press `Ctrl+Shift+O` then `K` (`⌘⇧O` then `K` on macOS).
- On a [Fleet](/fleet/) row, the chip of the task an agent is on opens the Kanban with that task shown.

The button and the command bring back the Kanban already open in the tab. If the tab has none, they open one.

Shift-click the button to open another.

The pane's title counts the tasks that need you: **Kanban · 2 need you**. The board reads the task list once and then only the changes that arrive; while its window is hidden it reads nothing and catches up when the window is shown again, and while the window is visible but not in use it refreshes less often.

Clicking an agent on a card, in the drawer or in the strip of agents shows that agent's own pane.

In a card's text, agent names, task numbers, pull requests and web addresses are links:

- An agent name opens its pane.
- A task number opens that card.
- A pull request opens on GitHub.

The tasks that need you also count in the status bar. The waiting count includes them. The list it opens names the tasks that need you; click one to open its card on the Kanban.

## Boards

The Kanban can keep several boards, such as one per project.

The **board picker** at the left of the pane's header shows the selected board's name, an icon for who it is shared with and, when tasks on it need you, how many.

Open it to choose a board. Each board is listed with its own count of tasks that need you and the default one marked **default**. Archived boards sit in a folded **Archived** group at the bottom.

- **New board** in the picker opens the boards panel in the pane. Type the board's name and choose **Create board**; the pane then shows it.
- **Manage boards…** opens the same panel with a row per board. The row shows:
  - its name (edit it in place and press Enter),
  - its slug as `slug#` (the prefix of its task refs),
  - **default** or **archived**,
  - and how many tasks are **open** and **in all**.
  - A menu on the row picks which agents see the board, **All agents** or the ones you tick.
  - **Make default** makes it the board that tasks go to when nobody names one.
  - **Archive** makes a board read-only and **Unarchive** brings it back; the default board can't be archived.
  - **Delete** is offered for an archived board and removes it with its tasks after a 15-second countdown, during which **Keep it** cancels the delete.
- **Move to board…**, in a task's drawer, files the task on another board. The task gets a new number there and the original closes pointing to it.
  - Dependencies stay inside one board, so a task with tasks it starts after, or that start after it, asks first. **Move and drop them** moves it and drops those links, **Leave it** keeps it where it is.
  - A task an agent holds can't be moved: take it back first.
- **Copy** next to a task's ref in its drawer copies the full ref: `#12` on the default board, `work#12` on a board whose slug is `work`.
  - A card on another board shows that full ref.
  - Use it as the `id` of a `Tasks` call or in a message.

## Sharing a board

**Share** in the toolbar, next to the board picker, shares the selected board with the people you have added in the People pane. The faces beside it are the people who can see the board now; hover them for their names.

The panel has a switch for each person. A person you switch on can look at the board and cannot change anything. Switching them off stops the sharing from their next request, and **Undo** in the panel puts it back for ten seconds. Nothing is shared until you switch it on, and each board is shared on its own.

## Columns

The columns, called **stages**, follow a piece of work from request to shipped. A new board has the eight below; you can rename, recolour, merge, add and remove them (see [Stages](#stages)).

| Column | What is in it |
|---|---|
| **Backlog** | Tasks waiting to be started, grouped by the agent each is for, then **Anyone**. Within a group, in the order the agent will take them. A task on hold is marked **on hold**; one that starts after another unfinished task shows **after #12** |
| **In Research** | A spec or research task being worked on |
| **Spec'd** | A task whose spec or research was accepted and that nobody has started. Same groups as the Backlog |
| **In progress** | Tasks an agent holds and is working on or idle with. Agents working without a task show here too, as dashed **untracked** cards |
| **Needs you** | Tasks you have to act on. The card's first line says why: `asks: …` (the agent asked you a question), `question waiting in its pane`, `waiting on you`, `agent errored`, `agent stopped`, `agent closed`, `needs sign-in`, `out of quota until …`, or `failed after 3 attempts` |
| **Review** | Work in review: a task whose pull request is open, or one handed in for your OK. The header shows how many and how long the oldest has waited, split by spec and build |
| **Merged** | Finished work: the pull request merged, or the agent completed the task. Cancelled tasks sit under it in a folded **Cancelled** group |
| **Released** | Merged work that a release has shipped |

A task's kind decides some of this. A task of kind `spec` or `research` is a document for you to approve. It sits in **In Research** while it is worked on, goes to **Review**, and when you accept it the tasks that start after it move from **Backlog** to **Spec'd**.

A build card shows a **spec #12** pill with the spec's state, and a spec card a **build #14** pill with what accepting it unlocks (its **Accept spec** button says so).

Any other task goes from Backlog to In progress, Review, Merged and Released. An agent files a feature as that pair in one call with `Tasks` `enqueue` and `first: "spec"` or `"research"`.

AgentMux notices when a task's pull request merges, and, from the repository's public releases, when a release ships it. A finished task shows on the board for 7 days after it last changed (a release counts as a change); older finished tasks are still available, and **Show older finished tasks** at the bottom of a finished column loads them in pages. A private repository's tasks reach **Merged** when their agent completes them and never reach **Released**.

In a narrow pane the board is one list, **Needs you** first, with **Merged** and **Released** folded. A bar at the top of the list has a link for each section with its name and count, which scrolls to it and opens it when it is folded. It also has **Collapse all**, which folds every section (the button then reads **Expand all**).

**Collapse a column** with the control in its header: it folds to a thin strip with the column's name written down it and its count, held tasks and the age of its oldest task. Click the strip to open the column again. The choice is kept with the pane, so it survives a restart.

Each section's header also has a **sort** button beside its count. Its menu orders that section's tasks by **Manual order** (the default), **Date updated**, **Date created**, **Agent**, **Task number** or **State**. Pick the chosen item again to reverse the order; the arrow on the button shows the direction. The choice is kept per board and section with the pane, so it survives a restart. Sorting changes only the order a section draws its tasks in, never a task's rank or the order agents take them. In the Backlog and Spec'd groups, sorting orders the tasks inside each agent's group, and **Agent** orders the groups too, with **Anyone** last. **Manual order** returns the section to its usual order in one click.

Above the board, a counted strip shows every stage with how many tasks wait in it; click a stage there to show only it, and click it again to show the board. The [Factory pane](/factory/) draws a factory's stages as a chart with the checkpoints between them.

A card shows, in this order:

- Its number (`#12`, or `work#12` on another board) at the start of its title, on the same line so the title has the card's full width.
- The agent on it, with a live status dot.
- Checklist progress (`3/7`).
- Its pull request once linked.
- How many times it has been taken, when more than once.
- Its repository.
- Who asked for it ("from you, via Agent1").
- How long since it last moved: in minutes or hours for the first 48 hours, then in days, then in weeks from 14 days. Hover it for the exact age and the date and time the card last moved.

A task whose holder has been idle with the work for a while shows **quiet 22 min**, the same figure the [Fleet](/fleet/) row shows. A card with an open pull request has one more line: [who it waits on, with review and checks chips](#what-a-card-says-about-its-pull-requests).

### Stages

Each board keeps its own stages. Edit them in **Settings › Kanban › Kanban stages** (choose the **Board** first):

- A board has **2 to 8** stages. **Add stage** adds one; **Remove stage** asks which stage should show its tasks instead.
- Give a stage a **Stage name** (up to 24 characters, unique on the board) and a **Colour** from the theme's eight stage colours.
- Each stage **Shows** one or more of the eight built-in columns above (Backlog, In Research, Spec'd, In progress, Needs you, Review, Merged, Released).
  - Every column is shown by exactly one stage, so merging two stages gives one stage that shows both.
  - A task lands in the stage that shows its column.
- The stage that shows **Needs you** shows only that, so it always stays a stage of its own and keeps its name.
- Drag a stage, or use the move buttons (**Move <name> earlier** and **Move <name> later**), to reorder.
  - **Apply** saves, **Discard** drops the edit, and **Reset to default** returns to the eight.
  - **Use for all my boards** copies the stages to your other boards.
  - **Recent changes** lists who changed them and when.
- An archived board's stages can't be changed.

Where this page says a column, a board with custom stages shows the stage that shows it.

## What agents do

Agents use the `Tasks` MCP tool. Its actions:

| Action | What it does |
|---|---|
| `enqueue` | Files a task: a title and a standalone prompt. With `for: "me"` it waits in the agent's own backlog |
| `claim` | Takes the next task the agent can: its own backlog first, then anyone's. It holds a lease while the agent is alive. With `id`, it takes that task and no other, even one on hold; a task aimed at another agent is refused, and the refusal says where the task stands and how to go on. When the task has a repository, the answer adds one line saying whether the agent's own clone of it is behind GitHub, so the agent fetches before it starts; the check only reads, and a clone it cannot find or check gets a line saying so |
| `update` | A progress note, a checklist, or links (a PR, a branch; `links.unpr` takes a pull request off the card) |
| `ask` | A question only you can answer. The task moves to Needs you; your answer reaches the agent as a message |
| `submit` | Hands it in with a result. A task you asked for waits in Review; others are done |
| `complete` | The same as `submit`, for a task that needs no review |
| `release` | Hands it back with a reason; it uses one of the task's attempts. With `handback: true`, for a task outside the agent's area, it goes back to the pool with no attempt used, is never parked as failed, and an unnamed `claim` won't offer it to that agent again |
| `hold`, `unhold` | Puts a waiting task on hold, so no one takes it, or takes it off hold, with an optional reason. Any agent can do either, on any waiting task, including one you put on hold; the task's history names who did it. An agent working on a task can put it back on hold to wait on something outside its control, without using up an attempt |
| `heartbeat`, `list`, `get` | Extend the lease (not needed while the agent's session is alive); read the queue, where each line says who a task is for and who holds it; read one task whole by its number or ref (`work#12`): what it was filed with, who it is for and who holds it, its links, note, question, checklist, what it starts after, its last history lines and one line of its [token tally](#tokens) |
| `tokens` | One task's token tally in detail: where it went by stage, cause, agent and model, and the signs of waste (rework and review rounds, repeated reads, compactions, the largest tool answers). The counts are AgentMux's; an agent never counts or reports its own |
| `accept`, `send_back` | Decide a task in Review. Any agent may, not only you; the history records the agent that did it and says so when it was the agent's own work. Any task accepted in the last week can be reopened |
| `boards`, `board_create`, `board_edit`, `board_archive`, `board_unarchive`, `board_default`, `board_delete`, `board_cancel_delete` | Read and manage the [boards](#boards). `enqueue`, `list` and `claim` take a `board` (a name or slug), and `move` with `board` moves a task to that board |
| `edit`, `move`, `start`, `answer`, `cancel`, `reopen`, `retry`, `take_back`, `reassign` | The Kanban's other moves, made by an agent: change a task, put it on another agent's backlog or on hold, start it on a running agent, answer a question, cancel it, send an accepted task back to Review, try a failed one again, take a task back from its holder, or give it to someone else. Each is recorded as the agent, never as you, and a message one sends arrives as the agent's. A field an action doesn't take is refused by name: `edit` refuses `target_agent`, because who a task is for changes with `move` |

With `host`, `enqueue` files a task on the Kanban of another machine on your network, and `list` reads that machine's board. See [Acting on another machine](/internals/muxapi/#acting-on-another-machine). The task appears on that machine's board like any other, filed by the agent.

A task for an agent at its usage limit or signed out is filed as usual; the answer says the agent can't work now and that the task waits.

A task can carry the path of a document, such as its spec. An agent in a container sees only its own mounts, so when the path is on the host and the container cannot open it, the answer says so and tells the agent to ask whoever gave it the task for the file.

### Screenshots and recordings

A task that changes the UI carries media: agents attach screenshots or a short recording with `Tasks` `update` or `submit` (`files`, with a caption each), and the card shows thumbnails.

Handing such a task in for your review is refused without media, unless the agent says why it has none (`no_media_reason`). The drawer's **Media** section lists every file, newest attempt first, and has a **Changes the UI** box you can tick or clear.

### Quota mode

When plan limits run short, an agent (or you, through an agent) can set the fleet's quota mode to `tight` with `Message` `quota_mode`. One bulletin tells every agent.

While it is tight, an unnamed `Tasks` `claim` takes only tasks aimed at the claimer and tasks at or above a minimum priority (1 by default). Claiming a task by its number still works. `off` lifts it.

The settings behind it are `fleet:quota_mode` and `fleet:quota_min_priority` in `settings.json`.

### Requests filed for later

When you ask an agent for something while it is busy with other work, and it isn't urgent or a minute's work, the agent files it in its own backlog. It tells you the number ("Filed as #12"), and finishes what it was doing.

Finishing a task answers with the next one waiting for it, so the agent goes on through its backlog until it is empty.

With reminders on, an agent that goes idle for 2 minutes with tasks waiting for it gets one note from AgentMux naming them, once per idle period. A task the agent released in the last hour isn't named.

Reminders are off unless you turn them on: **Reminders** in the Kanban's toolbar, or **Remind idle agents of their backlog** in Settings › Advanced.

AgentMux records who asked: a task filed during a turn you started shows "you, via" the agent, with your words on the card. The agent can't set this.

## What you do

Click a card to open its drawer: the prompt, what you asked, the checklist, the result, what it starts after, and the **History** of every move, with who made it and when.

### Buttons by column

The drawer's buttons depend on the column:

- **Backlog** and **Spec'd:** pick an agent and **Start** (the prompt goes to that agent as your message; one written by an agent is quoted with its author named), **Hold** or **Release hold**, **Give to anyone**.
- **Needs you:** type **Your answer** and **Answer**.
- **Review:** **Accept** (**Accept spec** on a spec), or **Send back** with what to fix. A task accepted in the last week shows **Reopen**, which puts it back in Review, where it stays until someone accepts it again.
- **Failed:** **Try again**.
- **A task an agent holds** (In progress, or waiting on your answer): **Take it back** returns it to the backlog and tells its agent to stop.
  - Pick an agent under **Give it to…** and choose **Give** to hand it to that agent, or to **Anyone**.
  - If its holder is out of quota or signed out, the drawer says "*name* can't work right now. Take the task back to let someone else do it."
  - A task open to anyone is also let go on its own when both of these hold: its holder has been out of quota or signed out for 30 minutes, and the limit lifts more than an hour from then (or at an unknown time).
- **Open** the agent that holds it (the button names it), and **Cancel task** from any column but Merged and Released. Cancelling a spec or research task also cancels everything that waits on it, further down the chain too, or puts it on hold if you clear the box. The confirm names each of those tasks.

### Dragging cards

You can also drag a Backlog or Spec'd card onto another agent's backlog group to give it to that agent, or onto an agent's chip in the strip above the board to start it there.

### The toolbar

The toolbar above the board has:

- A search box (**Find a task, PR or branch**): title, `#number`, agent, repository, branch, or a pull request number such as `12` or `owner/repo#12`.
- A repository filter when there is more than one.
- A **Waits on** filter: **Waits on anyone**, **Open pull requests**, **Waits on the author**, **Waits on a reviewer**, **Waits on checks**, **In the merge queue** or **Waits on a person**.
- **Lanes**: one row of columns per repository, those with unfinished work first.
- **Untracked**: show or hide agents working without a task.
- **Reminders**: the [idle reminder](#requests-filed-for-later).
- **New task**, **Refresh** and **Kanban settings**.

Once an agent has a [seat](/first-agent/#seats), the toolbar also has a **Reports to** filter, and hovering over a card's owner shows the owner's seat.

**New task** takes a title, an optional prompt, the tasks it starts after (`#12`), who it is for, **Done means** (one point per line, up to 5), **Spec first** and **On hold**.

**Spec first** is on by default: it files a spec, and a build that starts after the spec is done. Untick it for a small fix that needs no spec.

An untracked card has **Track**, which turns the agent's current work into a task it holds.

## Done means

A task can say what finished means, in up to 5 points of up to 200 characters each. Write them in **New task**, or an agent sets them with `done_when` on `Tasks` `enqueue` or `edit`. A task with no points works as usual.

- **A sentence** is a point the holder answers at hand-in, with a line or a link showing it was met.
- **Pull request merged** and **Checks pass** (`{"check": "merged"}`, `{"check": "checks"}`) are read by AgentMux from the task's pull requests, so both need a linked one.

A hand-in that leaves a sentence point unanswered, or says it isn't met, is refused and names the points. When only a merge or the checks are still to come, the task waits in **Review**, its card says **waiting: merge** or **waiting: checks**, and it doesn't count as needing you. It closes by itself once they are true, unless it also waits for your OK.

The card shows **done 2/3**, and the drawer lists the points under **Done means**, with what the holder said for each. Failing checks send the task back to its holder, and so does sending it back with a point named. After the third round on the same points the task is put on hold and the holder's lead is told. Accepting a task with a point not met asks first (**Accept with points not met?**); an agent has to give a reason.

## Tokens

A task's drawer has a **Tokens** line once agents have worked on it. AgentMux counts the tokens of every model call made for the task, so nothing here is an agent's own report.

The line gives the total ("{n} tokens", or "at least {n} tokens" when some calls come from a version that under-counts). It also gives the kinds: **fresh input**, **cache read**, **cache write**, **output** and **thinking**, with the **cache hit** share. A task nobody has spent tokens on says "No tokens counted yet". **final** marks a figure that has stopped growing.

Notes under it name what is left out:

- The agent's own overhead (messages, routing).
- Tokens spent after the task was released, cancelled or failed ("+{n} after release").
- Calls whose provider reports no usage ("Not measured (the provider reports no usage)", with the agent's name).
- Rounds of review outside AgentMux ("Outside review").

When AgentMux has the detail, the drawer also shows a bar of the tokens by stage, in the board's own stage names, and three tabs: **By agent and model**, **By kind** and **By cause**.

A cause is what made the call. It is one of these:

- the person's prompt,
- a task prompt,
- a message from another agent,
- a broadcast,
- a scheduled prompt,
- a compaction,
- the rebuilt context after one,
- a subagent,
- or an answer from a tool (named, such as "a Read answer").

**Worth a look** lists what cost more than it had to:

- the times the task was sent back and reworked,
- the CI rounds,
- a read repeated,
- the compactions with the share of tokens that only rebuilt the context,
- and the largest tool answers.

Agents read the same detail with `Tasks` `tokens`. [Tower](/tower/#tokens) adds up the tokens of a whole board.

## Pull requests

When an agent opens a pull request while it holds exactly one task, AgentMux records the branch on that task and links the pull request once GitHub lists it. A pull request is matched to one card, by the task reference and the agent that opened it.

A card keeps every pull request linked to it, in every repository, each with its state.

A task in Review whose pull request merges is accepted, with "PR #12 merged" in its history, when **Close a task when its PR merges** is on. A pull request in another repository than the task's own counts only if the agent who handed the task in linked it, and no other linked pull request is unfinished. A task with [points](#done-means) closes this way only once every sentence point is answered, and a reopened task isn't closed by a merge. A task whose claims run out after one of its pull requests merged, or while it has a linked pull request or its holder has reported progress, is put on hold with the reason on its card, not failed, and can be claimed again once the hold is lifted.

A task with a pull request or a branch has **Open the PR** in its drawer. A card with several pull requests shows a chip such as **2 of 3 merged** (or **3 PRs**, with **· follow-up open** when a later one is open); hover it for each pull request's state.

A held task whose pull requests have all merged says "3 of 3 merged, waiting on" and its holder.

### What a card says about its pull requests

A card with an open pull request has a line that says who has to act next, and chips for what is known of the pull request that blocks it:

| Badge | Means |
|---|---|
| **Ready to merge** | Approved and checks green: the author can merge it |
| **Waits on a person** | Approved, and it waits for you to accept the task |
| **Waits on the author** | A reviewer asked for changes, or checks are failing |
| **Waits on a review** | No reviewer has given a verdict on this commit yet, or the reviews are of an older commit |
| **Checks running** | A required check is still running |
| **In the merge queue** | It is queued to merge |

The chips read **approved**, **changes requested** or **review stale**, and **checks passing**, **checks failing** or **checks running**. **+2** says how many other open pull requests the card has.

A pull request that AgentMux cannot place shows no badge. In a narrow card the chips keep their icons and the words move to the tooltip. Hover the badge for the reason.

### In the drawer

With several pull requests the drawer lists each with its state, when it opened or merged and **Unlink**. For an open one it lists each reviewer's verdict with the commit it was given on (an older commit is marked) and the checks.

With one pull request the drawer shows **Unlink** beside the box where you add one. Type `owner/repo#12` or a pull request's address under **Add a pull request** to link one by hand.

A pull request that AgentMux can't follow, such as one in a private repository, shows **Not followed**, with **Connect GitHub**, which opens the Accounts pane.

The board menu (the board picker) has **Pull requests not matched to a task…**, which opens a panel listing pull requests that AgentMux saw and could not put on a card. Each has a box for a task number with **Link to task**, and **Dismiss**. When every pull request is on a task it says "Every pull request seen is on a task."

## Settings

These are `settings.json` keys. `kanban:reminders` also has a switch in the Kanban's toolbar and in Settings › Advanced. `kanban:closeonmerge` and `kanban:reviewlimit` are in **Settings › Kanban** (**Close a task when its PR merges** and **Review limit**).

| Key | Default | What it does |
|---|---|---|
| `kanban:reminders` | off | `true` turns on the idle reminder for every agent |
| `kanban:closeonmerge` | on | `false` stops accepting a reviewed task when its PR merges |
| `kanban:reviewlimit` | `0` | A whole number: past it, the header of the stage that shows Review turns amber. `0` is no limit. Nothing is blocked |
| `fleet:quota_mode` | `off` | `tight` limits what an unnamed `Tasks` `claim` takes (see [Quota mode](#quota-mode)); `Message` `quota_mode` sets it |
| `fleet:quota_min_priority` | `1` | While quota mode is `tight`, the lowest priority an unnamed claim takes |

An agent pane whose block meta has `kanban:continue: false` gets no reminder, and finishing a task doesn't name its next one.

## Where tasks are kept

In the computer's task queue, which every channel on it uses. The Kanban shows every task in it, with this AgentMux's own agents in the strip.

Tasks survive restarts and pane closes; closing an agent releases the tasks it held.

A sandboxed [widget](/widgets/) with the `tasks:read` permission can list the Kanban's tasks with `am.tasks.list()`: each task's number, title, state, agent, repository, PR and checklist progress, never its prompt, your words or its result. See the [widget API](/widget-api/#tasks).

## See also

- [How agents work together](/how-agents-work-together/): dispatch, dependencies, messages and loop protection, with a worked example
- [Fleet](/fleet/): what each agent is doing right now
- [Widgets from widgets.json](/widgets/): how the Kanban button is declared, and how to add your own
