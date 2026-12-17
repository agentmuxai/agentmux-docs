---
title: People
description: "The People section: the people you have paired with, what you share with each of them (a Kanban board, the Atlas map), and how to stop sharing, rename, merge or remove a person."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

The **People** pane lists the other people you work with, and what you have chosen to share with each of them. The [Swarm](/subagent-watcher/) is your agents; People is your humans.

Everything you share is **read-only**: the person can look, and cannot change anything.

## Where to find it

- **People** in the widget bar.
- **Open People** in the command palette.

The pane has a rail on the left. **Conversations** lists your chats and **People** lists the people. Click a person to open their page. In a narrow pane the rail and the page take turns.

## Who is listed

A person is listed once you have [paired](/pairing/) with their computer and answered "another person's computer". Your own computers are not people: they follow you, and are not listed. A computer you have not paired with is not listed either.

Each row shows:

- a face, which is their first letter for now;
- their name: the nickname you gave them, or else the name their computer claims;
- a chip: **Paired** for a person you paired with on the network, **Teammate** for a teammate of your account;
- "you share *n*", the number of things you share with them.

The **Filter** box narrows the list. With no one listed it says "No one yet. Add a person to share with."

### Add a person

**Add a person** opens a short note at the top of the section. Adding a person is pairing, and pairing is done from the network panel: click this computer's name in the status bar and use **Pair a computer** (see [Pairing](/pairing/)). Once both computers have answered, the person appears in the list.

## A person's page

The page shows:

- Their name and chips. When you have renamed them, the page also shows "Their machine says: *name*".
- A **Message** button when you already have a direct chat with them.
- **You share with *name***: one row for each thing you share, with its kind (Board, Audit, Files, Atlas, Message agent), what it is, its mode (read, or message for an agent), and **Revoke**.
- **Agents they may message**: the agents of yours that person may send messages to (set when you pair; see [Another person's agents](/pairing/#another-persons-agents)).
- **Rename**, **Merge with another entry** and **Remove from your people**.

## Share something

You can share two things from this release's panes. Both are read-only.

- **A Kanban board.** The Kanban pane's header has a **Share** button beside the board picker, for the selected board. Next to it are the faces of the people who can already see the board; hover them for their names.
- **The Atlas map.** The Atlas bar has the same **Share** button and faces. The map a person gets shows names, states and the lines between agents, and nothing else: no summaries, tools, tokens, accounts, panes or task text.

**Share** opens a panel inside the pane, listing your people with a switch for each one. Switch a person on to share, off to stop. The panel's own line says "They can look. They cannot change anything." With no one in your list it says "No one yet. Add a person in People to share with."

You can also share from a person's page: **Share something** lists your Kanban boards, each with a switch. A share made there and one made in a pane are the same share, so the two always agree.

Agents cannot share your things, widen what a person sees or remove a person. Only you can, from the window.

Never shareable: the Vault, terminals, browser panes and agent panes have no Share button.

## Stop sharing

**Revoke** on a person's page, or the switch in a **Share** panel, takes the share away at once. There is no confirmation, because it only takes something away. The row says "Stopped sharing *what*." and shows **Undo** for ten seconds. After that, share it again to give it back.

## Rename, merge and remove

- **Rename** gives them a name that is yours alone. It is never sent to their computer.
- **Merge with another entry** is for one person who appears twice. Choose the entry to merge into and confirm in the panel. Everything you share with the first entry moves to the second, and the first leaves the list. **Undo** is offered for ten seconds.
- **Remove from your people** asks in a panel: "Everything you share with them stops now; their messages stay in Conversations."

Neither panel is a pop-up window: they open inside the page.

## What sharing does in this release

A share is recorded on your computer, and what you set is what the person is allowed to read. The window on the other person's side that opens what you shared with them is not in this release. Shares of Audit and files are listed on a person's page when they exist, and cannot be made from a pane yet.

## Related

- [Pairing](/pairing/): pair a computer and choose whose it is.
- [LAN discovery](/lan-discovery/): how computers on your network find each other.
- [Kanban](/kanban/) and [Atlas](/atlas/): the panes you can share from.
