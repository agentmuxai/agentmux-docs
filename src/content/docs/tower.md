---
title: "Tower"
description: "A read-only task manager: what AgentMux itself costs in memory, what each agent and pane runs and costs, and every process on the machine."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

**Tower** is a read-only task manager pane (`frontend/app/view/tower/`). It answers four questions:

- How much memory is AgentMux itself using, and on what?
- What is each agent or pane running, and what is it costing in CPU and memory?
- What is using this machine, and whose is it?
- How many model tokens did the tasks use?

It never ends or changes a process, never shows command lines, and needs no administrator rights.

![Tower on Agents: AgentMux's own processes as a tree (launcher, main process, renderers, GPU, the backend) with each one's CPU, memory and process id, and everything else grouped as one row](../../assets/screenshots/widgets/widget-tower-small.png)

## Opening Tower

- **Widget bar:** **more** → **Tower**. It isn't pinned by default; right-click it to pin it.
- **Command palette:** **Open Tower**.
- Any pane's **+** menu → **Tower**, to add it as a tab in that pane.

Each of these opens another Tower, so two can stand side by side, each on its own view and computer. A link to Tower (`agentmux://tower`) and the process rows of the status bar's GPU panel bring back a Tower that is already open.

## The toolbar

- **Machine:** **This computer**, your SSH and WSL remotes, and AgentMux computers you've paired. **Pair another AgentMux computer…** takes a pairing link (`agentmux://pair?…`); **Forget this computer** removes a paired one.
- **Tower view:** one of these. Tower opens on **Memory**.
  - **Memory** (AgentMux's own memory)
  - **Agents** (each agent and what it runs)
  - **Processes** (every process on the machine)
  - **Panes** (each window, tab and pane with what it costs)
  - **Tokens** (where the tokens went, by task)

  **Memory**, **Panes** and **Tokens** show this computer's AgentMux only.

## Memory

AgentMux's total memory is always on screen: the headline figure, with how it changed over the last hour. Below it the total is split into four parts, each opening to the processes in it, with its share of the whole and a line for the last hour:

| Part | What is in it |
|---|---|
| **Core** | AgentMux's own programs: the launcher, the server, the browser host and its GPU and service processes |
| **Panes** | What draws and hosts the panes: the window renderers, and each terminal with what runs in it |
| **Agents** | Each agent: its CLI, what runs for it (MCP servers, helpers) and what it started |
| **Not placed** | Processes AgentMux started that no pane claims |

When another AgentMux runs on this computer, a line says how much memory it uses; it is not counted here.

Select a part or a row to chart it over **10 min** or **1 hour**. Memory is the first column in every table and the last to go when the pane is narrow, and tables sort by memory. Tower keeps the last hour, and notes in amber what grows unusually.

### An agent's memory limit

On Windows and Linux, the processes one agent starts together may use only a share of the machine's memory, so a runaway build cannot take the whole computer and AgentMux's own processes with it. Past the limit a process is refused memory or ended inside that agent's own tree. The agent sees an error such as "memory allocation failed", or a process that dies with no message.

When an agent's processes reach the limit, AgentMux tells the agent in a note that names the limit, and puts one line in its pane for you ("*agent*'s processes reached their memory limit"). It says this at most once an hour per agent, and again only when the peak has grown.

The setting is `agent:jobmemorylimitgb`, a number of GB. `0` turns the limit off. Left unset, the limit is 30% of what the machine can commit (RAM plus swap on Linux, RAM plus page file on Windows), at least 24 GB, and never more than three quarters of it. A change applies from the agent's next start. macOS has no limit.

## Agents

A rail on the left lists each agent running here, in the agent's colour, with its CPU and memory totals and a short CPU sparkline. Below the agents come these entries, so they add up to the whole machine:

- **Terminals** (panes with no agent)
- **AgentMux** (the app itself)
- **Everything else** (processes no pane started)

**Order agents by** sets the order: **Pane order**, **CPU**, **Memory** or **Name**. With no agents, the rail reads "No agents running."

Select an entry to see its processes on the right as a tree, so you can see what started what, for example `claude → bash → cargo → rustc`.

**Expand all** and **Collapse all** open or fold the tree. **More columns** adds **CPU time** (what the process used, with everything it started, exited ones included) and **Peak** (the most private memory seen).

Processes with the same name under one parent collapse into a single line with their totals (`rustc.exe ×6`); expand it to see each one. An agent's support processes, such as its MCP servers, are shown dimmer than the work it started.

Below the entry's totals, two small charts show its CPU and memory over the last 10 minutes.

This is the view for questions like "which agent is driving this `rustc.exe`, and how much is that agent using overall?"

## Panes

Each window of this computer's AgentMux, its tabs and its panes, with the pane's state, memory and CPU. Open a window to see its tabs and a tab to see its panes.

- An agent or terminal pane shows its processes.
- A browser pane shows every renderer its page runs in (a renderer shared across sites is counted once).
- A pane asleep to save memory says so.
- A pane drawn in its window's own renderer shows a dash, with that renderer on the window's row.

**Show this pane** brings a pane to the front. **Pre-warmed windows** lists the hidden windows AgentMux keeps loaded so that a new window or a tear-off opens at once.

## Processes

Every process on the machine that AgentMux can read, in one list:

- **Group by:**
  - **Agent**, under the agent or terminal that started each process.
  - **App**, processes of the same app together, as Task Manager does.
  - **Type**, by what kind of process it is.
  - **None**, one flat list.
  - Grouped by agent, processes that no pane started are under **Other processes**, grouped by app.
- **Filter by name, PID or task.** Matches stay under their group, so you can still see whose each one is.
- Click a column header to sort by it.
- Every process has a type, with an icon and a colour from your theme:
  - **Agents & AI**
  - **AgentMux**
  - **Shells & commands**
  - **Builds & tools**
  - **Runtimes & servers**
  - **Browsers & web views**
  - **Containers & VMs**
  - **Editors & IDEs**
  - **Apps**
  - **System**
- A breakdown of the machine by type, with a chip for each, filters the list.
- On a busy machine the list shows the busiest and largest processes, and says so. Processes owned by other users are counted but can't be measured without administrator rights, which Tower never asks for.

## Tokens

**Tokens** adds up what the tasks on a [Kanban](/kanban/) board cost in model tokens. The counts are AgentMux's own, kept for each task as agents work on it; Tower shows token counts only, never a price, a prompt or a message. It rereads every minute.

- **Board** picks **All boards** or one board by name. **Range** picks **7 days**, **30 days** (the default) or **All**.
- The headline gives the median and the 90th percentile of tokens per merged task ("{n} merged tasks: median {x} tokens, 90th percentile {y}"), because an average hides the few heavy tasks. A line gives the cache hit share.
- **By kind of task** gives the median and 90th percentile for each kind of merged task.
- **Heaviest stages** lists the stages that took the most tokens with their share, in the board's own stage names. **Heaviest tasks** lists the tasks that took the most.
- Below them: the tasks cancelled or failed with the tokens they used, which are not in the merged figure, and how many tasks have no tokens counted yet.
- When the board holds more tasks than the roll-up reads, a line says the oldest are left out.

A single task's own breakdown is in its [Kanban drawer](/kanban/#tokens).

## Other machines

Pick another machine in **Machine**:

- An **SSH or WSL remote** runs no AgentMux agents, so Tower shows its processes. SSH hosts must run Linux or macOS; others are listed greyed out as not supported.
- A **paired AgentMux computer** has agents of its own: Tower shows that computer's agents and processes.
  - That computer shares its processes only if its user turned on **Share this computer's processes with paired devices** in the Tower pane's settings menu there (`tower:sharewithpaired`, off by default).
  - What it shares is names only, never a command line, and leaves out the processes of an agent hidden from paired devices.

### Over days

Under the Memory figures, **Over days** charts the record AgentMux keeps: one line an hour, each point the hour's median. Choose what the chart follows (**AgentMux**, **Core**, **Panes**, **Agents**, **Window JS heap**, **Window elements** or **Window rows**) and its span (**1 day**, **7 days** or **30 days**). Under the chart, a line counts the times the server restarted and the stalls the window or the server had in that span. The chart fills in as AgentMux keeps running.

## What Tower doesn't do

- It's read-only: it can't end, suspend or reprioritise a process.
- It never shows a process's command line.
- It never asks for administrator rights, so other users' processes can't be measured.
- It looks back only a little:
  - The Memory view's live charts keep the last hour; **Over days** reaches back as far as the hourly record goes.
  - In the Agents view, the selected entry's CPU and memory are charted over the last 10 minutes; those charts are kept in the pane and start empty when you reopen it.
  - The Processes and Panes views show current values.

## See also

- [System metrics](/system-metrics/): Sysinfo's machine-wide graphs and the per-pane CPU and memory badges
- [Fleet](/fleet/): what each agent is doing, rather than what it costs
- [Pane types](/pane-types/): every pane type
