---
title: AgentMux Headless
description: "Run AgentMux with no desktop app, on Windows, macOS or Linux: install AgentMux Headless, set it up, start it at login, and sign a browser in with the agentmux command."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

**AgentMux Headless** is AgentMux without the desktop app: your agents, tasks and memory run in a server on a machine, and the window is a browser on that machine's own loopback address. It is for a machine that has no screen of its own, or where you want the agents to keep running with no window open. When the computer has a desktop session, Headless also shows a tray icon (menu bar item) with its status, **Open in browser** and update controls; see [Tray icon](#tray-icon).

A release has it for Windows (x64), macOS (Apple Silicon) and Linux (x86_64 and arm64). The desktop app is **Standard**.

There is one AgentMux per computer. With AgentMux Headless running, a desktop app you open does not start a second one: it says "AgentMux Headless is already running", where to open it (`agentmux open` gives the sign-in link) and that `agentmux stop` (or stopping its service) lets the desktop app start. The other way round, `agentmux start` and `agentmux run` refuse while the desktop app runs on the computer, and say to quit it first.

Headless runs on its own **channel**, `headless`, with its own data folder, settings, ports and agents.

## Install

Install it from a terminal with the release's install script, which checks the download against the release's signed manifest.

### Install on macOS and Linux

**macOS and Linux** install into `~/.agentmux/headless`:

```bash
curl -fsSL https://agentmux.ai/install.sh | sh -s -- --headless
```

