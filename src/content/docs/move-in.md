---
title: Bring your history in
description: "Move in reads the agent histories the other tools on this computer keep, imports them into AgentMux, groups them into domains, proposes a team of agents, seeds a board and can dream memory for each agent."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

**Bring your history in** (Move in) reads what the other agent tools on this computer kept, copies it into AgentMux's own history, groups it into the work you actually do, and proposes a team of agents from that work. It also seeds a **Move in** board and can write each new agent's memory from its history. Your other tools' files are only read; nothing in them is renamed, changed or deleted.

The steps happen in one pane, each with its own button. You can stop after any step and come back later. Open the pane again and it shows the last dry run and what you did with it. **Run again** starts a fresh dry run.

## Open it

- **Command palette:** run **Open Bring your history in**.
- **Deep link:** `agentmux://move-in`, or **Open Bring your history in** from [Deep links](/deep-links/).
- **Settings → Advanced:** the **Bring your history in** row, with **Open Move in**.

The pane is not on the widget bar (see [Pane types](/pane-types/)).

## What this does

The first panel lists the history stores AgentMux knows on this computer. Each has a checkbox, a tag for what it can give, and the path it looked at. Leave a store checked to let Move in read it; clear a store to leave it alone. A store with nothing there says "not found on this computer". Aider and **ChatGPT / Claude export** keep their history in folders you choose, so they say "read from folders you add".

| Store | What it can give |
|---|---|
| Claude Code | `full`: every session and its text |
| Codex CLI | `full`: every session and its text |
| Gemini CLI | `full`: every session and its text |
| GitHub Copilot CLI | `pinned`: read from `events.jsonl`; the session event format is versioned |
| OpenCode | `pinned`: the database schema is read as this build knows it |
| Cursor | `pinned`: the composer and search formats change between releases |
| Windsurf | `binary`: protobuf with no public schema; counted and listed, not imported |
| Aider | `full`: read from a folder of repositories you add |
| Antigravity | `partial`: read from the transcript the app writes, not its protobuf state |
| ChatGPT / Claude export | `full`: read from an export zip you add |

**Folders to look in too** takes a path and **Add folder** adds it. Add a folder of repositories for Aider's `.aider.chat.history.md` transcripts, or a folder holding a ChatGPT or Claude export zip. Export zips are only read when they hold a `conversations.json`; another zip in the folder is left alone. **Remove** takes a folder off the list.

**Let a model write memory drafts from the imported sessions** is off by default. It allows the memory step later; the scan, the import and the grouping use no model. You see the token and cost estimate before any model pass, and nothing is sent until you press **Dream now**.

:::note[macOS permissions]
On macOS, reading some folders can make the system ask for permission to read them.
:::

AgentMux reads only the checks and folders you leave on. **Run the dry run** reads them and reports; it does not import anything and changes no source file.

## The inventory

**Run the dry run** shows the **Inventory**:

- The total number of sessions, their size and how many projects they name.
- A line per tool that was found or read: its sessions, the first and last dates, its size, and any limit note for its tag.
- How many duplicates were found. Each duplicate is kept once.
- Anything that could not be read, under "N could not be read", with its path and the reason. A file that was only partly read appears here too, with how many lines were skipped and where.

The full report stays in a plan folder under AgentMux's data directory, and the pane shows its path as "Report: …". **Run again** reads the selected stores and folders again and writes a fresh plan.

## Import into AgentMux

**Import into AgentMux** copies the sessions into AgentMux's own history store, in a zone of its own for each tool, and leaves your other tools' files unchanged. **Import these sessions** runs it. The result line reports how many sessions were imported, were already there, were updated or failed. **Import again** resumes: it adds only what is new or has grown, and appends a grown session's new tail.

A value that looks like a secret is withheld before anything is stored. The result says how many secret-shaped values were withheld. They are kept out of the stored lines and out of every model prompt, and each one becomes a request in **Add to your Vault**. Failures are listed with their path and reason.

