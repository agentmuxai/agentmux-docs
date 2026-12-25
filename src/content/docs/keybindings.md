---
title: "Keybindings"
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

The same list is in the app: press F1, or open the Help pane. A terminal keeps every key for the shell except the window, tab and pane shortcuts below, and on Windows and Linux no global shortcut uses Alt+letter, so in a terminal those always reach the shell.

## General

| Action | macOS | Windows / Linux |
|---|---|---|
| Command palette | ⇧⌘P, ⌘P | Ctrl+Shift+P, Ctrl+P |
| Settings | ⌘, | Ctrl+, |
| Keyboard shortcuts | ⌘/, F1 | Ctrl+/, F1 |
| Voice input | ⌃⇧V | Ctrl+Shift+V |
| Close dialog or find bar | Esc | Esc |
| Open as a floating window | ⌘+click | Ctrl+click |
| Open Terminal | ⌘⇧O then T | Ctrl+Shift+O then T |
| Open Files | ⌘⇧O then F | Ctrl+Shift+O then F |
| Open Fleet | ⌘⇧O then S | Ctrl+Shift+O then S |
| Open Kanban | ⌘⇧O then K | Ctrl+Shift+O then K |
| Open Vault | ⌘⇧O then V | Ctrl+Shift+O then V |
| Open Audit: Conversations | ⌘⇧O then H | Ctrl+Shift+O then H |
| Open System Info | ⌘⇧O then I | Ctrl+Shift+O then I |
| Connectors | ⌘⇧O then C | Ctrl+Shift+O then C |
| Mind | ⌘⇧O then M | Ctrl+Shift+O then M |

## Tabs & windows

