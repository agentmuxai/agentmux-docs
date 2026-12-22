---
title: "Report Issues"
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

## Report a Bug or Issue

Found a bug, unexpected behavior, or incorrect information in the app or docs? First check the [open issues](https://github.com/agentmuxai/agentmux/issues) in case it's already reported.

**[Open an issue on GitHub →](https://github.com/agentmuxai/agentmux/issues/new)**

The bug report form asks for:

- **Current behavior**: what happened
- **Expected behavior**: what should have happened instead
- **Steps to reproduce**: how to trigger the same behavior
- **AgentMux version**
- **Platform**, **OS version** and **architecture**
- Anything else, such as screenshots or logs

### Find the version

To find the version, click the version number (for example `v<version>`) at the right end of the status bar. The instance panel that opens starts with these rows (`frontend/app/statusbar/InstancePanel.tsx`):

| Row | Shows |
|---|---|
| **Version** | The AgentMux version, with a **DEV** badge on a dev build |
| **Channel** | The release channel (`stable` for release builds) |
| **Commit** | The short git commit the build was made from |
| **CEF** | The version of the Chromium Embedded Framework (CEF) the build uses |
| **Runtime** | Platform and architecture |
| **Build Time** | When the build was made |

**Version**, **Channel**, **Commit** and **CEF** each have a copy button. Below them the panel says:

- how AgentMux was installed (**Installed as**)
- what the last update check found (**Updates** and **Last check**)
- whether updates are checked and downloaded automatically (**Update checks** and **Update download**)
- where its data is (**Data folder**)

A local build also has a **Build** row.

**Copy details** copies every row as plain text under the heading "AgentMux details", one line per row, with no token, key or account in it. Paste that into your report; it is the quickest way to give the version and the install in one go.

![The instance panel: Version, Channel, Commit, CEF, Runtime and Build Time at the top, each of the first four with a copy button](../../assets/screenshots/chrome/chrome-status-instance.png)

### Find the logs

Logs are in `~/.agentmux/channels/<channel>/versions/<version>/logs/` (on Windows, under `%USERPROFILE%\.agentmux\`). Release builds use the `stable` channel.

To open the folder, click the host name just left of the version in the status bar. The **Data** row of the panel shows this version's data folder (`…/versions/<version>/data`), and clicking the path opens it in your file manager. The `logs` folder is next to it.

On Linux and macOS the `~/.agentmux` folder is readable only by your user account (mode 0700). Logs can include file paths and other details about your machine, so review them before attaching.

### If the window hangs on Windows

If the AgentMux window stops responding on Windows, the launcher saves a small diagnostic dump of it to `%LOCALAPPDATA%\CrashDumps\agentmux-host-hang\<instance>\`, keeping the newest 3 per instance; writing a new one also deletes any older than 7 days. A window counts as unresponsive when its UI thread misses two liveness checks in a row, so after one to two minutes.

It holds thread and handle information, not the window's full memory, and nothing is killed (`crates/launcher/src/host_hang_dump.rs`).

:::caution[Don't post a dump]
A dump holds thread stacks, which can hold passwords, keys or other text that was in use when it was written. Don't attach a `.dmp` file, from this folder or any other, to a GitHub issue or to Discord. If you had to end a hung AgentMux, say in your report that you have a dump.

If what you found is a security problem, [report it privately](https://github.com/agentmuxai/agentmux/security/advisories/new) instead of opening an issue.
:::

### Copy error details

Most error messages in AgentMux, such as an agent's failure row or the startup error card, have a **Copy error** or **Copy details** button. It copies the error with its code, where it happened and when, and replaces the tokens, private keys and passwords it recognises with `[redacted…]` markers (`frontend/app/errors/redact.ts`). Paste that into your report. Redaction is best-effort, so still read it before posting.

Every toast (the notification that slides in at the corner) has a **Copy details** button as well, and clicking the toast copies the same text. It holds:

- the title and the full message
- the time, and the AgentMux version, build and channel
- the window, tab, pane and agent it came from
- any error code or request id

Values under keys that look like secrets, such as tokens, passwords and cookies, are replaced with `[hidden]`. A check mark and "Copied" show for a moment when it is on the clipboard.

The same page also has a feature request form.

## AI-Generated Content

AgentMux coordinates AI agents that generate code, text, and other outputs. AI-generated content may be **inaccurate, incomplete, or inappropriate**. Always review agent outputs before using them in production.

If you encounter issues with AI-generated content within AgentMux:

**[Report AI content issues on GitHub →](https://github.com/agentmuxai/agentmux/issues/new)**

## Other Channels

- **Discord**: [join our community](https://agentmux.ai/discord) for real-time help and discussion
- **GitHub Discussions**: [ask questions](https://github.com/agentmuxai/agentmux/discussions) or share ideas
