---
title: Factory pane
description: "The Factory pane: your board's stages as one live graph — how much work waits in each stage, how long the oldest task has waited, and the gates the work passes through, from spec approval to your word."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

The **Factory pane** is the whole flow on one screen: your board's **stages** in order, how many tasks wait in each, the gates between them, and where work is piling up. The graph only reads the board. What the pane can change is a factory itself: **New factory** makes one from a template, and **Undo** in **History** takes a change back (see [New factory and History](#new-factory-and-history)). For the full setup and the Factory tool's actions, see [Set up a factory](/factory-setup/).

At the top is the same counted strip the [Kanban](/kanban/) carries above its board: each stage with its waiting count. Below it, the stages are drawn as one connected graph, left to right in flow order, and **Needs you** sits apart underneath — it is not a step in the flow but an overlay on work already under way.

![The Factory pane at normal width: the counted strip, the stage graph and the gates drawn as diamonds after their stages](../../assets/screenshots/factory/factory-wide.png)

## Where to find it

- **Factory** in the widget bar, where it is pinned by default. Right-click it for **New factory**.
- Choose **Factory** in a pane tab's **+** picker.
- **Open Factory** in the command palette (`open:factory`), or press `Ctrl+Shift+O` then `O` (`⌘⇧O` then `O` on macOS).
- A deep link: `agentmux://factory` opens it on the default board, `agentmux://factory/board/<slug>` on the board named in the link, `agentmux://factory/new` at the template picker, and `agentmux://factory/setup` at the list of factory types. A Factory pane that is already open switches to the board a link names.

The board picker at the left of the pane's toolbar chooses which board the graph counts. The counts are read fresh for the board shown and kept current while the pane is in use.

## Stages

Each stage in the graph shows:

- its name,
- how many tasks are waiting in it, and
- how long the oldest of those tasks has waited.

Select a stage — in the graph or in the strip — and the detail panel beside the graph (below it in a narrow pane) says more: the count again, how many of the waiting tasks are **on hold**, and the **median tokens** its tasks have spent (marked *approx.* when the stage shows several of the board's columns, since the figure then combines the columns' medians). **Open <stage> in Kanban** opens the Kanban on this board showing only that stage.

Zoom with **−**, **+** and **Fit** in the toolbar; **Fit** returns the graph to 100% and shows the current zoom while you are zoomed in or out. In a pane at most 720 px wide the graph becomes a vertical pipeline instead, and the detail panel stacks under it.

![The Factory pane in a narrow pane: the graph as a vertical pipeline with the selected stage's detail below it](../../assets/screenshots/factory/factory-narrow.png)

## Gates

Between the stages sit the **gates** work passes through, drawn as diamonds after the stage each one gates, with how much is waiting at it. Select a gate to read its rule, who it waits on, and its waiting count.

| Gate | Waits on | What waits there |
|---|---|---|
| **Spec approval** | You | A spec or research task in Review, waiting for your word before its build starts |
| **Checks** | CI | A pull request waiting for its checks on the current head |
| **Review** | The review bot | A pull request waiting for its review verdict on the current head |
| **Merge queue** | The merge queue | An approved, green pull request waiting for its turn in the merge queue |
| **Look check** | Testers on other platforms | A built artifact is looked at on macOS and Linux before it ships, within two hours of approval. **Rule only, not tracked** until an agent marks a task at it. |
| **Your word** | You | A release, deploy or spend waits for your word. **Rule only, not tracked** until an agent marks a task at it. |

A tracked gate shows its waiting count in the diamond and in its detail. A rule-only gate shows **—** and **Rule only, not tracked**: AgentMux does not count what waits there, it only reminds you the step exists. A gate with nothing waiting shows 0.

### Marked gates

**Look check** and **Your word** are met by people or other agents, not computed. An agent records the result on the task: the gate passed or failed. Once a board has a mark at one of these gates, the gate is tracked: its count is the tasks at its stage that have no counted pass, and a gate with failed marks adds **N failing** to its detail.

Select a marked gate and **Recent marks** lists the newest marks, one line each: the task, what the mark says, who made it and how long ago (**passed**, **failed**). A mark that does not count says why:

- **an agent says the person approved; no quote**: a gate that needs your word counts a pass only with your own words attached, and the line shows them in quotes with your name. An agent's word that you approved is not enough.
- **passed, but the person's words were too old**: your words are older than the gate allows (24 hours unless the gate says otherwise).
- **undone by a new head**: a gate that resets on a new pull request head (**Look check**) loses its mark when the task's pull request gets a new head, so the check is done again on the code that ships.

A gate that belongs to a factory template other than the software one shows its own name and, as its rule, who it waits on (**You**, **An agent** or **The Kanban**), whether it is **marked by hand** or **counted by the Kanban**, and **clears on a new pull request head** when it does.

## The Kanban's strip, and the Drone's steps

The strip is shared: the Kanban pane carries the same counted strip above its board, and clicking a stage there shows only that stage, as **Open <stage> in Kanban** does from here. Open the Factory pane when you want the gates and the whole flow in one view; stay in the Kanban to work the cards.

Steps being run by a [Drone](/drone/) carry their status on its canvas: under each step's name while a run touches it, the step reads **Running**, **Waiting**, **Waiting for you** (an Approval step stopped for your answer), **Needs attention**, **Done**, **Failed** or **Skipped**, with a loop's current pass (**Running · loop 2**). A finished run keeps its last statuses on the canvas until you open another drone.

## New factory and History

**New factory** in the toolbar opens **Start a factory from a template**. Each row is a factory type: its name, what it is for, its stages in order and how many gates stand between them (**3 gates**), with a **Preview** mark on a type that is still settling. Pick one, set the **Factory name**, and choose **Create factory**. That makes a board with the type's stages and gates and shows it; it starts no agents and charges nothing. The line it leaves under the toolbar, which you close with **Dismiss**, says what was made.

A board that is not a factory shows the same list of types at the top of the pane. A first-time card, **Set up a factory** with **What's a factory?** and **Not now**, also appears once at the top of the Kanban and the New tab page. It is capped at 60% of the pane so the board under it stays in view. Picking a type there asks the agent you have open to create the factory; with no agent running it offers **Start an agent**.

A board made from a template shows **History** beside the graph: **From the {template} template, version {n}**, then each change to the factory with who made it (**You**, or an agent's name) and when, newest first. **Undo** on a change takes it back, and a change that is taken back reads **undone**. Undoing the creation archives its board and the pane falls back to the default board. A change that cannot be undone safely has no **Undo**, and a refusal says why under **History**.