Add `--setup` to also run `agentmux setup` with its defaults and a login service (see [setup](#setup)).

The script links the command as `agentmux-headless` in `~/.local/bin`, and as `agentmux` too when nothing of that name is there (the desktop app's launcher has that name and is not replaced). Examples below say `agentmux`; where something else has the name, read `agentmux-headless`.

An Intel Mac has no Headless package. The programs in the macOS package are signed with AgentMux Corp's Developer ID and notarized.

### Install on Windows

**Windows** (PowerShell) installs for you only, with no administrator rights:

```powershell
& ([scriptblock]::Create((irm https://agentmux.ai/install.ps1))) -Headless
```

It puts the program in `%LOCALAPPDATA%\AgentMux\Headless\<version>`, makes `%LOCALAPPDATA%\AgentMux\Headless\current` a link to it, and adds `%LOCALAPPDATA%\AgentMux\Headless\current\bin` to your user PATH.

Open a new PowerShell window so the PATH is read, then run `agentmux setup`.

The package's five programs are signed with AgentMux Corp's certificate, so Windows names AgentMux Corp as the publisher. Nothing is written outside your profile.

**Optional: run it as a Windows service.** At the end, the installer asks whether to also run AgentMux Headless as a Windows service. A service starts when the computer does, with nobody signed in.

The answer is **no** unless you say yes, because the installer never sets it up by itself. If you decline, AgentMux Headless stays as above and starts at sign-in as a Scheduled Task once you run `agentmux setup`.

The question says what the service does, that Windows asks you to allow an administrator step, and how to remove it. It is offered by this installer only: the desktop app and its installer do not have it.

To say yes ahead of time, for a script that has a person to answer the administrator prompt, add the switch:

```powershell
& ([scriptblock]::Create((irm https://agentmux.ai/install.ps1))) -Headless -WindowsService
```

See [Run as a Windows service](#run-as-a-windows-service) for what the service is and how to update or remove it.

### Updating and removing

**Update** with `agentmux update` (see [Update](#update)). Running the install command again also works, and it is the way to repair a folder or to get past a version that cannot upgrade itself.

**Uninstall** with `agentmux uninstall`: it removes the login service or task, the program folder and its links (on Windows, the PATH entry too).

It does not remove a [Windows service](#run-as-a-windows-service) and refuses while one is installed: run `agentmux service uninstall` first. Your data folders stay unless you add `--remove-data` (it asks first, or take `--yes`); the shared folder your desktop app uses is never touched.

## Commands

| Command | What it does |
|---|---|
| `agentmux setup` | The first-run choices, then starts the server and offers to sign a browser in. `agentmux setup --check` only looks (see [Check a machine before the first run](#check-a-machine-before-the-first-run)). |
| `agentmux doctor` | Checks the machine for the server and says what to do about each problem. `--port` checks the port you mean to run on. |
| `agentmux start` | Starts the server in the background and waits until it answers. It works without `setup`: with nothing kept, it uses port 7380 and keeps secrets in owner-only files. |
| `agentmux stop` | Asks the server to shut down. `--force` ends it at once if it has not left after 30 seconds. |
| `agentmux restart` | Stops it, then starts it. |
| `agentmux status` | Says whether the server is running, its version, address, data folder, whether the login service is installed, how many browsers are signed in and how the recent sign-ins were confirmed, and, on an `account:` line, whether an AgentMux account is connected (see [AgentMux account](#agentmux-account)). It also says who can reach this computer: whether other AgentMux computers on the local network can find it, whether it is reachable through the relay, and whether it is listed among your devices. |
| `agentmux open` | Signs a browser in (see [Sign a browser in](#sign-a-browser-in)). |
| `agentmux logout` | Signs every browser out. |
| `agentmux sessions` | Lists the browsers signed in to the server, each by a short label with when it was signed in, when it was last used and when it ends. `--end <label>` signs that one browser out and leaves the others. |
| `agentmux account` | Says whether an AgentMux account is connected to this server, signs one in through your browser, or signs it out (see [AgentMux account](#agentmux-account)). |
| `agentmux logs` | Shows the server's log. |
| `agentmux version` | Shows the version. |
| `agentmux update` | Upgrades this server to the latest release and follows it to the new version (see [Update](#update)). `--check` only says what it would do; `--rollback` goes back to the version before. |
| `agentmux uninstall` | Removes what the install script put in place (see [Install](#install)). |
| `agentmux jekt` | Sends a message to an agent (`agentmux jekt send --to <agent> --message <text>`) or reads the messages waiting for an agent (`agentmux jekt inbox`) through the running server, from a script or a helper program. Both take the agent's own token from `--token-file` or `--token-fd`, never from the command line or the environment. A send with no token goes through as unproven: labelled `TRUST=self-declared`, at the `info` tier, never starting a stopped agent. `jekt:tokenless_sends` set to `false` refuses those sends. The inbox needs a token. |
| `agentmux vault-key backup <FILE>` / `restore <FILE>` | Backs up the Vault key to a passphrase-protected `.vaultkey` file, or restores it from one. `restore` needs the server stopped first (`agentmux stop`, restore, then `agentmux start`); `backup` works whether it is running or not. Both take `--passphrase-file <FILE>` (its first line) for a script; otherwise the passphrase is typed at the terminal without echo. See [Backing up and restoring the Vault key](/security/identity-credential-storage/#backing-up-and-restoring-the-vault-key). |
| `agentmux run` | Runs the server in this terminal, which is what the login service (the Scheduled Task on Windows) runs. |

`status`, `doctor` and `version` take `--json`. `doctor` checks the port `setup` kept (7380 when there is none) unless you give `--port <port>` (1024 to 65534; a server that is running is judged on the port it runs on).

Two options work before or after any command:

- `--channel <name>` works on another server channel.
- `--home <folder>` keeps everything in that folder instead of `~/.agentmux` (see [Where things are](#where-things-are)).

Exit codes:

- 0 for done
- 1 when the thing asked is not so (the server is not running, a check failed)
- 2 for a command used wrongly
- 3 when the command could not do it

`start` and `run` take `--port` (1024 to 65534), `--secret-store`, `--public-origin`, `--srv-bin` and `--web-dir`; their defaults are what `setup` kept. When a login service is installed, `start` and `restart` refuse these flags, because the service starts the server from the saved settings: change them with `agentmux setup` instead.

`agentmux logs` shows the last 50 lines, and `--lines <n>` changes how many. `--since <age>` shows only what was written in the last while (a number and `s`, `m`, `h` or `d`, such as `30m`). `-f` keeps showing new lines until you interrupt it.

### Vault key backup

The Vault key is the one secret whose loss cannot be fixed by making a new one: it opens the Vault's entries and the machine's sealed secrets, including the LAN/WAN signing keys that are the server's identity and the pins other machines hold for it. On a headless server it lives in the owner-only file under `shared/secrets/` (sealed by `systemd-creds` or DPAPI where that is usable), or in the OS keychain if the server was set up with `--secret-store keychain`.

- `agentmux vault-key backup <FILE>` writes a `.vaultkey` file encrypted to a passphrase (at least 8 characters; the account that runs the server can read the key). It works with the server running or stopped. It saves only the Vault key, not entries, data or signing keys; keep the file somewhere safe, since with its passphrase it opens everything sealed with the key.
- `agentmux vault-key restore <FILE>` checks the backup key against every sealed row on this machine before writing it (the server must be stopped first: `agentmux stop`, restore, then `agentmux start`). A backup that does not match the data is refused and nothing changes; a stored key that already opens the data is never replaced; an already-stored matching key says so and writes nothing. Restoring does not bring back lost entries or data, and it never resets the machine's identity. If a key store entry or connector account still reports the key missing, restart the server once.
- `--passphrase-file <FILE>` reads the passphrase from the first line of a file only the person can read (owner-only on Unix), for scripts; never pass a passphrase as an argument or environment variable. The passphrase is never printed, and each backup/restore attempt is recorded in the Vault's Activity without the key or file contents.

See [Backing up and restoring the Vault key](/security/identity-credential-storage/#backing-up-and-restoring-the-vault-key) for what the backup protects and what it does not.

## Update

AgentMux Headless upgrades itself, from the terminal or from its page in the browser.

It checks for a new release like the desktop app and downloads it. It checks a minute after start and then about every six hours, and the settings `update:auto`, `update:autodownload` and `AGENTMUX_NO_AUTO_UPDATE` apply the same way. The download is checked against the release's signed manifest first (see [Update model](/security/update-model/#signed-releases)).

A server installed with the install command (`headless-user` in the version panel) then installs the release by itself once it has been ready for 30 minutes. It is the same upgrade as `agentmux update`: it waits until every agent has finished its turn, and an upgrade that did not finish is not tried again by itself for that release (a newer release, or your own `agentmux update`, goes ahead). A server that runs as a [Windows service](#run-as-a-windows-service), in a container or from a package installs nothing until you say so. `update:autoapply` (on by default) turns the automatic install off, and so does turning `update:auto` off.

### From the terminal

```
agentmux update [--check] [--yes] [--now] [--version <x.y.z>] [--rollback]
```

- `agentmux update --check` says what would happen (the version, where it is installed, what the restart stops) and changes nothing. It says when this is already the latest release.
- `agentmux update` shows the same, asks `Upgrade to <version> now? [y/N]` and then follows the upgrade: it waits until every agent has finished its turn, restarts the server into the new version, and ends with `Upgraded to <version>`.
  - An agent on an ACP harness such as the DeepSeek Harness cannot be asked to pause, so it has its turn cancelled after 2 minutes.
  - Ctrl-C while it waits for agents cancels the upgrade; the server keeps running.
  - `--now` does not wait for the agents' turns.
  - `--yes` skips the question, for a script you start yourself; with no terminal and no `--yes` it refuses and changes nothing.
  - On Linux a scheduled job (cron, a systemd timer) can't upgrade the server, with or without `--yes`: the server upgrades only for a run it can tie to you, such as one in your terminal or over ssh. You don't need a job for it: a server installed with the install command installs new releases by itself (see above).
- `--version <x.y.z>` names the release to install. It must be the latest release and newer than the one running; to install another version, run the install command again.
- With no server running, `agentmux update` upgrades the install and starts the server again.
- Run it in your own terminal. A terminal inside an AgentMux agent does not upgrade the server: it asks for the upgrade (or, with `--rollback`, the rollback) instead, and says so.
  - The request goes the way an agent's other [sensitive operations](/security/trust-model/#sensitive-operations) go: the super agent reviews it, and a banner counts down 2 minutes with **Don't upgrade** and **Upgrade now** (**Don't roll back** and **Roll back now** for a rollback) before it happens.
  - You can run the command yourself in your own terminal instead.
- A helper program outside the server carries out the upgrade, so it continues while the server stops and starts. The helper switches to the new version, checks that it answers, and restores the old version if it does not.

### From the browser

When a newer release is ready, the status bar says so. Click the version to open the version panel: it has **Download**, **Upgrade & restart** (the same as the command) and **Cancel**. These buttons, and the banner's, work only in a browser you signed in with `agentmux open`.

An agent's request to upgrade is not a prompt of its own: it is the banner described in [Sensitive operations](/security/trust-model/#sensitive-operations), and the upgrade starts when its countdown ends unless you stop it. When your own message in a turn asked the agent to upgrade, it starts without the countdown.

The page then covers itself with "Upgrading to *x.y.z*", says where the upgrade is (waiting for agents, stopping the server, starting the new version) and reloads by itself when the new version answers. You stay signed in.

A page that did not start the upgrade, such as one left open in another tab, covers itself too once its connection to the server has been down for 5 seconds. It says "Reconnecting to AgentMux…" and "This page reconnects by itself when the server answers", and when the server answers as another version it reloads itself. It also says what it knows when the wait goes wrong:

- "This page is no longer signed in", when the server answers but the page's sign-in did not survive, with **Reload** to sign in again.
- "AgentMux has not answered", when nothing answers for two minutes, with **Reload**.
- "AgentMux is now running *x.y.z*" and "This page is still the old version. Reload to get the new one.", when a reload came back as the old version.

The page also says which system prompt may appear on that computer and why: on Windows, a UAC prompt, only when Headless runs there as a Windows service, and a firewall question about `agentmux-srv` that you accept so the new version can start; on macOS, a Local Network prompt, because macOS treats each update as a new program. Accept it so the new version can find your other computers.

When the upgrade signs this page out, it says "Signed out by the upgrade" with **Sign in**. When the new version has not taken the page over after two minutes, the page says so ("*x.y.z* has not taken this page over yet", and whether the server answers) and offers **Reload**.

### If the new version does not start

AgentMux puts the old version back and starts it. The page says "The new version did not start; *x.y.z* is running again." with the reason, and `agentmux update` prints the same reason the next time you run it.

`agentmux update --rollback` goes back to the version before the last upgrade, on purpose; it refuses when there is no earlier version.

### When another version uses the shared folder

Your agents, accounts and history live in a folder the `stable` desktop app and the headless server share, and two versions cannot write it at once.

When another Headless install of another version is running, `agentmux update` and **Upgrade & restart** refuse before anything stops. The message names that AgentMux and says to update it to the same version or close it, then try again.

### What it keeps

Your agents, settings and sign-ins come back as they do after a desktop upgrade.

The version you came from stays on disk, and every older folder is removed once the new version has run for a day, but only when that upgrade finished cleanly and none is under way. A folder some program is still running from is never removed. `agentmux doctor` shows the version folders' total size and which version a rollback goes back to (see [What doctor checks](#what-doctor-checks)).

### Other channels

Channels of the same install share one program folder, and an upgrade restarts only the channel you upgraded.

`agentmux update --check` names the other channels that still run an older version (`work runs 0.60.54`), and so does the upgrade panel in the browser, beside **Upgrade & restart**; `agentmux --channel work restart` moves one.

### When it cannot upgrade itself

It says why and what to do, with no change made:

- it runs in a container: pull the new image and recreate the container;
- it is not in the folder the install command makes: run the install command again;
- it is a [Windows service](#run-as-a-windows-service): run `agentmux update` in your own terminal; the administrator step that follows is the service's (see below);
- it is older than the release can upgrade from: run the install command once, then `agentmux update`.

## setup

`agentmux setup` asks, in your terminal:

- **The web port** the browser opens (default 7380; the next port is used too).
- **Where secrets live**: `file` (owner-only files, for a machine with no keychain; the default) or `keychain` (this machine's keychain, as the desktop app uses).
- **Whether to start AgentMux at every login**, as a user service (see [Start at login](#start-at-login)).
- **Whether other AgentMux computers on your local network can find this one** (see [Local network](#local-network)). The default is no.
- **Whether to sign a browser in now.**

It runs the same checks as `doctor` first, and stops if one fails.

Give each choice as a flag to skip its question: `--port`, `--secret-store file|keychain`, `--service` or `--no-service`, `--lan` or `--no-lan`, `--public-origin`. `--no-start` does not start the server and `--no-open` does not offer to sign a browser in.

With no terminal (a script), `setup` asks nothing and needs `--yes` to take the current choices; for example:

```bash
agentmux setup --yes --port 7380 --secret-store file --service --no-open
```

A rerun changes only what it is told to. The choices are kept in the channel's folder, in `agentmux-server.json`, and the server reads them at each start.

`--public-origin` is for a browser that reaches the server on another address, such as the end of an SSH tunnel; it must be `http://127.0.0.1:<port>`.

Agents sign in from their own pane: a harness that needs a sign-in shows the **Sign in** panel, with the harness's link (and its code, for a device-code sign-in). The server opens no browser on its own desktop for it, because there is none: you open the link in your own browser and finish there. A sign-in that needs a terminal step opens an AgentMux **Sign in** terminal pane in the page.

A DeepSeek Harness agent with no key shows a card in its pane, one for each agent that waits. **Add it** on the card opens the form for the **DeepSeek API key** entry, which works in a browser signed in to the server; the other Vault requests an agent makes say "This one needs the AgentMux desktop app." The key goes into the Vault and reaches the agent's next turn.

### Check a machine before the first run

`agentmux setup --check` looks at the computer and says what the first run still needs. It asks nothing and changes nothing, and takes no other `setup` flag.

Name what you want to do first with `--goal`:

- `agent` (the default) needs git, Node.js 20 or newer and npm, and about 2 GB free.
- `container` needs a container engine that answers (Docker or Podman) and about 10 GB free.

Give `--goal` once for each goal you want checked.

```bash
agentmux setup --check --goal container
```

It prints one line per step, `ok` or `todo`, with what to do under each step that is not done. The steps are `git`, `node`, `npm`, `container_engine` and `disk`, and each is `ok`, `missing`, `too_old`, `not_working` or `low_disk`. The exit code is 0 when every step is done and 1 when one is left.

With `--json` it prints one line of JSON instead, with `ok`, the version, the system, the goals and the `steps` (`id`, `goal`, `status`, `detail`, `fix`). It also includes a flat `statuses` map from step to status, for a script on a computer with no JSON tool.

## AgentMux account

A Headless server has no window of its own to sign in to an AgentMux account (the account the host panel's **MuxBus Cloud** row signs in), so the sign-in runs in a browser.

- **From the page.** In a browser signed in to the server, **Sign in** on the host panel's **MuxBus Cloud** row opens the sign-in page in a new tab.
  - When the browser blocks it, the panel shows a link, **Open the sign-in page (in this browser, or on another computer)**: the page may be opened on any computer.
  - The server finishes the sign-in when you have done it there, and waits about five minutes. If it does not finish in time, the panel says "The sign-in did not finish in time. Try again."
- **From the terminal.** Run these in your own terminal: a terminal inside an agent changes nothing.
  - `agentmux account` (the same as `agentmux account status`) says whether an account is connected; `--json` prints the answer as one line.
  - `agentmux account sign-in` prints the sign-in page's address, opens it, and waits for you to finish; `--print` only prints the address, and `--provider Google` or `--provider SignInWithApple` goes straight to that provider.
  - `agentmux account sign-out` disconnects the account and asks first; `--yes` does not.
  - `agentmux status` ends with the same answer on its `account:` line.

## Local network

By default a Headless server keeps to its own machine. To let other AgentMux computers on your local network find it, answer yes when `agentmux setup` asks, or run `agentmux setup --lan` (`--no-lan` turns it off again).

This turns on the same setting as the desktop app's **LAN discovery** switch, `network:lan_discovery` in the channel's `settings.json`, and is described on [LAN discovery](/lan-discovery/). Other computers still need your approval to pair, and your firewall must let them in: `setup` does not change it.

`agentmux status` says whether the setting is on, in a line that starts `local network:`.

In a browser signed in to the server, click the computer's name in the status bar to open the host panel. It has the same **LAN discovery** switch, a **Publish to my devices** switch and a link to **All network settings**; see [What the popover says about this computer](/lan-discovery/#what-the-popover-says-about-this-computer).

**On macOS** the setting alone is not enough. AgentMux Headless runs as a background program, and macOS's Local Network privacy keeps it from announcing itself on your network until you allow it.

macOS shows no prompt for this. Open **System Settings > Privacy & Security > Local Network** and switch on the entry for AgentMux Headless, then run `agentmux restart`.

The permission belongs to the AgentMux Headless app, which the service names as its own, so it is meant to stay on across upgrades. If macOS asks again after one, accept.

To check that it worked, open AgentMux on another computer on the same network with LAN discovery on: this Mac is listed in its network popover (see [The network pill](/lan-discovery/#the-network-pill)).

`agentmux status` reads the setting, not what macOS allows, so it says `local network: yes` even while macOS is blocking the announcement.

## Start at login

With `--service`, `setup` installs a **user service**, one that needs no root, on Linux and macOS:

- a systemd user unit on Linux (`agentmux.service` in `~/.config/systemd/user`), described as "AgentMux Headless"
- a launchd agent on macOS (in `~/Library/LaunchAgents`), which names the AgentMux Headless app as its own, so the system's lists show one entry called AgentMux Headless with the AgentMux icon

It starts the server at every login and starts it again if it stops with an error. A server on another channel gets a service of its own, with the channel in its name.

### On Windows

On Windows there are two choices:

- `setup` registers a **per-user Scheduled Task** that starts Headless when you sign in, as you, with no administrator rights and no stored password.
  - It runs through a small program that shows no console window, and it shares your `shared` folder with the desktop app so it shows the same agents.
- Or you say yes when the Headless installer offers a **Windows service**, which starts when the computer does, with nobody signed in, and keeps running after you sign out: see [Run as a Windows service](#run-as-a-windows-service).

`agentmux setup --no-service` removes the task. `setup` refuses to register it when the program folder or the channel's data folder can be opened by other accounts, and says which folder and what to change.

### On Linux

On Linux the service runs only while you are logged in. To keep it running with no one logged in, run `loginctl enable-linger $USER` once; `setup` prints the line.

`agentmux setup --no-service` removes the service. With a service installed, `agentmux stop` stops the server through the service, and `agentmux status` shows `installed (starts at every login)`.

## Run as a Windows service

A Windows service starts when the computer does, before anyone signs in, and keeps running after you sign out. It is an **option of the Windows Headless installer**: the installer offers it, you choose, and the answer is no unless you say yes. Nothing else installs it: the desktop app, its installer and its settings do not.

If you declined and change your mind, run the Headless installer again (`-Headless`) and say yes. The installer does it with the command below, which you can also run yourself from a normal PowerShell window, with the `agentmux` command the installer put on your PATH:

```powershell
agentmux service install
```

Windows asks you once to allow an administrator step. The command first reads the program you ran it from, checks every file and holds them, then the administrator step installs exactly those files and starts the service.

Nothing you can change from your own account runs as an administrator. The administrator step installs a release only when every program in it carries a valid signature from AgentMux Corp, and refuses it otherwise.

### How the service is set up

- **Where it is.** The program is in `%ProgramFiles%\AgentMux\Headless\<version>`, which only administrators can change, with `current` pointing at the version in use.
  - The service's data is in `%ProgramData%\AgentMux\Headless`, a folder only the service's account and administrators can open.
  - The service is named `AgentMuxHeadless` (shown as "AgentMux Headless" in the Services list); another channel (`agentmux --channel work service install`) gets `AgentMuxHeadless-work` and its own folders with `-work` in their names.
- **Who it runs as.** Its own account, `NT SERVICE\AgentMuxHeadless`: no password, not your account, never an administrator and not the all-powerful system account.
  - It starts after a failure: Windows restarts it after a minute, twice, and then leaves it to you.
- **What it can see.** It starts **empty**: no agents, accounts or tasks of yours, and it never reads your profile or your `shared` folder. Add what you want through the browser.
  - A browser signed in to the service sees everything that is in the service, so sign in only on a computer and an account you trust with it.
- **Port.** `--port N` (1024 to 65534) chooses the web port, the next one is its websocket port; with none, the service uses its saved settings, else 7380.
  - It listens on the loopback address only, and the port is held exclusively: no other program can take it while the service runs.
- **Domain.** On a computer that belongs to a domain the install is refused, because the service's account reaches the network as the computer. `--allow-domain-joined` installs it anyway.

### Service commands

`agentmux --help` lists `service` only on Windows. These commands are for the service. `install`, `update` and `uninstall` need the administrator step; `start` and `stop` do too; `status` does not:

| Command | What it does |
|---|---|
| `agentmux service install` | Installs the service and starts it. Run again, it installs this program's version over the running service. |
| `agentmux service status` | The service's state, its account and the command it runs. `--json` for a machine. |
| `agentmux service start` / `stop` | Starts or stops the installed service. |
| `agentmux service update` | Puts this program's version in the installed service and keeps its port, its data and the browsers' sign-ins. It does nothing when the service already runs this version, and refuses to go back to an older one. |
| `agentmux service uninstall` | Stops and removes the service. Its program folder and its data stay. `--purge` also deletes the data (its agents, its keys and the browsers' sign-ins); it asks first, and `--yes` skips the question. With no terminal and no `--yes` it deletes nothing. |

### Signing in, updating and removing the service

**Sign a browser in.** Run `agentmux open` in a normal terminal, as the person who ran `service install`. The service gives only that account read access to its key, so the check phrase works as [below](#sign-a-browser-in).

A browser that signed in stays signed in across a restart of the service or of the computer, as for any AgentMux Headless (see [below](#sign-a-browser-in)). `agentmux logout` signs every browser out.

**Update.** Run `agentmux update` in your own terminal (`--channel` for a channel other than the default). It fetches and checks the release in your own folder, then runs `agentmux service update`, and you allow the administrator step; the service itself changes only then. A service the new version cannot start is put back as it was.

The page of a service shows that a newer release is ready and says to run `agentmux update` in an administrator terminal, because a browser cannot show that step. Running the install script (`-Headless` again) and the `agentmux service update` command it prints does the same. Your sign-ins in the browser stay.

**Uninstall.** `agentmux service uninstall`, then `agentmux uninstall` if you also want the copy in your own folder removed. `agentmux uninstall` refuses while a service of the channel is installed, and says so.

**Logs.** The service's `server.log` is in its data folder.

Look in Event Viewer under Windows Logs > Application for source "AgentMux Headless". The Windows Event Log writes an entry when the service starts running, when Windows asks it to stop, when it stops, and when the server exits on its own or fails to start. `agentmux doctor` has a **windows service** line: the state, the account, the program, the version and the time of its last start.

## Tray icon

When AgentMux Headless runs in a desktop session, it shows a tray icon: in the notification area on Windows, in the menu bar on macOS, and in the StatusNotifier/AppIndicator tray on Linux (GNOME with the AppIndicator extension, or KDE), or the X11 system tray where there is no StatusNotifier host. It uses the AgentMux mark with a small corner badge so you can tell it apart from the desktop app; the tooltip and the menu heading read **AgentMux Headless v*x.y.z***, with the channel in parentheses on a channel other than `headless`.

There is no icon when there is no desktop session: on a server with no display, in a container, or when Headless runs as a [Windows service](#run-as-a-windows-service). On Windows, use the per-user Scheduled Task from [Start at login](#start-at-login) to have the icon in your own session. On Linux it needs a desktop tray host: with no display, or with neither a StatusNotifier host nor an X11 system tray, Headless starts without an icon and nothing fails.

The menu is short:

- **Status:** **Running — *n* agents working**, **Running — idle**, or either with **(degraded)**; **Starting…** while the server starts, and **Not answering** when it stops answering.
- **Update line:** **Update available: v*y*** when a newer release is known; **Restart to update to v*y*** when it is downloaded and ready, which starts the same upgrade as `agentmux update` and **Upgrade & restart** (see [Update](#update)). While the restart waits for agents, the menu shows **Updating to v*y* — waiting for agents** and disables the update and **Stop AgentMux Headless**. An install that cannot update itself this way (a Windows service, a package-managed or read-only folder) shows **Update available: v*y* — run `agentmux update`** instead.
- **Open in browser:** opens the Headless page at its local address, signed in through the same local sign-in as `agentmux open` (see [Sign a browser in](#sign-a-browser-in)). The browser shows its check phrase, and the menu adds **Confirm browser sign-in: *phrase*** and **Cancel** for 60 seconds. If no browser can be opened, the menu says to run `agentmux open --print`.
- **Stop AgentMux Headless:** stops the server as `agentmux stop` does and removes the icon. The login service stays installed, so the next sign-in (or `agentmux start`) starts Headless and its icon again.

The icon appears when Headless starts, including from the login service after you sign in or reboot, and goes away when the server stops. During an upgrade it disappears while the server stops, and the new version starts its own icon; if the upgrade rolls back, the old version starts its icon again. `agentmux uninstall` removes the tray program with the rest of the install.

## Sign a browser in

The server serves its own web UI on `http://127.0.0.1:<port>`, and a browser must sign in before it shows anything. Its browser tab carries the AgentMux icon. Run this in a terminal on the server's machine, as the same user:

```bash
agentmux open
```

It opens your browser at the server, which shows a short **check phrase**. The terminal then asks `A browser entered with "<phrase>". Is that the page you opened? [y/N]`.

Answer `y` only when the browser shows that same phrase; any other answer discards the sign-in. Nothing answers for you: there is no flag for it, and `open` needs a terminal.

- The one-time code in the address works for 60 seconds and once.
- `--print` prints the address for you to open in your own browser instead of opening one.
- `--origin http://127.0.0.1:<port>` is for a browser that reaches the server on another address, such as the end of an SSH tunnel; it must match the server's `--public-origin`.
- If the long address wraps in a narrow terminal and will not copy, `open` also prints the short address, `<origin>/auth/enter`, and the code on a line of its own: open the address in your browser and paste the code into the page.
- Before it sends anything, `open` proves it holds the server's key file and the server proves itself to it; the key is never sent.
- The server takes your answer only from a process on this machine that is outside every agent's process tree.
  - An answer from inside an agent's tree, from a process the server cannot identify, or through a proxy is refused, and the refusal says what works.
  - `agentmux status` lists how the recent sign-ins were confirmed.

### How long a browser stays signed in

A signed-in browser stays signed in until it has had no request for 12 hours, and ends a week after you confirmed it whatever its use, when you sign in again with `agentmux open`. A page that stays open keeps its own sign-in in use through its open connection, so it does not run into the 12 hours while it is open; the week still applies.

The server keeps its browsers' sign-ins across a restart in an owner-only file in its data folder, as digests only: no cookie or token is written. It ignores and clears the file when it cannot be trusted (another account can open it, it is damaged, its times do not add up, or it was made under another sign-in key you provided).

`agentmux logout` signs every browser out. In a signed-in browser, **Sign Out of This Browser** in the command palette ends that browser's own session, and **Sign Out of Every Browser** ends all of them.

## What doctor checks

`agentmux doctor` prints one line per check, `ok`, `warn` or `FAIL`, with what to do under each one that is not ok. It exits with 1 when any check fails.

- **platform**: Windows on x86_64, macOS or Linux on x86_64 or arm64 (the packages that exist).
- **install**: the server program and the web UI are where the command expects them.
- **folders**: the channel's folders are writable.
- **disk**: a failure under 200 MiB free, a warning under 1 GiB.
- **key file**: the server's key file is readable by its owner only.
- **port**: the server answers on its port, or the port and the next one are free to bind.
- **tools**: `node`, `npm` and `git` are on the PATH. Agents' command-line tools are installed through npm.
- **node version**: Node.js 20 or newer, which is the least any agent in the new-agent panel needs; some agents need a newer one.
- **certificates** (Linux): the system's certificates are found. Without them every https request the server makes (models, updates, connected accounts) fails. Install the `ca-certificates` package, or point `SSL_CERT_FILE` at a bundle, then restart the server.
- **libraries** (Linux): `libdbus-1.so.3` and `libxcb.so.1`, which the agent tools use.
- **shared folder**: the last start was refused because another AgentMux of a different version holds the folder this version's data needs, and the check names it. Close that AgentMux and run `agentmux start`, or update one of the two so both are the same version.
- **version**: the running server is not the installed version; `agentmux restart` runs the installed one.
- **versions** (an install made by the install command): how many version folders the install keeps, their total size, and the previous version, which `agentmux update --rollback` goes back to.
  - It warns when another instance of the install still runs an older version (`work runs 0.60.54`), with the command that moves it, `agentmux --channel work restart`.
- **service**: whether a login service (on Windows, the per-user Scheduled Task) is installed and runs this install of the command.
- **windows service** (Windows): when a [Windows service](#run-as-a-windows-service) is installed, its state, its account, the program it runs, its version and the time of its last start.
  - It warns when the service is stopped, runs as another account, or is an older version than this install (`agentmux service update` puts this one in).

## Troubleshooting

### Other computers can't find my Headless server on a Mac

The server works in your browser, but the AgentMux on another computer never lists this Mac, even with LAN discovery on at both ends.

1. Run `agentmux status` on the Mac. The line `local network:` should say `yes`. If it says `no`, run `agentmux setup --lan`.
2. Open **System Settings > Privacy & Security > Local Network** and check that the entry for AgentMux Headless is on. macOS does not ask: a program that was never allowed is simply kept off the network. Switch it on and run `agentmux restart`.
3. Check that your firewall lets other computers in (see [LAN discovery](/lan-discovery/)), and that both computers are on the same network.

## Where things are

The server's data, settings and agents are in `~/.agentmux/channels/headless/` (on Windows, `%USERPROFILE%\\.agentmux\\channels\\headless\\`; another channel has its own folder there). `agentmux status` prints the exact data folder.

Agent definitions, accounts and the rest of your data are in `shared/` under `~/.agentmux`, the same folder the `stable` desktop app uses, so a headless server on the same account shows the same agents. A desktop channel other than `stable` keeps its own data and does not see them; copy them once with [`agentmux channel import`](/auth/#bringing-accounts-from-another-channel).

To run it fully apart from the desktop app, give it a folder of its own with `--home <folder>`. Its own data, plus the agents, accounts and history shared by servers in that folder, all live there. It shares nothing with the AgentMux on this machine, and the login service `setup` creates uses the same folder.

The server's log is `server.log` in the channel's folder, which `agentmux logs` reads.

## See also

- [Installation](/installation/): the desktop app (Standard) on Windows, macOS and Linux
- [Running multiple instances](/multi-instance/): channels and data folders
- [Environment variable contract](/internals/env-vars/)
