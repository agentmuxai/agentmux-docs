---
title: "Mind"
description: The Mind pane — Workspace instructions, Agent memory, Skills, Dreams, Pollination and Conversation history.
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

**Mind** is the app-wide pane for what agents know and carry: the instructions every agent starts with, what each agent writes in its own memory, the skills every agent can use, Dreams and Pollination, and the conversation history kept on this machine. Its companion pane, [Connectors](/connectors/), holds what agents connect to outside AgentMux: accounts, MCP servers and remote hosts.

![The Mind widget when it first opens](../../assets/screenshots/widgets/widget-memory-small.png)

Mind is a regular pane (icon: `brain`, view id `memory`), opened from the widget bar like any other. It has six tabs, in this order along the top of the pane (`frontend/app/store/section-panes.ts`):

| Tab | What it manages |
|---|---|
| **Workspace instructions** | Global Memory: instructions composed into every agent's startup file |
| **Agent memory** | Personal Memory: what each agent writes in its own memory files, with history |
| **Skills** | The skills you add, and which agents each one reaches |
| **Dreams** | Turn Dreams on and see the passes, the history dream and memory metrics in one compact tab |
| **Pollination** | Off until the `pollination:enabled` setting is on; it moves knowledge an agent picked up outside its specialty to the specialist who owns it |
| **Conversation history** | How much conversation history is on this machine, what it is made of, and how long it is kept |

Mind opens on **Workspace instructions**, and a Mind pane keeps the tab you last picked in it. The pane title names the section, for example "Mind · Workspace instructions". In a narrow pane the tabs show only their icons; in a wide one they stop growing and sit at the left. `Ctrl` + mouse wheel zooms the pane.

## Opening Mind

- **Widget bar:** click **Mind**. It is pinned by default. If a Mind pane is already open in the tab, the click focuses it instead of opening another.
- **Command palette:** run **Mind**. Searching for "memory" or "skills" also finds it.
- **macOS app menu:** **Mind…**.
- **Keybinding:** `Ctrl+Shift+O` then `M` (`⌘⇧O` then `M`), or bind `app:memory` to your own keys.

Links elsewhere in the app open Mind on the right section:

- An agent pane's right-click menu has **Personal memory**, which opens **Agent memory** on that agent.
- A deep link opens Mind on a section (the link keeps the name `memory`): `agentmux://memory/<section>`, with `global`, `personal`, `skills`, `dreams`, `pollination` or `conversation-history`.
  - Add `?agent=<id>` to open **Agent memory** on one agent (an agent may name only itself).
  - `history` and `metrics` open **Dreams** at the **History dream** and **Metrics** groups.
  - A link, a button or a notice that points at Mind opens the Mind pane already in the window instead of a second one. See [Deep links](/deep-links/).

<a id="global"></a>
## Workspace instructions

**Workspace instructions** holds **Global Memory**: a set of entries that agents inherit at launch (`frontend/app/view/global-bundle/global-bundle-manager.tsx`). The section reads "Every agent inherits this at launch — takes effect after a restart. Drag entries to change their order."

It shows a tile per entry, a read-only `CLAUDE.md` tile, a **Delivered to a Native agent** tile with what such an agent receives (**Container** above the entries shows the other kind), and **+ Add memory**. Click a tile to open the entry with its history, a diff view and revert.

**An agent on a limited provider gets none of your entries until you mark them.** Each provider and [model route](/model-routes/) has a privacy level in **Settings ▸ Advanced ▸ Privacy level**.

- Claude and Codex start as **Trusted**, so their agents get every entry.
- OpenRouter, Gemini, Antigravity, Grok, Muse, DeepSeek Harness, Copilot, Pi, OpenCode and Hermes start as **Limited**. Their agents get only the entries AgentMux ships and the ones you mark.
- An agent takes the lower of its provider's and its route's level, from its next start.
- Pi, OpenCode and Hermes have no model vendor of their own. On a model route they take the route's level, unless you set one for the harness.

To mark an entry, open it and turn on **Share with limited providers**. To give a provider every entry, raise its level.

