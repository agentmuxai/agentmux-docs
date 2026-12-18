---
title: "Update model"
description: "How AgentMux checks for and installs updates, how releases are published and signed, and how agent CLIs and tools get installed."
---

AgentMux checks GitHub for a newer version of itself in the background, downloads and verifies it, and installs it only when you restart.

This page covers how an update happens, how releases reach you, and what is and isn't signed on each platform. It also covers how agent CLIs and helper tools are installed, which is a separate flow. Two settings turn the background steps off (below).

## How an update happens

### Checks and downloads

- **A check is a request to GitHub for the latest release.** By default AgentMux makes one a minute after it starts and then about every six hours (a failed check waits 15 minutes, doubling up to a day).
  - You can also choose **Check for update** in the instance panel, or an agent can ask through the `App` tool (`version` or `upgrade`). The manual and agent checks run at most every 30 seconds between them.
  - A `task dev` build and an install started with `AGENTMUX_NO_AUTO_UPDATE` never check by themselves.
  - A headless server checks like the desktop app and upgrades only when you ask (see [Headless: Update](/headless-server/#update)).
- **The download is background by default, and installing is not.** When a check finds a newer release, AgentMux fetches the release file for your install from `github.com`, checks it (below) and unpacks it.
  - Nothing is installed until you choose to.
  - **Restart to update** (the status bar chip, or the tray) or **Upgrade & restart** (the instance panel) installs it once your agents have finished their turns.
  - See [Window → Maintenance and updating](/window/#maintenance-and-updating).
- **You can turn the background steps off.** Both settings are in the [settings.json reference](/settings-json-reference/).
  - `update:auto` (default `true`) is the background check. With it off, AgentMux asks GitHub only when you or an agent does.
  - `update:autodownload` (default `true`) is the background download. With it off, a found release waits for you to choose **Download**.

### What agents can do

- **An agent can ask, not do.** `App` `upgrade` goes to the [super agent](/security/trust-model/#sensitive-operations) as a sensitive request, and you can veto its 2-minute countdown. The only release it can install is the one AgentMux found itself: an agent can't name a file or a URL.

### Which installs update themselves

- **Which installs update themselves.** These do:
  - The Windows installer and portable builds.
  - The AppImage and the Linux portable `.tar.xz`.
  - A `.deb` or `.rpm`, through its install helper, which asks for your password through your desktop's own prompt.
  - A macOS app in a folder you can write to.

  Any other install opens the release page, and you install it yourself. A build run from source never upgrades.
- **Microsoft Store** installs are updated by the Store. The panel's **Update in the Store** button asks the Store to do it.

### What this means

Nothing can run new code from AgentMux's updater without your restart, and nothing is installed over your agents' running turns.

Security fixes reach you through the same path: the next background check finds the release, and you restart into it. To hear about releases yourself, watch the GitHub releases feed: `https://github.com/agentmuxai/agentmux/releases.atom`.

## How releases are published

Releases are built by the `release.yml` workflow in the AgentMux repository and published on [GitHub Releases](https://github.com/agentmuxai/agentmux/releases). [agentmux.ai](https://agentmux.ai/#download) serves the same files.

| Platform | Files | Architecture |
|---|---|---|
| Windows | Installer (`AgentMux-<version>-x64-setup.exe`), portable `.7z`, MSIX | x64 only |
| macOS | `AgentMux_<version>_arm64.dmg` | Apple Silicon only |
| Linux | AppImage, `.deb`, `.rpm`, portable `.tar.xz` | x86_64 only |

The Windows installer is built with **Inno Setup** (`packaging/windows/agentmux.iss`). By default it installs for the current user, into `%LOCALAPPDATA%\Programs\AgentMux`, without an administrator prompt; its first dialog lets you install for all users instead. It adds a Start-menu shortcut and, if you tick the box, a desktop shortcut. It creates no firewall rules, services or scheduled tasks.

An upgrade copies the new frontend to `runtime\frontend.next` beside the current one and swaps it into `runtime\frontend` only after the copy is complete, so an upgrade that stops early leaves the previous `index.html` and its assets usable. If the swap fails, setup puts the previous frontend back when it can and exits non-zero, so a silent upgrade reports the failure. If an earlier setup stopped between moving the old frontend aside and putting the new one in place, the next setup restores it before doing anything else. A packaged install started without its frontend refuses to start and shows an **AgentMux — install incomplete** notice naming the missing file and the installer to run again; see [Maintenance and updating](/window/#maintenance-and-updating) for the Windows upgrade hand-off, setup log and result file.

Start-at-login is a separate, opt-in setting in the app. On Windows it creates a scheduled task named `AgentMux`. The uninstaller doesn't remove that task; turn the setting off before uninstalling, or remove it with `schtasks /Delete /TN "AgentMux" /F`.

## Code signing, per platform

| File | Signed? |
|---|---|
| Windows installer and portable `.7z` | **Yes.** The program files in both are signed with AgentMux Corp's certificate. |
| Windows MSIX on GitHub Releases | **No**, so Windows won't install it directly. The Microsoft Store signs the copy it distributes. |
| macOS DMG | **Yes**, with a Developer ID certificate and the hardened runtime. Notarization is attempted on every build. If Apple doesn't accept it, the build logs a warning and still ships a signed but un-notarized DMG. |
| Linux AppImage, `.deb`, `.rpm`, `.tar.xz` | **No.** No GPG signatures on the files. |
| AgentMux Headless package | **Yes** on Windows (the `.zip`'s programs, with the same certificate) and on macOS (Developer ID, notarized). A Windows service installs or updates only from a package whose programs are signed by AgentMux Corp. |

## Signed releases

The Linux files above are not signed, but the releases are. Each release from v0.60.4 publishes a signed manifest next to its files: `AgentMux-<version>-manifest.json` lists every file's name, size and SHA-256, `AgentMux-<version>-envelope.json` binds it to that release, and `AgentMux-<version>-envelope.json.sig` signs the envelope.

- **AgentMux checks it before it downloads.** The app has the matching public key built in.
  - It downloads an update only if the manifest verifies against that key and agrees with the file.
  - The `.deb` and `.rpm` install helper makes the same check before it installs.
- **It refuses with a message.** It does so for:
  - A release that wasn't signed ("vX.Y.Z wasn't signed, so AgentMux won't download it itself. Get it from the release page.").
  - A signature that doesn't match ("The signature on vX.Y.Z doesn't match, so AgentMux won't download it. Don't install it; tell the AgentMux team.").
  - A manifest that doesn't list the file for your install ("vX.Y.Z has no file for this kind of install.").
  - A manifest it couldn't fetch.
- **The manifest also carries the release's upgrade floor**, the oldest version that may upgrade straight to it.
  - AgentMux reads it from the verified manifest, never from the release notes, for the check and for the download. It uses the higher of that floor and the one built into the running app.
  - An install older than the floor is told which version to install first, and the download refuses with the same reason.
  - The `.deb` and `.rpm` install helper holds the release to the floor itself.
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
| Claude Code | `@anthropic-ai/claude-code` | 2.1.337 |
| Codex | `@openai/codex` | 0.154.0 |
| Gemini | `@google/gemini-cli` | 0.73.0 |
| Pi | `pi-acp`, with `@earendil-works/pi-coding-agent` | 0.0.36, with 1.10.0 |
| Copilot | `@github/copilot` | 1.0.122 |
| OpenCode | `opencode-ai` | 1.19.6 |
| DeepSeek Harness | `@deepseek-ai/dsh` | 0.2.2-rc.5 (a prerelease) |

The pins are in one file per harness under `crates/srv-core/src/backend/providers/` and change with AgentMux releases.

What this does and doesn't guarantee:

- Only the top-level package version is pinned. Its dependencies resolve fresh at install time; there is no lockfile.
- **AgentMux checks no hash.** Integrity is whatever npm provides: TLS to the registry and the registry's own integrity metadata. AgentMux installs from the public registry, `https://registry.npmjs.org/`, with empty user and global npm configuration, so your own `.npmrc` and any mirror it names are ignored.
- Packages' install scripts run. AgentMux removes its own `AGENTMUX_*` variables from their environment.
- Node.js is not bundled. If npm is missing, AgentMux points you to nodejs.org, or offers a one-click install through winget (`OpenJS.NodeJS.LTS`), Homebrew, or your Linux package manager via `pkexec`. Those package managers do their own verification.
- OpenCode and GitHub Copilot CLI can update themselves. AgentMux turns that off when it launches them, so the pinned version is the one that runs.

The Toolchain pane also asks the npm registry for each npm CLI's latest version, to show whether yours is behind. It only displays the result; nothing is installed.

### Harnesses that aren't on npm

Three harnesses aren't on npm: Grok Build, Muse Code and Hermes Agent. AgentMux installs each one itself, into the same `~/.agentmux/shared/cli/<provider>/<pinned version>` folder, and never runs a vendor's installer script. Grok Build and Muse Code are downloaded as the pinned release file straight from the vendor's address, checked against a SHA-256 built into AgentMux, and unpacked; a file that doesn't match is not installed.

Hermes Agent is a Python program. AgentMux downloads a pinned `uv` (checked against a SHA-256 built into AgentMux), which fetches a private Python and installs the wheels of a lock file built into AgentMux, each checked against its hash, with no source builds; a file that doesn't match is not installed.

| Provider | Published as | Pinned version |
|---|---|---|
| Grok Build | xAI's release of `grok` | 1.0.112 |
| Muse Code | Meta's release of `muse` | 1.4.14-R7309.1 |
| Hermes Agent | PyPI `hermes-agent`, with its hash-locked dependencies | 0.19.0 |

AgentMux runs its own copy at the pinned version, never one you installed yourself, unless you switch on **Use my own installed harness** for that harness in the Toolchain pane.

It turns off self-update where the CLI allows it, so the pinned version doesn't change under a running agent: Grok Build gets `GROK_DISABLE_AUTOUPDATER=1` and Muse Code `MUSE_NO_AUTO_UPDATE=1`. Hermes Agent runs with `HERMES_DISABLE_LAZY_INSTALLS=1`, so it installs nothing while it runs.

On Windows, AgentMux runs Muse Code's native binary rather than its launcher, which would otherwise update itself.

AgentMux's maintainers track every pin against its upstream releases on npm, GitHub releases or the vendor's release channel, and raise it in a later AgentMux release. The app itself asks only npm, for the Toolchain pane.

## Tool catalog

The tool catalog (`crates/srv-core/src/config/tool-catalog.json`) holds jq 1.8.2 and ripgrep 16.0.0. Both ship bundled with AgentMux, and both can be reinstalled from their GitHub release URLs. Each download is checked against the SHA-256 in the catalog, and a mismatch aborts the install (`crates/srv-core/src/backend/tool_store.rs`). The catalog is part of the app; it is not fetched at runtime.

## Default MCP servers

AgentMux's default MCP server catalog (git, fetch, sequential-thinking, memory, playwright, context7) starts its servers with `uvx` and `npx` without pinned versions (`crates/srv-core/src/config/starter-mcp-servers.json`). Those packages are downloaded from PyPI or npm, at their current versions, when an agent starts them. If that matters to you, remove them or replace them with pinned versions.

## Offline and managed deployment

- To run offline, install AgentMux and the agent CLIs you need while connected. The three harnesses that aren't on npm need their download sites: the vendors' for Grok Build and Muse Code, and GitHub, PyPI and `files.pythonhosted.org` for Hermes Agent. See [Data sovereignty](/security/data-sovereignty/#offline-and-air-gapped-use).
- For managed fleets, distribute the installer or packages through your own software-delivery tooling (Intune, Jamf, Ansible and the like). The Windows installer's per-user default fits unprivileged deployment.

## What we don't promise

- **No silent installs.** A fix ships as a release. AgentMux can find and download it in the background, but you restart into it on your own schedule.
- **No staged rollouts** and **no telemetry-driven rollback.** Everyone who downloads a version gets the same files. We learn about breakage only when you report it on GitHub Issues.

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
