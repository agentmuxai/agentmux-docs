---
title: "Installation"
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

AgentMux runs on Windows (x64), macOS 13 or newer (Apple Silicon only) and Linux (x86_64 only). There is no Intel Mac build. The desktop app has no Linux ARM build: on Linux ARM, install [AgentMux Headless](/headless-server/#install-on-macos-and-linux) and use it in a browser.

Every release is published on [GitHub Releases](https://github.com/agentmuxai/agentmux/releases), which is the source of truth for downloads.

[All Downloads](https://agentmux.ai/downloads) on agentmux.ai lists every file and install command of the current release for every platform, with each file's size and SHA-256 and how to check it. The download buttons on [agentmux.ai](https://agentmux.ai) link to the same files, plus the Microsoft Store listing for Windows.

AgentMux bundles its own Chromium runtime (CEF), so it doesn't use a system browser engine such as WebKitGTK.

## Downloads

Release files carry the version in their name.

Each file's size and SHA-256, and the command-line installs (the install scripts, the Linux package repositories, and the Store and WinGet commands), are on [All Downloads](https://agentmux.ai/downloads). They change with every release, so they are not repeated here.

| Platform | File |
|---|---|
| Windows | `AgentMux-<version>-x64-setup.exe` (installer) |
| Windows | `agentmux-<version>-x64-portable.7z` (portable) |
| Windows | `AgentMux_<version>_x64.msix` (Store package, see [below](#msix-file)) |
| macOS | `AgentMux_<version>_arm64.dmg` |
| Linux | `AgentMux_<version>_amd64.AppImage` |
| Linux | `AgentMux_<version>_amd64.deb` |
| Linux | `AgentMux-<version>-1.x86_64.rpm` |
| Linux | `AgentMux_<version>_amd64-portable.tar.xz` |

## Windows

Windows 10 or 11, x64.

### Microsoft Store

Install AgentMux from its [Microsoft Store listing](https://apps.microsoft.com/detail/9p9qcxnncrk3). The Store keeps it updated. The Store version can trail the newest release on GitHub for a while.

### Moving off the Microsoft Store build

Most Store installs just update. The exception: a release can name an oldest version it upgrades from (its upgrade floor, which the release's signed manifest carries). AgentMux's **Maintenance** panel says so when your version is older: "This version is older than vX upgrades from".

The Store only installs the latest version, so it can't take you through the older version first, and AgentMux doesn't offer the Store update for that install. A GitHub installer run beside the Store copy wouldn't replace it either.

The Maintenance panel then says what to do and has a **How to move off the Store build** button that opens this section. So you move to the GitHub build first:

1. Quit AgentMux (**Quit AgentMux** in its tray icon's menu).
2. Uninstall the Store copy: **Settings → Apps → Installed apps → AgentMux → Uninstall**. Your settings and agents are kept under `%USERPROFILE%\.agentmux\`, outside the Store package.
3. From [GitHub Releases](https://github.com/agentmuxai/agentmux/releases), download the installer (`AgentMux-<version>-x64-setup.exe`) of the version the panel named, run it, and start AgentMux once.
4. Then install the newest release's installer the same way.

After that this copy is a GitHub install: it doesn't update through the Store, and the panel offers the downloads instead.

### Installer (.exe)

Download `AgentMux-<version>-x64-setup.exe` and run it. It's an Inno Setup installer.

- By default it installs for the current user into `%LOCALAPPDATA%\Programs\AgentMux`, with no administrator prompt.
- It also offers an install for all users, into Program Files, which needs administrator rights.
- It adds a Start menu entry, and a desktop shortcut if you tick that box.
- Each version's program files go in a folder of their own, `runtime\<version>` inside the install folder, so installing never replaces the files of a version that is still running, such as a staging build. The newest older version stays as the way back; the rest are removed, by setup when it finishes and by AgentMux once the new version has run for ten minutes.
- If a program of the version being installed is still running from the install folder, setup names it, says to close it, and offers **Retry** and **Cancel**. **Cancel** stops setup with the install folder untouched. A silent setup waits 20 seconds for it to end, then stops the same way.

The installer, and the programs in the portable build, are signed with AgentMux Corp's certificate, so Windows names AgentMux Corp as the publisher. If SmartScreen still shows "Windows protected your PC", choose **More info**, then **Run anyway**.

### Portable (.7z)

Download `agentmux-<version>-x64-portable.7z`, extract it anywhere and run `agentmux.exe`. Nothing is installed and no administrator rights are needed.

The archive is a `.7z`, not a `.zip`, because it is much smaller. Windows 11 opens `.7z` files itself. On Windows 10, extract it with [7-Zip](https://7-zip.org).

The portable build keeps no data in its own folder. Like the installed app, it stores everything under `%USERPROFILE%\.agentmux\` in the `stable` channel. A portable copy and an installed copy therefore share settings and agents.

Each AgentMux version keeps its own runtime data (databases, logs, browser cache) in a separate folder. See [Multi-instance & dev mode](/multi-instance/) for how instances and channels are kept apart.

### Browser panes on Windows

Browser panes are child windows of the AgentMux window by default. To use overlay panes, as on macOS and Linux, start AgentMux with `AGENTMUX_PANE_BACKEND=views` set (see [Environment variable contract](/internals/env-vars/#agentmux_pane_backend)).

### MSIX file

The `.msix` on the Releases page is the package submitted to the Microsoft Store. It is unsigned (the Store signs it on ingest), so Windows won't install it if you download and open it directly. Use the [Store listing](https://apps.microsoft.com/detail/9p9qcxnncrk3) instead.

Whether AgentMux is in the WinGet catalogue yet, and the command for each way to install it, are on [All Downloads](https://agentmux.ai/downloads).

## macOS (Apple Silicon)

Download `AgentMux_<version>_arm64.dmg`. It requires an Apple Silicon Mac (M1 or later) with macOS 13 or newer.

1. Open the `.dmg`.
2. Drag **AgentMux** onto the **Applications** folder.
3. Launch AgentMux from Applications or Spotlight.

The app is signed with an Apple Developer ID certificate, and the release pipeline submits the DMG to Apple for notarization.

If Apple doesn't accept the submission, the pipeline still publishes the signed DMG without notarization. In that case macOS blocks the first launch: open **System Settings → Privacy & Security** and click **Open Anyway**.

## Linux

Requirements:

- **x86_64.** There is no ARM desktop build; ARM machines run [AgentMux Headless](/headless-server/).
- **glibc 2.35 or newer.** Release builds are compiled on Ubuntu 22.04 (glibc 2.35). Older distributions such as Ubuntu 20.04 and Debian 11 are not supported.
- **An X11 or Wayland desktop.** See [Display server](#display-server).
- **The system's certificates** (the `ca-certificates` package). AgentMux checks https servers against them.
  - Every request to a model, a connected account or an update fails on a machine that has none.
  - The log says to install `ca-certificates`.

The `.deb` and `.rpm` list the system libraries they need and require `ca-certificates`, so your package manager installs them with the package.

The AppImage and the portable `.tar.xz` install no packages, so on a minimal system install `ca-certificates` yourself (`sudo apt install ca-certificates`, `sudo dnf install ca-certificates`).

### AppImage

Download `AgentMux_<version>_amd64.AppImage` from [GitHub Releases](https://github.com/agentmuxai/agentmux/releases), then:

```bash
chmod +x AgentMux_*_amd64.AppImage
./AgentMux_*_amd64.AppImage
```

On first launch the AppImage copies itself to `~/.local/share/agentmux/extracted/<version>/` and restarts from there. Later launches start from that copy.

It keeps the two most recent extracted versions and deletes older ones that aren't running. The first launch also adds AgentMux to your desktop's application menu.

Mounting an AppImage needs FUSE. If your system has no FUSE, extract it and run it without mounting:

```bash
./AgentMux_*_amd64.AppImage --appimage-extract
squashfs-root/AppRun
```

Or use the `.deb`, `.rpm` or `.tar.xz` package, none of which need FUSE.

### .deb (Debian, Ubuntu)

```bash
sudo apt install ./AgentMux_*_amd64.deb
agentmux
```

The package installs AgentMux under `/opt/agentmux`, puts an `agentmux` command on your `PATH` and adds a desktop entry.

### .rpm (Fedora, openSUSE)

```bash
sudo dnf install ./AgentMux-*-1.x86_64.rpm
agentmux
```

The install layout is the same as the `.deb`.

### Portable (.tar.xz)

```bash
tar -xJf AgentMux_*_amd64-portable.tar.xz
./AgentMux/agentmux.sh
```

This needs no install step. It isn't covered by the one-time sandbox fix described below. If your system blocks the sandbox, use the AppImage, `.deb` or `.rpm` instead.

The first start adds AgentMux to your desktop's app launcher (an entry and the icons, in `~/.local/share`) and makes the `agentmux://` links open AgentMux. So you can start it from the launcher, and its dock icon shows the logo.

The icons include a scalable one, so a launcher that draws the icon large stays sharp. Moving the folder or installing a new version writes the entry again for the new place.

### Install script (Linux and macOS)

```bash
curl -fsSL https://agentmux.ai/install.sh | sh
```

The script uses your package manager when it finds one (`apt`, `dnf` or `zypper` on Linux).

Without one, or with `--method download`, it does this instead:

1. Downloads the portable `.tar.xz`.
2. Checks it against the release's signed manifest.
3. Unpacks it into `~/.local/share/agentmux`.
4. Links `~/.local/bin/agentmux` to it, with the app-launcher entry above.

When `~/.local/bin` is not on your `PATH` yet, the script adds it in the startup file of the shell you use, so a new terminal finds `agentmux`:

- for zsh, `~/.zprofile` and `~/.zshrc`
- for bash, the profile file your login shell reads (`~/.bash_profile`, `~/.bash_login` or `~/.profile`) and `~/.bashrc` when it exists
- for fish, `~/.config/fish/conf.d/agentmux.fish`
- for another shell, `~/.profile`

It says which files it changed. The lines sit between `# >>> agentmux PATH >>>` and `# <<< agentmux PATH <<<`: delete them to undo. `--no-modify-path` leaves the startup files alone. Run `install.sh --help` for the other options.

### Uninstall the portable build (Linux)

```bash
agentmux --uninstall
```

(or `./AgentMux/agentmux.sh --uninstall` from the unpacked folder) removes what installing put in your folders:

- the app-launcher entries and icons
- the `agentmux://` link handler and the start-at-login entry, when they are this install's
- `~/.local/bin/agentmux`, when it links to this folder
- the program folder itself, when the install script unpacked it

It keeps your data in `~/.agentmux` and AgentMux's entries in the system keyring. It leaves the `PATH` lines in your shell's startup file.

| Option | What it does |
|---|---|
| `--dry-run` | Lists what it would remove and changes nothing. |
| `--purge` | Also deletes `~/.agentmux` (your agents, workspaces and settings) and the AgentMux entries in the system keyring. It asks you to type `yes` first. |
| `--yes` | Skips that question, for a script. With `--purge` and no terminal, it deletes nothing unless you give `--yes`. |

It refuses while this install is running: quit every window first, and nothing is removed.

`--purge` refuses while any AgentMux of yours is running, installed or a development build, because they all share `~/.agentmux`.

### Display server

When `WAYLAND_DISPLAY` is set, AgentMux runs as a native Wayland client. Otherwise it uses X11.

Window transparency (`window:transparent`) works on native Wayland too and applies live. To force a backend, set `AGENTMUX_OZONE_PLATFORM=wayland` or `AGENTMUX_OZONE_PLATFORM=x11`. The logic is in `crates/cef/src/app/mod.rs` (the Linux Ozone branch).

A Wayland desktop that starts Xwayland itself can have a dead one: the X socket exists and nothing answers. AgentMux asks the X server once at each start, with a deadline of about a second and a half. When it does not answer, AgentMux starts the window on Wayland only instead of waiting for it.

On Hyprland, AgentMux shows no splash screen, because the X11 splash can make Hyprland's Xwayland exit for the rest of the session; `AGENTMUX_SPLASH=on` shows it anyway.

On Hyprland, AgentMux can bring its window to the front only when `misc:focus_on_activate` is `true`. Omarchy sets it by default; plain Hyprland defaults to `false`. On plain Hyprland, add it to your Hyprland config:

```ini
misc {
    focus_on_activate = true
}
```

With a Lua config, use:

```lua
hl.config({ misc = { focus_on_activate = true } })
```

With this setting on, any app may take focus when it asks, so actions that raise the AgentMux window, such as **Switch to existing** or **Open it** on an agent, can bring it to the front.

When the window cannot start and the desktop has no dialog tool (`zenity` or `kdialog`) to say so, AgentMux sends the failure as a desktop notification (through `notify-send`). With neither, it prints it in the terminal.

Desktop notifications on Linux carry the AgentMux icon, so it shows on a first install without restarting your desktop shell.

### GPU

AgentMux uses hardware Vulkan when it's available. Otherwise, before using hardware OpenGL, it starts a short probe to check that the GPU really renders (a render node in `/dev/dri` and a renderer that isn't a software one such as llvmpipe). It falls back to software rendering if not (`crates/cef/src/app/gpu.rs`, `crates/cef/src/app/gl_probe.rs`; the `AGENTMUX_ANGLE` override is read in `crates/cef/src/app/mod.rs`).

This keeps AgentMux from opening an invisible window in a VM or on a GPU without working 3D. To pick Chromium's ANGLE backend yourself, set `AGENTMUX_ANGLE` (for example `AGENTMUX_ANGLE=gl`); it takes priority over the check.

A computer whose graphics driver crashes the window starts without graphics acceleration. When the window process crashes and Chromium's log says the GPU process failed, or it crashes the same way twice, AgentMux starts it again without acceleration at once.

If that window stays up for 30 seconds, AgentMux remembers it for this graphics setup. Later launches start without acceleration from the first window until one of these happens:

- the setup changes (a new AgentMux version or kernel, a different graphics card or driver, a Mesa update)
- 14 days pass

Set `AGENTMUX_GPU_RETRY=1` to ignore that memory for one start and try the GPU again. The status bar's **GFX** item reads `SW` while the window is drawn in software.

A virtual GPU that cannot scan out under Wayland (VMware's SVGA3D) starts in software on a Wayland session, so the window does not crash on its first start. `AGENTMUX_GPU_TIER=hw-gl` forces the hardware path.

### Sandbox blocked by AppArmor (Ubuntu)

AgentMux sandboxes its browser engine with unprivileged user namespaces. Recent Ubuntu releases restrict these through AppArmor, which blocks Chromium-based apps. AgentMux checks for this before starting the browser engine.

If it's blocked, a dialog offers three choices for an install the exception covers (the AppImage, including its extracted copy under `~/.local/share/agentmux/extracted/`, and the `.deb`/`.rpm` install under `/opt/agentmux/`):

- **Fix it now (one-time, needs your password):** installs a narrow AppArmor exception at `/etc/apparmor.d/agentmux-userns` through `pkexec`, then relaunches. The exception grants only the `userns` rule to AgentMux's own browser binary. It covers the AppImage (current and future versions) and the `.deb`/`.rpm` install path.
- **Continue without sandbox this time:** runs this session unsandboxed. The window title shows "— Sandbox Disabled".
- **Cancel:** exits.

For any other build, such as the portable tarball, a development build or a home folder that isn't `/home/<user>`, the exception can't cover it. The dialog then offers only **Continue without sandbox this time** and **Cancel**.

The dialog needs `zenity` or `kdialog`. Without either, AgentMux prints the explanation to the terminal and exits. You can run one session without the sandbox by setting `AGENTMUX_UNSAFE_NOSANDBOX=1`. See `crates/cef/src/linux_sandbox.rs` (`build_apparmor_profile`) for the exact profile.

## First launch

The first window opens a starter layout of three panes:

- **Agent** (left): the agent picker, where you create or relaunch agents. A new install first asks there which AI you use, then opens your foreman. See [First agent setup](/first-agent/).
- **Sysinfo** (top right): live system metrics.
- **Fleet** (bottom right): a live tree of your agent panes, with their subagents, todos and running tools.

New windows start with the same layout (`crates/srv-core/src/backend/wcore/mod.rs`, `default_three_pane_tree`). A new tab opens with a [start screen](/window/#a-new-tab) instead; with that screen turned off, it has these three panes (`frontend/app/tab/tab-presets.ts`, `DEFAULT_TAB_PRESET`).

Your windows make up **Default Workspace**, which AgentMux saves as you work and reopens at the next launch. See [Workspaces](/workspaces/).

The **widget bar** at the top right opens panes. By default it pins **Agent**, **Fleet**, **Mind**, **Connectors**, **Files**, **Browser**, **Settings** and **Help**, in that order (`crates/srv-core/src/config/widgets.json`).

The rest are under **more**: Kanban, Terminal, Editor, Messengers, Sysinfo, Drone, Vault, Toolchain, Tower, Audit and Atlas.

Right-click a widget to pin it to the bar or unpin it. As the title bar gets narrower, the bar first drops its labels and then moves widgets that no longer fit under **more**.

![The top bar: the AgentMux logo menu, a window tab, the widget bar (Agent, Fleet, Mind, Connectors, Files, Browser, Settings, Help and more) and the window buttons](../../assets/screenshots/chrome/chrome-top-bar.png)

The **AgentMux logo menu** has these items (`frontend/app/window/logo-menu-state.ts`):

- New Tab
- New Window
- Theme
- Opacity
- Workspaces (**New Workspace…**, **Open Workspace**, **Rename workspace…**, **Delete workspace…**; see [Workspaces](/workspaces/))
- Command Palette
- DevTools (only while Dev mode is on, `app:devmode`, off by default in an installed app)
- Online Docs
- Exit

Settings, Connectors, Mind and Toolchain open from the widget bar and the command palette.

![The AgentMux logo menu open: New Tab, New Window, Theme, Opacity, Workspaces, Command Palette, DevTools, Online Docs and Exit](../../assets/screenshots/chrome/chrome-logo-menu.png)

Agents need their CLI tools, and most of those need Node.js and npm. The Toolchain pane (the widget bar's **more** → **Toolchain**, or **Open Toolchain** in the command palette) shows what AgentMux can find, each with its version, path and status:

- Node.js, npm, Git and Python
- the optional Docker and uv
- every agent CLI

For a missing Git, Node.js, npm or Python it offers **or install it now**. That installs through winget on Windows or Homebrew on macOS (if you have them), or through your distribution's package manager on Linux (for example apt-get, dnf, pacman or zypper, elevated through `pkexec`).

Before anything runs, AgentMux opens an **Install** window of its own that shows the exact command, and says when it will ask for your permission or password. Nothing is installed until you choose **Install**; with no answer, or if you choose **Cancel**, nothing runs. An agent can't answer for you.

The same option appears in the prompt AgentMux shows when you pick an agent whose required tools are missing.

A **Local models** section, between the core tools and the agent CLIs, looks for tools for running models on your own machine: Ollama, llama.cpp, LM Studio and llmfit. Each row shows the version and path it found, or "Not installed (optional)", with an install command to copy and a link. There is no one-click install for these (`frontend/app/store/toolchain-catalog.ts`, `LOCAL_MODEL_TOOLS`).

OpenCode is listed with the other agent CLIs, with the version AgentMux was tested with, and you can launch it from the agent picker. See [Harnesses and providers](/first-agent/#harnesses-and-providers).

### System tray

AgentMux shows an icon in the system tray (the menu bar on macOS) while it runs. **Closing the last window quits AgentMux**, unless you've turned on **Keep running after all windows are closed**. The icon's menu has, below any notification items:

- **New Window** (**Start AgentMux** if the app isn't running).
- **Start at login**, a check item (see below).
- **Quit AgentMux**, which shuts AgentMux down completely.

On Windows and Linux, left-clicking the icon opens the oldest pane that needs you, or a new window; on macOS it opens the menu. On Windows 11 a new tray icon starts in the overflow (^) area; drag it onto the taskbar to keep it visible.

The switches are in **Settings → Notifications & Tray**, under **System tray** (`crates/launcher/src/background_config.rs`, `crates/launcher/src/tray/`):

| Setting | Key | Default | Applies |
|---|---|---|---|
| **Show icon in the system tray** | `app:showtray` | On | At the next launch |
| **Keep running after all windows are closed** | `app:runinbackground` | Off | At the next launch. Turning it on also shows the tray icon, since the icon's menu is then the only way to quit. |
| **Start at login** | `app:startatlogin` | Off | Immediately. The same switch is in the tray icon's menu. |

**Start at login** starts AgentMux in the tray when you log in, without opening a window; click the tray icon or choose **New Window** to open one. An AgentMux started this way keeps running after you close its windows, whatever **Keep running after all windows are closed** says. If AgentMux is already running when you log in, the login start does nothing (`crates/launcher/src/start_at_login.rs`).

On Linux the icon needs a StatusNotifier host; GNOME needs the "AppIndicator and KStatusNotifierItem Support" extension, which Ubuntu ships. If the tray can't start, closing the last window always quits AgentMux, and a login start opens a normal window instead of staying hidden.

## AgentMux Headless (no desktop app)

On a machine with no screen, or where agents should run with no window open, install AgentMux Headless instead: AgentMux without the desktop app, whose window is a browser on the machine's own address. It is for Windows (x64), macOS (Apple Silicon) and Linux, installs for you only, and is managed with the `agentmux` command (`setup`, `doctor`, `start`, `open` and more). See [AgentMux Headless](/headless-server/).

## Updating

AgentMux checks for updates in the background and downloads a newer release when it finds one; the status bar then offers **Restart to update**.

You can also click the version in the status bar to open the instance panel and choose **Check for update**. With the background steps off (`update:auto`, `update:autodownload`), **Download** then fetches the file for your install.

Either way the file is checked against the release's signed manifest (see [Update model](/security/update-model/#signed-releases)). **Upgrade & restart** waits for your agents to finish their turns, installs it and starts AgentMux again. Your tabs come back and your agents resume. See [Window → Maintenance and updating](/window/#maintenance-and-updating) for the buttons and what each one does.

**Going back to 0.60.96 after updating to 0.60.97 isn't supported:** the Kanban and the Vault don't open there until you install 0.60.97 again. Your data is kept.

On a Windows installer install, **Upgrade & restart** hands the update to a hidden installer script that waits for AgentMux to exit, verifies and runs the installer, checks the new files and launcher, and starts AgentMux again only when the install is complete. The script shows no dialog and waits for no click. While it runs, an "Updating to v*x.y.z*" window stands in for AgentMux. If the install fails or is incomplete, that window says "Could not update to v*x.y.z*" for a few seconds, and the script starts the version you had when its files are still in place.

The next start of AgentMux then shows the failure as a notice, **AgentMux did not update**, in the update chip's panel and in the [version panel](#the-version-panel), with the reason:

- When your old version is running again, it reads "AgentMux could not update to v*x.y.z*. You are still on v*a.b.c*." with **Try again**, which is offered again a minute after the failed try and looks the release up afresh, and **Dismiss**. If another AgentMux was still running from the install folder, the reason says so: close it, then try again.
- When nothing could be started, it reads "AgentMux was not updated to v*x.y.z*." with **Download the installer** and **Dismiss**.

The notice stays until you dismiss it or an upgrade to that version, or a newer one, has worked. When the installed files are incomplete and nothing can start, AgentMux shows an **AgentMux — install incomplete** notice and does not open a window. See [Window → Maintenance and updating](/window/#maintenance-and-updating).

### The version panel

The instance panel that opens from the version also tells you about this install, in plain words:

| Row | What it says |
|---|---|
| **Build** | The build's own label, only when it says more than the version (a local build) |
| **Installed as** | How AgentMux was installed: Windows, installer; Windows, portable; Windows, Microsoft Store; macOS app; Linux, AppImage; Linux, portable; or Linux, package manager. A [Headless](/headless-server/) server shows its kind as it is written, in lower case: `headless-user` (made by the install command, in your own folders), `headless-service` (the Windows service), `container` or `headless-other` (a package, or a build that is not in the install command's folder) |
| **Updates** | What the last update check found: "Up to date", "v*x.y.z* is available", "A local build; latest release v*x.y.z*", "Not checked yet" or "Unknown". For a Microsoft Store install it says what the Store itself answered, such as "The Microsoft Store has no newer version". On a server that AgentMux Cloud updates, a newer release reads "Updated by AgentMux Cloud: restart your workspace to get the newest" |
| **Last check** | When that check answered, in UTC; left out for a Microsoft Store install, whose line says when it asked |
| **Update checks** | **Automatic**, or **Only when asked** (`update:auto`) |
| **Update download** | **Automatic**, or **Only when asked** (`update:autodownload`) |
| **Data folder** | Where this install keeps its data, shown only for the machine that runs the page |

**Copy details** copies every row as plain text under the heading "AgentMux details", one line per row, for a bug report. It holds no token, key or account.

AgentMux can install the update itself for:

- the Windows installer and portable builds;
- the AppImage and the Linux portable `.tar.xz`;
- a `.deb` or `.rpm`, which asks for your password through your desktop's own prompt;
- the macOS app, when it sits in a folder you can write to (not on the mounted `.dmg`).

Any other install opens the release page instead, and you install it yourself.

If a `.deb` or `.rpm` upgrade doesn't finish, the panel says why and the old version starts again. After one that does finish, if the new version can't be kept running, AgentMux offers to go back to the version before it. The offer lasts 7 days; it asks for your password and installs the previous release.

The Microsoft Store build shows **Update in the Store** instead, which asks the Store to download and install the update. When it can't, it opens the Store page.

You can still download a release and install it by hand. Quit the old version first: close its windows. If you turned on **Keep running after all windows are closed** or it was started at login, use **Quit AgentMux** in its tray icon's menu instead (see [System tray](#system-tray)).

Your settings and agents carry over, because every release build uses the same `stable` channel. See [Update model](/security/update-model/).

When another version of AgentMux is still running as the new one starts, the new one may ask you to close it first: see [Two versions and the shared folder](/multi-instance/#two-versions-and-the-shared-folder).

If AgentMux's background service stops unexpectedly, AgentMux starts it again and reopens your windows. If it keeps stopping (more than 3 times within 2 minutes), AgentMux gives up and closes.

When AgentMux restarts its window after the window stopped unexpectedly, a notice says so. If that happens again, the notice shows once with a count, such as "(3 times)", instead of once for each time. A restart notice you have not read is closed at the next start after a day.

## Next Steps

- [Quickstart](/quickstart/): your first agent in a few minutes
- [First agent setup](/first-agent/): connect your first AI agent
- [Configuration](/config/): customize your settings
