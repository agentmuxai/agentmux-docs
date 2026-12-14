---
title: Conversation history
description: "The Audit pane's Conversations, Typed and Storage sections: every agent's kept conversation, what was typed to each agent, and where the history is stored and for how long."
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
- **Open Storage** in **Settings → Advanced** (the **Where history is kept** row), or in the status bar's history panel, opens the Audit on **Storage**.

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

**Retention** on that view says what is kept: agent history is kept forever and AgentMux deletes none of it on its own. Claude Code keeps its own session files, and AgentMux sets that cleanup to 36,500 days unless your Claude config already sets another value. Conversations archived by **New conversation** and inactive panes' archived transcripts are never pruned. The record of messages between agents is written to disk and kept (see [Audit](/audit/#events)).

### Maintenance switches

Four settings in `settings.json` (see [Settings](/settings/#history-and-memory-settings)) change how the stored history is kept. All four are off by default, and none of them runs unless you turn it on:

- `history:compactmigrate` rewrites each agent's saved conversation into its compact form in the background, one file at a time. It removes the streaming fragments and keeps every other line byte for byte, and it never edits the old file in place.
- `history:compactmigratedryrun` does the same as a check only: it reads every agent's saved conversation, plans and verifies the result, writes nothing and logs counts. It runs without `history:compactmigrate`.
- `history:sessionfilereport` writes a table beside the history store that lists the Claude session files no segment log names, with each one's size and age and whether it can be removed, and why. It removes nothing and changes nothing.
- `history:sessionfilesweep` removes the files of an agent's ended Claude sessions (the agent moved to another session, or its newest session went unused for `agent:rawsessionidledays`) once the history AgentMux keeps is proved to hold what they hold.

## Bringing your history in

The **Bring your history in** pane reads what the other agent tools on this computer kept, shows it in one place, and copies it into AgentMux's history. It reads your files and changes none of them. Open it with **Open Bring your history in** in the command palette, or with `agentmux://move-in`.

**What this does** lists the history stores AgentMux knows, each with a box to leave checked or clear, a tag for what it can give, and where it looks:

- The stores are Claude Code, Codex CLI, Gemini CLI, GitHub Copilot CLI, OpenCode, Cursor, Windsurf, Aider and Antigravity, and **ChatGPT / Claude export** (an export zip).
- A store the pane finds nothing for says "not found on this computer".
- A store's tag says what it can give. `full`: every session and its text can be read. `pinned`: readable, but the tool's format changes between releases. `partial`: part of the record is recovered. `binary`: the tool keeps no readable transcript (Windsurf), so its sessions are counted and listed, never imported.
- **Folders to look in too** takes a folder of repositories (for Aider transcripts) or a folder holding an export zip. **Add folder** adds one, and **Remove** takes it off.

AgentMux reads only the stores you leave checked and the folders you add.

**Run the dry run** reads them and shows the **Inventory**: the total sessions, size and projects, a line per tool with its sessions, dates and size, and how many duplicates it found (each is kept once). Anything that couldn't be read is listed with its path and the reason. **Run again** reads the stores again.

Three steps follow the inventory, each by its own button:

- **Import these sessions** copies the sessions into AgentMux's own history, in a zone of its own for each tool. Your other tools' files are not changed. A value that looks like a secret is withheld, and the result line says how many ("*N* secret-shaped values were withheld"). It reports how many sessions were imported, were already there, were updated or failed. **Import again** picks up where a run left off and adds only what is new.
- **Group my work** groups the sessions by the folder each one ran in. The largest groups stay apart and the rest go to General. You can rename a group, skip it (**Include**) or mark it **Private**.
- **Propose my team** proposes one agent for each group you include, from its folder, the tool you used there and the corrections you repeated. You can rename or skip each. It creates no agent.

## See also

- [Audit](/audit/): the pane these sections are in, and its **Events** section
- [Swarm](/subagent-watcher/): what agents are doing now
