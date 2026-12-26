---
title: Set up a factory
description: "Set up a factory from a template, staff its seats, and read or change its line with the Factory tool: line, bottlenecks, boards, staff, create, change, retire, undo and export."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

A factory is a board whose **stages**, **gates** and **seats** say how work flows from an idea to done. The [Factory pane](/factory/) shows its graph and the ledger of changes. You or an agent set it up and change it with the **Factory** tool; every change is recorded as the agent that made it (or as you when made from the pane), never as you on an agent's behalf.

## Templates

The Factory tool's `templates` lists the built-in templates, and `template` with an id returns one template's whole plan, which you can edit and send back to `create`. There are six templates and one preview:

| Template | What it is for | Stages, in order |
|---|---|---|
| **Software** | Ideas become reviewed, merged and released changes: a spec you approve, a build, checks, a review, a merge and a release. | Backlog → Research → Spec approved → Building → Needs a person → Review → Merged → Released |
| **Research and reports** | Questions become sourced reports: gather, outline, write, check the sources, review and publish. | Questions → Gathering → Outline approved → Writing → Needs a person → Review → Accepted → Published |
| **Docs and content** | Ideas become published pages: draft, style and link checks, edit, approve and publish. | Ideas → Drafting → Needs a person → Edit → Live |
| **Support and triage** | Incoming requests are triaged, answered and resolved, with a person approving the sensitive ones. | New → Triage → Answering → Needs a person → Resolved |
| **Personal knowledge** | Notes and links are captured, digested by one agent, and filed, with you deciding what to keep. | Capture → Digest → Needs me → Filed |
| **Blank** | The smallest board: no gates and no staffing. | Backlog → Doing → Needs a person → Done |
| **Legacy porting** (preview) | An old system is inventoried, characterised, ported and checked for the same behaviour before cutover. Listed and usable as a plan; staffing is off. | Inventory → Characterize → Porting → Needs a person → Parity check → Cutover → Retired |

Each stage covers one or more of the board's task sources; every source is in exactly one stage, and **Needs a person** is a stage of its own. Templates also carry gates: Software has spec approval, checks, review, merge queue, look check, release word and a second check on risky paths; Blank has none. For example, `templates` lists the names above, and `template` with `research` returns its full stages, gates and suggested seats.

## Create a factory

`create` takes either a `template` id or a `plan` (the shape `template` returns), a name, an optional slug, `agents` (who can see the board; empty for everyone), and `staff`.

It checks the plan before writing anything. A plan that breaks a rule (fewer than two stages or more than eight, a source in two stages or none, or a gate or seat it cannot read) is refused with every reason, and nothing is written. Otherwise it makes the board, sets its stages, writes the factory record, and returns a change set id, the summary shown in the pane's ledger, the steps it took and the suggested staffing.

`staff` on `create` is `none` or `suggest` (the default). `suggest` returns the template's proposed seats with a harness, a suggested model and instructions, and creates no agents. `create` is not offered: make each agent with Agents create (you are asked for each one), then seat it with the Factory tool's `staff` action.

`staff` takes the board, one of the factory's seats (for example a stage's seat from the `create` answer) and an agent's id or slug. It writes the seat on the agent the way Agents set_seat does, carrying the factory seat in the agent's qualifier or area when that is free, and records a change set; an agent that already has both is refused until you clear one. Undo puts the seat back while it has not been changed since; retire clears the seats the factory set.

For example, an agent asks for `create` with template `research`, name "Report line" and `staff: "suggest"`; it gets the board and the suggested researcher, writer and reviewer seats. After you make those agents with Agents create, the agent seats one with `staff`: board "Report line", seat `researcher`, and that agent's id or slug.

## Read the line

- `line` (board) — the line as it stands: each stage with its count, held count, oldest wait, seat, work-in-progress and age limits, and whether it is over, near or ok; and each gate with what waits and fails at it. It names the stages over a limit and the gates with a failing check.
- `bottlenecks` (board, optional limit) — the stages over a limit and the tasks stuck longest, oldest first, each with its task, stage, age, holder and one reason (for example on hold, waiting on an answer from a person, blocked by another task, waiting on a gate, no holder or in progress). It returns 10 unless asked for more, at most 50.
- `boards` — the boards you can see, and which of them are factories, with their template, version and revision.

For example, an agent reads `line` on "Report line" and sees Writing has two tasks, the oldest waiting three hours, and that stage is `over`. `bottlenecks` then names the older task and why it is stuck. `boards` shows "Report line" is a factory made from `research@1`.

## Change, retire, undo and export

- `change` (board, patch, optional stage revision) — applies a patch to the plan as one change set. The patch may set the name, replace the stages, edges, gates or workers, or set a stage's seat, work-in-progress limit, age limit and whether the limit is enforced (null clears one). A stage revision that is no longer current is refused instead of overwriting another change, and a refused patch writes nothing. For example, a patch adds a Review stage and moves the review source into it; the pane's ledger shows who made the change and when.
- `retire` (board) — archives the board, reversibly; it deletes nothing and its tasks stay where they are. Undoing the retire unarchives it. For example, retiring a finished "Report line" hides it from open boards without touching its tasks.
- `undo` (board, change set) — reverses that change set and every later change on the same board, newest first, and writes an undo change set. Undoing the creation puts the earlier stage set back, clears the seats it set, archives the board and removes the factory record. Undo is refused when something it would remove has since been used (for example, an agent the factory made has work), and an undo cannot itself be undone. For example, undoing an earlier patch also takes back the renaming made after it.
- `export` (board) — returns the board's plan as it stands (stages, limits, seats, gates, graph and workers), which `create` takes back as `plan`. For example, export "Report line", give the plan a new name, and create a copy on another slug.

Use `ledger` (board) to list the board's change sets, newest first, with who made each and which can still be undone.
