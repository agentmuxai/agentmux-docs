---
title: "Update model"
description: "How AgentMux checks for and installs updates, how releases are published and signed, and how agent CLIs and tools get installed."
---

AgentMux checks GitHub for a newer version of itself in the background, downloads and verifies it, and installs it only when you restart. This page covers how an update happens, how releases reach you, what is and isn't signed on each platform, and how agent CLIs and helper tools are installed, which is a separate flow. Two settings turn the background steps off (below).

## How an update happens

- **A check is a request to GitHub for the latest release.** By default AgentMux makes one a minute after it starts and then about every six hours (a failed check waits 15 minutes, doubling up to a day). You can also choose **Check for update** in the instance panel, or an agent can ask through the `App` tool (`version` or `upgrade`); the manual and agent checks run at most every 30 seconds between them. A `task dev` build, a headless server and an install started with `AGENTMUX_NO_AUTO_UPDATE` never check by themselves.
- **The download is background by default, and installing is not.** When a check finds a newer release, AgentMux fetches the release file for your install from `github.com`, checks it (below) and unpacks it. Nothing is installed until you choose to: **Restart to update** (the status bar chip, or the tray) or **Upgrade & restart** (the instance panel) installs it once your agents have finished their turns. See [Window → Maintenance and updating](/window/#maintenance-and-updating).
- **You can turn the background steps off.** `update:auto` (default `true`) is the background check; with it off, AgentMux asks GitHub only when you or an agent does. `update:autodownload` (default `true`) is the background download; with it off, a found release waits for you to choose **Download**. Both are in the [settings.json reference](/settings-json-reference/).
- **An agent can ask, not do.** `App` `upgrade` goes to the [super agent](/security/trust-model/#sensitive-operations) as a sensitive request, and you can veto its 2-minute countdown. The only release it can install is the one AgentMux found itself: an agent can't name a file or a URL.
- **Which installs update themselves.** The Windows installer and portable builds, the AppImage, the Linux portable `.tar.xz`, a `.deb` or `.rpm` (through its install helper, which asks for your password through your desktop's own prompt) and a macOS app in a folder you can write to. Any other install opens the release page, and you install it yourself. A build run from source never upgrades.
- **Microsoft Store** installs are updated by the Store. The panel's **Update in the Store** button asks the Store to do it.

Consequences: nothing can run new code from AgentMux's updater without your restart, and nothing is installed over your agents' running turns. Security fixes reach you through the same path: the next background check finds the release, and you restart into it. To hear about releases yourself, watch the GitHub releases feed: `https://github.com/agentmuxai/agentmux/releases.atom`.

## How releases are published

Releases are built by the `release.yml` workflow in the AgentMux repository and published on [GitHub Releases](https://github.com/agentmuxai/agentmux/releases). [agentmux.ai](https://agentmux.ai/#download) serves the same files.

| Platform | Files | Architecture |
|---|---|---|
| Windows | Installer (`AgentMux-<version>-x64-setup.exe`), portable `.7z`, MSIX | x64 only |
| macOS | `AgentMux_<version>_arm64.dmg` | Apple Silicon only |
| Linux | AppImage, `.deb`, `.rpm`, portable `.tar.xz` | x86_64 only |

The Windows installer is built with **Inno Setup** (`packaging/windows/agentmux.iss`). By default it installs for the current user, into `%LOCALAPPDATA%\Programs\AgentMux`, without an administrator prompt; its first dialog lets you install for all users instead. It adds a Start-menu shortcut and, if you tick the box, a desktop shortcut. It creates no firewall rules, services or scheduled tasks.

Start-at-login is a separate, opt-in setting in the app. On Windows it creates a scheduled task named `AgentMux`. The uninstaller doesn't remove that task; turn the setting off before uninstalling, or remove it with `schtasks /Delete /TN "AgentMux" /F`.

## Code signing, per platform

| File | Signed? |
|---|---|
| Windows installer and portable `.7z` | **No.** Neither the installer nor the executables are Authenticode-signed, so Windows SmartScreen may warn. |
| Windows MSIX on GitHub Releases | **No**, so Windows won't install it directly. The Microsoft Store signs the copy it distributes. |
| macOS DMG | **Yes**, with a Developer ID certificate and the hardened runtime. Notarization is attempted on every build. If Apple doesn't accept it, the build logs a warning and still ships a signed but un-notarized DMG. |
| Linux AppImage, `.deb`, `.rpm`, `.tar.xz` | **No.** No GPG signatures on the files. |

## Signed releases

The installers above are not signed on Windows and Linux, but the releases are. Each release from v0.60.4 publishes a signed manifest next to its files: `AgentMux-<version>-manifest.json` lists every file's name, size and SHA-256, `AgentMux-<version>-envelope.json` binds it to that release, and `AgentMux-<version>-envelope.json.sig` signs the envelope.

- **AgentMux checks it before it downloads.** The app has the matching public key built in. It downloads an update only if the manifest verifies against that key and agrees with the file. The `.deb` and `.rpm` install helper makes the same check before it installs.
- **It refuses with a message.** A release that wasn't signed ("vX.Y.Z wasn't signed, so AgentMux won't download it itself. Get it from the release page."), a signature that doesn't match ("The signature on vX.Y.Z doesn't match, so AgentMux won't download it. Don't install it; tell the AgentMux team."), a manifest that doesn't list the file for your install ("vX.Y.Z has no file for this kind of install."), and a manifest it couldn't fetch.
- **The manifest also carries the release's upgrade floor**, the oldest version that may upgrade straight to it. AgentMux reads it from the verified manifest, never from the release notes, for the check and for the download, and uses the higher of that floor and the one built into the running app. An install older than the floor is told which version to install first, and the download refuses with the same reason. The `.deb` and `.rpm` install helper holds the release to the floor itself.
- **The file is also checked against the SHA-256 GitHub lists for it.**
- **Releases before v0.60.4 have no manifest.** AgentMux still downloads those, on that checksum alone.
- **A file you download yourself is not checked by AgentMux.** The manifest lists each file's SHA-256, so you can compare it with the file's. On macOS you can also check the signature and notarization:

```bash
codesign --verify --deep --strict /Applications/AgentMux.app
spctl --assess --type execute -vv /Applications/AgentMux.app
xcrun stapler validate ~/Downloads/AgentMux_<version>_arm64.dmg
```

`stapler validate` fails for a DMG that shipped without notarization.

## Agent CLIs

AgentMux installs a harness's CLI in one of two ways, depending on where the vendor publishes it.

### npm harnesses

When you launch an agent whose CLI isn't installed, or install it from the Toolchain pane, AgentMux runs npm (`crates/srv/src/server/cli_handlers.rs`, `crates/srv/src/server/install_handlers.rs`):

```
npm install --prefix ~/.agentmux/shared/cli/<provider>/<pinned version> <package>@<pinned version>
```

Every AgentMux version and channel on the machine shares that folder.

| Provider | npm package | Pinned version |
|---|---|---|
| Claude Code | `@anthropic-ai/claude-code` | 2.1.321 |
| Codex | `@openai/codex` | 0.154.0 |
| Gemini | `@google/gemini-cli` | 0.71.1 |
| Qwen Code | `@qwen-code/qwen-code` | 0.28.4 |
| OpenClaw | `openclaw` | 2026.11.10 |
| Pi | `pi-acp`, with `@earendil-works/pi-coding-agent` | 0.0.35, with 1.0.4 |
| Mux Code | `@agentmuxai/muxcode` | 0.8.0 |
| Copilot | `@github/copilot` | 1.0.115 |
| Kilo Code CLI | `@kilocode/cli` | 7.8.32 |
| Cline CLI | `cline` | 3.0.75 |
| OpenCode | `opencode-ai` | 1.19.6 |
| DeepSeek Harness | `@deepseek-ai/dsh` | 0.2.2-rc.5 (a prerelease) |
| Crush | `@charmland/crush` | 0.102.0 |

The pins are in one file per harness under `crates/srv-core/src/backend/providers/` and change with AgentMux releases.

What this does and doesn't guarantee:

- Only the top-level package version is pinned. Its dependencies resolve fresh at install time; there is no lockfile.
- **AgentMux checks no hash.** Integrity is whatever npm provides: TLS to the registry and the registry's own integrity metadata. AgentMux installs from the public registry, `https://registry.npmjs.org/`, with empty user and global npm configuration, so your own `.npmrc` and any mirror it names are ignored.
- Packages' install scripts run. AgentMux removes its own `AGENTMUX_*` variables from their environment. Some packages download their native binary in that step: Crush's fetches it from GitHub releases.
- Node.js is not bundled. If npm is missing, AgentMux points you to nodejs.org, or offers a one-click install through winget (`OpenJS.NodeJS.LTS`), Homebrew, or your Linux package manager via `pkexec`. Those package managers do their own verification.
- Kilo Code CLI, Cline CLI and OpenCode can update themselves. AgentMux turns that off when it launches them, so the pinned version is the one that runs.

The Toolchain pane also asks the npm registry for each npm CLI's latest version, to show whether yours is behind. It only displays the result; nothing is installed.

### Harnesses that aren't on npm

Five harnesses aren't on npm: Kimi Code CLI, goose, Grok Build, Aider and Muse Code. AgentMux installs each one itself, into the same `~/.agentmux/shared/cli/<provider>/<pinned version>` folder, and never runs a vendor's installer script. goose, Grok Build and Muse Code are downloaded as the pinned release file straight from the vendor's address, checked against a SHA-256 built into AgentMux, and unpacked; a file that doesn't match is not installed. Aider and Kimi Code CLI are installed into a private Python environment with a pinned copy of `uv` (a release downloaded from `github.com/astral-sh/uv` and checked the same way), and every package in that environment is checked against a SHA-256 built into AgentMux.

| Provider | Published as | Pinned version |
|---|---|---|
| Kimi Code CLI | PyPI `kimi-cli`, installed with `uv` | 1.52.0 |
| goose | GitHub releases of `aaif-goose/goose` | 1.60.2 |
| Grok Build | xAI's release of `grok` | 1.0.92 |
| Aider | PyPI `aider-chat`, installed with `uv` | 0.86.2 |
| Muse Code | Meta's release of `muse` | 1.4.14-R7309.1 |

AgentMux runs its own copy at the pinned version, never one you installed yourself, unless you switch on **Use the CLI on my PATH** for that CLI in the Toolchain pane. It turns off self-update where the CLI allows it, so the pinned version doesn't change under a running agent: Grok Build gets `GROK_DISABLE_AUTOUPDATER=1`, Muse Code `MUSE_NO_AUTO_UPDATE=1`, and Aider `--no-check-update`. On Windows, AgentMux runs Muse Code's native binary rather than its launcher, which would otherwise update itself.

AgentMux's maintainers track every pin against its upstream releases on npm, PyPI, GitHub releases or the vendor's release channel, and raise it in a later AgentMux release. The app itself asks only npm, for the Toolchain pane.

## Tool catalog

The tool catalog (`crates/srv-core/src/config/tool-catalog.json`) holds jq 1.8.2 and ripgrep 15.2.0. Both ship bundled with AgentMux, and both can be reinstalled from their GitHub release URLs. Each download is checked against the SHA-256 in the catalog, and a mismatch aborts the install (`crates/srv-core/src/backend/tool_store.rs`). The catalog is part of the app; it is not fetched at runtime.

## Default MCP servers

AgentMux's default MCP server catalog (git, fetch, sequential-thinking, memory, playwright, context7) starts its servers with `uvx` and `npx` without pinned versions (`crates/srv-core/src/config/starter-mcp-servers.json`). Those packages are downloaded from PyPI or npm, at their current versions, when an agent starts them. If that matters to you, remove them or replace them with pinned versions.

## Offline and managed deployment

- To run offline, install AgentMux and the agent CLIs you need while connected. The five harnesses that aren't on npm need their vendor's download sites, and PyPI for Aider and Kimi Code CLI. See [Data sovereignty](/security/data-sovereignty/#offline-and-air-gapped-use).
- For managed fleets, distribute the installer or packages through your own software-delivery tooling (Intune, Jamf, Ansible and the like). The Windows installer's per-user default fits unprivileged deployment.

## What we don't promise

- **No silent installs.** A fix ships as a release; AgentMux can find and download it in the background, but you restart into it on your own schedule.
- **No staged rollouts** and **no telemetry-driven rollback.** Everyone who downloads a version gets the same files, and we learn about breakage only when you report it on GitHub Issues.

---

**Source-of-truth references**:
- `crates/srv-core/src/backend/update/check.rs`, `crates/srv-core/src/backend/update/auto.rs`, `crates/srv-core/src/backend/update/download.rs`, `crates/srv-core/src/backend/update/install.rs` — checking, downloading and installing an update
- `crates/common/src/update_manifest.rs`, `crates/srv-core/src/backend/update/signature.rs` — the signed manifest
- `.github/workflows/release.yml`, `.github/workflows/build-windows.yml`, `.github/workflows/build-macos.yml`, `scripts/package-macos.sh` — builds, signing, notarization
- `packaging/windows/agentmux.iss` — Windows installer
- `crates/launcher/src/autostart/mod.rs` — start-at-login
- `crates/srv-core/src/backend/providers/`, `crates/srv-core/src/backend/cli_install.rs`, `crates/srv/src/server/cli_handlers.rs`, `crates/srv/src/server/install_handlers.rs` — agent CLI installs, pins and the install folders the vendors' installers use
- `crates/srv/src/server/system_install_handlers.rs` — one-click Node.js, Git and Python installs
- `crates/srv-core/src/backend/tool_store.rs`, `crates/srv-core/src/config/tool-catalog.json` — SHA-256-checked tool downloads
