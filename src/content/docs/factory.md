---
title: Factory pane
description: "The Factory pane: your board's stages as one live graph — how much work waits in each stage, how long the oldest task has waited, and the gates the work passes through, from spec approval to your word."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

The **Factory pane** is the whole flow on one screen: your board's **stages** in order, how many tasks wait in each, the gates between them, and where work is piling up. It is read-only — it changes nothing on the board; it shows you the board. To set a factory up from a template, staff it or change it, see [Set up a factory](/factory-setup/).

At the top is the same counted strip the [Kanban](/kanban/) carries above its board: each stage with its waiting count. Below it, the stages are drawn as one connected graph, left to right in flow order, and **Needs you** sits apart underneath — it is not a step in the flow but an overlay on work already under way.

![The Factory pane at normal width: the counted strip, the stage graph and the gates drawn as diamonds after their stages](../../assets/screenshots/factory/factory-wide.png)

## Where to find it

- Choose **Factory** in a pane tab's **+** picker.
- **Open Factory** in the command palette (`open:factory`), or press `Ctrl+Shift+O` then `O` (`⌘⇧O` then `O` on macOS).
- A deep link: `agentmux://factory` opens it on the default board, and `agentmux://factory/board/<slug>` on the board named in the link.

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
| **Look check** | Testers on other platforms | **Rule only, not tracked** — a built artifact is looked at on macOS and Linux before it ships, within two hours of approval |
| **Your word** | You | **Rule only, not tracked** — a release, deploy or spend waits for your word |

A tracked gate shows its waiting count in the diamond and in its detail. A rule-only gate shows **—** and **Rule only, not tracked**: AgentMux does not count what waits there, it only reminds you the step exists. A gate with nothing waiting shows 0.

## The Kanban's strip, and the Drone's steps

The strip is shared: the Kanban pane carries the same counted strip above its board, and clicking a stage there shows only that stage, as **Open <stage> in Kanban** does from here. Open the Factory pane when you want the gates and the whole flow in one view; stay in the Kanban to work the cards.

Steps being run by a [Drone](/drone/) carry their status on its canvas: under each step's name while a run touches it, the step reads **Running**, **Waiting**, **Waiting for you** (an Approval step stopped for your answer), **Needs attention**, **Done**, **Failed** or **Skipped**, with a loop's current pass (**Running · loop 2**). A finished run keeps its last statuses on the canvas until you open another drone.
