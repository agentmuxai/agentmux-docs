---
title: Window appearance
description: Set each AgentMux window's theme and opacity, and the defaults new windows use.
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

Each AgentMux window has its own **theme** and its own **opacity**. Changing them in one window leaves your other windows as they are. Settings ▸ Appearance holds the **defaults**: what a window shows until you give it a theme or opacity of its own.

## Theme

Open the AgentMux logo menu → **Theme** and pick a theme. Only the window you opened the menu in changes. The menu checks the theme that window is on.

AgentMux has one look, the Omarchy look, in 24 themes. They are the only themes. **Anduril Bluechip** is the default and comes first; the rest follow in Omarchy's order:

| Dark | Light |
|---|---|
| Anduril Bluechip, Catppuccin, Ethereal, Everforest, Gruvbox, Hackerman, Jade Horse, Kanagawa, Last Horizon, Lumon, Matte Black, Miasma, Nord, Retro 82, Ristretto, Solitude, Starship, Tokyo Night, Vantablack | Catppuccin Latte, Flexoki Light, Lupine, Rose Pine, White |

The look is the same in every theme and only the colours change:

- Flat surfaces with a thin edge and no shadows.
- Hard (square) corners, tight spacing, and a monospace face, JetBrains Mono NL, for the whole interface, including the agent's replies and thinking and Markdown previews.
- Switches with hard corners and a square thumb.
- The pane header's **Maximize** and **Restore**, drawn with hard corners.

A theme that can't be found shows as the default.

A click on a theme repaints the tab you are looking at, and the window's title bar and status bar, in the next frame; your other window tabs follow right after, and the choice is saved a moment later.

The choice is saved with the window, as `window:theme` in the window's own meta, so it comes back when you restart AgentMux.

A window without a theme of its own uses **Settings ▸ Appearance ▸ Theme**, the `window:theme` key in `settings.json`. Changing that default changes every window that has no theme of its own, and leaves the others alone. With neither set, the theme is `omarchy-anduril-bluechip`, Anduril Bluechip. A theme's `window:theme` value is `omarchy-` and its name in lower case with dashes, for example `omarchy-tokyo-night`.

## Opacity

There is one opacity per window. You can set it from two places, and they show the same value:

- **The AgentMux logo menu → Opacity:** 100, 98, 96, 94, 92 and 90%, then every 5% down to 50%. The sliders stop at the same values.
- **The window list in the status bar:** click the version chip in the bottom status bar to open the Instance Panel, then drag the **Opacity** slider on a window's row. The window changes as you drag, and the value is saved when you let go.

![The AgentMux logo menu's Opacity submenu, the current value checked](../../assets/screenshots/chrome/chrome-logo-opacity.png)

![The Instance Panel, with Window 1 at 100% on its opacity slider under Default Workspace](../../assets/screenshots/chrome/chrome-status-instance.png)

A choice in the menu moves the slider, and dragging the slider moves the menu's checkmark. A value between two steps, such as 72%, checks the nearest step (70%). The Instance Panel lists every open window, so you can also set another window's opacity from there.

The value is saved as `window:opacity` in the window's own meta. 100% is saved as `1`, so a window you set to fully opaque stays opaque even when the default is see-through. It survives a reload, a restart and a crash.

Both controls stop at **50%**, because text becomes hard to read below that.

Menus, submenus, popovers and drop-downs stay fully solid at any opacity, and a Browser pane fades with its window on Windows. Text keeps its sharp sub-pixel smoothing while a window is at 100%. A window you lower in a session that started at 100% fades through the system until the next start, and the Opacity menu then ends with **Menus turn solid after a restart**.

### The default opacity

A window without an opacity of its own uses the channel default:

- If **Settings ▸ Appearance ▸ Window transparency** (`window:transparent`) or **Background blur** (`window:blur`) is on, the default is **Settings ▸ Appearance ▸ Opacity** (`window:opacity`), or 80% when that isn't set.
- Otherwise the default is 100%, fully opaque.

The Opacity row in Settings shows only while Window transparency is on. Changing a default never overrides a window that has its own value.

## New windows

A new window starts with the theme and opacity of the window it came from. That covers **New Window** (from the AgentMux logo menu, the keyboard shortcut or the command palette), a tab or pane you drag out of a window, and **Open in New Window** on a widget. The copy is taken once: changing the first window later doesn't change the new one.

A window that doesn't come from another window, such as the first window when you start AgentMux from your desktop, uses the defaults from Settings ▸ Appearance. Windows restored when you restart AgentMux keep their own saved values.

Floating panes have no AgentMux logo menu. Their opacity is set from the Instance Panel and lasts only for the session. They show the default theme.

## The app icon

The AgentMux icon is flat and hard-edged: four flat blocks of one thickness on a dark square tile. It is the same on every surface (the launcher, the taskbar, the tray, the title-bar menu button, the Browser pane's loading mark). On macOS the Dock icon is the same tile on Apple's rounded shape.

The four blocks turn in only two places: the startup splash and the cover that shows while you switch window tabs. Everywhere else, including a pane's loading cover and the Browser pane's loading mark, the mark is still.

## Platform support

Theme and opacity work on Windows, macOS and Linux:

- **Windows:** a layered window (`SetLayeredWindowAttributes`).
- **macOS:** the window's alpha value.
- **Linux:** `_NET_WM_WINDOW_OPACITY` on X11 and XWayland. A native Wayland session has no protocol for this, so AgentMux fades the page itself.

The Opacity menu and slider appear only in the desktop app, where the window can be made see-through.

## See Also

- [Settings reference](/settings/#window-settings): `window:theme`, `window:opacity`, `window:transparent`, `window:blur`
- [Main menu](/main-menu/): the AgentMux logo menu
- [Keybindings](/keybindings/): keyboard shortcuts
