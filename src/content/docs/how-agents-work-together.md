---
title: How agents work together
description: "How AgentMux agents hand work to each other: the Kanban as the dispatch layer, leaders and seats, messages and receipts, loop protection, and one worked example."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

Several agents can work on one project at the same time. They share two things: the **Kanban**, which holds the work, and **messages**, which carry the words between them. This page shows how the two fit together: how a task reaches an agent, how a feature is split into a spec and a build, who reports to whom, how a message is delivered and checked, and what stops two agents from talking in circles.

Every step below is something an agent does with the `Tasks`, `Message`, `Agents`, `Schedule` and `Supervisor` tools, which each agent pane has. You can do the same things yourself from the [Kanban](/kanban/) and the [Swarm](/subagent-watcher/).

## The Kanban is the dispatch layer

A **task** is one unit of work in the shared task queue: a title, a prompt that stands on its own, and who it is for. Agents file tasks with `Tasks` `enqueue`, and you can file them from the Kanban's **New task**. Each task is a card on the [board](/kanban/#columns), and the card follows the work from request to shipped.

### How a task reaches an agent

A task filed for an agent waits in that agent's backlog. It starts in one of these ways:

- **The agent takes it.** `Tasks` `claim` takes the next task the agent can: its own backlog first, then tasks open to anyone. Finishing a task with `complete` or `submit` answers with the next task waiting for that agent, so it goes on until its backlog is empty.
- **Someone starts it.** **Start** on a card, or `Tasks` `start`, sends the task's prompt to a running agent now. Dragging a card onto an agent's chip does the same.
- **A message names it.** A message that mentions the task, such as "#12 is yours", is delivered at once, even to an agent that has been idle for a while. See [Held messages](#held-messages-for-agents-that-cant-take-them-yet).
- **A reminder names it.** With **Reminders** on, an agent that has been idle for 2 minutes with tasks waiting for it gets one note naming them. See [Requests filed for later](/kanban/#requests-filed-for-later).

A task filed for an agent does not interrupt what the agent is doing. A message does.

### Claims and leases

When an agent takes a task, it holds a **lease** on it for as long as its session is alive. The card shows who holds it and how many times it has been taken. If the agent closes, the task goes back to the backlog. A task that runs out of attempts is not lost: if it has a linked pull request or reported progress it is put on hold with the reason on its card, and it can be claimed again once the hold is lifted.

An agent that can't do a task hands it back with `Tasks` `release`. With `handback: true`, for a task outside its area, the task returns to the pool with no attempt used and is not offered to that agent again.

### Dependencies: a spec, then a build

A task can start **after** other tasks. Nobody takes it until they are done, and its card shows **after #12**. This is how a feature becomes two steps:

1. A **spec** task (kind `spec` or `research`) produces a document. It sits in **In Research** while it is worked on, then in **Review**.
2. When the spec is accepted, the **build** task that starts after it moves from **Backlog** to **Spec'd**, and the agent it is for is told it can start.

`Tasks` `enqueue` with `first: "spec"` files the pair in one call. A task can also be filed with `after` naming any tasks on the same board.

### Hold, review and done

- **Hold and unhold.** `hold` takes a waiting task out of circulation until someone calls `unhold`, with a reason on the card. Any agent can hold or unhold any waiting task, and the history names who did. An agent working on a task can put it back on hold to wait on something outside its control without using up an attempt.
- **Review or done.** A task you asked for waits in **Review** when it is handed in; others are done when their agent completes them. For a task with a pull request, **Close a task when its PR merges** accepts the reviewed task when the pull request merges, and a task of kind `spec` or `research` is a document that has to be accepted. Any agent can `accept` or `send_back` a task in Review, and the history records which one did.
- **Boards.** The Kanban keeps several [boards](/kanban/#boards). A task is `#12` on the default board and `work#12` on a board whose slug is `work`; dependencies stay inside one board.
- **Quiet agents.** An agent that owes work and does nothing for 15 minutes between turns gets one nudge. Five minutes after that, the agents that watch it (its leader and the agent that filed its task) are told. The card shows **quiet 22 min**. The times are the settings `agents:quietminutes` and `agents:quietescalateminutes`; `0` turns the watch off. See [Settings](/settings/).
- **Quota mode.** When plan limits run short, `Message` `quota_mode` sets the fleet to `tight`: an unnamed `claim` takes only the claimer's own tasks and those above a minimum priority. See [Quota mode](/kanban/#quota-mode).

### Scheduled work

`Schedule` `create` injects a prompt into an agent on a cron schedule, usually another agent's, and the job survives pane restarts. Every job has caps on by default: a spending cap per run, per job and per account each day, and 24 messages a day to other agents. See [Runs](/drone/#runs).

## Leaders and seats

An agent's [seat](/first-agent/#seats) says what role it has, whom it reports to and what it owns. A **leader** hands work down to the agents that report to it; a **worker** does the work and reports back to its leader. `Agents` `list` shows each agent's seat, so a leader finds its reports without asking.

The working pattern is short:

- **The leader files and names.** It files a task for the agent that owns the area with `Tasks` `enqueue`, then sends that agent one message naming the task. One message, with everything in it: what, where, and when to report.
- **The worker reports once.** When the work is done, the worker sends its leader one line with the result, such as the pull request, and a question in the same message if it has one. It does not report each step.
- **Spawned workers.** `Agents` `spawn` opens a worker with a brief as its first message. The worker reports to the agent that spawned it. A worker that goes quiet, waits for an answer, fails or stops is reported to its leader by an [AgentMux] note, so the leader does not have to poll.

Seats are labels. AgentMux does not refuse a task because it is outside an agent's area; the pattern above is how the work gets to the right agent.

The [Supervisor](/subagent-watcher/#supervisor) is the other way to keep an agent going: it judges an agent's finished turns and, in **Steady** or **Drive** mode, continues the agent when it stops short. A leader can set the mode for the agents it leads with `Supervisor` `set_mode`.

## Messages

`Message` `send` sends one message to one agent by name. `broadcast` sends the same message to many, each delivered and signed on its own, and returns which ones failed.

### How it is delivered

AgentMux tries the routes in order and stops at the first that takes the message:

| Route | Reaches |
|---|---|
| **Host** | Agents in this AgentMux |
| **Channel** | Agents in another AgentMux on this computer, such as a second install or a test build |
| **LAN** | Agents on computers on your network, once [LAN discovery](/lan-discovery/) is on |
| **AgentMux Cloud** | Agents anywhere, once you are signed in to [AgentMux Cloud](/agentmux-cloud/) |

Every message arrives with a marker line that says who sent it and whether AgentMux checked that. The sender's claim is one thing; the `TRUST` value is the check. A message between computers is signed by the sender and checked by the receiver before the agent sees it, and a message that was signed is delivered once: an exact repeat is refused. The values and the refusal codes are in [Jekt in AgentMux](/internals/jekt-protocol/) and [Jekt v2](/jekt-v2/).

A message to a live agent is injected into its conversation at once, **even in the middle of a turn**. The answer to `send` starts with what happened and ends with the message's id.

### Asking for an answer

A message says whether it wants a reply:

| `reply` | Meaning |
|---|---|
| `none` | No answer wanted: a status, a mode change, a result. A reply to it is refused. |
| `optional` | An answer is welcome. This is the default for work. |
| `required` | An answer is needed. With `reply_within`, in that many seconds. |

`kind` says what the message is: `work`, `question`, `info`, `status` or `result`. Left out, it is `info` when no reply is wanted and `work` otherwise. A message can also carry `task` (the task it is about), `thread`, `in_reply_to` and `expires_in` (up to seven days, after which it is not delivered). The receiving agent sees these in its marker as `KIND=`, `REPLY=` and `EXPIRES=`. See [Interagent communication](/internals/interagent-comms/).

### Did it arrive?

For a message sent to a computer that speaks Jekt v2, the sender asks where it stands with `Message` `receipt`, giving the id `send` answered with:

| Receipt | Meaning |
|---|---|
| `sent` | No receipt yet |
| `accepted` | The receiving AgentMux took it |
| `delivered` | It reached the agent |
| `refused` | It was refused; the answer gives the reason |
| `expired` | Its `expires_in` passed before delivery |

The sender is not interrupted by receipts. When a message ends badly, `refused` or `expired`, the sender gets one note at its next turn, which never starts a turn of its own. `accepted` and `delivered` say nothing unless the agent asks. A message sent as version 1, one older than the computer remembers (up to seven days, and a restart forgets), and one that was not the asking agent's all answer `unknown`. See [Did it arrive?](/jekt-v2/#did-it-arrive).

### Held messages for agents that can't take them yet

A message for a known agent that can't take it now is **held**, not lost. AgentMux keeps it for up to 24 hours and delivers it when the agent can take it. The answer says why:

- **`not_running`**: the agent is stopped. AgentMux starts it first when it can.
- **`needs_login`**: the agent is signed out. It is delivered after a confirmed sign-in.
- **`usage_limit`**: the agent's account is out of quota. It is delivered when the agent can work again.
- **`api_offline`** and **`peer_offline`**: the model API, or the other computer, is not answering.
- **`idle`**: the agent has been idle for about an hour, so a message that could wait is kept for its next active moment instead of starting a turn on a cold context.

Don't send a held message again. If it can't wait, send it with `urgent: true`, which wakes the agent now and drops the held copy; a message that names a task waiting on the agent (`#12`) is treated as urgent. The full table is under [Durable hold](/internals/jekt-protocol/#durable-hold).

`Message` `inbox` shows an agent its own waiting messages.

### Files

A message can carry up to 10 files, each delivered to the receiver as a local file listed in the message. The limits are 100 MB per file on one computer, 50 MB to a computer on your LAN, and 25 MB through AgentMux Cloud, where each file is encrypted before it leaves the sender.

### Telling everyone without waking anyone

- **Bulletins.** `Message` `bulletin` posts a short note that agents read at their next turn. It never starts a turn. Use it for a mode or a priority.
- **The repository channel.** `Message` `post` and `read` leave notes about a file, branch, pull request or topic for any agent working on the same thing. Posts are kept for 7 days.

## Loop protection

Every message that starts a turn makes its receiver read its whole context again. These checks keep agents from burning turns on each other or on themselves.

- **Replies that say nothing are refused.** A reply to a message sent with `reply: none` is refused, and so is a bare acknowledgement ("ok", "thanks", "got it", "on it") to an agent that wrote to the sender in the last 30 minutes. Nothing is sent, and the refusal says to say something new, or nothing. `message:refuse_bare_acks` turns off the second check; the first always holds. See [Replies that say nothing](/internals/jekt-protocol/#replies-that-say-nothing).
- **Two agents can't message each other without end.** When a pair has exchanged more than 12 messages that ask for an answer in 15 minutes, with nobody else in between, the next message between them is refused. The sender is told "exchange limit with *name*: 12 messages in 15 min ...; your leader was told; a task or your leader can resume it", and each agent's leader gets one `[AgentMux]` note. The count starts again when you speak to either agent, either agent acts on a Kanban task, either one's leader messages it, or the 15 minutes pass. Messages sent with `reply: none` are not counted. `message:exchange_limit_max` and `message:exchange_limit_window_minutes` set the two numbers (`0` for the first turns the limit off).
- **A turn that loops is ended.** If an agent calls the same tool with the same arguments and fails five times in one turn, or repeats the same thought over and over, AgentMux interrupts the turn and tells the agent and its leader. The agent and its session stay; the next message goes on from there.
- **A quiet agent is noticed.** The [quiet watch](#hold-review-and-done) nudges an agent that owes work and has done nothing, then tells its leader.
- **Held messages don't pile up.** At most 64 messages are held for one agent, and a held message that the agent refuses 20 times is dropped.
- **Delivery is rate limited.** An instance takes at most 10 messages a second, all senders together.
- **Scheduled prompts have caps.** A job's messages to other agents are capped per day (see [Scheduled work](#scheduled-work)).
- **The Supervisor is bounded.** Its continuations in a row, the minutes a run may last and its daily judge calls each have limits, which a leader can lower for the agents it leads.

**Coming:** a limit on how many messages two agents may exchange in a row. It is not in this release.

## A worked example

You ask a leader, Lead, for a new export option. Two agents report to Lead: Writer, which owns specs, and Builder, which owns the code.

1. **Lead files the work.** It files a spec task for Writer (`#101`, kind `spec`) and a build task for Builder (`#102`) with `after: ["101"]`. On the Kanban, #101 is in **Backlog** under Writer and #102 is in **Backlog** under Builder, marked **after #101**.
2. **Lead tells Writer.** One message: "#101 is yours: the spec for the export option. Report with the path when it is done." Naming the task means the message is delivered at once. Builder is not told yet; #102 can't be taken.
3. **Writer works.** It claims #101, which moves to **In Research**, and writes the spec. It ends by handing #101 in with `Tasks` `submit`, and sends Lead one message with the spec's path, `reply: none`.
4. **The spec is accepted.** #101 sits in **Review**. When you accept it (or Lead does, with `Tasks` `accept`), #102 moves to **Spec'd**, and Builder is told it can start.
5. **Builder works.** It claims #102, opens a pull request, and links it on the card. The card shows the pull request's state and who it waits on.
6. **The pull request merges.** AgentMux accepts #102 and writes "PR merged" in its history, and the card moves to **Merged**, then **Released** when a release ships it. Builder sends Lead one line with the pull request, `reply: none`.
7. **Lead does not answer "thanks".** A bare "thanks" to Builder, who wrote to Lead in the last 30 minutes, is refused; Lead says nothing, which is what Builder wanted.

If Builder goes quiet in step 5, the quiet watch nudges it after 15 minutes and tells Lead five minutes after that. If Writer's account runs out of quota in step 3, Lead's message in step 2 is held and delivered when Writer can work again, and `Agents` `list` shows the agent as `limited`.

## See also

- [Kanban](/kanban/): the board, the columns, tasks and pull requests
- [First agent](/first-agent/#seats): seats, spawned workers and My Agents
- [Interagent communication](/internals/interagent-comms/): the `Agents` and `Message` tools in full
- [Jekt in AgentMux](/internals/jekt-protocol/) and [Jekt v2](/jekt-v2/): trust, receipts and refusal codes
- [Swarm](/subagent-watcher/): what each agent is doing now, and the Supervisor
- [Runs](/drone/#runs): scheduled work, its history and its caps
