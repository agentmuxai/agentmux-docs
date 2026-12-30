---
title: "Instruction sets"
description: Reusable sets of starting instructions and skills you can give any agent, managed in Settings → Agents → Advanced. An agent takes several, in order.
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

An **instruction set** is a reusable set of what an agent starts with: instructions, per-provider instruction overrides and skills. You never need one to run an agent: with none, an agent runs its harness as it comes, plus [Global Memory](/memory/#global). Instruction sets are for when you want the same starting point on several agents, or want to move one between installs as an [AgentMux file (`.abf`)](/abf/).

## Where they are

| What you want | Where |
|---|---|
| Create, edit, delete or import instruction sets | **Settings → Agents → Advanced → Instruction sets**, or run **Open Instruction sets** from the command palette |
| Pick the instruction sets one agent starts with | The agent's row in **My Agents**: its menu → **Advanced** → **Instruction sets…** |

Instruction sets are app-wide data, shared across every agent and window. An agent that already has some picked shows how many next to **Instruction sets…**.

![Instruction sets in Settings: the New instruction set and Import instruction set buttons above the sets Code review, Release notes and Blank](../../assets/screenshots/instruction-sets/settings-list.png)

## What goes in one

The **New instruction set** and **Edit instruction set** form has a Name, a Description, an optional **Suggested for** (provider and vendor), Instructions and per-provider instruction overrides. After an instruction set is saved, its detail view adds a **Skills** section.

| Field | Purpose |
|---|---|
| Instructions | Long-form text describing how the agent should behave, delivered through the provider's startup instructions file. |
| Per-provider instructions | Overrides that replace the instructions when the instruction set runs on that provider. |
| **Suggested for** | The provider and vendor it was made with in mind. A hint only: the agent's own provider decides which harness runs. Optional. |
| Skills | Skills from the catalog in [Memory → Skills](/memory/#skills), or skills private to this instruction set. |

An instruction set holds no MCP servers. Those are bound to agents in [Connectors](/connectors/#mcp-servers).

## Create, import and delete

- **New instruction set** opens the form above.
- **Import instruction set** reads an [`.abf` file](/abf/). Nothing is created until you confirm, and the review shows each skill's full text first.
- **Delete** asks for confirmation in the same place. Agents that are running keep what they started with; new launches no longer see it.

![The import review: the instruction set's name, a box to include its instructions, and one skill with its full text shown, above Cancel and Next](../../assets/screenshots/instruction-sets/import-review.png)

![The delete confirmation over an instruction set: Delete this instruction set?, with Cancel and Delete](../../assets/screenshots/instruction-sets/delete-confirm.png)

## Give an agent instruction sets

An agent starts with an ordered list of the instruction sets you pick for it. Open **Instruction sets…** in its **My Agents** row (under **Advanced**): each picked set has **Move up**, **Move down** and **Remove**, and **Add an instruction set…** lists the rest. Changes apply from the agent's next launch.

![An agent's row in My Agents with its Advanced panel open below it, holding the Instruction sets button](../../assets/screenshots/instruction-sets/my-agents-advanced.png)

The new-agent form does not ask for instruction sets: a new agent starts with an empty list, and you add some here later.

**At launch,** in list order:

- **Instructions:** each picked instruction set with instructions becomes a section of the agent's startup file (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, …), after the Global Memory sections. They are not sent as a message. One deleted since it was picked is skipped.
- **Skills** from every instruction set in the list are added to the agent's own. When two instruction sets name the same skill, the first one wins.
- **The provider** stays the agent's own. A picked instruction set doesn't change which harness runs.

The list is kept per [channel](/glossary/#channel). Deleting an instruction set takes it out of this channel's lists.

## Export

An agent exports an instruction set through [MuxAPI](/internals/muxapi/) (`bundle.export`), which writes an `.abf` file you can import on another install. See [AgentMux file (.abf)](/abf/) for what the file carries.

## See also

- [Memory](/memory/): Workspace instructions, Agent memory, Skills, Dreams, Pollination and Conversation history
- [AgentMux file (.abf)](/abf/): the file format for moving an instruction set between installs
- [Connectors](/connectors/): accounts and MCP servers, which an instruction set doesn't carry
- [First agent setup](/first-agent/): provider login flows and the new-agent panel
