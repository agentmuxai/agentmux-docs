---
title: Factory pane
description: "The Factory pane: a factory's stages and checkpoints as one chart, the templates to make one from, Run, and the history of its changes."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

A **factory** is a set path that work follows from start to finish, with agents moving it along. At its **checkpoints**, also called gates, it waits until a check passes or a person approves. The **Factory pane** shows one factory at a time as a chart: its stages in order, with the checkpoints on the line between them.

The chart shows how work flows, not the work itself. The tasks, how many wait in each stage and who holds them are on the factory's own [Kanban](/kanban/) board, which the toolbar links to. For the parts of a factory and the Factory tool's actions, see [Set up a factory](/factory-setup/).

## Where to find it

- **Factory** in the widget bar, where it is pinned by default. Right-click it for **From a template…**.
- Choose **Factory** in a pane tab's **+** picker.
- **Open Factory** in the command palette (`open:factory`), or press `Ctrl+Shift+O` then `O` (`⌘⇧O` then `O` on macOS).
- A deep link: `agentmux://factory` opens the pane, `agentmux://factory/board/<slug>` opens the factory of the board named in the link, `agentmux://factory/new` the template picker, and `agentmux://factory/setup` the list of factory types. A Factory pane that is already open switches to the factory a link names.

The toolbar has:

- the **Factory** picker, which lists your factories only, never a plain Kanban board;
- **From a template…**, which opens the templates (see [Make a factory](#make-a-factory));
- **▶ Run**, when the factory shown can be run (see [Run a factory](#run-a-factory));
- a link to the factory's Kanban board, by name. When that board is archived or deleted, the pane says so.

With no factory yet, the pane says what a factory is and lists the templates.

## The chart

Each stage is shown by its name. On the line between two stages, a checkpoint says what stops the work there:

- **Stops for you: …** waits for a person.
- **Check: …** waits for a check.

Select a checkpoint to read its rule. A stage that a [Drone](/drone/) automates is a button too: select it for **Open Drone**. Below the line, the pane names the stage where anything stuck waits for you.

A software factory has these checkpoints:

| Checkpoint | What waits there |
|---|---|
| **Spec approval** | A spec waits for your word before its build starts. |
| **Checks** | A pull request waits for its checks on the current head. |
| **Review** | A pull request waits for its review verdict on the current head. |
| **Merge queue** | An approved, green pull request waits for its turn in the merge queue. |
| **Look check** | A built artifact is looked at on macOS and Linux before it ships. |
| **Your word** | A release, deploy or spend waits for your word. |

A checkpoint of another template shows its own name and, as its rule, who it waits on (**You**, **An agent** or **AgentMux**), whether it is **marked by hand** or **checked by AgentMux**, and **clears on a new pull request head** when it does.

An agent records the result of a checkpoint that is marked by hand on the task, with the Factory tool. The marks and who made them are in the task's drawer on the Kanban. A checkpoint that needs your word counts a pass only with your own words attached: an agent's word that you approved is not enough.

## Make a factory

**From a template…** lists the templates, each with a small picture and how many checkpoints it has; **Preview** marks one that is still settling. Pick one to look at it. Nothing is made yet.

The template opens as the chart it will have, with **What goes in**, **What happens**, **Where it waits for you** and **What comes out**. Set the **Factory name** and choose **Create this factory**, or **Back** to look at another.

Creating a factory also makes its Kanban board, with the template's stages. It starts no agent and charges nothing. You can undo it from the factory's **History**, which archives the board.

A first-time card, **Set up a factory** with **What's a factory?** and **Not now**, also appears once at the top of the Kanban.

## Run a factory

**▶ Run** asks which open agent sets the factory up. That agent is asked to make an agent for each empty seat and to start the waiting work, and it reports in its own pane.

Running agents uses your accounts' quota. Pressing **Run** is your go-ahead, so you may not be asked again for each agent.

## History

A factory made from a template shows **History**: **From the {template} template, version {n}**, then each change to the factory with who made it (**You**, or an agent's name) and when, newest first.

**Undo** on a change takes it back, and a change that is taken back reads **undone**. Undoing the creation archives the factory's board. A change that cannot be undone safely has no **Undo**, and a refusal says why under **History**.

## A running drone's steps

Steps being run by a [Drone](/drone/) carry their status on its canvas: under each step's name while a run touches it, the step reads **Running**, **Waiting**, **Waiting for you** (an Approval step stopped for your answer), **Needs attention**, **Done**, **Failed** or **Skipped**, with a loop's current pass (**Running · loop 2**). A finished run keeps its last statuses on the canvas until you open another drone.
