#### What the person sees of `Zoom`

A change by an agent is never silent. The window shows a notice that names the agent, the pane or the chrome, and the old and new zoom, with an **Undo** button; `undo` from the agent does the same for that agent's own last change. A prompt that is waiting on the person (a confirm, an approval) is not covered by a change: `set` and `reset` are refused with `person_prompt_showing` until it is answered. The range is 0.5 to 2.0 (1.0 is 100%).

#### Which panes a call reaches

- **Your own tab.** `get`, `set`, `reset`, `fit` and `check` work on the panes of the tab your own pane is in, and on the pinned panes that are on screen with it, plus the chrome of your own window. A pane of another tab or window is refused `not_found`.
- **Browser panes** are zoomed by emulation, so the page lays out at the new size; they are refused while a person's prompt is open in the pane.
- **Limits.** A local agent makes 30 changes a minute, counted per agent.

#### `fit` and `check`

`check` measures a pane at a zoom without changing anything: whether its content fits, which columns are clipped or out of view, and whether the text would be smaller than a readable size (`min_text_px`). `fit` searches for the largest zoom, up to `max`, at which nothing is clipped, and applies it when `apply` is true. It answers `too_narrow` when the columns do not fit at any allowed zoom, and `text_too_small` when they fit only below the readable text size.

#### Another machine (`host`)

`host` runs `get`, `check`, `set`, `fit`, `reset` and `undo` on a machine that trusts you (a LAN peer, or another AgentMux on the same computer), as the same agent; the notice there shows `agent@machine`. There is no relay path: a machine reached only through the cloud answers `not_reachable`.

- A `get` with `host` answers for the window the person used last and the tab it shows, and returns `window.id` and `tab.id`. Every other call must pass those as `window` and `tab`; without them it is refused `window_and_tab_required`, and once the person has moved to another tab or window it is refused `tab_changed`, so a change never lands on whatever happens to be in front. Name the `block` of a pane from that `get` for `set` and `reset` of a pane.
- `get` and `check` need an install the other machine has approved, as reads of its screen do; changes need one too.
- A remote agent makes 10 changes a minute. A browser pane is not zoomed over `host`: use `Browser` for that.
