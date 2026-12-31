# AgentMux Docs — Design Spec

Style guide for `agentmux-docs`. The site has the AgentMux app's own look: the app's palettes, flat surfaces, square corners, 1px edges and the app's typeface. The source is the app's themes in agentmux, `frontend/app/themes/omarchy/`; everything below is set in `src/styles/custom.css`.

---

## 1. Color Palette

Two of the app's themes, taken token by token: **Anduril Bluechip**, the app's default, for dark, and **Flexoki Light** for light. Each value in `custom.css` names the app token it comes from.

| Role | Token | Dark | Light |
|---|---|---|---|
| Page, header and menu background | `--am-bg` | `#0a0b0c` | `#fffcf0` |
| Raised surface: cards, boxes, code | `--am-raised` | `#1a1c1e` | `#f2f0e5` |
| Selected page in the menu | `--am-selected` | `#292b2c` | `#e6e4d9` |
| Hairlines between areas | `--am-hairline` | `#292b2c` | `#d7d5cb` |
| Edges of cards, boxes and tables | `--am-edge` | `#4d4f52` | `#b7b5ac` |
| Text | `--am-text` | `#efeeea` | `#100f0f` |
| Quieter text: menu pages | `--sl-color-gray-2` | `#aaaaa7` | `#504e4b` |
| Muted text: "On this page", footer | `--sl-color-gray-3` | `#a3a4a6` | `#52504c` |
| Links in text | `--am-link` | `#3fa9d6` | `#03635c` |
| Accent | `--sl-color-accent` | `#3d7bff` | `#205ea6` |
| Accent as text | `--sl-color-accent-high` | `#578fff` | `#1958a0` |
| Text on the accent | `--am-on-accent` | `#000000` | `#ffffff` |
| Note | `--sl-color-blue-high` | `#578fff` | `#1958a0` |
| Tip | `--sl-color-purple-high` | `#8fa67a` | `#515f03` |
| Caution | `--sl-color-orange-high` | `#ba9f80` | `#705502` |
| Danger | `--sl-color-red-high` | `#f55c66` | `#a7231d` |

- The page paints its background before the stylesheet loads: the same two background colours are in the `<style>` tag in `astro.config.mjs`. Change both places together.
- To use another of the app's themes, change only the two palette blocks in `custom.css` and that `<style>` tag.
- Text and its background keep a contrast of at least 4.5:1 in both themes. `scripts/check-a11y.mjs` measures every page.
- A note, tip, caution or danger box has one raised surface for all four; its edge, icon and title say which it is.

---

## 2. Typography

| Use | Family |
|---|---|
| Menu, headings, tabs, buttons, badges, labels, search | JetBrains Mono NL, the app's typeface |
| Code | JetBrains Mono NL |
| Paragraphs, lists and tables | the system's sans-serif |
| The header wordmark | Archivo Variable, as on agentmux.ai |

Body text stays proportional because long pages in monospace are tiring to read.

- The fonts are served from `public/fonts`, cut down to the characters these pages use, with their licences beside them. They are preloaded and use `font-display: block`, so text does not change width after it shows.
- Monospace headings are wide, so they are one step smaller than Starlight's: h1 1.75rem, h2 1.375rem, h3 1.1875rem, h4 1.0625rem, h5 1rem.

---

## 3. Spacing

Starlight's own. Card grids line up (no `stagger`).

---

## 4. Shape & Elevation

| Property | Value |
|---|---|
| Border radius | 0 everywhere |
| Shadows | None. A 1px edge and the raised surface set things apart |
| Selected page in the menu | A lifted surface with a 2px line in the accent colour, as the app's selected tab |

---

## 5. Breakpoints

Starlight's own. At phone width the menu opens from a square button in the header.

---

## 6. Mapping to Starlight CSS Variables

`custom.css` names the app's surfaces `--am-*` and derives Starlight's from them, so Starlight's grey scale carries text and edges only:

| Starlight token | Set from |
|---|---|
| `--sl-color-bg`, `--sl-color-bg-nav`, `--sl-color-bg-sidebar` | `--am-bg` |
| `--sl-color-bg-inline-code`, box and card backgrounds | `--am-raised` |
| `--sl-color-text` | `--am-text` |
| `--sl-color-hairline`, `--sl-color-hairline-light` | `--am-hairline` |
| `--sl-color-hairline-shade` | `--am-edge` |
| `--sl-color-text-accent`, `--sl-color-bg-accent` | `--sl-color-accent-high` |
| `--sl-shadow-sm`, `--sl-shadow-md`, `--sl-shadow-lg` | `none` |

Code blocks take the same edge and surface through `expressiveCode.styleOverrides` in `astro.config.mjs`.

---

## 7. Dark/Light Mode Toggle

Landing: `ThemeToggle.tsx` adds/removes `html.light` class, persists to `localStorage("theme")`.  
Docs: Starlight handles this via its own `<ThemeSelect>` component with `data-theme` attribute on `:root`. The two systems are independent; no sync needed.

---

## 8. Motion

Landing defines reveal animations (translateY 8px → 0, opacity 0 → 1) on scroll via Intersection Observer.  
Docs: no motion and no reveal guards. The header and sidebar guards (and the header column pin) were removed on 2026-10-05: they masked the AgentMux browser pane's resize during load and made the header and sidebar flash in every browser. The menu's open groups and its scroll position are restored before the first paint (`src/components/Sidebar.astro`). Pane rendering issues are fixed in agentmuxai/agentmux, not here.

Wrap any future motion in `@media (prefers-reduced-motion: no-preference)`.
