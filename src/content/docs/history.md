---
title: Conversation history
description: "Conversation history: the Audit pane's Conversations, Typed and Storage sections and Mind's Conversation history tab — every agent's kept conversation, what was typed to each agent, and where the history is stored and for how long."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

Conversation history is the record of what agents did, and it sits in three sections of the [Audit](/audit/) pane:

- **Conversations** lists every agent's kept conversation and opens it.
- **Typed** lists what you typed to an agent.
- **Storage** shows where the history is kept, how much there is and for how long.

## Where to find it

Open the Audit pane and choose a section from the row along its top:

- Click **more** at the end of the widget bar and choose **Audit**, or choose **Open Audit** in the command palette (`open:audit`), then pick **Conversations**, **Typed** or **Storage**. `Ctrl+Shift+O` then `H` (`⌘⇧O` then `H` on macOS) opens it on **Conversations**.
- **Open Storage** in **Settings → Advanced** (the **Where history is kept** row), or in the status bar's history and low-disk panels, opens [Mind](/memory/#conversation-history) on **Conversation history**.

A tab holds one Audit: choosing it again brings back the one already open. The section you chose is kept with the pane. A section loads when it is first shown.

## Conversations

**Conversations** lists every agent that has a kept history, including agents whose pane is closed and agents that were deleted (marked **Deleted agent**). Type in **Filter agents** to narrow the list. A line above it says how many agents there are, how much history is kept and how many earlier conversations are archived.

The list updates by itself while an agent's conversation grows, when a conversation is archived and when an agent changes. **Refresh** reads it again.

| Column | What |
|---|---|
| **Agent** | The agent's name. A conversation forked from another says `fork of` and the other's name |
| **Provider** | The agent's CLI |
| **History** | The size of its kept conversation, archives included |
| **Archived** | How many earlier conversations it has archived (for example with **New conversation**) |
| **Last active** | How long ago the agent last did anything |

**Open conversation** shows the agent's whole recorded conversation in this pane, read-only. **Show sessions** lists the agent's sessions with:

- their start and last activity
- their size
- whether the record is **Current** or **Archived**
- the folder the session ran in

Nothing here is deleted by AgentMux. The record is kept forever.

## Typed

**Typed** shows what you typed to an agent, newest first, with the time. Choose the agent from the list, and type in **Search what was typed** to find a message. **Clear…** then **Forget everything typed to** the agent removes the lot. Forgotten entries show under **Recently forgotten**, with who forgot them. **Restore** brings them back for 7 days; after that they are gone.

What was typed to an agent is kept with the agent, up to the limit set by `agent:inputhistory:max`, and goes when the agent is deleted.

## Storage

**Storage** shows how much compacted conversation history is on this machine and where it is kept: the total, then each place with its size and file count. The CLI's own session files, archived sessions and the record of messages between agents are listed under **Not in the total**, so nothing is hidden. **Measure again** measures anew.

- **Made of (about)** splits the total by kind, with each kind's share: **Prose** (what you and the agent wrote), **From other agents** (messages from agents, services and schedules), **Thinking**, **Tool calls**, **Tool results** and **Other**.
  - A kind with nothing in it is left out, and the sizes are approximate because kinds compress differently.
  - Hover **Prose** or **From other agents** for a note on what it holds.
  - The status bar's history panel shows the same list, under **What it is made of (about)**.
- **Pane history compression** (setting `agent:transcriptframes`) says how much transcript is stored compressed, and the ratio.
- **Reclaim** appears when the shared history store has a large amount of free space inside it (at least 1 GB, and at least a fifth of the file).
  - Choose **Reclaim** with the size, then **Reclaim at next start**.
  - AgentMux gives that space back to the disk the next time it starts, before agents load; nothing is deleted.
  - **Don't reclaim** cancels it.

If the shared history store is found damaged, AgentMux tells you once.

The next time AgentMux starts with no other AgentMux running, it rebuilds the store from the rows that can still be read. It puts back the conversations of agents whose rows were lost from their saved copies. The damaged file is kept next to the new one and is never deleted.

**Retention** on that view says what is kept: agent history is kept forever and AgentMux deletes none of it on its own. Claude Code also keeps session files of its own. AgentMux sets Claude Code's cleanup of them to 36,500 days unless your Claude config already sets another value, and it removes the files of ended sessions itself (see [Maintenance switches](#maintenance-switches)). Conversations archived by **New conversation** and inactive panes' archived transcripts are never pruned. The record of messages between agents is written to disk and kept (see [Audit](/audit/#events)).

### Maintenance switches

Four settings in `settings.json` (see [Settings](/settings/#history-and-memory-settings)) change how the stored history is kept. Two are **on** unless you set them to `false` (`history:compactmigrate` and `history:sessionfilesweep`), and two are off unless you turn them on:

- `history:compactmigrate` rewrites each agent's saved conversation into its compact form in the background, one file at a time. It removes the streaming fragments and keeps every other line byte for byte, and it never edits the old file in place.
- `history:compactmigratedryrun` does the same as a check only: it reads every agent's saved conversation, plans and verifies the result, writes nothing and logs counts. It runs without `history:compactmigrate`.
- `history:sessionfilereport` writes a table beside the history store that lists the Claude session files no segment log names, with each one's size and age and whether it can be removed, and why. It removes nothing and changes nothing.
- `history:sessionfilesweep` removes the files of an agent's ended Claude sessions (the agent moved to another session, its newest session went unused for `agent:rawsessionidledays`, or the agent was deleted) once the history AgentMux keeps is proved to hold what they hold. A newest session counts as unused after 7 days by default (30 at most). Claude can't resume a removed session: the agent starts a new one with a summary of the conversation from AgentMux's history. Set it to `false` to keep the files.

## Bringing your history in

The **Bring your history in** pane reads what the other agent tools on this computer kept, copies it into AgentMux's history, groups it, and can propose a team of agents from it. It reads your files and changes none of them. Open it with **Open Bring your history in** in the command palette, or with `agentmux://move-in`.

The whole flow (the dry run, the import, the domain map, the proposed team, your agents, memory passes, Vault requests, ongoing import and undo) is described in [Bring your history in](/move-in/). The code behind it is described in [Move in internals](/internals/move-in/).

## See also

- [Audit](/audit/): the pane these sections are in, and its **Events** section
- [Fleet](/fleet/): what agents are doing now
