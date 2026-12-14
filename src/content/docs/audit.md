---
title: Audit
description: "The Audit pane: every message between agents, fleet and pane actions with their reasons, agent registrations, what agents did with your secrets, and every agent's kept conversations, typed messages and storage."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

The **Audit** pane is the record of what happened between agents and with your secrets. A row of four sections runs along its top: **Events**, **Conversations**, **Typed** and **Storage**. The chosen section is kept with the pane, and a section loads when it is first shown.

**Events** is one feed, newest first, with a **Secrets** block below it. The other three are [conversation history](/history/): each agent's kept conversations, what you typed to an agent, and where the history is kept.

## Where to find it

The Audit widget (icon: `list-check`) is **not pinned** to the widget bar by default. Open it in any of these ways:

- Click **more** at the end of the widget bar and choose **Audit**. Right-click it there and choose **Pin to bar** to keep it on the bar.
- **Open Audit** in the command palette (`open:audit`).

A tab holds one Audit: choosing it again brings back the one already open.

A link to an agent's audit, a message or a sound opens it on **Events**.

## Events

The **Events** section is the record of what happened between agents, newest first (`frontend/app/view/audit/`). It is read from a file AgentMux only appends to, so it reaches back past restarts, and you can page back through all of it. It holds:

- every [jekt](/glossary/#jekt) delivery, from any tier, with sender and recipient, size in bytes, and success or failure. Failed rows are tinted red and show the error;
- agent stops from the [Swarm's selection controls](/subagent-watcher/#selection-controls) or `Stop` `agents`, and `Stop` `pane` calls in which an agent closed a pane that holds no agent;
- agents shut down or quitting themselves (`/shutdown`, `/quit`, `/exit`, **Shut down** in My Agents or a pane's menu, or `Stop` `self`), including a self-quit that has to wait for your 15-second override;
- the 30-second override window that an agent's `Stop` `agents` or its `Stop` `pane` opens for you: one row when it is requested ("pending user override…") and one with the outcome (shut down, superseded, failed, or kept by the user);
- [remote operations](/lan-discovery/#remote-operations):
  - `remote.request` rows for the requests an agent here sent to another machine.
  - `remote.<operation>` rows for the typed requests another machine's agent sent here, under `agent@machine`, with how the request was proven and how it ended (done, refused with its reason, or failed);
- agent registrations: a row when an agent **registered**, **unregistered**, or was **swept** (its pane was gone);
- agent starts and ends: a row when an agent's session started (resumed, or new, with or without its record) and when it stopped, with why;
- the state-changing calls agents and the app make through AgentMux's APIs, as **Actions** rows ("*agent* *command* on *target*", with "(failed)" when refused):
  - Over HTTP the caller is the agent its token names, or `unproven`.
  - An HTTP call is never recorded as you, because nothing on an HTTP request proves the window made it;
- messages two agents send each other through the Claude CLI's own messaging (only when `agent:climessaging` is on), as a jekt row whose summary says "CLI message", with the sender named by AgentMux from the verified process id, not from the name the message gives.

An entry never holds a message's text, only its length: the file keeps a hash and a size.

Each row shows how long ago it happened (hover for the exact time), the kind, what happened and the reason. On a delivered jekt it also shows what the message cost the receiver to read.

A cost marked `~` is an estimate from the message's length, such as "~120 tokens". Stops, pane closes and quits read "*who* *what happened* on *whom*"; the reason says more.

### Filters

Above the feed:

- **Agent**: only the entries that name this agent, as sender, receiver or actor.
- **Search entries**: only the entries whose summary, agents or reason contain the text.
- **How far back**: **All time**, **Last hour**, **Last 24 hours** or **Last 7 days**.
- **Whose entries**: **This channel**, **This machine** (every channel on this computer) or **LAN** (paired computers too). With **This machine** or **LAN**, the feed is cut into a section per channel.
- **Kind chips**: **Jekts**, **Actions**, **Registrations**, **Starts**, **Ends**, **Tool calls**, **Turns** and **Thoughts**. The first five are on by default. A kind that is not recorded yet says "Not recorded yet" when you turn it on.

A line under the filters totals everything the filter matches, not only the rows shown: "212 entries · ~38k tokens".

The feed shows 50 entries; **Show older** adds the next 50. **Pause** stops the feed from following new entries, and a **N new** button (**50+ new** for a full page) jumps back to the newest.

When a sound has played, a button names it and goes to the pane of the agent that made it.

### Open the agents an entry is about

A row has a button for each agent it names, only where it can work:

- **Sender's history** and **Receiver's history** on a jekt, **Actor's history** and **Target's history** on an action, **In history** on a start, an end or a registration:
  - Opens that agent's [conversation](/history/) at the moment of the entry, in the conversation it happened in, so you read what was said around it.
  - For a start or end, History opens at the exact point the session began or ended.
- **Sender's pane**, **Receiver's pane**, **Actor's pane**, **Target's pane** or **In its pane**: shows the agent's live pane, while it has one.
- **task #12** and **PR #34**: open the Kanban task the agent was working on, and that task's pull request.
  - On a jekt or an action they start with the agent's role, for example **Sender's task #12**.
  - A task on a board other than the default has no such button.

The feed refreshes while you are at the newest entries and the pane is shown:

- when AgentMux writes a row (at most twice a second while agents are busy),
- after a reconnect,
- at least every 30 seconds.

Once you page back, the list stays where it is until you change a filter. A stopped or hidden Audit doesn't refresh.

Which agents are registered to receive messages is shown in the [Swarm](/subagent-watcher/). An agent that another AgentMux instance on the same machine also claims, or whose messages were refused for an identity mismatch, carries a badge on its row. The row menu has **Stop receiving messages** for it.

### Secrets

Below the feed is **Secrets**. It lists the 50 most recent times an agent did one of these:

- filled a web form from a [Vault](/vault/) entry,
- ran a command with one,
- had the Vault generate one.

Each has the entry, where it went and the outcome. The block also lists every standing permission ("may be used without asking") with a × to stop it. It never shows a value.

An agent's sign-ins (each with a picture of the pane), one-time codes typed, leases, rotations, captures and imports are in the Vault's own Activity and in each entry's **History** there. So are your own saves, reveals and copies. **Open the Vault** goes to the Vault's Activity, which links back here.

Showing this block doesn't read the Vault's entries, so it never makes the OS ask for the Vault key.

## See also

- [The Vault](/vault/): your secrets, and its own Activity
- [Conversation history](/history/): the Conversations, Typed and Storage sections
- [Swarm](/subagent-watcher/): registered agents, the selection controls and the Supervisor
- [Interagent communication](/internals/interagent-comms/): how jekts are delivered
