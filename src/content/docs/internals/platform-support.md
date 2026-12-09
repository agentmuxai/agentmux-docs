---
title: Platform support
description: Which AgentMux features run on which OS, and how the docs flag platform-specific paths and behavior.
---

AgentMux runs on Windows, macOS, and Linux. This page is the canonical answer to "does X run on my OS?" — bookmark it.

## At a glance

| Area | Windows | macOS | Linux |
|---|---|---|---|
| Launcher (`agentmux-launcher`) | ✅ ships | ✅ ships | ✅ ships (AppImage entry point; Unix-socket IPC + reducer + saga) |
| Host (`agentmux-cef`) — Chromium embed | ✅ ships | ✅ ships (DMG) | ✅ ships (AppImage, `.deb`, `.rpm`, `.tar.xz`) |
| Sidecar (`agentmux-srv`) | ✅ ships | ✅ cross-platform | ✅ cross-platform |
| `agentmux-common` (path resolution, runtime mode) | ✅ ships | ✅ cross-platform | ✅ cross-platform |
| Frontend / SolidJS renderer | ✅ ships | ✅ runs in any CEF | ✅ runs in any CEF |
| **WRR (Window Reality Reconciliation)** | ✅ Win32 event hooks | ❌ not planned (by design) | ❌ not planned (by design) |
| Browser pane (CefBrowserView) | ✅ ships (child-window panes by default; overlay panes with `AGENTMUX_PANE_BACKEND=views`) | ✅ ships (overlay panes) | ✅ ships (overlay panes) |
| AgentMux Headless (`agentmux` command, no desktop app; see [AgentMux Headless](/headless-server/)) | ✅ x86_64; can run as a Windows service (`agentmux service install`) | ✅ Apple Silicon | ✅ x86_64 and arm64 |
| Terminal pane (PTY) | ✅ ConPTY | ✅ posix\_openpt | ✅ posix\_openpt |
| Shell-integration scripts (bash / zsh / fish / pwsh) | ✅ all four | ✅ all four | ✅ bash + zsh + fish (pwsh optional) |
| Native window drag (title-bar + floater header) | ✅ ships | ✅ ships | ✅ ships (patched libcef.so) |
| Floating-pane tear-off / redock | ✅ ships | ✅ ships | ✅ ships (Wayland desktop) |
| Per-window opacity | ✅ ships (`WS_EX_LAYERED` alpha) | ✅ ships (`NSWindow` alpha) | ✅ ships (`_NET_WM_WINDOW_OPACITY` on X11/XWayland; the page fades itself on native Wayland) |
| Native splash screen | ✅ ships | ✅ ships | ✅ ships (X11 window, centered under XWayland too; Wayland fallback when there is no X display; none on Hyprland unless `AGENTMUX_SPLASH=on`) |
| Crashpad reports | ✅ `<data-dir>/cef-cache/Crashpad/` | ✅ same path | ✅ same path |
| Sidecar minidumps | ✅ crash monitor → `%LOCALAPPDATA%\CrashDumps\agentmuxsrv\<instance>\` | ❌ uses macOS crash reporter (`~/Library/Logs/DiagnosticReports/`) | ❌ uses systemd-coredump or apport |
| Portable distribution | ✅ `.7z` (`task package`) | ✅ DMG, notarized | ✅ AppImage (`task package:linux`); also `.deb`, `.rpm` and `.tar.xz` |
| Multi-instance isolation under `~/.agentmux/` | ✅ ships | ✅ same layout | ✅ same layout |
| Version isolation (per-version single-instance domain + version-scoped runtime dirs) | ✅ ships | ✅ ships | ✅ ships |

✅ — supported and tested · 🟡 — partial / in progress · ❌ — not supported

## What's Windows-coupled today

A handful of features are Windows-coupled because they hook directly into Win32:

- **WRR (Window Reality Reconciliation)** — observes windows through `SetWinEventHook` to reconcile against AgentMux's reducer model.
  - Windows-only **by design**: a full macOS/Linux observation layer is not planned — its drift classes are largely Windows-specific defenses, and Wayland exposes no portable per-window event API.
  - The cross-platform safety net is the host's orphan reconciler; the one real gap (crash-orphan detection) is tracked in [#1569](https://github.com/agentmuxai/agentmux/issues/1569), not as a WRR port.
  - `task dev` on macOS/Linux runs without WRR drift detection. See [WRR](/internals/wrr/).
- **Sidecar crash minidumps** — the sidecar's own crash monitor writes to `%LOCALAPPDATA%\CrashDumps\agentmuxsrv\<instance>\` ([Debugging → Sidecar crash dumps](/internals/debugging/#sidecar-crash-dumps)). On macOS the system Crash Reporter writes to `~/Library/Logs/DiagnosticReports/`; on Linux it depends on whether `systemd-coredump` or `apport` is installed.

Pages and admonitions in these docs that are Windows-specific are flagged with a `:::note[Windows-only]` block at the top of the relevant section. If you don't see a flag, assume it works cross-platform.

## What's cross-platform today

The architecture is designed cross-platform from the start:

- The four-process topology ([architecture overview](/internals/architecture/)) doesn't change per OS — same launcher / host / sidecar / renderer split.
- Path resolution ([multi-instance](/multi-instance/)) uses `~/.agentmux/` everywhere; the channel + version sub-dir layout (`channels/<ch>/versions/<v>/`) is identical across OSes.
- Persistence ([SQLite + JSONL](/internals/persistence/)) uses the same files and schemas on every OS.
- Reducer state, sagas, and the frontend slice migration ([reducer stack](/internals/reducer-stack/)) are pure logic with no OS-specific code.
- [MuxAPI](/internals/muxapi/) — every command in the catalog is OS-independent at the wire level.
- **Version isolation** — each release version has its own single-instance domain (the launcher's IPC socket/pipe hash includes the build version).
  - Runtime DBs, CEF cache, host logs, and IPC artifacts are version-scoped under `channels/<channel>/versions/<v>/`.
  - Settings are channel-wide under `channels/<channel>/`, and agent definitions are machine-wide under `shared/agents/definitions/`, so upgrading doesn't reset your agents or settings.

## Per-OS notes

### Windows

- Path separators in commands and config are `\\`; the docs uses `/` for portability — both work in PowerShell and Git Bash.
- Use **PowerShell 7+** or **Git Bash (MSYS2)** for the shell-integration scripts. CMD is not supported.
- The `taskkill` recipes in the [debugging](/internals/debugging/) page expect Windows.
- `%APPDATA%`, `%LOCALAPPDATA%`, `%USERPROFILE%` resolve to the standard Windows paths.

### macOS

- Ships as a notarized `.dmg`. The launcher binary is `Contents/MacOS/AgentMux` inside the app bundle.
- WRR is Windows-only by design — no `NSWindow` observation layer is planned. The cross-platform safety net is the orphan reconciler ([#1569](https://github.com/agentmuxai/agentmux/issues/1569) tracks the remaining crash-orphan gap); see the WRR row in the table above.
- Shell integration: bash, zsh, and fish ship by default. PowerShell support is opt-in.

### Linux

- Ships as an **AppImage** (`task package:linux`) — one self-contained file, no installer. System requirements: glibc 2.35 or newer and FUSE (for the compressed SquashFS mount; pre-installed on most desktop distros — see [Installation → Linux](/installation/#linux) for the `--appimage-extract` fallback if FUSE is absent).
- **Launch flow:** `AppRun` → `linux-apprun.sh` → `agentmux-launcher` (the AppImage entry point). The launcher supervises the sidecar and host as a process group. On first launch the AppImage extracts itself to `~/.local/share/agentmux/extracted/<version>/` for faster subsequent starts.
- **Single-instance IPC:** Unix domain socket at `$XDG_RUNTIME_DIR/agentmux/<hash>.sock` (fallback: `/tmp/agentmux-<uid>/<hash>.sock`). The full reducer + saga coordinator runs on Linux — same feature set as Windows.
- **Display server:** native Wayland when the session sets `WAYLAND_DISPLAY`; otherwise Chromium's X11 default. Set `AGENTMUX_OZONE_PLATFORM=wayland` or `x11` to pin a backend. An X server that does not answer (a dead Xwayland) is left out, so the window starts on Wayland alone.
- **Graphics:** a graphics setup that crashes the window starts without acceleration, remembered until the setup or AgentMux changes (`AGENTMUX_GPU_RETRY=1` tries it once). See [Installation → GPU](/installation/#gpu).
- **Portable install:** the `.tar.xz`, or the install script, adds an app-launcher entry and icons; `agentmux --uninstall` removes them (see [Installation → Portable](/installation/#portable-tarxz)).
- **Window drag:** requires the patched `libcef.so` bundled in all release AppImages (`CefWindow::BeginWindowDrag()` dispatches `xdg_toplevel.move` / `_NET_WM_MOVERESIZE`).
- **Wayland app\_id:** `agentmux`. Desktop file: `agentmux.desktop` (auto-registered by the AppImage on first launch).
- **WRR:** Windows-only by design — no Linux equivalent is planned (Wayland exposes no portable per-window event API); the launcher runs without drift detection, with the orphan reconciler as the safety net.

## Reading the docs across platforms

When you see a recipe like:

```bash
# Windows
muxlog host '\[fe\]'
```

it works the same on macOS and Linux unless an explicit `:::note[Windows-only]` flag says otherwise. Path examples use `~/.agentmux/...` consistently — the env var `AGENTMUX_LOG_DIR` resolves to the right per-instance path regardless of OS.

If a section is genuinely Windows-coupled, you'll see a flag like this:

```
:::note[Windows-only]
This recipe relies on Windows Error Reporting. macOS and Linux equivalents are documented above the table.
:::
```

## Roadmap

Cross-platform parity priority order (subject to change):

1. **Native crash-reporting hookup** — replace the Windows-WER-only path with per-OS native handlers feeding into a unified diagnostics view.

WRR equivalents on macOS/Linux are deliberately **not** on this list — WRR is Windows-only by design, with the orphan reconciler as the cross-platform safety net ([#1569](https://github.com/agentmuxai/agentmux/issues/1569); see [WRR](/internals/wrr/)).

Track progress on [GitHub Discussions](https://github.com/agentmuxai/agentmux/discussions) and the [main agentmux repo](https://github.com/agentmuxai/agentmux).

## See also

- [Architecture overview](/internals/architecture/) — process topology (cross-platform)
- [Multi-instance & dev mode](/multi-instance/) — data layout (cross-platform)
- [WRR](/internals/wrr/) — Windows-only details
- [Debugging](/internals/debugging/) — log + crash-report recipes (mostly cross-platform; Windows-specific paths flagged)