A source file larger than 2 GiB, or a session longer than its message cap, is listed rather than sampled. A partly read session keeps its readable prefix, and the inventory says what was dropped.

## Group my work

**Group my work** groups the imported sessions by the folder each one ran in. The six largest groups stay apart; the rest, and sessions with no folder, join **General**. Each group shows its evidence: how many sessions, how many folders, the date range, and a confidence tag (`clear`, `mixed` or `weak`).

You can change any group before continuing:

- Edit its name.
- Clear **Include** to skip it; nothing is proposed for a skipped group.
- Check **Private** to keep the group out of model passes. A private group is still imported locally. In this build a private group gets no agent, because there is no local model to run one, and its memory pass is not started, with that reason shown.

A change to the groups clears the team proposal, so propose the team again after editing. The grouping is deterministic: the same plan gives the same groups.

## Your team

**Propose my team** proposes one agent for each group you did not skip. It creates nothing. The proposal says how many agents you chose out of how many.

Each row has:

- **Include**: whether to create this agent.
- An editable **Agent name**, with two or three suggested nicknames. A name another agent already has is refused when the agent is made.
- A model tag, when the group's sessions mostly used a tool with a suggested model (`claude` for Claude Code, `codex` for Codex CLI). A private group gets no model suggestion.
- How many sessions and repeated corrections the group has.
- Its workspace folder. A folder that still exists on this computer is used as it is. Otherwise the agent gets a new folder under `~/.agentmux/agents/moved-in/`, marked "(folder will be created)".
- Its instructions, when the group has repeated corrections: lines from your own messages that look like instructions and appeared in two or more of the group's sessions. Open the list to read them. A one-off line is not promoted.

The **General** agent starts unchecked. If all the groups are unchecked, there is nothing to create.

## Your agents

**Create N agents** makes the chosen agents, one at a time, stopped. Nothing runs until you start it.

- Each made agent opens in a tab of its own with a stopped pane. The pane says "This agent is stopped until you start it." Give it a **Start** when you want it to run.
- An existing folder is used as the workspace; a new folder is created under the agents folder's `moved-in/` folder. A private group's agent is not made.
- If one agent fails (a duplicate name, a folder that is gone, a private group), that failure is listed beside the others and the remaining agents are still made. Press the button again to retry what is left.
- Anything this step could not do (a tab, a board card) is shown in the pane.

Creating the agents also arranges the ready environment:

- **Move in** board on the Kanban, with cards for unfinished threads found in the agents' sessions. A card quotes the session line it came from and suggests a first turn. Up to 24 thread cards are seeded, plus a card for each pending Vault request. A session with no open thread gets no card.
- **Your move-in at a glance**, the summary panel, with the domains, the agents, sessions per agent, memory passes and cost so far. Its next actions start an agent, open the **Move in** board, and turn on or extend **Keep importing**.
- **Add to your Vault**, the requests for secret-shaped values found during import, and **Keep importing from my old tools**.

## Memory for your agents

Once agents are made, **Memory for your agents** shows one job per agent. A pass reads that agent's imported sessions from its group and writes its Personal Memory. It reads only what you and the agent wrote; tool calls and tool results are never sent. Every line it writes cites the session and line it came from.

The panel shows the Dreams route and model, and for each agent its sessions found, tokens, estimated passes and a cost estimate; the Dreams caps apply. The route line names the model and whether it runs on a private route or on your own Claude sign-in.

Nothing is sent until you press **Dream now** (or **Dream all chosen**). The dry run's model checkbox must be on; otherwise the job says model use was not turned on for this dry run, and a new dry run is needed. A private group's pass is held with that reason, since this build has no local model route.

