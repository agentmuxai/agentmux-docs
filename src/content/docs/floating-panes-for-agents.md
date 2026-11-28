---
title: "Floating panes for agents"
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://discord.com/invite/96erama9Ar).
:::

An agent can show you something in a **floating window** instead of a docked pane, say where it goes and how big it is, and move, resize, dock or float a pane it opened. This page is for the person who reads what an agent did and for the agent that does it. For the window itself (tear-off, dock, the tack), see [Floating panes](/pane-types/#floating-panes).

## Open a pane as a floating window

`Pane` `open`, `Widget` `open` and `Browser` `open` take `floating: true`. With it they also take a size and a place:

| Argument | Meaning |
|---|---|
| `width`, `height` | CSS pixels (`900`) or a share of the work area (`"60%"`) |
| `spot` | A named place in the work area of the monitor the app window is on: `center`, `right`, `left`, `top`, `bottom`, `top-right`, `top-left`, `bottom-right`, `bottom-left` |
| `x`, `y` | The window's left and top edge in CSS pixels from the work area's top-left; give both. They win over `spot` |

An agent does not know your screen, so it names a spot rather than a coordinate. A value outside the work area is pulled in, and the answer says so (`clamped`) and says where the window went (`placed`). A floating browser with no size is 1040 x 760 (at most 90% of the work area), flush right and centred vertically, so the left of your screen stays visible. Several floating panes from one agent step over each other instead of stacking exactly.

The window shows without taking your focus or caret, and a move or resize never raises it. On Windows that is exact; on Linux a new floating window can still take the foreground when it opens. An agent may have at most 4 floating panes open, and opening or placing them shares one limit of ten a minute with its other pane opens.

## Place, resize, move, dock and float

On a pane it opened itself (never yours, never another agent's), an agent can:

| `Pane` action | What it does |
|---|---|
| `resize` | New `width` and/or `height`; the position stays |
| `move` | New `spot`, or `x` and `y`; the size stays |
| `place` | Any of them in one call |
| `dock` | Put a floating pane back in the agent's own tab, beside its pane on the side `split` names, or where it came from. The pane keeps its id |
| `float` | Give a docked pane a window of its own, with the same size and place arguments an open takes |

A browser is made again in its new window when it floats, so its page reloads at its address and loses form input and page state. An agent that wants a floating browser opens it with `floating: true` instead of floating it later.

When an agent is stopped, the floating panes it opened dock into its own tab. Nothing is closed.

## Browsers

- **Agent browsers float** (Settings, Agents, Browser windows; off by default) makes every browser an agent opens float when the agent says nothing about where it goes. An agent that passes `floating: false` or a `split` keeps its choice, and past 4 floating panes the next browser opens docked.
- **Handing a page to you.** `Browser` `handoff` leaves the pane where it is. With `floating: true` the agent floats it first, so the step you are asked to do (a sign-in, a CAPTCHA) is in a window in front of you. The page reloads when it floats, so an agent that wants this asks before it fills anything in. The answer says when the pane could not float (it is not the agent's, it has 4 floating panes, it is a popup window, it is already waiting on you).

## What an agent can read back

`Pane` `layout` lists every window, tab and pane. For a pane an agent opened as a floating window it gives `floating: true`, `rect` (`x`, `y`, `width`, `height` in CSS pixels from the work area's top-left, and the display's scale) and `always_on_top` (your tack). `rect` is `null`, with the reason, when the window is hidden. For a docked pane it gives `share` (the fraction of its tab, 0 to 1, as the layout stores it) and, for a pane in the tab its window is showing, `size` (`width` and `height` in CSS pixels as drawn, including the pane header). Any other docked pane has `size: null` and says why: its tab is not showing, or the window does not draw it or did not answer in 2 seconds.

## Checking a layout at several sizes

`resize` sets an exact size without a mouse, so "the layout holds at 900 x 600" is two calls. An agent working on a floating pane in its own build of AgentMux can step through a list of sizes: `Pane` `resize` to the size, `Pane` `layout` to read the `rect` that came out, `UI` `screenshot` of the pane, and name each file by its size.

This covers the layout at a size. It does not cover the drag itself: grabbing an edge or a corner, snapping, the dock hover and the cursor shapes still need a real mouse. A docked pane's size is a result of the layout, not something an agent sets; it reads it from `size`.

## Containers

Container agents get all of this: the calls go from the agent to AgentMux to the window, and no program runs on your machine because of them.
