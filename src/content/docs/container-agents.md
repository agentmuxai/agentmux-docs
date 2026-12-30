---
title: "Container agents"
description: "An agent that runs in a Docker container: how to make one, the Standard and Developer images, CPU and memory limits, build caches, git and GitHub, and what it can and cannot do."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

A **container agent** runs each turn inside a Docker container. The container sees the agent's workspace folder and its Personal Memory, not the rest of your computer. A [Native agent](/first-agent/#native-and-container-agents) runs directly on your computer with your files, environment and credentials.

Both kinds get the same AgentMux tools (messaging, Kanban, Browser, the Vault and so on), with the exceptions listed in [What a container agent cannot do](#what-a-container-agent-cannot-do).

## Making a container agent

An agent is a container agent when you pick **Container (runs in Docker)** in the **Runtime** field of the new-agent panel (see [Create an agent](/first-agent/#create-an-agent)). The runtime is chosen when you create the agent.

- **A container runtime must be running.** AgentMux uses `DOCKER_HOST` when it is set (`unix://`, `tcp://`, `https://` or `npipe://`); a `tcp://` address to another computer is refused unless TLS is on (`DOCKER_TLS_VERIFY`) or you use `https://`.
  - Otherwise it tries the usual sockets in order and uses the first that answers:
    - on Linux, rootless Docker, rootless Podman, Docker Desktop, the system Docker and the system Podman;
    - on macOS, Docker Desktop, OrbStack, Colima and Rancher Desktop;
    - on Windows, Docker Desktop.
  - Until the runtime has answered, the option is greyed out as "checking Docker…". With none running it stays greyed out as "Docker not detected"; start your runtime and the panel notices within a few seconds. One failed check doesn't give the answer: AgentMux asks the runtime once more before it says so.
  - If a container agent can't start for want of a runtime, the pane says where AgentMux looked and what to do.
  - For Podman, `systemctl --user enable --now podman.socket` starts its Docker-compatible socket.
- **Six harnesses have a container build:** Claude Code, Pi, OpenCode, Grok Build, Hermes Agent and DeepSeek Harness.
  - Codex CLI, GitHub Copilot CLI, Gemini CLI, Antigravity CLI and Muse Code run only as Native agents. Their option reads "Container (runs in Docker) — not available for *name*", the panel says "*name* can only run as a Native agent.", and changing the harness in the panel moves **Runtime** back to **Native (runs on this computer)**.
  - Every other way of making one answers the same, whatever the harness: `Agents` `create`, `Agents` `spawn` and the New Agent command refuse a container agent of those harnesses with "*name* can only run as a Native agent.", and a turn for such an agent is refused in its pane with the same line. Opening or starting an agent already set to run in a container that way is refused too, with "*harness* runs on this computer, not in a container. Set this agent's runtime to Native to run it."
  - Claude Code's CLI is installed in the container on its first turn. The other five run from one shared, read-only copy of their CLI per computer, which AgentMux installs the first time one is needed; every container of that harness mounts it. A harness keeps its own files in a folder of the agent's own volume.
- **The new-agent form preselects the container runtime** when the harness has a container build, Docker is running and the harness's image can be downloaded, and nothing in your last choice says otherwise. Grok Build and DeepSeek Harness are the exception: they start as Native agents unless you choose **Container (runs in Docker)**, because their usual sign-in isn't carried into a container (see [Harnesses in a container](#harnesses-in-a-container)).
  - With no earlier choice of yours it follows `agents:defaultruntime`, as `Agents` `spawn` and `create` do: anything but `native` preselects a container.
  - If you picked a runtime yourself before, AgentMux keeps your last choice instead.
- The pane shows a **CONTAINER** tag next to the model selector.
- **The new-agent panel skips the steps that are about your computer.** Checking the tools the agent's CLI needs and installing the CLI are for Native agents; a container agent's CLI is installed in its container, or a shared copy of it, on the first turn.
  - With **Container (runs in Docker)** chosen, the panel goes straight to the form.
  - When a Native agent's panel is stuck on one of those steps and a container can run, it offers **Run it in a container instead**.

### Making one from an agent

An agent can also make one. `Agents` `create` (a named agent from a template) and `Agents` `spawn` (a worker) take `runtime: container`, plus `container_image`, `memory_mb` and `cpus`; they are refused, with the reason, when Docker isn't available or the harness has no container build.

When the call does not say, a new agent runs in a container if its harness has a container image, runs in one by default and Docker answers; set `agents:defaultruntime` to `native` to run them on the host instead.

An agent that is itself a container agent can start only container agents, and can't set limits. A container leader's workers use the leader's image, each with its own container and workspace.

## Harnesses in a container

A container agent of Pi, OpenCode, Grok Build, Hermes Agent or DeepSeek Harness runs its harness as one long-lived process in the agent's container, and the pane reads it as it reads any ACP harness.

- **Sign-in.** An account's sign-in is never carried into a container, so Grok Build, which signs in with an account (`grok login`), starts signed out there. Give it a key, or put it on a [model route](/model-routes/).
- **DeepSeek Harness** takes its key from the Vault: the **DeepSeek API key** entry is written to the harness's own credential file in the agent's volume when the agent starts and when you add the key. A pane with no key asks for one in a card.
- **A fresh session.** `Agents` `fresh` starts a new session for a Hermes Agent in a container, and so does typing `/new` or `/reset` in its pane. The old sessions stay in the agent's own record.
- **Tools.** The harness is given AgentMux's own tools from the config its launch wrote, the same as a Native agent's.

### Why a harness stopped

When a container harness's session ends, the pane gives the reason: the agent ran out of memory, the container stopped, the connection to the container failed, or the agent's output was too large. When none of these applies it shows the harness's exit code.

## Choosing the image

Under the **Runtime** field, a container agent's panel has a **Container image** field:

| Choice | What it is |
|---|---|
| **Standard (the agent and its tools)** | The smallest image: the agent's CLI (installed on first start), Node.js, git, the GitHub CLI (`gh`), Python with `pip` and `venv`, and ripgrep. |
| **Developer (also builds software)** | The standard image plus a build toolchain, about 660 MB more to download. |

The **Developer** image adds:

- the Rust toolchain, at the version AgentMux itself builds with, with `clippy` and `rustfmt`;
- a C toolchain (`build-essential`, `cmake`, `ninja`, `pkg-config`) and the development headers AgentMux's own Linux build needs;
- go-task and cargo-nextest;
- the AWS CLI v2, which gets its credentials from [AWS grants](#aws), not from a key in the container;
- a headless display (Xvfb, with `xdotool` and `scrot` for screenshots) and the libraries a Chromium-based window loads, plus an `agent-dev` command that runs a checkout's `task dev` on that display.

It builds for Linux only: Windows and macOS targets need toolchains that can't be shipped in a Linux image. Cargo's registry and build output live in [per-agent volumes](#build-caches), so a build isn't thrown away when the image updates.

If AgentMux can't download the developer image, the panel says why under the field: the registry refuses access, or the image isn't published for your version of AgentMux yet. Pick **Standard**, or update AgentMux.

### Image names and versions

Both images come in the version of the AgentMux that runs:

- The standard one is `ghcr.io/agentmuxai/agent-base:<version>`.
- The developer one is `ghcr.io/agentmuxai/agent-base:<version>-developer`, published for amd64 and arm64 after each release.

An agent set to `ghcr.io/agentmuxai/agent-base:developer` follows each release, as the standard one does. An agent set to a version tag, a digest or its own image stays on it.

### Signed manifest

For the current AgentMux version's Standard or Developer image, AgentMux starts the container by digest using the image named in the release's signed manifest. This ensures the image you run matches what the release built.

If there is no manifest, it can't be fetched or it names no image, the version tag is used. If a manifest is there and doesn't verify, the image isn't downloaded, and the pane says "the signed manifest of this AgentMux release isn't trusted" and to update AgentMux.

## Starting and updating

A container agent runs each turn as a process in its container, so between turns it has none: it is idle, not stopped. After AgentMux restarts or upgrades, a container agent that was up comes back up.

A turn that ends cleanly is reported as completed, so a leader isn't told "stopped: its process exited" about a worker that has only finished its turn. An agent that was stopped and then takes a message and runs a turn is wanted running again, and its pane stops showing the Stopped banner.

### One turn at a time

A container agent handles one turn at a time, and a command it left running in the background keeps the turn's process alive after its answer is done.

A message that arrives meanwhile waits for that command for 20 seconds. Then AgentMux ends the command the way a stop ends it, tells the agent that the command was ended, and runs the message. The finished turn still counts as completed, not interrupted.

A Native agent doesn't have this limit: it takes the message at its next step.

### The first turn

The first turn of a container agent can take minutes: the image is downloaded, the container started and the agent CLI installed. The pane shows a **Preparing…** line above the message box while that happens, with the phase ("Downloading the agent image… 42%", "Starting the container…", then "Installing Claude Code …").

It isn't a turn: it has no timer, and what you type isn't queued behind it. The transcript keeps a **Container ready (12 s)** row, then "Ready: send a message to start" when nothing is on its way; a pane keeps one such pair per quiet stretch, not one per reopen.

A failed start says **Couldn't start the container** with the reason. A download stops with a message and what to check if it receives no data for 60 seconds ("the download of *image* stopped (no data for 60 s)"). The same happens if it is not finished after 10 minutes ("was still not finished after 10 minutes"). Send your message again to retry.

A new container agent sends its starter prompt by itself once you sign in.

If Docker isn't running when you open a new container agent, the pane says so once and the agent starts when Docker is back. A message you send meanwhile returns to the message box.

### The image follows AgentMux

A container keeps the image it was made from, so after you upgrade AgentMux it can run an older one. When it does, and the agent is idle, AgentMux removes the container and starts the next one from the current image, and the pane says "Updated the container to the <version> image".

Your workspace and Personal Memory are kept. Tools you installed inside the container are installed again.

AgentMux also rebuilds a container whose setup has changed, and the pane says so. The same things are kept, and anything installed inside the old container is gone.

If a turn is running, or you want it now, the pane shows "This container uses the <version> image" with an **Update container** button. The button refuses while a turn is running and says so. It does nothing for an agent pinned to a version or running its own image, and says so.

`Agents` `update_container` does the same without the refusal. During a turn it is queued (the answer says `status` is `queued`), and the container is removed when the turn ends, before the next queued message starts, so that message starts from the current image.

## CPU and memory limits

Every container agent has a CPU and a memory limit, so a build can't take over the machine. A limit comes from the first of these that is set:

1. The agent's own limit.
2. The app-wide limit in **Settings → Advanced → Agent panes**: **Container agents' memory** (`agent:container_memory`, in MB) and **Container agents' CPUs** (`agent:container_cpus`).
3. The default: **half of the memory Docker has** (at least 2 GB, and never more than Docker has) and **all but a quarter of its cores** (at least one).
   - The developer image asks for at least 16 GB of memory, still bounded by what Docker has.
   - On Docker Desktop, "what Docker has" is the size of its virtual machine, not your computer; raise it in Docker Desktop's Resources settings.

A setting of `auto` is the default, and `0` is no limit.

To set an agent's own limits, right-click its pane and choose **Container limits…**. For **Memory** (in GB) and **CPUs**, choose **Automatic**, **Set a limit** (and type the number) or **No limit**, then **Save**.

The panel shows what is in force now and what Docker has in total. A change reaches the running container at once: nothing restarts, and the pane records who changed it ("Container limits: Memory limit 16 GB, 6 CPUs, set by …").

An agent can read and change these with `Agents` `set_container_limits`: give `agent` and `memory_mb` and/or `cpus` (a number, `"auto"`, or `0` for no limit), or neither to read. The answer has what is set, what is in force (`effective_memory_mb`, `effective_cpus`) and what Docker has (`daemon_memory_mb`, `daemon_cpus`).

A container agent can read its limits but not change them, its own included; it asks a Native agent or you.

When the kernel stops a process in the container for exceeding its memory limit, the pane says "A process in this container was stopped: it ran out of its 8 GB memory limit". It also shows a **Raise the limit** button that opens the same panel.

## Build caches

Things an agent downloads for its work would be lost whenever its container is recreated (an image update, a limit that Docker can't apply in place). AgentMux keeps these directories in named Docker volumes made for that one agent:

| Image | Kept |
|---|---|
| Standard and Developer | Playwright's browsers, npm's cache, pip's cache |
| Developer, also | Cargo's home (registry and installed tools) and the build output directory (`CARGO_TARGET_DIR`) |

The volumes aren't shared between agents, on purpose: a volume every agent could write would let one agent leave another a changed browser or package. The price is one download per agent.

**Container limits…** also has a **Build cache** section, shown when the agent has cache volumes. It says how much they hold ("12.4 GB in 3 volumes"), with **Clear build cache**, then **Remove 12.4 GB and the container** to confirm.

Clearing removes the volumes and the container, so the next message starts a new one with a cold first build. It waits for a running turn to finish.

`Agents` `container_caches` does the same: give `agent` for the sizes (`total_bytes`, `warn_bytes`), or add `clear: true` to clear. A container agent can read its caches but not clear them.

When an agent's caches reach **20 GiB**, its pane says so once per run of AgentMux ("This agent's build caches hold 24.0 GB") with a **Container settings** button that opens the panel. Clearing the caches lets it say so again.

## Workspace and volumes

A container agent's workspace and volumes are folders of your computer mounted into its container. AgentMux refuses to start a container whose workspace or volumes list any of these:

- a container runtime's socket or pipe, or a folder holding one;
- a folder the agent CLI keeps its sessions in;
- the AgentMux folders or a folder that holds them, such as your home folder.

The pane says which path it refused: remove it from the agent's volumes, or give the agent a folder of its own as its workspace.

## A host agent that shares a folder with a container agent

A container agent changes the files of its workspace and of every writable volume. A [Native agent](/first-agent/#native-and-container-agents) that works in one of those folders, or in a folder that holds one, would run what the container agent left there, as you. So:

- **You are asked first.** When a Native agent is opened in such a folder, or a container agent's workspace or volumes are saved so that the two share one, the agent's pane shows a card naming both agents with **Go ahead** and **Don't open**.
  - The choice is kept for that pair and recorded in the [Audit](/audit/).
  - After AgentMux restarts, a Native agent in such a folder stays stopped until you go ahead.
- **Only you answer.** An agent that was refused can put the question to you with `Agents` `ask_go_ahead` (the card appears in its own pane), but only your own click in the AgentMux window records the answer.
  - To keep the two apart, give them separate workspaces, or mount the shared folder read-only into the container agent.
- **The folder doesn't configure the agent.** A Claude Code agent in such a folder takes its MCP servers, settings, hooks, instruction files, skills and commands only from AgentMux, not from the folder. Its scheduled prompts are off.
  - Its git runs with fixed values for the settings that name a program (fsmonitor, pagers, the ask-pass program, the ssh command, editors, signing programs, `ext::` remotes, the credential helper and the proxy command), so the folder's `.git/config` can't name one to run.
  - The pane says once what the folder held that was not loaded, by kind and count.
- **No language server on your computer.** The Editor doesn't start a language server on the host for such a folder: "A container agent can write in this folder, so no language server runs on the host for it."

## Deleting a container agent

Deleting a container agent from **My Agents** removes its container and every volume made for it: the caches above, and its agent CLI and Claude home volumes. Your workspace folder and Personal Memory are on your computer and stay.

## Git and GitHub

A container agent gets `git` and `gh` through AgentMux, and no token is written into the container.

- Each time `git` or `gh` needs GitHub, the container asks AgentMux for a short-lived token for the one repository it is working on.
  - AgentMux gets it from the `gh-agent` command on your computer when it is installed, otherwise from the GitHub account you connected in [Connectors → Accounts](/connectors/#accounts).
  - `gh` is found on the `PATH` too, so `timeout gh`, `xargs gh` and scripts get a token the same way.
  - A `gh` command that names no repository, run outside a clone of one, says to add `-R owner/repo`.
- Pushes go through the same push scan a Native agent's do; the scan's hooks are mounted read-only.
- Commits end with `Agent: <name>@<host>`.
  - The container's hostname is your machine's name (lower case, no domain), so a PR title's `<name>@<host>` says which machine the agent is on.
  - Git trusts every clone in the container.
### Narrowed tokens

On a computer with `gh-agent`, the token is narrowed to one repository and one use. `git` gets a token that writes contents and nothing else. `gh` gets one that reads contents and writes pull requests, issues and the rest, but can't write contents.

Two kinds of `gh` command need contents, so they don't run with the container's token:

- `gh pr merge` is done by AgentMux on your computer. Name the pull request by its number.
  - It takes `--squash`, `--merge`, `--rebase`, `--auto`, `--delete-branch` and `-R`; any other option is refused with what to do.
  - The repository can be named with `-R`, `--repo` or `GH_REPO`, as `OWNER/REPO` or `github.com/OWNER/REPO`.
- A raw `gh api` write that changes a ref, a tag, a release or a file (deleting a branch, putting a file, making a release) is refused, naming the command that does the job: `git push`, or `gh pr merge --delete-branch`.
  - Merging branches through the API is refused too: use `git merge` and `git push`, or `gh pr merge` for a pull request.

The repository is read after a leading `-R` or `--repo` (`gh -R owner/repo pr merge 7`), for these steps, the check of what a `gh` command sends, and the owner tag alike.

### Publish check on pushes

On a computer whose `gh-agent` can judge a container's push, a push to a public repository is judged by the host's publish check before it is sent. The check inspects the commits' messages, paths and added lines. For a new branch or tag, it checks the name, and an annotated tag's message is read by what is pushed regardless of ref name.

- A push whose object is not a commit is refused, and so is a push whose check can't run (AgentMux unreachable, too slow, too large).
- A push to a private repository isn't collected.
- On a computer with no such guard the check is off.
- A push from a container whose AgentMux is older than the check says once per push that it was checked for credentials only, instead of passing silently.
- If the AgentMux serving the container has no publish check to ask, a push to a public repository is refused.
- With a `gh-agent` too old to judge a push, a push to a GitHub repository is refused, saying to update `gh-agent` on the computer.
### When a token fails

- If AgentMux can't get a token, the agent is told why. If `gh-agent` is slow to answer, it is told the token took too long and to try again, not that GitHub isn't connected.

See [Identity and credential storage](/security/identity-credential-storage/) for how Native agents' GitHub access differs.

## AWS

A container agent can use AWS without any key in its container. AgentMux hands out credentials one use at a time, from grants you write on the host. With no grants, a container agent has no AWS: running `aws` says so and says where the grants go.

- **The grants are a file on your computer,** `~/.agentmux/aws-grants.json`.
  - It is read on each request, so an edit takes effect without a restart, and a container's AWS config is rebuilt the next time it starts.
  - A file that doesn't parse is an error that names the line, and the last good version stays in force.
  - A fresh install shares nothing.
- **A grant** has a name (the container's AWS profile is called the same), a `tier` of `read` or `write`, how AgentMux gets the credentials, which agents may use it (their lower-case names, or `*`), and limits. A write grant asks for a reason by default.
  - The credentials come from your own AWS profile on the host (`host_profile`), or from any program you name that prints `credential_process` JSON (`command`).
  - AgentMux never runs a shell for it, and refuses credentials that don't expire.
- **A grant may take one session tag from the agent.** With `caller_tag` (a `key` and a `prefix`) on a grant whose recipe is a `command`, the agent gives the tag's value as `AGENTMUX_AWS_TAG='<value>'` in front of the command.
  - The value must start with the prefix, hold only letters, digits and `_.:/=+-@`, and be at most 256 characters.
  - A value that isn't allowed is refused, not changed.
### Holding new grants

- **A new or wider grant is held.** A grant that is new, or wider than the one last allowed, is refused with `GRANT_HELD` until a native agent answers it.
  - A grant counts as wider if it adds a write tier, more agents, a different recipe, switching back on, no reason needed, longer sessions or a higher hourly cap.
  - `Identity` `aws_grants` lists the changes and `aws_grant` allows a held grant or removes it, with a reason that is recorded.
  - A grant that is removed or narrower takes effect at once.
  - The first time AgentMux reads the file, every grant in it counts as allowed.
  - Every change is a row in the [Audit](/audit/).
### How credentials are minted

- **The container asks, AgentMux mints.** The container's AWS config calls `agentmux-bashwrap aws-credentials --profile <grant>`, which asks AgentMux on the host. AgentMux checks the grant, gets a short-lived session on the host, and answers with it.
  - The agent's reason for a write grant goes in `AGENTMUX_AWS_REASON` in front of the command.
  - A shorter lifetime goes in `AGENTMUX_AWS_DURATION` (seconds, 900 to 3600).
- **Sessions are reused.** An agent gets the same session for a grant and reason while at least 10 minutes remain, then a new one: a 30-minute session serves about 20 minutes of work.
  - A new reason is a new session.
  - Each agent and grant is capped at 12 new sessions an hour unless the grant sets `max_mints_per_hour`, and refused tries count.
- **You are told, not asked.** There is no prompt on each use. Every new session and every refusal is a row in the [Audit](/audit/) under the agent, with the grant, tier, reason and lifetime, and never a credential.
- **A refusal says what to do.** It says that:
  - the grant doesn't exist, isn't open to this agent or is held;
  - a reason is needed;
  - the hourly cap was reached;
  - the host's AWS login has lapsed (`aws sso login` on the computer);
  - or the host has no AWS CLI v2.

  A Native agent that asks is told to use the host's own AWS setup.

### The container's AWS environment

Inside the container, the environment points the AWS tools at that config (`AWS_CONFIG_FILE`) and ignores any `~/.aws/credentials` (`AWS_SHARED_CREDENTIALS_FILE=/dev/null`). It also turns off the instance metadata lookup and sets `AWS_PROFILE` to the file's `default_grant`, so a bare `aws s3 ls` works for free reads.

The developer image has the AWS CLI v2.

When at least one grant is open to an agent, AgentMux also copies the host's own AWS work command-line tools into a read-only folder on the container's `PATH`, after the system's commands. No registry token enters the container. If the host has none installed, the command says so.

## Accounts and sign-in

A container agent's Runtime menu offers **Bypass** and **Plan** only, because nothing inside a container can answer a permission prompt.

A container agent keeps its account menu, so you can switch its account like a Native agent's, and the account chip shows even before an account is linked.

A container agent isn't moved to another account by itself, at a usage limit or when a login expires: it signs in inside its own container. At a usage limit it waits for the limit to reset. You can switch its account yourself.

A Claude container agent signs in to Claude itself, inside its container. Your computer's own Claude sign-in is never copied into a container.

When it isn't signed in, its pane says so. To sign it in:

1. Click the pane's sign-in button, or type `/login`. The agent's **Shell** drawer opens and AgentMux types `claude auth login` there. The shell runs inside the container.
2. Finish the sign-in: your browser opens for it, and the Shell drawer shows anything it asks for.

If the drawer isn't at an empty prompt, nothing is typed: finish the sign-in already running there, or run `claude auth login` yourself. A Docker error there means the agent's container isn't running: send the agent a message to start it, then try again.

The message you sent is kept, and is sent once you're signed in. If it comes back to the message box instead, press **Enter** to send it.

A container agent that has no Claude account yet shows the pane's usual sign-in first, which gives it the account. Then sign its container in as above.

One sign-in serves every container agent on the same Claude account on that computer, including ones you make later, and it stays when you upgrade AgentMux. Each Claude account your container agents use needs this once.

An agent whose account uses an API key, or that is on a [model route](/model-routes/), needs no Claude sign-in.

## What a container agent can do

Everything a Native agent can do with AgentMux's tools, except what is listed below. The differences that show:

- **Panes and files.**
  - A file it shows you in an Editor pane opens as a read-only snapshot of the copy in its workspace; its title says `(read-only snapshot, <time>)`, and it doesn't change when the agent changes the file.
    - A snapshot is capped (10 MB for an editor, 50 MB for a media file) and is removed when its pane closes.
    - A folder, a terminal, a pane on another machine and a path outside the workspace can't be opened this way.
  - It can open a folder of its workspace in a [Files pane](/pane-types/#files). That pane is read-only and confined to the folder: it lists, navigates and previews files and opens them in the Editor, and a link that leads out of the folder is refused.
  - **Browser** `set_files` uploads files from its own `/workspace` (at most 10 files and 25 MB in all).
  - A browser pane it opens browses with a profile of the agent's own by default, named after the agent and kept between panes and restarts, and never your Personal profile; the answer says which one the pane got. See [Profiles and Incognito](/browser-pane/#profiles-and-incognito).
### Dev servers and widgets

- **Dev servers.** An agent that registers its dev server with the command that starts it (`RegisterDevServer` with `command`, and `dir` if it isn't `/workspace`) has AgentMux start the server and keep it up.
  - When the container next runs a turn and nothing is listening, AgentMux runs the command again and registers the route with the container's new address, so `http://<project>-<agent>.localhost:8090` keeps working.
  - A registration without a command lasts only as long as the container. See [`RegisterDevServer`](/internals/muxapi/#registerdevserver).
  - Where the workspace is a file-sharing mount that sends no change events (Docker Desktop on Windows and macOS), AgentMux sets `CHOKIDAR_USEPOLLING`, `CHOKIDAR_INTERVAL` and `WATCHPACK_POLLING` so hot reload sees the agent's edits; a variable the agent's environment sets already is left alone.
- **Widgets.** It can install a widget it built under `/workspace`; each file is checked as it is copied out. The install is reviewed like any widget an agent installs. See [Widgets](/widgets/).
- **Seats and environment.** It can set seats (`Agents` `set_seat`) and read or change an agent's environment (`env_get`, `env_set`), its own or another agent's, under the same rules a Native agent meets. See [Seats](/first-agent/#seats).
### Compaction, shell and attachments

- **Compaction.** The **Compact** button in a Claude container agent's message box compacts its conversation, and it gets the same running summary a Native agent does.
  - A Claude container agent can start a fresh session with `Agents` `fresh`, as a Native agent does.
- **Shell.** The Shell button in its pane opens a shell inside its container, in `/workspace`, where the agent's own commands run, not on your computer.
  - If the container runtime or the container isn't there, the terminal says so; it never falls back to a shell on your computer.
- **Attachments.** Files dropped or pasted into the pane are copied into its working folder with an `@name` reference. See [Attaching files](/pane-types/#attaching-files).

## What a container agent cannot do

The rule is that a container agent can do what a Native agent can, except directly change or run things on your computer. AgentMux refuses these, with the reason and what to do instead in the answer:

- run commands on your computer: the `Terminal` tool and remote connections (it has its own shell in the container);
- drive your desktop (`Desktop`);
- read your files outside its mounts (it reads `/workspace` directly);
- write Global Memory (it can read it);
- upgrade AgentMux;
- add, change, bind or probe an MCP server in the catalog whose command would start a program on your computer: it asks a Native agent, or you add the server in [Connectors](/connectors/#mcp-servers);
  - A container agent's own private servers start in its container and are not refused.
- answer a held AWS grant (`Identity` `aws_grant`);
- set its own or any container's CPU and memory limits, or clear its caches (it can read both);
- use the app's own plumbing: approvals, the cloud relay, the WebSocket and the RPC gateway.

For the token behind this, see [Trust model → Container agents](/security/trust-model/#container-agents).