Entries you remove are listed under **Removed**, with who removed each (you, or an agent's name) and how long ago. **Restore** puts an entry back at the end of the order. A removal is recorded in the entry's history either way.

![Mind → Workspace instructions: AgentMux's system entries, three of your own entries, the read-only CLAUDE.md, Delivered to a Native agent and + Add memory](../../assets/screenshots/memory/memory-global.png)

![A Global Memory entry opened: Edit, move up and down, Remove, its versions, and its text](../../assets/screenshots/memory/memory-global-entry.png)

![A new Global Memory entry: a name, and the Markdown every agent gets under a Workspace heading](../../assets/screenshots/memory/memory-global-new.png)

Claude Code agents also get their memory again whenever Claude Code starts a new session, including after `/clear` and after a compaction, but not when a session is resumed.

AgentMux delivers it through Claude Code's `SessionStart` hook. It sends Global Memory, AgentMux's Operator Config entries and the agent's Personal Memory, split into up to eight parts of at most 9,000 characters each (`crates/bashwrap/src/sessionstart.rs`, `crates/srv-core/src/backend/memory/delivery.rs`).

If the hook doesn't deliver, for example when AgentMux had to start a fresh session because the previous one couldn't be resumed, AgentMux sends the same memory as a hidden message instead.

Each delivery shows in the agent pane as a card, such as "Given to the agent · new session · 6 items" or "Memory re-delivered after compaction · 3 items". It has one row per item: its name, whether it is an AgentMux system entry, a Workspace entry or Personal Memory, and its size.

On a new session the card also lists the files Claude Code read by itself at startup, such as `CLAUDE.md` files and the skills list. When one of them already carries the Global Memory, the hook doesn't send it again, and those entries say "in startup file".

What a delivery carries:

- One delivery carries at most 72,000 characters.
- Global Memory comes first and is never cut by the limits below.
- Personal Memory follows as an index: one line per file with its name and a short description, so the agent knows what it has and opens a file when it applies.
  - A long index shortens its descriptions and then drops them.
  - Past about a thousand files it lists as many names as fit, says how many more there are and how to list them, and the card shows those files as not listed.
- A file whose frontmatter says `deliver: always` goes in full instead, up to 5 files and 6,000 characters together. One over that limit is listed in the index, with a line saying why.
- When Personal Memory is over about 40,000 characters, or a project file hasn't been touched for 7 days, a note asks the agent to trim it. AgentMux never deletes memory itself.
- When Personal Memory grows large for the agent's context window, the card suggests consolidating it.

The card lists what the agent was given, not the text itself (`frontend/app/view/agent/components/ContextDeliveryCard.tsx`). It's a [context delivery](/glossary/#context-delivery), not a message you sent.

Every change to Global Memory is also written to a Global Memory record that keeps each entry's versions and the order of entries (`crates/srv-core/src/backend/memory/global_record.rs`). Every channel keeps its own Global Memory; a new channel starts with none, and [`agentmux channel import --from <channel> --memory`](/auth/#bringing-accounts-from-another-channel) copies another channel's entries once.

On a channel other than `stable`, the Workspace instructions tab shows a banner when another scope has entries this channel doesn't: "This channel keeps its own Global Memory. … has N entries it doesn't: …".

**Bring them here** copies them in (an entry whose name is already taken is renamed); agents get them at their next launch. Nothing is shared without this click (`frontend/app/view/global-bundle/GlobalMemoryImportBanner.tsx`).

Everything an agent gets from Global Memory is delivered whole, every time. For instructions an agent needs only now and then, use a [skill](#skills) instead.

Agents can read and change Global Memory with the `Memory` MCP tool and `scope: "global"`. Its actions are:

- `list` — every entry, unless narrowed: `query` keeps only entries whose name or description contains it (case-insensitive), `since` keeps only entries changed after that time (unix milliseconds, the unit of each entry's `updated_at`), and `limit` caps how many non-system entries come back (a fraction is dropped; system entries are always listed and do not count against the limit). A long unfiltered list ends with a note saying how many entries there are and telling the agent to narrow with `query` or `since`, so it does not pay for the whole index to find one entry.
- `read`
- `write`
- `reach`
- `remove`
- `history`
- `diff`
- `revert`

### Global Memory across machines

Each entry has a **reach**: `fleet` or `machine`.

- A `fleet` entry is sent to every other machine on your network that this one has proven (see [LAN discovery](/lan-discovery/#remote-operations)) and kept in step.
- A `machine` entry stays here.

A new entry is `fleet`, whether you add it in this pane or an agent writes it. The entries that existed before reach was added are `machine`, because they may differ between your machines on purpose. An agent can flip one with the `Memory` tool's `reach` action.

Open an entry in this pane and the switch **Where this memory goes** shows its reach and changes it:

- **Every host on the network**: sent to every proven host (computer), newest write wins.
- **This machine only**: it stays here; a copy another machine sends is skipped.

AgentMux's own system entries have no switch, because they never leave the machine.

- **Last write wins.** The machine that saves an entry stamps the time, and every machine keeps that time, so they all agree on it.
  - The newer write wins; on a tie the one with the larger content hash does.
  - Each machine keeps its own history of the entry (**Mind → Workspace instructions**, an entry's versions), so an overwritten version can be reverted.
- **A removal is a write too.** An entry removed on one machine and edited later on another comes back.
- **A machine that was offline catches up** the next time it is found: peers compare what they hold and send what the other lacks or has older.
  - A peer is also compared again every ten minutes, to heal a lost send.
- **What travels:** the entry's name, description and instructions (including the per-provider instructions) and its context files. Skills, provider, model, position in the list and MCP servers belong to a machine and stay put.
- **What doesn't:** AgentMux's own system entries never leave or enter. A fleet write for an entry that is `machine` here is skipped, so a machine keeps what its owner kept.
- **Needs a trusted machine.** Fleet sync uses [remote operations](/internals/muxapi/#acting-on-another-machine): both machines need LAN discovery on, and the receiving one must trust the sender's install. Setting `"network:remote_ops": false` on a machine stops it taking part.

<a id="personal"></a>
## Agent memory

<a id="native-memory"></a>**Personal Memory** is the set of free-form `.md` files an agent reads and writes about itself: notes, running context, anything it wants to keep between turns. It is a different thing from an [instruction set](/instruction-sets/). An instruction set is a reusable *definition* you give an agent; Personal Memory is a scratchpad an already-running agent keeps for itself. ("Native memory" is the name of its storage in the code.)

This section is the app-wide view of every agent's Personal Memory. Pick an agent, then a file, to see its content, history and diffs, and to revert to an earlier version.

From an agent's pane, right-click and choose **Personal memory** to open this section on that agent.

![Mind → Agent memory: a card per agent with how many memory files it has, a filter and Has memories](../../assets/screenshots/memory/memory-personal.png)

![One agent's Personal memory: its claimed memory folders and its two files](../../assets/screenshots/memory/memory-personal-files.png)

Above an agent's files, two collapsible panels (`frontend/app/view/native-memory/`):

- **Earlier memory found under N other account(s)** appears when the agent has memory folders from accounts it used before, or files held back because their content matches another agent's memory. Tick the folders and choose **Adopt selected…**.
- **Memory folders this agent claims (N)** lists the folders the agent holds, when each was claimed, and whether other agents also use it.
  - **Release…** gives a folder up, so another agent that uses it can sync its memory there.
  - If the agent still uses it, its next launch claims it again.

Adopting and releasing are confirmed in a question over the Mind pane ("Adopt earlier memory into *agent*?" with **Cancel** / **Adopt**; "Release *agent*'s claim on this folder?" with **Cancel** / **Release**). It covers that pane only, so the other panes stay usable.

An agent driving the UI can open the question but can't read or answer it, so it can't confirm for you. **Cancel**, **Escape** and closing the pane leave the memory as it was. Adopted files appear in the agent's folder at its next launch.

An **Unverified folder** badge next to the agent's name means AgentMux found the folder from the agent's settings rather than from the agent's own launch; it is read-only until the agent launches.

On an agent's files, **New file** asks for a **File name** (letters, numbers, `-` and `_`; `.md` is added) and creates an empty file; it won't overwrite one that exists.

**Create MEMORY.md** appears when the folder has no `MEMORY.md` index and starts one ("Starts the index Claude loads every session"). Both wait, with a note, until the agent has launched if its folder is still unverified.

This section and an agent acting on itself go through the same primitive:

| Surface | Commands |
|---|---|
| MuxAPI | `memory.list`, `memory.read`, `memory.write` |
| MCP tool (agent-callable) | `Memory` (scope `personal`, the default): `list`, `read`, `write`, `history`, `diff`, `revert` |

See [MuxAPI](/internals/muxapi/#memory-native-memory) for the full parameter reference.

### The memory record: memory follows the agent

A provider keeps an agent's memory files in a folder tied to its account and working directory (for Claude Code, `$CLAUDE_CONFIG_DIR/projects/<cwd>/memory`). So the provider's folder alone doesn't follow an agent across accounts, working directories or channels.

AgentMux keeps its own **memory record** for each agent, keyed by the agent's ID rather than by account, folder or channel, and treats it as the source of truth (`crates/srv-core/src/backend/memory/record.rs`). The record keeps every version of every file, which is what the history, diff and revert views show.

- **At each launch**, before the provider CLI starts, AgentMux reconciles the agent's memory folder with the record: files missing from the folder are written back, and changes found on disk are recorded (`crates/srv-core/src/backend/memory/reconcile.rs`).
  - If a file changed on both sides, the disk version wins and the other is kept beside it as a `<name>__conflict_<id>.md` file.
  - This is how memory follows an agent into a new account, working directory or channel.
- **While the agent runs**, AgentMux watches its memory folder and records a file Claude writes once it has been unchanged for about 2 seconds, with a periodic sweep as a backup (`crates/srv-core/src/backend/memory/native_drift.rs`).
- **AgentMux's own writes** — `Memory` `write`, edits in Mind → Agent memory, revert — go into the record first, then to the file.
- **Shared folders:** two agents can end up with the same memory folder (same account and working directory, for example).
  - AgentMux only syncs the record with a folder it can show belongs to this agent alone; a shared folder is left as it is (`crates/srv-core/src/backend/memory/dir_claims.rs`).
  - The first time an agent's record meets a folder, a file whose content another agent's record already has is held for you to review instead of being taken over. It shows up in the adoption panel above.

AgentMux also writes each file through to the `db_agent_native_memory` mirror on list, read and write. See `docs/specs/SPEC_MEMORY_FOLLOWS_THE_AGENT_2026_09_24.md` in the main repo for the design.

## Skills

A **skill** is a reusable procedure an agent follows when it is relevant: "write release notes from the merged pull requests", "pull the tables out of a PDF".

Only the skill's **name and description** are in the agent's context all the time. Its full text is read when the agent uses the skill.

That is why a skill is the right place for instructions an agent needs only now and then, where [Global Memory](#global) puts everything in front of every agent in every session.

### A skill or Global Memory?

| | Global Memory | Skill |
|---|---|---|
| What the agent gets | The whole entry, in its startup instructions at every launch, and again after a new session, `/clear` or a compaction | Its name and description; the text only when the skill is used |
| Which agents | Every agent on a private or trusted provider; one on a limited provider gets only the entries you mark | Only the agents it is bound to, or that its reach covers |
| Cost | Context in every session, relevant or not | Almost nothing until used |
| Use it for | Rules that always apply: how the agent talks to you, repository rules, what it must never do | Procedures needed occasionally: a release checklist, a review routine, how to use a tool |

A rule that only matters for one kind of task belongs in a skill. A rule that must hold even when the agent would never think to look it up belongs in Global Memory.

### Which agents a skill reaches

**AgentMux comes with one skill**, `disk-cleanup`: measure what AgentMux and builds leave on the disk first, say what is safe to remove, and ask before deleting anything. It is added once, reaches every agent, and is never overwritten: your edits stay, and a delete is final. You can switch off its reach as for any skill, below.

**A global skill reaches the agents it is bound to**, directly or through an [instruction set](/instruction-sets/) that includes it, and the agents its **reach** covers. A skill bound to nobody, with no reach, reaches nobody: it stays in the catalog and no agent sees it. Binding or unbinding takes effect at the agent's next launch.

**Reach** is set per skill, under the skill's name in **Mind → Skills**, with two switches:

- **Every agent gets it (the ones to come too)** gives the skill to every agent without a bind.
- **New agents get it** gives it only to the agents created from then on.

A skill you add starts with **New agents get it** on. An agent can opt out of a skill that reaches every agent or new agents (below) without losing it for the others.

AgentMux then writes the skills the agent is bound to into its files. For a Claude Code agent that is a slash command (`.claude/commands/<trigger>.md`) or an Agent Skill (`.claude/skills/<name>/SKILL.md`); for the other providers it is a list in the startup file. An agent can also keep skills of its own that only it sees.

### Add your own

1. Open **Mind → Skills** and click **+ New skill**.
2. Fill in **Name** (required), **Format**, **Trigger** (slash commands only), **Description** and **Content**.
   - The two formats are **Slash command (/trigger)**, which you or the agent run by typing the trigger, and **Agent Skill (SKILL.md)**, a beta format the agent picks up by its description, with no trigger.
   - Write the description as *when to use the skill*: it is all the agent sees until it uses it.
3. **Bind it**, or no agent will have it.
   - Open the skill, choose an agent under **Bind to agent** and click **Bind**.
   - Or add the skill to an [instruction set](/instruction-sets/) and give the instruction set to the agents that should have it.

A skill's page says "Used by N agents" and lists them, each with **Unbind**.

The section lists each skill with who it reaches. The tag reads **Every agent** for `disk-cleanup`, the one skill AgentMux ships, and otherwise how many agents the skill is bound to.

Above the list are **+ New skill**, **Import a skill…**, **Browse the catalog** and **Agents and skills**. The catalog lists computer-use skills, from AgentMux and from others, and shows who signed each. Installing one adds it for you to review, and its scripts stay unapproved until you approve them.

![Mind → Skills: the skill list with its reach tag, and + New skill, Import a skill…, Browse the catalog and Agents and skills above it](../../assets/screenshots/memory/memory-skills.png)

![A new skill: Name, Format, Trigger, Description and Content](../../assets/screenshots/memory/memory-skill-new.png)

### Agents and skills

**Agents and skills**, above the skill list in **Mind → Skills**, opens a grid with one row per agent and one column per skill. Each cell says how that agent gets that skill:

| Cell | Meaning | Click |
|---|---|---|
| **Bound** | You bound the skill to the agent. | **Unbind** |
| **Via bundle** | One of the agent's [instruction sets](/instruction-sets/) includes it. | Change it in the instruction set. |
| **Every agent** or **New agents** | The skill's reach covers the agent. | **Opt out**: the agent no longer gets it. Other agents keep it. |
| **Opted out** | The agent opted out of a skill that reaches it. | **Opt back in** |
| empty | The agent doesn't get the skill. | **Bind** |

A change reaches an agent's files at its next launch. An agent whose skills can't be read is left out of the grid.

### Import a skill

To bring in a skill someone else wrote, click **Import a skill…** above the skill list in **Mind → Skills**. Choose where it is under **From**:

- **A folder on this computer**: a folder with a `SKILL.md`, or a folder of skills.
- **A git repository (https)**: an `https://` address such as `https://github.com/owner/skills.git`, and optionally a branch or tag (the default branch if empty).
- **A SKILL.md at an https address**: one file.

Click **Read**. Reading a source writes nothing. AgentMux lists every skill it found, with its name, its description and its **whole text**, so you read what an agent would be told to follow before anything is added.

Each shows **New**, **Differs from the catalog** (with a diff of what would change) or **Already up to date**. Tick the ones to bring in and click **Import**.

- **An imported skill starts bound to nobody.** It isn't given to any agent, including new ones, until you [bind it](#add-your-own).
- **Only https.** A `file://` or other kind of git address is refused.
  - Symlinks aren't followed.
  - A file over 256 KB is left out, and a source yields at most 100 skills.
  - A note on the list says what was left out.
- **Check for changes** on an imported skill, under its text, reads its source again and shows a diff against what you have. Nothing changes until you approve it.

To bring in a whole set of skills at once, use **Settings → Agents → Advanced → Instruction sets → Import instruction set** with an [ABF](/abf/) file. The review before the import shows **each skill's full text**, so you can read what an agent would be told to follow.

A skill too long to show in full is marked "Not fully shown" and starts unticked: tick it to import the whole skill. An imported skill is bound only to the instruction set it came in, so it reaches only the agents that take that instruction set.

Agents manage skills with the `skill.*` commands; see [MuxAPI](/internals/muxapi/#skill) for the RPC reference.

## Dreams

**Dreams** is where you turn on the passes that tidy what agents remember and read the record. It is one compact tab:

- The top row has the **Dreams** switch and the **How a dream is applied** mode selector.
- Below it is the one-line explainer: "Compact shortens what the agent is working with now. Dream tidies what it remembers. Prune clears old saved conversation to free space."
- Below that are three collapsible groups: **Passes**, **History dream** and **Metrics**. Click a group's name to open or close it; a group loads when it first opens. Hover a group's name for its one-sentence tooltip; the longer explanations are there instead of on the page.

A dream reads one agent's own memory notes once, asks a model to tidy them (merge duplicates, drop stale notes) and proposes the changes. Unless the mode below lets a checked change apply on its own, nothing changes until you apply it.

### Turning dreams on

In the top row:

- **Dreams** is the switch. It starts **off**: hover it for "Off. Nothing is sent to a model, and a dream you ask for waits until you turn this on."
  - Turned on, its tooltip reads "On. A queued dream reads the agent's notes once, on the agent's own account and plan quota."
  - It is the `dreams:enabled` setting.
  - `dreams:model` (default `claude-sonnet-5-5`) is the model a pass runs on.
  - `dreams:maxtokens` (default 120000) is the most tokens one pass reads.
  - A pass counts its prompt at the measured rate of memory text and leaves out the notes that do not fit; its row says which.
- **How a dream is applied** chooses the mode. Hover the selector for the mode's tooltip:
  - **Wait for me** waits for you to apply a dream; no second model reads it.
  - **Wait for me, with a second check** has a second model read each change, then waits for you with its verdicts.
  - **Apply on their own after a second check** applies a change the second model and the rules both pass, and lists it for undo.
  - When no second model can check dreams, a note under the row says so and the selector waits for you.
- In **Passes**, **Dream now** queues a dream: choose an agent under **Agent to dream** and press the button.
  - "Queued. It starts within a minute." appears when Dreams are on, and "Queued. It waits until Dreams are turned on." when they are off.
  - An agent has one dream queued or running at a time.
- **Global Memory** is on the same list. Its pass tidies the entries every agent reads at startup, and it always waits for you to apply it, whatever **How a dream is applied** says.
  - It rewrites or removes entries; it never adds or merges them. A rewrite keeps the entry's title and any words in quotation marks.
  - It leaves alone AgentMux's own entries, the defaults AgentMux writes at start, entries with separate instructions per provider, and entries whose name marks them as security rules or as text for outside assistants.
  - The nightly pass queues one when an entry changed since the last pass read it, unless an earlier one is still waiting for you.
- **Groups** shows the dream groups in the order that ranks them: which agents each picks, which of them dream under it and which dream elsewhere or never, and the runners it tries, each with its privacy level. It is read-only; you write groups in settings.json, as below.
- **Which agents dream on their own.** The nightly pass and the pass after a compaction dream every agent unless you say otherwise. Two settings narrow that; a dream you queue yourself with **Dream now** ignores both.
  - `dreams:groups` is a list of groups. A group has an `id` (unique), a `name` and a `selector` with an `include` list (required) and an optional `exclude` list of clauses, and a clause names agent `ids`, a `provider`, a `model` (a leading `!` means not), a `seat` word, a `runtime` (`native` or `container`), a `host`, a `privacy` level (`private`, `trusted` or `limited`), or `all`. An agent that no group includes is not dreamed on its own; unset or empty, every agent is.
  - An agent in more than one group belongs to the one that names it most closely: ids first, then any other clause, then `all`. A tie goes to the group listed first.
  - `dreams:never` lists agents, by id, that never dream on their own, whatever the groups say.
  - A groups value that cannot be read is ignored, and every agent dreams as before.
- **Which models take a group's passes.** A group can name them: see [Choosing the models for a group](#choosing-the-models-for-a-group).
- In the autonomous mode, **Passes** also has **Agent to hold back**: choose an agent and switch **Wait for me on this agent** on so its dreams wait for you whatever the mode above.

### Choosing the models for a group

A group in `dreams:groups` can name the models that take its agents' passes. The app has no editor for this: write it in [`settings.json`](/settings/).

Besides its `id`, `name` and `selector`, a group takes:

- `proposers`: the runners that propose changes, in the order they are tried.
- `checkers`: the runners that check those changes.
- `mode`: `autonomous`, `review` or `wait`. Left out, `dreams:mode` applies.
- `order`: `fixed` (default) or `quota`. Runners are tried in the order listed either way: `quota` is accepted and has no effect.

A **runner** is one model and its credential:

- `id`: your name for it, in lower-case letters, digits, `-` or `_` (40 at most). No two runners of a group share one.
- `kind`: `route` or `harness`.
- `route` (route runner): `openrouter` or `bedrock`, one of the [model routes](/model-routes/).
- `harness` (harness runner): `claude` or `muse`. Only `claude` is called: see [Harness runners](#harness-runners).
- `model`: for a route runner, a model that route serves; for a harness runner, the model its CLI is given.
- `credential`:
  - For a route runner: `{ "kind": "vault" }`, required. It uses the route's own key, or the Vault `api-key` entry you name with `label`. The call is billed to that key, not to the agent's plan.
  - For a harness runner: `{ "kind": "own" }` (the default) for the agent's own login, or `{ "kind": "account", "id": "<id>" }` for a signed-in account. A harness runner runs on a login, not a Vault key.
- `caps` (optional):
  - `agent_day_usd`: the most the runner may cost for one agent in 24 hours.
  - `night_usd`: the most it may cost for all agents together in 24 hours.
  - `max_input_tokens`: a larger prompt is not sent to this runner.
  - `pass_usd`: accepted, but not checked.
- `spend_down`: accepted and has no effect.

The two dollar caps are counted by the runner's `id` and checked before a call, so the call that crosses a cap still runs.

A checker is always a route runner.

```json
"dreams:groups": [
  {
    "id": "everyone",
    "selector": { "include": [{ "all": true }] },
    "proposers": [
      { "id": "haiku", "kind": "route", "route": "bedrock",
        "model": "anthropic.claude-haiku-5-5", "credential": { "kind": "vault" } }
    ],
    "checkers": [
      { "id": "gpt-oss", "kind": "route", "route": "bedrock",
        "model": "openai.gpt-oss-120b-1:0", "credential": { "kind": "vault" } }
    ],
    "mode": "review",
    "order": "fixed"
  }
]
```

One runner that is wrong (an unknown route or harness, a model the route does not serve, a missing or mismatched credential) makes AgentMux ignore the whole `dreams:groups` value.

#### Harness runners

A harness runner runs a CLI once, on a login, to propose changes. A pass is only text: a call that makes a tool call fails.

- A `claude` runner with the `own` credential runs on the dreamed agent's own account.
- A `claude` runner with an `account` credential is skipped.
- A `muse` runner is skipped as `not_tested`: it needs a passing runner test first, and no test result is kept yet.

#### Which passes use them

- Every pass over the notes of one of the group's agents, including one you start with **Dream now**.
- Not a Global Memory pass or a lessons pass. Those keep the usual model.
- A group with no `proposers` keeps the usual model, and its `checkers` are not used.

#### How a pass picks a runner

Proposers are tried in the order listed, at most three of them, until one answers. Checkers are then tried the same way. The first one from a **different maker** than the proposer checks the pass.

A rule can keep a runner out:

| Reason | When |
| --- | --- |
| `privacy_refused` | The runner's privacy level is below the agent's, or below `private` for a pass that also reads saved conversations. A DeepSeek model is also refused unless the agent runs on DeepSeek, and always for a pass that reads saved conversations |
| `not_tested` | A `muse` runner (see [Harness runners](#harness-runners)) |
| `cap_reached` | The runner's `agent_day_usd` or `night_usd` is reached |
| `input_cap` | The prompt is larger than the runner's `max_input_tokens` |
| `same_maker`, `maker_unknown` | A checker whose maker is the proposer's, or is not known |
| `trust_review_only` | A checker that may not approve changes that apply on their own |

By default `bedrock` is `private`, the Claude and Codex harnesses are `trusted`, and `openrouter` is `limited`. So an `openrouter` runner is refused for a Claude or Codex agent unless you raise [`model:privacy:openrouter`](/settings-json-reference/).

If no proposer can be called, or none answers, the pass is **Held**, its row says why, and a later trigger queues another. If no checker can be called, nothing applies on its own.

#### When a group's pass applies on its own

The group's `mode` decides. Without one, your `dreams:mode` choice applies. With neither, the mode is `review`.

- `wait`: no checker is called, and the pass waits for you.
- `review`: a checker reads each change, then the pass waits for you with its verdicts.
- `autonomous`: a change applies on its own only when all of these hold:
  - The proposer has earned it. `anthropic.claude-haiku-5-5` on `bedrock` starts with it. Another model earns it after at least 5 checked passes, with the checker agreeing with 90% or more of its changes.
  - The checker is `openai.gpt-oss-120b-1:0` on `bedrock`.
  - The agent is not in `dreams:reviewfirst`.
  - The checker and the rules both pass the change.

A model loses that standing, and starts counting again, in three cases. You revert one of its passes. A rule refuses one of its changes. Or the checker's agreement over its last 10 passes falls under 70%.

A group with no `checkers` has no second check: its passes wait for you in every mode.

### Reading the list of passes

Each pass is a row, newest first, with:

- when it ran, and whose memory it tidied: an agent, or **Global Memory**;
- what started it: **Started by you** for a pass queued with **Dream now** (the row can also read **After a compaction**, **While idle**, **Memory built up** or **Nightly**);
- its state: **Queued**, **Running**, **Ready for review**, **Applied**, **Rejected**, **Reverted**, **Held** or **Failed**. A held pass says why: "Held: you were typing", "Held: the account is out of quota", "Held: another pass is running" or "Held: the memory changed";
- what it cost: the tokens in and out, and the price, or "plan quota" when the agent's plan paid for it.

### Reviewing a pass

Click a row to open what the pass proposes for each file: **Add**, **Merge**, **Rewrite** or **Remove**. Each change shows the file's name, how many characters it changes, "Merged from" the files it combined, the reason, and a diff of the text. A flag marks a change that needs a look.

A dream that is **Ready for review** has **Apply** and **Reject** under its changes; an **Applied** one has **Revert**. Apply writes the proposed changes to the agent's memory files. A Global Memory apply does not move an existing entry that is not in Global Memory into it: if a proposed addition names such an entry, the apply is refused with a notice naming it.

If a file is no longer as the dream found it, nothing is changed and the notice names the files ("Nothing was changed. These files are not as the dream found them: ...").

A pass that proposed nothing says "This dream proposed no changes." A long list ends with **Load more**, and an empty one says "No dreams yet. A pass that tidies an agent's memory is listed here, newest first."

### History dream

The **History dream** group shows what the history dream understood of one agent's finished conversations, read-only. Choose the agent and press **Refresh** to read it again; opening the tab only reads.

- A topic list sits beside the entries; click a topic, or **All topics**, to filter them.
- Each entry shows its kind (**Decision**, **Outcome**, **Open question**, **Fact** or **Other**), its topic, when it was kept, the words it stands on as a quote, and the messages and conversation it came from.
- The passes that wrote the entries are listed under the entries with how many parts were read, entries kept, entries dropped, failures and waiting parts.
- **Undo this pass** on a pass row asks "Undo this pass?" in the row, with **Undo pass** and **Keep it**. The entries that pass wrote are marked undone, so an earlier version shows again, or the entry leaves the list when the pass created it. Nothing is deleted. The undo covers only the chosen agent's entries, and the row then shows an **Undone** pill, which stays.
- If history reading is off, the group asks **Read conversations?** in the pane; **Turn on** sets `dreams:history`. Once history is on, it asks **Write lessons into memory?**; **Turn on lessons** sets `dreams:lessons`.
- History reading cannot start while Dreams is off or while the private cloud route is unavailable; the warning says which.

### Metrics

The **Metrics** group shows what each agent's memory holds and what the Dreams passes did. It reads the snapshots when it first opens and when you change the window.

- **7 days**, **30 days** and **90 days** choose the window; **Refresh** counts every memory again.
- The **All agents** row comes first, then one row per agent, sorted by the column you click.
- Each row shows notes, memory size and approximate tokens, duplicates (within and across agents), stale notes, refused operations, passes by state, tokens used, and a sparkline for the counts over the window.
- **Memory** on an agent's row opens **Agent memory** on that agent; **Dreams** opens the Passes group.

## Pollination

**Pollination** moves knowledge an agent picked up outside its specialty to the specialist who owns it. It happens during Dreams passes, and it is off by default: the `pollination:enabled` setting switches it on. Dreams has to be on as well, because the moves are made inside the passes it runs.

An agent's **specialty** is its seat's area (set on the agent's seat). An agent with no area neither gives nor receives.

### How a note moves

- **An offer.** When a pass tidies an agent's notes, it is shown the notes that match another agent's area, with the agents they match. It may give a note to one of them, as a **share** (the giver keeps its note) or a **hand over** (the giver's note may shrink to a pointer once the other agent holds it), with a one-line reason. The model writes no text: AgentMux copies the note. A note that carries a command, a link or a credential is offered only as a name and a description.
- **The receiver decides.** The receiving agent's next pass sees its open offers, up to eight, as data, and keeps, merges or declines each one. A kept note is added under a line saying another agent reported it; a merge adds it to a note the receiver has. A declined offer is closed, with why, and the same text is not offered to that agent again for 90 days. An offer nobody decides in 30 days expires.
- **A hand over is not lost.** The giver's pass may not drop a note it has offered for hand over until a receiver holds it. Once one does, the giver's next pass replaces the note's fact with a pointer: what it is about and where it is held now. If the receiver undoes its copy, the giver's note is put back.
- **Nothing is deleted** and nothing leaves an agent's memory unless a receiver holds it. Keeping, merging and the pointer are ordinary Dreams changes, so the same checks, review mode, Apply and Undo hold them.

### The Pollination tab

The tab says whether Pollination is on or off, with the setting's name and what it does, and **Refresh** reads again. Below is the count ("7 offers: 1 open, 2 kept, 1 declined") and the offers, newest first, at most 50. Each row shows who gave it to whom, the note, how it stands (**Open**, **Kept**, **Merged**, **Declined**, **Expired**, **Withdrawn** or **Undone**), whether it was **Shared** or **Handed over**, and when.

Click a row to open it: the giver's reason, why it ended, where the receiver holds it ("Rafe holds it in build-kept.md"), whether the giver's note is now a pointer, and **What was offered**, the text, in a box that scrolls. With no offers the tab says "Nothing has been offered between agents yet."

A **Kept** or **Merged** offer has **Undo**. It undoes the receiver's change, and the giver's pointer first, so both notes are as they were. If either note was edited since, nothing is undone and the notice names the files ("Edited since it was written: ... Nothing was undone."); open the pass in **Dreams** to see the difference first.

### Entries proposed for Global Memory

A lesson can be something every agent should know, not only the agent that learned it. With Pollination on and [history reading and lessons](#history-dream) on, a lessons pass over an agent's memory may propose such a lesson as a new entry of [Global Memory](#global), at most two a pass. The model gives a title, the instructions, why, and a quote from a conversation the pass read; AgentMux checks that the quote is really there and drops a proposal that:

- repeats the title of an entry Global Memory has, or of one already waiting;
- carries a command, a link, a credential, a marker or a rule that lets an agent act without asking, because every agent reads Global Memory;
- does not stand on a quote from a conversation of a person or the agent.

A proposal never changes Global Memory by itself. It is held as a **Ready for review** pass for **Global Memory** in [Dreams](#reading-the-list-of-passes), where **Apply** adds the entry and **Reject** drops it; an applied one has **Revert**. A new entry is shared with no limited provider until you mark it.

The Pollination tab lists them under **Proposed for Global Memory**, with how many wait ("2 waiting for you, 5 in all"). Each row shows the entry's title, how it stands (**Waiting for you**, **Added**, **Rejected** or **Taken out**) and why it was proposed; click it to read **What would be added to Global Memory**. **Review in Dreams** opens Dreams, where you apply or reject it.

## Conversation history

**Conversation history** is the record of what agents did: their kept conversations, what was typed to each agent, and where the history is kept. The full lists and the typed-message history are in the [Audit](/audit/) pane; Mind's **Conversation history** tab shows the storage side:

- The total conversation history on this machine and what it is made of: **Prose**, **From other agents**, **Thinking**, **Tool calls**, **Tool results** and **Other**. Hover a kind for what it holds.
- **Measure again** measures it anew; the time it was last measured is shown beside it.
- A problem you can act on, such as compression waiting for a running build, appears above the bar.
- **Retention** says what is kept: agent history is kept forever and AgentMux deletes none of it on its own.

**Open Storage** in **Settings → Advanced** and the status bar's conversation-history and low-disk panels open this tab. The Audit pane's Storage section shows the same panel.

## Per agent

Mind is app-wide, and each of its sections has a way in for one agent:

- **Personal Memory**: right-click an agent's pane and choose **Personal memory**. Mind opens on **Agent memory** with that agent selected.
- **Skills**: a skill's page lists the agents it is bound to, each with **Unbind**, and binds another with **Bind to agent**, as an MCP server's page in [Connectors](/connectors/#mcp-servers) does.

## See also

- [Connectors](/connectors/) — Accounts, MCP servers and Remotes
- [Instruction sets](/instruction-sets/) — reusable instructions and skills, and how an agent's are picked
- [AgentMux file (.abf)](/abf/) — the file format for moving an instruction set between installs
- [MuxAPI](/internals/muxapi/) — `skill.*`, `bundle.*` and `memory.*` RPC catalogs
- `docs/specs/SPEC_MEMORY_FOLLOWS_THE_AGENT_2026_09_24.md` in the main repo — the memory record, adoption and folder claims