| Action | macOS | Windows / Linux |
|---|---|---|
| New window | ⇧⌘N | Ctrl+Shift+N |
| New tab | ⌘T | Ctrl+Shift+T |
| Close tab | ⇧⌘W | Ctrl+Alt+Shift+W, Ctrl+F4 |
| Next tab | ⌘], ⇧⌘], ⌃Tab | Ctrl+Shift+], Ctrl+Tab |
| Previous tab | ⌘[, ⇧⌘[, ⌃⇧Tab | Ctrl+Shift+[, Ctrl+Shift+Tab |
| Go to tab 1–8 | ⌘1–8 | Ctrl+1–8 |
| Go to last tab | ⌘9 | Ctrl+9 |
| Move tab left | ⇧⌘PgUp | Ctrl+Alt+Shift+PgUp |
| Move tab right | ⇧⌘PgDn | Ctrl+Alt+Shift+PgDn |
| Rename tab | F2 | F2 |
| New Incognito tab (in a browser pane) | ⇧⌘N | Ctrl+Shift+N |

## Panes

| Action | macOS | Windows / Linux |
|---|---|---|
| New pane | ⌘N | Ctrl+Shift+` |
| New agent pane | ⇧⌘A | Ctrl+Shift+A |
| Split right | ⌘D | Ctrl+Shift+D |
| Split below | ⇧⌘D | Ctrl+Alt+Shift+D |
| Split in a direction | ⌃⇧S then ← (left), ↑ (above), ↓ (below) or → (right) | Ctrl+Shift+S then ← (left), ↑ (above), ↓ (below) or → (right) |
| Close pane | ⌘W | Ctrl+Shift+W |
| Maximize pane | ⌘M | Ctrl+Shift+M |
| Focus pane by direction | ⌃⇧↑/↓/←/→ | Ctrl+Shift+↑/↓/←/→ |
| Next pane | F6 | F6 |
| Previous pane | ⇧F6 | Shift+F6 |
| Focus pane 1–9 | ⌃⇧1–9 | Ctrl+Shift+1–9 |
| Back to Previous Pane | ⌃- | Ctrl+Alt+- |
| Forward to Next Pane | ⌃⇧- | Ctrl+Shift+- |
| Swap pane with neighbour | ⌃⌥⇧↑/↓/←/→ | Ctrl+Alt+Shift+↑/↓/←/→ (Linux: Ctrl+Shift+S then Shift+↑/↓/←/→) |
| Dock pane to the left or right side (full height) | ⌃⇧S then ⌥← or ⌥→ | Ctrl+Shift+S then Alt+← or Alt+→ |
| Resize pane | ⌃⌥⌘↑/↓/←/→ | Alt+Shift+↑/↓/←/→ |
| Refocus pane | ⌘I | — |
| Focus the message box | ⌘L | Ctrl+L |
| Replace pane with Shortcuts | ⌃⇧K | Ctrl+Shift+K |
| Change connection | ⇧⌘G | Ctrl+Shift+G |

## Find & zoom

| Action | macOS | Windows / Linux |
|---|---|---|
| Find in pane | ⌘F | Ctrl+F, Ctrl+Shift+F (in a terminal) |
| Zoom in | ⌘=, ⇧⌘=, ⌘Num+ | Ctrl+=, Ctrl+Shift+=, Ctrl+Num+ |
| Zoom out | ⌘-, ⌘Num- | Ctrl+-, Ctrl+Num- |
| Reset zoom | ⌘0, ⌘Num0 | Ctrl+0, Ctrl+Num0 |
| Reset zoom on all panes | ⇧⌘0 | Ctrl+Shift+0 |

The keys zoom the focused pane. `Ctrl`+scroll (`⌘`+scroll on macOS) zooms the pane under the pointer, and over the title bar, status bar or a pane header it zooms AgentMux's own interface instead. `Ctrl+Shift`+scroll steps every pane in the window together.

In the Editor, the Terminal and the Agent pane, a zoom keeps the text under the pointer where it is (from the keys, the text under the last pointer position, or the pane's centre).

In an Agent pane, the message box and the controls around it follow the interface zoom, while the conversation follows the pane's own zoom.

A Browser pane's page has its own per-site zoom ([Browser pane](/browser-pane/#zoom)). See [Zoom system](/internals/zoom/).

## Terminal

| Action | macOS | Windows / Linux |
|---|---|---|
| Type into all terminals | ⇧⌘M | Ctrl+Alt+Shift+M |
| Clear | ⌘K | Ctrl+Shift+L |
| Copy | — | Ctrl+Shift+C |
| Paste | — | Ctrl+V, Ctrl+Shift+V |
| Open the pane menu (a plain right-click goes to the program) | ⇧ + right-click | Shift + right-click |

`Shift`+right-click is for a terminal whose program has asked for mouse reports (tmux with `mouse on`, vim). A plain right-click then goes to the program; without such a program a right-click opens the pane menu as usual. On macOS, **Settings ▸ Terminal ▸ Option as Meta (macOS)** makes `Option` send Meta, for `Option+B` and `Option+F` word moves in tmux, the shell and Emacs. See [Mouse, clipboard and the Option key](/pane-types/#mouse-clipboard-and-the-option-key).

## Documents

| Action | macOS | Windows / Linux |
|---|---|---|
| New document tab | ⌃T | Ctrl+T |
| Close document tab | ⌃W | Ctrl+W |
| Reopen closed document | ⌃⇧T | Ctrl+Shift+T |
| Next document | ⌃Tab, ⌃PgDn | Ctrl+Tab, Ctrl+PgDn |
| Previous document | ⌃⇧Tab, ⌃PgUp | Ctrl+Shift+Tab, Ctrl+PgUp |
| Move document right | ⌃⇧PgDn | Ctrl+Shift+PgDn |
| Move document left | ⌃⇧PgUp | Ctrl+Shift+PgUp |

## Editor

| Action | macOS | Windows / Linux |
|---|---|---|
| Save | ⌘S | Ctrl+S |
| Save as (scratch documents) | ⇧⌘S | Ctrl+Shift+S |
| Rename file (an untitled document is saved under the name) | F2 | F2 |
| Find and replace | ⌘F | Ctrl+F |
| Toggle markdown preview | ⇧⌘V | Ctrl+Shift+V |
| Switch between the file tree and the editor | ⇧⌘E | Ctrl+Shift+E |

F2 renames the file of the document tab in front, in its tab ([Editor → Document tabs](/pane-types/#document-tabs)). With the file tree focused, F2 renames the row you are on instead.

### Hex viewer

These keys work in an Editor tab that shows a file as [Hex](/pane-types/#hex-viewer), while the grid has the focus.

| Action | macOS | Windows / Linux |
|---|---|---|
| Go to an offset | ⌘G | Ctrl+G |
| Find bytes or text | ⌘F | Ctrl+F |
| Copy the selection (hex, or text when the text column has the cursor) | ⌘C | Ctrl+C |
| Select everything | ⌘A | Ctrl+A |
| Show or hide the data inspector | I | I |
| Move between the hex and text columns | Tab, Shift+Tab | Tab, Shift+Tab |
| Move the cursor | Arrow keys, Home and End (start and end of the row), PgUp, PgDn, ⌘Home and ⌘End (start and end of the file) | Arrow keys, Home and End (start and end of the row), PgUp, PgDn, Ctrl+Home and Ctrl+End (start and end of the file) |
| Extend the selection | Shift with any of those keys | Shift with any of those keys |

## Files

| Action | macOS | Windows / Linux |
|---|---|---|
| Back | ⌥← | Alt+← |
| Forward | ⌥→ | Alt+→ |
| Up a folder | ⌥↑ | Alt+↑ |
| Open in new tab | ⌘Enter | Ctrl+Enter |
| New tab here | ⌘T | Ctrl+T |
| Close this tab | ⌘W | Ctrl+W |
| Type a path | ⌘L | Ctrl+L |
| Filter | ⌘F | Ctrl+F |
| New folder | ⇧⌘N | Ctrl+Shift+N |
| Rename | F2 | F2 |
| Refresh | F5 | F5 |
| Move to Trash | Delete | Delete |
| Delete permanently | ⇧Delete | Shift+Delete |
| Select all | ⌘A | Ctrl+A |
| Copy | ⌘C | Ctrl+C |
| Cut | ⌘X | Ctrl+X |
| Paste | ⌘V | Ctrl+V |
| Undo | ⌘Z | Ctrl+Z |

## Your own shortcuts

Set shortcuts in Settings → **Keyboard shortcuts** (see [Settings](/settings/#keyboard-shortcuts)), or add a `keybindings` list to your settings file (command palette → Open Settings File). Your entries come before the defaults, so they win, and they apply as soon as you save.

```json
"keybindings": [
    { "key": "ctrl+shift+e", "command": "split:right" },
    { "command": "-tab:new" },
    { "key": "ctrl+Tab", "command": "-tab:next" },
    { "key": "meta+k", "command": "term:clear", "platform": "mac", "when": "terminalFocus" }
]
```

- `key`: modifiers `ctrl`, `shift`, `alt`, `meta` and `mod` (⌘ on macOS, Ctrl elsewhere), then a key: a letter, a digit, punctuation, or a name such as `Enter`, `Tab`, `ArrowLeft`, `F6`, `PageUp`. Two keys separated by a space make a chord.
- `command`: the command to run. Prefix it with `-` to unbind it: every key, or just the `key` you give.
- `when` (optional): `textInputFocus`, `textInputFilled` (the focused field holds text), `terminalFocus`, `docTabsHost`, `viewType == <pane>` or `viewType != <pane>`, each optionally negated with `!`, joined with `&&`.
- `platform` (optional): `mac` or `other` (Windows and Linux). Both when omitted.

An entry that can't be used is skipped and the rest still apply.

**Export and Import…** in Settings → **Keyboard shortcuts** use this same list. An imported entry that names no `platform` and uses a key the system takes before AgentMux on only one platform is imported for the other platform only. An entry whose key is refused on every platform it applies to is skipped, and the import preview says why.

When an agent changes your shortcuts, a notification names the agent and the change and offers **Undo** (for a minute) and **Show**. **Show** opens Settings → **Keyboard shortcuts** scrolled to that command's row and marks it for a moment. **Undo** does nothing if you have changed your shortcuts since. In the Help pane, each shortcut you have unbound shows **Not set** with a **Set…** button that opens the same row, and **Customize** opens the section.

To open the [Connectors](/connectors/) or [Mind](/memory/) pane from a shortcut, bind `app:connectors` or `app:memory`.

## Terminal settings

`Shift+Enter` sends a newline instead of running the line when **Settings → Terminal → Shift+Enter → new line** is on.

## Agent panes

In the message box at the bottom of an Agent pane (`frontend/app/view/agent/components/AgentFooter.tsx`):

| Key | Action |
|---|---|
| `Enter` | Send |
| `Shift + Enter` | New line |
| `Esc` | Clear the draft. With an empty box, send any queued messages right away, or, if nothing is queued, interrupt the agent's running turn. |
| `Cmd + Z` (macOS), `Ctrl + Z` (Windows / Linux) | Bring back a draft cleared with `Esc` |
| `↑` / `↓` | Step through messages you sent before. On an empty box, `↑` first takes back the most recently queued message, whether it is still held in the pane or already waiting for the agent's running turn to end. What you typed meanwhile stays below it. A message that has already reached the agent can't be taken back. |
| `Ctrl + R` | Search the messages sent to this agent (a pane with an agent of its own): type to filter, `Enter` to use one, `Shift + Del` to forget one, `Esc` to close |
| `Tab` or `→` | Accept the suggested next prompt (empty box only) |
| `Alt + ↑` / `Alt + ↓` (`⌥↑` / `⌥↓` on macOS) | Jump to your previous or next message in the transcript. In the message box only when the draft is empty or the caret is on its first (`↑`) or last (`↓`) line. See [Jump between your own messages](/agent-pane-messages/#what-else-you-can-do-with-a-row) |
| `↑` / `↓`, `Tab`, `Enter`, `Esc` | In the `/` command list: move, fill in, run, dismiss |

In an Agent pane, **Alt+V** cycles what the pane shows (Full, Standard, Replies) and **Alt+Shift+V** gives the pane back to the default view. The keys are matched by key position, so they work on macOS, where Option+V types a character. See [Choosing what the pane shows](/agent-pane-messages/#choosing-what-the-pane-shows).

Typing `/shutdown` (or `/quit`, or `/exit`) and sending it shuts the agent down gracefully, showing what it stops, and closes its tab. Other tabs in the same pane keep running. The conversation is kept, so reopening the agent resumes it (`frontend/app/view/agent/commands/global/quit.ts`).

`Ctrl + F`, on every platform, opens or closes the search bar for the conversation. In the search bar, `Enter` goes to the next match, `Shift + Enter` to the previous one, and `Esc` closes it.

The Shell drawer at the bottom of an Agent pane is a terminal. There, `Ctrl + V` or `Ctrl + Shift + V` pastes and `Ctrl + Shift + C` copies the selected text, on every platform, as in a Terminal pane (`frontend/app/view/agent/components/shell-drawer-keys.ts`, `handleShellDrawerKeydown`).

## Browser panes

A Browser pane's web page has the keyboard while it has focus. AgentMux still takes its window, tab and pane shortcuts from the page, as listed above: split, the command palette, F6 to move to the next pane and so on.

Zoom stays with the page, and so does any shortcut that only applies outside text fields, since AgentMux can't tell whether the page has a text field focused (`crates/cef/src/client/handlers.rs`, `app_shortcut_for`).

In a Browser pane, the keys that open and close a tab and that find act on the pane's own tabs and page, as below.

The pane also has these keys of its own (`browser_pane_shortcut_for`):

| Action | macOS | Windows / Linux |
|---|---|---|
| Focus the address bar | `⌘L` | `Ctrl+L` |
| Reload | `⌘R` | `Ctrl+R` |
| Back | `⌥←` | `Alt+←` |
| Forward | `⌥→` | `Alt+→` |
| Home page | `⌥Home` | `Alt+Home` |
| New tab (a tab of this pane) | `⌘T` | `Ctrl+T` |
| Close this tab (never the pane's last) | `⌘W` | `Ctrl+W` |
| Find in the page: a find bar over the page that shows the match count | `⌘F` | `Ctrl+F` |
| New Incognito tab | `⌘⇧N` | `Ctrl+Shift+N` |

The chords that start with `Ctrl+Shift+O` or the split chord work while a Browser pane has focus.

In the address bar, `Enter` opens the address. Text that isn't an address is searched on Google.

## Keys the desktop takes first (Linux)

A Linux desktop can take a key combination before AgentMux sees it, and then the shortcut does nothing in AgentMux. Pressing every default Linux shortcut through the keyboard on a stock install:

- **GNOME on Ubuntu** takes none of them.
- **openbox**, with its stock configuration, takes **Alt+Shift+↑/↓/←/→** (it sends the window to another desktop), so **Resize pane** does not work there. The other defaults reach AgentMux.

If a shortcut does nothing, check your desktop's keyboard settings first. Then either give the command a different key in Settings → **Keyboard shortcuts** (see [Your own shortcuts](#your-own-shortcuts)) or remove the desktop's binding. Dragging a pane border still resizes (see [Resizing panes](#resizing-panes)).

## macOS menu bar

The native macOS menu bar adds the standard system shortcuts: `⌘Q` (quit), `⌘H` (hide), `⌥⌘H` (hide others), and in the Edit menu `⌘Z`, `⇧⌘Z`, `⌘X`, `⌘C`, `⌘V` and `⌘A`. Its other items (New Tab, Zoom In and so on) show no shortcut in the menu, on purpose. A menu shortcut takes the key before the app sees it, which would override the rules above (for example ⌘W in the Files pane closes a folder tab, not the pane).

The shortcuts in the tables above apply.

## Resizing panes

Pane resizing is mouse-driven, and `Shift` switches a gesture to its other variant. The modifier is `Shift` on every platform, and it can be pressed or released **mid-drag**: the layout re-bases from wherever it is, with no jumps.

### Dragging a pane border

| Gesture | Effect |
|--------|--------|
| Drag a pane border | **Move a single border.** Only the two panes flanking the dragged border change size; everything else stays put. |
| `Shift` + drag a pane border | **Resize the whole row or column.** The border under the cursor tracks it exactly. The panes on each side of it grow or shrink in proportion to their size. |

While you drag, the panes follow the border. A pane that costs little to lay out follows it on every frame. An agent pane, whose conversation is costly to lay out, catches up in steps, about twice a second or when you pause, and lays out once at its final size when you let go.

Panes have a 128 px minimum size while you drag. When a group resize runs out of room on one side, panes stop at the minimum and the drag caps at whatever space was actually available (`frontend/layout/lib/layoutResize.ts`, `computeGroupResizeSizes`).

### Dragging a window edge

| Gesture | Effect |
|--------|--------|
| Drag a window edge | **Proportional.** All panes scale with the window. |
| `Shift` + drag a window edge | **Only the edge pane resizes.** The pane(s) touching the dragged edge absorb the entire size change; every other pane keeps its exact size. Shrinking floors the edge pane at 128 px, then spills inward pane by pane. |

`Shift` + window-edge resizing is **Windows-only**; macOS and Linux always resize proportionally.

### Window snapping (Windows)

On Windows, AgentMux does its own window snapping (`crates/cef/src/client/window_snap.rs`):

- **Drag to the top to maximize.** Drag the title bar until the cursor is at the top edge of the screen (within 12 px). A preview appears; release to maximize. Floating pane windows are excluded.
- **Drag a maximized window to restore it.** Dragging the title bar of a maximized window restores it to its normal size, under the cursor.
- **Snap to full height.** Drag the window's top or bottom border to within 12 px of the screen edge and the window fills the screen's height; its width doesn't change. Drag back out of the zone to undo it.
- **Cancel a drag.** Press `Esc` while dragging the title bar to put the window back where it started.
