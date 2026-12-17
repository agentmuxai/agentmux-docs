---
title: "Instruction sets"
description: Reusable sets of instructions and skills, managed in Settings → Agents → Advanced → Instruction sets. An agent takes several, in order.
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

An **instruction set** is a reusable set of what an agent starts with: instructions (a system prompt, the "Soul"), per-provider instruction overrides and skills. You manage instruction sets in [Settings → Agents → Advanced → Instruction sets](#where-instruction-sets-are-managed). An agent takes [several, in order](#an-agents-instruction-sets), picked from **Instruction sets…** under **Advanced** in its **My Agents** panel. You can import an instruction set from an [AgentMux file (`.abf`)](/abf/).

## What goes in an instruction set

The **New instruction set** and **Edit instruction set** form has **Name**, **Description**, an optional **Suggested for** (provider and vendor), **Instructions** and **Per-provider instruction overrides**. After an instruction set is saved, its detail view adds a **Skills** section.

| Field | Purpose | Editable in the UI today? |
|---|---|---|
| `instructions` | System prompt / Soul. Long-form text describing the agent's personality, priorities, and behavior, delivered through the provider's startup instructions file. | Yes |
| `instructions_by_provider` | Per-provider overrides that replace `instructions` when the instruction set runs on that provider. | Yes |
| `provider` / `model` | **Suggested for**: the provider and vendor the instruction set was made with in mind. A hint only; the agent's own provider decides which harness runs. Optional. | Yes |
| `context_files` | Array of `{path, content}` entries, such as an `AGENTS.md` or `CLAUDE.md` for a project. They travel in an [`.abf` file](/abf/); AgentMux doesn't deliver them to an agent at launch. | No, stored as JSON |
| `skills` | **Skill primitive IDs**: see [Mind → Skills](/memory/#skills). | Yes, after saving |

An instruction set holds no MCP servers. Those are bound to agents in [Connectors](/connectors/#mcp-servers).

## An agent's instruction sets

An agent starts with an ordered list of the instruction sets you pick for it. With none, it runs the harness as it comes ("vanilla CLI"), plus [Global Memory](/memory/#global). A new agent starts with none: the New Agent form has no field for them.

To pick them, open the agent's **My Agents** panel, choose **Advanced**, then **Instruction sets…**. Each picked instruction set has **Move up**, **Move down** and **Remove**, and **Add an instruction set…** lists the rest. Each change is saved at once, and applies from the agent's next launch.

**At launch,** in list order:

- **Instructions:** each picked instruction set with instructions becomes a section of the agent's startup file (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, …), headed `# [Bundle] <name>`, after the Global Memory sections (`crates/srv-core/src/backend/storage/agent_bundles.rs`). They are not sent as a message. An instruction set deleted since it was picked is skipped.
- **Skills** from every instruction set in the list are added to the agent's own. When two instruction sets name the same skill, the first one wins.
- **The provider** stays the agent's own. A picked instruction set doesn't change which harness runs.

The list is kept per [channel](/glossary/#channel). Deleting an instruction set takes it out of this channel's lists.

## Where instruction sets are managed

Instruction sets are managed **app-wide only**:

1. Open **Settings** and choose **Agents**, or run **Open Instruction sets** from the command palette.
2. Find **Instruction sets** in the **Advanced** group.

![An instruction set opened: its description, instructions, Edit and Delete, and its skills](../../assets/screenshots/memory/memory-bundle-detail.png)

![Editing an instruction set: name, description, the provider it's suggested for, instructions, and instructions for Codex that replace the instruction set's own](../../assets/screenshots/memory/memory-bundle-edit.png)

**New instruction set** creates one and **Import instruction set** brings in an `.abf` file. The list also shows the [Workspace instructions](/memory/#global) entries (marked **Global**) and the blank "vanilla CLI" entry.

**Instruction sets…** (under **Advanced** in an agent's **My Agents** panel) picks which instruction sets that agent starts with, and links to **Settings → Agents → Advanced → Instruction sets**, but doesn't edit them itself.

:::caution[Instruction sets are not Personal Memory]
The **Workspace instructions** and **Agent memory** tabs of [Mind](/memory/), and the **Personal memory** item in an agent pane's right-click menu, do **not** open the instruction set editor described on this page. They open **Global Memory** and **Personal Memory**, different primitives covered on the [Mind](/memory/#personal) page.
:::

## Native memory

Personal Memory, the notes an agent keeps about itself (stored as "native memory"), is not an instruction set. It's covered on the [Mind](/memory/#personal) page, with the memory record that makes it follow an agent across accounts and channels.

## Persistence

Instruction sets live in the `db_bundles` table of the shared store. A row has:

- a name, a description, the suggested `provider` and `model`;
- `instructions`, `instructions_by_provider` and `context_files` (both JSON);
- the `skills` it references and a `sort_order`;
- the flags `is_blank` (the "vanilla CLI session" entry), `is_global` (a [Global Memory](/memory/#global) entry) and `is_system`.

A row is the `Bundle` struct in `crates/srv-core/src/backend/storage/bundles.rs`.

An agent's picked instruction sets are rows of the per-channel `db_agent_bundles` table (`agent_id`, `bundle_id`, `position`).

## Instruction sets and per-instance overrides

An instruction set is the **definition**: reusable across many agent instances, edited in [Settings → Agents → Advanced → Instruction sets](#where-instruction-sets-are-managed).

When you launch an agent, AgentMux composes the instruction set's settings with whatever overrides the running pane has accumulated, then spawns the provider's CLI with the resulting `launchArgs` and env. Two agents using the same instruction set but different overrides land on different actual configs at launch.

## See also

- [Mind](/memory/): where Global Memory, Personal Memory and Skills are managed
- [Connectors](/connectors/): accounts and MCP servers
- [AgentMux file (ABF)](/abf/): the instruction set file format
- [Identity & Accounts](/identity/): the other half of agent composition
- [First Agent Setup](/first-agent/): provider login flows
- [Pane Types](/pane-types/): where instruction sets and Personal Memory surface in the UI