Each pass runs through the [Dreams](/memory/#dreams) pipeline and is checked. Its row shows its state: not started, queued, running, checking, waiting for review, applied, partly applied, refused, rejected, undone, held or failed. It also shows how many checks approved or refused changes and what the pass proposed. You can:

- **Apply pass** a pass that is waiting for review.
- **Reject pass** it instead.
- **Undo pass** an applied pass.

If a group's sessions were not imported yet, the job says how many are missing. Importing later updates the estimate.

## Add to your Vault

Secrets found during import are listed under **Add to your Vault**, never with the value shown in the pane or to an agent. Each request names the tool, session and line it came from. The same requests appear in the [Vault](/vault/) pane as ordinary requests.

- **Fill in Vault** opens the Vault form for the request, starting from the withheld value.
- **Defer** and **Resume** park and bring back a request.
- **Dismiss** drops a request for good.

Dismissing a request does not create a Vault entry, and undo never removes an entry you saved.

## Keep importing from my old tools

Move in can watch the stores for new sessions for a transition period. It is off by default. Press **Keep importing** in the summary panel to turn it on.

- The period starts at 30 days; **Extend 30 days** adds 30 more, and **Turn off** stops it at once.
- Each store has its own checkbox, so you can keep importing some tools and not others.
- While it is on, the pane shows the date it runs until and the days left, and the last check's result and any error.
- A check runs every 5 minutes. When no source file changed since the last clean check, nothing is re-read. When a source changed, only sessions not already in the record are imported. A failed session is retried on the next check.
- A new session goes to the agent made for its project only when it comes from a folder that is wholly that agent's.
- It reads the stores and folders you consented to on the dry run, read-only. It never changes, renames or deletes a file in another tool.

## Undo

An import that made no agent can be undone too: **Undo this import** takes the imported sessions, and the Vault requests the import opened, out of AgentMux.

After agents are made, **Undo this move-in** appears under **Your agents**. It is one click, with a confirmation and two choices for the agents:

- **Undo and remove the agents** (the default): removes the agents and their panes too.
- **Undo but keep the agents**: stops the agents and keeps them, with their imported sessions.

Tick **Keep the move-in record as a report** to keep the plan folder after undo.

Undo takes back exactly what the move-in made:

- Reverts the memory passes it ran, newest pass first. A pass still waiting for review is rejected, and a queued pass is held.
- Stops or removes the agents it made. For a removed agent it takes back what AgentMux wrote into its folder (instructions, settings and MCP files), never lines of yours, and keeps skill files you changed.
- Removes the folders it created, when they are empty. A folder that already had files or was yours is left.
- Closes the tabs it opened and removes the seeded board and its cards.
- When the agents are removed, removes the imported session files, unless another move-in's record still references the same file.
- Marks its Vault requests undone, and clears the withheld values. Entries you saved stay.
- Turns off **Keep importing** if it watched this plan.

Your source tools are never touched. A clean undo marks the move-in undone; the panel says so, and that plan no longer creates agents or runs memory passes. Run a new dry run to move in again. If any step fails, nothing is hidden: the record stays so undo can be run again.

## From an agent

An agent with the `MoveIn` tool can run the same steps on the host that holds the histories, through the five actions `inventory`, `plan`, `run`, `status` and `undo`. The host does every read and write; a container agent only sees the results. Where the panel would ask you, the agent's pane shows a card naming the action and the agent, and nothing runs until you answer the card. The steps and the approval rules are in [Move in internals](/internals/move-in/) and the [MuxAPI reference](/internals/muxapi/#movein).

## Which agent should run Move in?

Any agent you have can start Move in, native or container. AgentMux itself does the file reads and writes, so the agent only works with the results.

Some steps are judgment calls: which history to bring in, whether the plan's costs are worth it, which team and nicknames to propose, and which memories the dreaming step suggests. Those go better with a strong model.

While an agent runs those steps, it may read summaries and parts of your past conversations to make those choices. Choose a provider you trust with them.

## See also

- [Conversation history](/history/): what AgentMux keeps of its agents' conversations
- [Mind](/memory/): Personal Memory, Dreams and how a pass is reviewed
- [The Vault](/vault/): the requests Move in opens and the entries you save
- [Kanban](/kanban/): the **Move in** board and its cards
- [Move in internals](/internals/move-in/): how the scan, import, grouping, team, ongoing watch and undo work
