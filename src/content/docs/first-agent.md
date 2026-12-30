---
title: First agent setup
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

This guide walks through creating and running an agent. In AgentMux an agent is not a terminal wrapper: each one gets its own structured pane, with an identity, optional memory, a streaming parser and a lifecycle.

## Harnesses and providers

AgentMux is a software factory, and a **harness** is one of its machines: the program that runs an agent on the factory floor, such as Claude Code or Codex CLI. The **model** is the brain that drives the machine; a model vendor is the LLM backend that actually serves its responses. The UI and the code mostly call a harness a "provider". Pick the machine first, then its brain; changing the brain later never changes the machine.

AgentMux knows ten providers: Claude Code, Codex CLI, Antigravity CLI, Pi, GitHub Copilot CLI, OpenCode, Grok Build, DeepSeek Harness, Muse Code and Hermes Agent. They're defined in `frontend/app/view/agent/providers/catalog.ts` (`PROVIDERS`) and `crates/srv-core/src/backend/providers.rs`. The agent picker has a template for each.

Gemini CLI is no longer offered for a new agent: Antigravity CLI replaces it. An agent already on Gemini CLI keeps working, and its card offers to move it to Antigravity CLI (a fresh session).

Every harness runs in the agent pane: AgentMux reads the CLI's structured output and shows the conversation, tool calls and edits itself. AgentMux drives Muse Code over its own protocol, MSP.

| Provider | How AgentMux runs it | Installed from | Sign-in |
|---|---|---|---|
| **Claude Code** | `claude --input-format stream-json --output-format stream-json …`, one long-running process. Container agents run `claude -p …` once per turn instead. | npm `@anthropic-ai/claude-code` | OAuth |
| **Codex CLI** | `codex exec --json --dangerously-bypass-approvals-and-sandbox -`, once per turn | npm `@openai/codex` | OAuth |
| **Antigravity CLI** | `agy acp --disable-telemetry` (ACP) | Google's own installer, run from the card at your click: AgentMux does not bundle it | Your Google account (the sign-in panel runs `agy acp --login`; paste the code it shows), or Google Cloud credentials found on this computer |
| **GitHub Copilot CLI** | `copilot --acp` (ACP) | npm `@github/copilot` | OAuth |
| **Pi** | `pi-acp` (ACP), an adapter that runs the `pi` CLI installed beside it | npm `pi-acp` and `@earendil-works/pi-coding-agent` | The CLI's own sign-in: ChatGPT (Codex) from the sign-in panel, an API key there for Claude or OpenRouter, any other provider with `/login` in the Pi window |
| **OpenCode** | `opencode acp` (ACP) | npm `opencode-ai` | The CLI's own sign-in (`opencode auth login`). It runs signed out on OpenCode's free models. |
| **Grok Build** | `grok agent stdio` (ACP) | xAI's release of `grok` | The CLI's own sign-in (`grok login --device-auth`, a Grok or X account), or `XAI_API_KEY` |
| **DeepSeek Harness** | `dsh --profile acp` (ACP) | npm `@deepseek-ai/dsh` (a prerelease) | A DeepSeek API key: the Vault's **DeepSeek API key** entry, the harness's web UI (`dsh web`) or `DEEPSEEK_API_KEY` |
| **Muse Code** | `muse serve --trust-workspace` (MSP) | Meta's release of `muse` | The CLI's own sign-in (`muse login`, a Meta account), or `META_API_KEY` |
| **Hermes Agent** | `hermes acp` (ACP) | PyPI `hermes-agent`, the pinned wheel with its hash-locked dependencies | The CLI's own sign-in (`hermes setup`: a Nous Portal account or a provider key such as OpenRouter), or an OpenAI-compatible endpoint named in the agent's environment |

DeepSeek Harness's upstream ships only prereleases and says to expect breaking changes. Its ACP mode can't replay an earlier session, so resuming one reopens it without its history.

For OpenCode, Grok Build, DeepSeek Harness, Muse Code and Hermes Agent, AgentMux turns off telemetry, self-update and other data defaults where the CLI lets it. See [Data sovereignty](/security/data-sovereignty/#harness-defaults-agentmux-changes) for the list.

See [Auth flows](/auth/) for each provider's login command and credential location.

## How each harness is billed

A card's caption starts with how its harness is paid for, by how it signs in, then says what the harness is:

| Harness | Signs in with | The card says |
|---|---|---|
| Claude Code, Codex CLI, GitHub Copilot CLI | The lab's own account | The plan: "Your Claude plan", "Your ChatGPT plan" or "Your Copilot plan" |
| Grok Build, Muse Code | An xAI or Meta account | How it signs in ("xAI sign-in", "Meta sign-in"), nothing about a plan: AgentMux has not confirmed what the account's plan covers |
| Antigravity CLI | A Google account, a Gemini API key or a Google Cloud project | How it signs in (the create form says which) |

A lab's flat-rate plan usually applies only through the lab's own harness. A different harness signed in to the same plan can be billed per token, as extra usage, instead of from the flat allowance. So a harness signed in to a subscription is not free even when no key is involved.

AgentMux does not check this for you: each vendor's terms decide, and they change. Pi, OpenCode and DeepSeek Harness make no billing claim on their cards.

[Model routes](/model-routes/) always bill per token, and AgentMux counts what they spend.

## You don't need to preinstall the harnesses

AgentMux sets up and keeps its own copy of each harness, apart from any you installed yourself, installing every one itself at the version it was tested with, into `~/.agentmux/shared/cli/<provider>/<version>/`. AgentMux keeps its files in its own folders. What it does outside them is what you choose or what the installer sets up: its folder on your PATH, a start-at-login entry you switch on, optional pairing with your other computers (your system may ask about it), and, on Windows, a small service that guards the Vault key. Agents are the one thing to know about: a native agent works with your account's permissions, like any program you run, while a container agent stays inside its fence and cannot leave it.

The npm-based CLIs come from `npm install <package>@<version>` (never a global install). AgentMux uses the public npm registry for it and ignores your own `.npmrc`.

Three harnesses aren't on npm. AgentMux downloads the pinned release of Grok Build and Muse Code from the vendor and checks it against a checksum built into AgentMux.

Hermes Agent is a Python program. AgentMux downloads a pinned `uv` (checked against a checksum built into AgentMux) and lets it fetch a private Python. It installs exactly the hash-locked `hermes-agent` wheel and its dependencies into a folder of its own, with no source builds.

It never runs a vendor's installer script. Windows on ARM has no Hermes install yet: one of its dependencies has no wheel for it.

Only Hermes's coding agent runs. Its messaging gateway, cron jobs and Kanban are never started.

Every AgentMux version and channel on the machine shares that folder, so a CLI is installed again only when an AgentMux update changes its pinned version. AgentMux always uses that copy, never a CLI you installed yourself. It keeps each agent's login and settings in its own folders rather than in your `~/.claude`, `~/.codex` and similar.

To run your own copy of a CLI instead, switch on **Use my own installed harness** for it in the Toolchain pane (the widget bar's **more** → **Toolchain**). AgentMux then runs the copy you installed: the one it finds on your `PATH`, or in the folder that harness's own installer uses, and never changes it.

This isolates the tools, not what an agent can do: a Native agent still runs on your computer, with your files, your `HOME` and your `PATH`.

When a harness's CLI isn't installed, its card shows **Click to install**, and the panel that opens under the card starts with the install.

For an npm-based CLI it shows plain steps (**Check requirements**, **Download packages**, **Set up files**, **Run setup scripts**, **Check &lt;harness&gt; is installed**). The raw npm output sits under **Details**, which opens by itself if the install fails.

Click **Install now**; the agent's fields follow when it finishes. If it fails, click **Retry**. The install needs an internet connection.

Closing the panel doesn't stop it: the card shows **Installing…**, and a notification says when it has finished. **Cancel install** stops it.

The Toolchain pane lists each agent CLI with its version, where it runs from and its status. Use **Install** (or **Update to** the version AgentMux was tested with, when yours is behind) to put AgentMux's copy in place.

**Uninstall** removes AgentMux's copy after you confirm, and leaves your own copy and your sign-in alone.

### System prerequisites

The npm-based CLIs need **Node.js** and **npm**. Some need a recent Node.js:

- Claude Code 22
- Pi 22.19
- DeepSeek Harness 24.9

Claude Code also needs **Git**.

If one of these is missing when you pick a harness, AgentMux lists it with an install link, and for Git, Node.js, npm and Python a one-click install. The one-click install uses winget on Windows or Homebrew on macOS (if you have them), or your distribution's package manager on Linux. On Linux it runs through `sudo`, so it needs administrator rights; on Windows an installer may ask for administrator approval. They show as the first step of the panel under the card; click **Check again** once the tool is installed.

A tool installed with one click may show "installed, restart AgentMux to use it" until you restart AgentMux. If the tool is installed somewhere AgentMux can't see on `PATH`, **Continue anyway** moves on.

The Toolchain pane (the widget bar's **more** → **Toolchain**, or **Open Toolchain** in the command palette) shows the same information for all tools at any time.

### Before you start with Muse Code

Muse Code runs the commands it writes inside a sandbox of its own, and on two systems that sandbox needs something from you first:

- **Windows:** a one-time setup that asks for administrator approval (one Windows prompt). It adds local sandbox accounts and network rules to the computer, once per computer; Muse Code has no command to undo it. Until it has run, Muse Code's shell can't run any command, so AgentMux holds the new-agent panel's **Create** button until it is done: the panel explains the step, and its **Set up Muse's sandbox** button runs it in a terminal beside the panel. Create opens by itself when the setup ends. If you decline the Windows prompt or the setup fails, the terminal says why; choose **Check again**, then the button, to try again. If you made a Muse Code agent before this step was required, a notice under **To review** in the notifications bell says the setup is still to do and opens Connectors, where the Muse Code row has the same button. While it is still to do, the Muse Code card in the agent picker and its row in the Toolchain pane say **Setup needed**, and an existing local Muse Code agent shows a one-line block above its composer with the same **Set up Muse's sandbox** button (with **Check again** while it runs). A Muse Code agent on another computer, watched in a remote pane, shows no block here: the setup belongs to that computer. The Toolchain pane's **Refresh** rechecks the setup. To run it by hand with AgentMux's copy of Muse Code: `%USERPROFILE%\.agentmux\shared\cli\muse\<version>\bin\muse.exe sandbox windows setup`; `muse.exe sandbox windows check` shows whether it has run.
- **Linux:** Bubblewrap (`bwrap`) must be installed, and your kernel must let programs create user namespaces. Most distributions package it as `bubblewrap`. Installing a package, or changing the user-namespace setting, needs administrator rights (`sudo`); most current distributions already have both, so you may have nothing to do.
- **macOS:** no extra step and no administrator rights. Muse Code uses the sandbox that macOS has built in.

## Create an agent

Open an Agent pane. The starter layout already has one; you can also click **Agent** in the widget bar, or run **Open Agent** from the command palette (`Ctrl + P`). An empty Agent pane shows the **agent picker**:

- A filter bar and sort control.
- **My Agents**: agents you've already created. Click a tile to open a panel under it, and choose **Open** to relaunch the agent and continue its conversation. See [My Agents](#my-agents) for what each tile shows and what its panel does.
- **New Agent**: one card per harness, each a template. The harnesses you already have an agent on come first, the one you use most first, then those whose CLI is installed, then the rest. Each group is A to Z by the name on the card. Some cards carry **Free** and **Local** tags, and chips above the cards filter them (see below).

![The agent picker with no agents yet: the New Agent cards, each with its Free and Local tags, and the Free, Local and Installed chips above them](../../assets/screenshots/agent/agent-picker.png)

### Agents Omarchy installed

On a Linux computer with Omarchy installed, the picker also shows a group, **On this computer (Omarchy)**, with Omarchy's version when it is known. It lists the agents Omarchy installed that AgentMux can run. A card there runs the copy already on this computer; the cards under **New Agent** run AgentMux's own copy, and you can use either.

- Omarchy's default agent comes first, tagged **Omarchy default**. If the default isn't one AgentMux can run, the group says so; if you haven't chosen one, it shows the command to choose it, `omarchy default agent <name>`.
- Each card says **Signed in** (with the plan, when Omarchy's record has one) or **Sign-in needed**. That comes from Omarchy's own record; AgentMux reads no credential for it.
- A card whose command isn't on `PATH` says AgentMux can't run this computer's copy yet.

For Claude Code, Codex CLI and Grok Build, an agent made from an Omarchy card starts through Omarchy's own account command and uses the sign-in you already have, with no config folder of AgentMux's. Switch accounts in Omarchy's agents panel, and sign in on this computer first when the card says **Sign-in needed**. The other harnesses keep their own sign-in in AgentMux, so you sign in once more when you create one.

### Free and Local tags

A **Free** tag on a card means the harness has a way to use it at no cost: GitHub Copilot CLI, OpenCode and Grok Build.

A **Local** tag means the CLI's own documentation describes using a model that runs on this computer, through Ollama or LM Studio for example. Hover a tag for its tooltip:

- **Free** gives the lead ("Free with a Google sign-in"), the limits the vendor states, up to two catches (for example that free usage may be used to improve models, or that the lineup rotates), and when AgentMux last checked the vendor's page.
- **Local** says how the CLI points at a local model, any catch, and whether AgentMux has run it against a local model itself ("Works in AgentMux's own test with *model*", or "Documented by the CLI, not tested by AgentMux").

The tags repeat what the vendors' pages say on the day it was read, and free offers change fast. A claim not checked for 30 days says "checked *N* days ago, may have changed". After 90 days the Free tag turns grey and says "Not re-checked since *date*".

The chips **Free**, **Local** and **Installed** above the cards narrow the grid to the cards that have that tag, or whose CLI is installed. Select more than one to keep only the cards that pass all of them.

A chip's count is how many cards you would see with it selected, and a line says "*N* of *M* shown" when a filter is on. The filters aren't remembered between visits, and they wait while a card's panel is open. **Clear filters** appears when none match.

### Using a provider with a free sign-in

For GitHub Copilot CLI and OpenCode, the panel under the card ends with a guide, **Use *name* for free**, just above **Cancel** and **Create and start**, when you have no account for that provider. The guide gives:

- what is free and its limits
- **Open the sign-up page** (which opens in your browser, not in a pane)
- the steps to follow after it
- up to two catches
- when the information was checked

It goes away once you have an account for the provider. OpenCode has no sign-in check AgentMux can run, so its guide stays until you have an account for it.

Grok Build's panel assumes you have an account: the guide is closed behind **Get a Grok account**, and opens as **Sign in to Grok Build**. It says:

- that a SuperGrok or X Premium subscription on your Grok or X account is used
- that without one Grok Build is free to try with limits

It also has **See plans**, the steps to follow and when it was checked. The steps are to sign in when the browser opens, or use the device code on a computer with no browser, then pick a model with `/model`.

Grok Build has no sign-in check AgentMux can run, so the guide stays until you have an account for it.

### The card's panel

Clicking a card opens a panel under it, pushing the cards below it down; click the card again, or press `Esc`, to close it.

The panel shows only the steps that apply: the prerequisites and the install above, then the new agent's fields. It makes a new, independent agent and leaves the template unchanged, and what you type is kept if you open another card and come back.

![The New Claude Code agent panel: Name, Runtime, Model and Model Vendor / Custom Endpoint fields, above Cancel and Create and start](../../assets/screenshots/agent/agent-new-form.png)

#### Fields, top to bottom:

1. **Name**: required, and empty to start with. Name it for its job, like Reviewer or Docs writer.
   - Names must be unique among your agents (ignoring case).
2. **Runtime**: **Native (runs on this computer)** or **Container (runs in Docker)**. The form remembers the one you chose last and explains the difference under the list. See [Native and container agents](#native-and-container-agents).
3. **Container image**: shown only when the runtime is Container. **Standard (the agent and its tools)** or **Developer (also builds software)**. See [Choosing the image](/container-agents/#choosing-the-image).
4. **Model**: shown for Claude Code and Codex CLI, the harnesses AgentMux passes a `--model` flag to, and for an ACP harness (Grok Build, Pi, OpenCode and the like) once it has reported its models.
   - An ACP harness's list starts with **Harness default**, which leaves the model to the harness, and goes on with the models the harness itself lists.
   - You can change it later, and the effort, from the pane's runtime picker.
5. **Model Vendor / Custom Endpoint**: shown only for Claude Code. It redirects the harness to another API endpoint through `ANTHROPIC_BASE_URL`. Leave it blank to use the default.

The form has no field for [instruction sets](/instruction-sets/): a new agent starts with none, and you pick them later from **Advanced** in its **My Agents** panel.

#### Creating the agent

Below the fields, directly above **Cancel** and **Create and start**, comes the free sign-up guide when it applies (see [Using a provider with a free sign-in](#using-a-provider-with-a-free-sign-in)).

There's no account field. The agent takes the provider's first account from [Connectors → Accounts](/connectors/#accounts), and you can change it later from the login email in the agent's composer strip (see [Changing an agent's account](/identity/#changing-an-agents-account)). If you have none, a provider that needs an account (see [Sign in](#sign-in)) asks you to sign in when the agent starts.

Click **Create and start** (or press `Enter`). The agent is created and launched in the pane.

The model lists are built into AgentMux.

An ACP harness's list is what the harness reports itself, read again whenever the form is for it.

## My Agents

**My Agents** lists every agent you have created, whether or not it is open, as one tile each. Each tile shows:

- The agent's name, with its provider's logo.
- Its **runtime state** as a chip: **stopped**, **starting**, **idle**, **working** (red, as in [Fleet](/fleet/)), **waiting on you**, **limited**, **signed out** or **error**. Hover over a **limited** or **signed out** chip for why ("Out of usage until it resets", "Signed out: sign in to continue").
- A dot when the agent is shown in a pane; hover over it to see where.
- A **no pane** tag, a dashed border and no dot when the agent is running but no pane shows it (see [Agents keep running without a pane](#agents-keep-running-without-a-pane)).
- A **NATIVE** or **CONTAINER** tag, and a role badge if the agent has a [seat](#seats).
- Its account, or "No auth", and under it "reports to …" when it has a seat, a preview of its last message and how many messages it holds.
- When it was last active, last launched and created.

**Click a tile** to open a panel under it; click the tile again, press `Esc` or use the panel's close button to close it. The panel holds the agent's choices and its other actions together. A click outside it does not close it.

- **Open** opens the agent in this pane. It is the only choice for an agent that is not open anywhere.
- If the agent is already open in another pane, the panel says where ("*Name* is already open in another pane.") and offers **Switch to existing** and **Fork…**.
  - When the agent is idle it also offers **Open here**, which moves the agent into this pane with its session kept and closes the pane that had it.
- If it is running with no pane, the panel says "*Name* is running with no pane." and offers **Open it**, which attaches this pane to the running agent, and **Fork…**.
- **Switch to existing** shows the agent's pane, in whichever tab or window it is, and puts the cursor in its message box. If it can't, the panel says why: "It is not open in another pane any more." or "Couldn't switch to its pane: *reason*." (for example "its window could not be brought to the front"). The same report appears when you open an agent whose pane was parked in another window and that window can't come to the front.
- If the agent is signed out, the panel says "*Name* is signed out and needs you to sign in again." and offers **Login** in place of **Switch to existing** or **Open it**. **Login** opens the agent so its pane shows the sign-in panel. When that pane is in another window, **Login** brings the window to the front first.
- **Fork…** suggests a name for the copy ("Name for new session:"); click **Start** to open a fork of the conversation as a new agent.

When you open an agent from **My Agents**, Fleet's **Open** or the agent picker, it starts with a short update of at most three lines:

- what it did since your last message to it
- what is in flight
- what it is waiting on

This takes one turn of the agent, and it is skipped if the agent is in the middle of a turn. Restoring a layout, switching tabs or a background resume do not ask for it.

An agent of any kind has one pane. Opening an agent that already has one, running or not, takes you to that pane in whichever tab it is, instead of opening a second. A layout you import or restore never adds a second pane for an agent either.

If an older layout left an agent in two panes, AgentMux keeps the pane that runs it (else the one it launched last) and closes the others at startup. A closed pane says where the agent is and has **Go there** and **Move here**.

**Move here** stops the agent in the other pane and runs it in this one. What you had typed that the agent had not read yet, and messages from other agents that were waiting for it, come along. Closing the other pane frees the agent too.

An agent that opens another agent without naming a tab opens it in its own tab.

The filter bar narrows the list, and **Sort** orders it: **Recently used** (the default), **Name (A–Z)** or **Type**.

The **status bar** shows a robot icon with how many agents are running, and icons with counts for what waits on you:

- questions and permissions
- Browser panes
- Vault requests
- Kanban tasks

An agent counts as running in every state except stopped and error, so one that is out of quota or signed out still counts. Each icon is hidden while its count is zero. While anything waits, a click opens **Waiting on you**; with nothing waiting it opens [Fleet](/fleet/). See [The window](/window/).

### The tile panel

The chevron at the right of a tile opens the same panel. Besides the choices above, its actions are:

| Item | What it does |
|---|---|
| **Rename** | Renames the agent. |
| **Duplicate** | Makes a copy: the same prompt as **Fork…**. Not shown for an agent that is open in a pane or running with none. |
| **View History** | Opens the agent's whole recorded conversation, read-only. See [Agent History](/pane-types/#agent-history). |
| **Seat…** | Opens the seat editor. See [Seats](#seats). |
| **Advanced** | Opens **Instruction sets…**, which picks the instruction sets the agent starts with, in order. See [An agent's instruction sets](/instruction-sets/#give-an-agent-instruction-sets). |
| **Environment…** | Edits the agent's extra environment variables (below). |
| **Spend cap…** | Sets how many dollars a day the agent may use through its model route or API key. See [Spend caps](/model-routes/#spend-caps). |
| **Shut down** | Shuts the agent down. Shown for a running agent, with a pane or without one. See [Closing and shutting down](/closing-and-shutting-down/). |
| **Delete** | Deletes the agent, after asking. Its open panes close at once and its name is removed from the agent list. |

The pane's own right-click menu has **Seat…** and **Personal memory** for the agent in that pane (the instruction sets it starts with are picked under **Advanced** in its **My Agents** panel). See [Pane types → Subsections](/pane-types/#subsections).

### Environment variables

**Environment…** opens "The extra environment variables *name* starts with". Write one `NAME=VALUE` per line; a line starting with `#` is a comment. Click **Save**; it applies at the agent's next launch.

A line that isn't valid (no `NAME=`, or a name with characters other than letters, digits and underscores) is listed under **Ignored at launch** with the reason. Names starting `AGENTMUX_` are reserved and AgentMux may override them. **Revert** discards unsaved edits. A container agent's environment can be edited the same way.

A variable whose name looks like a credential can hold a reference to a key in the [Vault](/vault/) instead of the key itself: write `GOOGLE_CLOUD_API_KEY=vault:<entry id>`. A name looks like a credential when it ends in `_KEY`, `_TOKEN`, `_SECRET`, `_PASSWORD`, `_PASSWD`, `_CREDENTIAL` or `_CREDENTIALS`.

At each launch AgentMux puts the entry's value into that process's environment, for any harness, so the key is in no definition, transcript or file. The entry must be an API key in a Vault you opened to the agent. A reference that is refused leaves the variable empty, and every launch it is put into is recorded under the agent's name.

An agent can read and change a definition's environment too, with the `Agents` tool's `env_get` and `env_set`. It can't write a credential-looking variable, with one exception: it can set `GOOGLE_CLOUD_API_KEY`, `GOOGLE_API_KEY`, `GEMINI_API_KEY` or `XAI_API_KEY` to a `vault:<entry id>` reference, for an API key in a Vault you opened to both agents.

That is never allowed for a container agent, an agent on a model server of its own, or, for a Google key, an agent with a linked Google account.

It can also set `GOOGLE_CLOUD_PROJECT`, `GOOGLE_CLOUD_LOCATION` and `CLOUD_ML_REGION` (lowercase letters, digits and dashes) and `GOOGLE_GENAI_USE_VERTEXAI` (`true` or `false`).

### Importing an agent from another computer

An agent archive (an `.abf` file that the `Agents` tool's `export` writes) brings an agent into My Agents from another computer. An agent runs `Agents` `import` with the file, and AgentMux reads it without trusting it: every part is checked against the archive's manifest first.

The agent is listed in My Agents before its first start. Its own instructions travel with it (up to 256 KiB each). Skills and picked instruction sets the file does not hold are named on the importing computer, and the export's warnings are shown to whoever decides.

The agent arrives **stopped**: nothing starts it until someone does, and its Personal Memory has an `arrival-note.md` that says where it came from. Like creating an agent, the import asks you first.

The archive is signed by the computer that wrote it, but the key that proves the signature is inside the archive. So a signature that checks out only says the file was signed by the key it names. AgentMux words where the archive is from by what this computer already knows:

| What the card, the arrival note and the answer say | When |
|---|---|
| "from *computer*, verified: this computer wrote it" | The key is this install's own |
| "from *computer*, verified: a computer on this network that this one pins" | The key belongs to a computer on your network that this one has pinned |
| "from *computer*, verified: a computer of the account that this one pins" | The key belongs to a computer of your account that this one has pinned |
| "from *computer*, verified: the computer that offered it and signed the offer" | The agent was offered over the network and you decided on that offer |
| "from an unknown computer (it says "*name*", but nothing here pins the key that signed it, so that is only its own claim)" | The signature checks out, but no computer this one pins has that key |
| "not signed, so from an unknown computer" | The archive has no signature |

*Computer* is the name this computer's own record gives the key, never a name the archive claims for itself. An archive whose signature does not check out is refused: it was changed after it was written, or was not written by the computer it names. An archive that is not from a pinned computer, or that names a paid model route, is always asked about, even when your own message asked for the import.

### Moving an agent to another computer

An agent's leader moves it to another computer on your network with `Agents` `move` (the computer is named as `Agents list` shows it). With `dry_run: true`, nothing is stopped or sent: the answer says what the destination would receive, including how many conversations and how much history the source holds and whether all of it fits in the archive. History is carried in 64 MiB parts, newest first; the archive holds up to 8 GiB, and its history reserve and the agent's memory files count against that, so near the ceiling the newest part is carried and the rest stays on the source computer.

A real move stops the agent here, marks it handed over, and registers it stopped at the destination with its conversation history, Personal Memory and seat. Start it there; its working folder is the destination's default for its name, so its memory is written there. The agent keeps its id and name. A move runs as its own task, so it carries on if the pane or the caller that started it goes away. If a move stops partway, `resume` continues it, `move_status` says where it stands, and `bring_back` returns it to this computer.

## Sign in

Claude Code, Codex CLI, GitHub Copilot CLI, Grok Build and Muse Code (and an agent still on Gemini CLI) need an account bound to the agent (see [Connectors → Accounts](/connectors/#accounts)). AgentMux refuses to start them without one; it doesn't fall back to a login in a shared folder. The other providers use AgentMux's shared login for that provider.

Antigravity CLI uses agy's own sign-in on this computer, or Google Cloud's credentials. An agent can also use a Google account of its own, added from the login email in its composer strip (**Sign in with another account…**). That sign-in is kept in a folder of its own, so an agent can use a different Google account from the others.

When an agent pane launches, AgentMux runs the CLI's own auth check. If the agent can't take a turn because it has no account or its sign-in is refused, the pane shows its [can't-run panel](/agent-pane-messages/#the-cant-run-panel): **No account linked**, **Sign-in expired** or **Signed out**. Its buttons are:

- **Sign in** (**Sign in again** when a turn has already been refused): runs the provider's own login command in the browser, for a harness that can produce a browser sign-in link.
  - AgentMux opens the login page in your browser and shows a **Sign in to *provider*** card in the pane. The card has the link, with **Open link** and **Copy link**, and a status line ("Waiting for you to authorize in the browser — we'll detect it automatically."). When the CLI asks for an authorization code, the card has a box to paste it into (**Paste & submit**).
  - A harness that signs in with a device code (GitHub Copilot CLI) shows the code on the card, with **Copy code**. The page asks for it, the sign-in finishes by itself, and there is no code to paste.
  - **Cancel login** stops the sign-in and everything it started, so the harness's callback port is free again.
  - A normal **Sign in** stays in the browser: if the CLI prints no login link, it stops with "Couldn't open a browser sign-in for this provider." and opens no terminal.
- **Use terminal instead** (on the sign-in card) or **Sign in with terminal** (in the failure row, and in the panel when the provider refused the sign-in): the explicit terminal sign-in. It opens the login in a **Sign in** pane, a terminal pane inside AgentMux, straight away, and is the only way a browser-capable harness's sign-in runs in a terminal. A sign-in never opens a window of your system's terminal.
- **Use an existing account…**: attaches an account you already have signed in for this provider, when one fits.
- **Open Connectors → Accounts**: opens the Connectors pane on its Accounts section.

A successful login for the account-backed providers is saved as an account in Connectors → Accounts and bound to the agent. For the other providers, the login lands in AgentMux's shared folder for that provider. [Auth flows](/auth/) explains where credentials are kept.

OpenCode, Grok Build, DeepSeek Harness, Muse Code and Hermes Agent have no status command AgentMux can rely on, so it can't tell before launch whether they're signed in. If one isn't, the CLI says so (for example "Authentication required") and the pane shows the sign-in panel.

How each harness's **Sign in** works:

| Harness | **Sign in** |
|---|---|
| Claude Code, Codex CLI | The browser page, with the link on the card and a box for the code the page shows |
| GitHub Copilot CLI | The device-code sign-in: the card shows the link and a code. Once GitHub has authorized the device, the sign-in is done |
| Grok Build | The device-code sign-in, with the code on the page's address; the pane finishes it by itself |
| Muse Code | A Meta sign-in: the card shows the link, which carries its code, and AgentMux opens the page |
| Pi | A choice of **Claude**, **ChatGPT (Codex)** or **OpenRouter**. ChatGPT is signed in through the card with its link, or takes an API key. Claude and OpenRouter take an API key: a Claude model in Pi goes by an Anthropic API key or a cloud provider such as Amazon Bedrock, not a Claude subscription. Any other provider is the Pi window's `/login`, under **Other providers, in the Pi window** in the **Log in** menu, or under **Sign in with terminal** |
| Hermes Agent | The Nous Portal sign-in in your browser, through the card. A provider key or another provider is set in the setup wizard, under **Sign in with terminal**. A new Hermes agent with no model provider shows the sign-in panel instead of an error |
| Antigravity CLI | Your Google account. `agy` runs its sign-in in a **Sign in** pane and prints a link and a code to paste back |
| OpenCode, DeepSeek Harness | In a **Sign in** pane. A DeepSeek agent with no key asks for it in a card: **Add it** opens the **DeepSeek API key** entry in the [Vault](/vault/) |

On an AgentMux Headless server the sign-in opens no browser on the server: you sign in from the link, in your own browser. See [AgentMux Headless](/headless-server/).

## MCP servers and the startup file

An agent's MCP servers come from [Connectors](/connectors/#mcp-servers), not from an instruction set. AgentMux writes an agent's MCP servers, plus its own `agentmux` server, to `.mcp.json` in the agent's working directory, the file Claude Code reads.

If you launch an agent in your own project and it already has a `.mcp.json`, AgentMux merges its servers into that file instead of replacing it:

- Your own entries and other top-level keys are kept, and on a name clash AgentMux's entry wins.
- On each launch AgentMux replaces only the entries it wrote itself, so a server you unbind disappears from the file.
- A `.mcp.json` that isn't valid JSON is left untouched.

Harnesses that run over ACP, and Muse Code over MSP, get the same servers from AgentMux when their session starts, so they don't need to read the file.

The file holds the agent's message-signing key, so on Linux and macOS it's written readable only by your user account (mode 0600). Consider adding it to your project's `.gitignore` (`crates/srv-core/src/backend/agent_config.rs`, `write_mcp_json_respecting_user_servers`).

The startup file AgentMux writes for an agent (`CLAUDE.md`, `AGENTS.md` and the like, or `AGENTMUX_MEMORY.md` in the agent's `.claude` folder) is kept out of your commits. Each time AgentMux writes one in a git repository it adds the file to that repository's own `.git/info/exclude`, which is never committed or pushed. A file your project already tracks stays tracked.

An instruction set works with any agent: the agent's own provider decides which harness it launches with, and an agent's provider is fixed once it's created (fork the agent to run it on another). An instruction set's instructions go into the agent's startup file after Global Memory. See [Instruction sets](/instruction-sets/) for the full configuration surface.

## The agent pane

The agent pane shows:

- **Streaming output**, as the agent generates it.
- **Tool calls**, each with a status icon and a one-line summary of its arguments.
- **File edits** as unified diffs.
- **Working status**: a row above the message box while a turn runs, with a timer and what the agent is doing ("Working…", or the current step, such as a subagent's task).
- A **Disconnected from stream** banner with a **Reconnect** button, if the pane loses its stream while a turn is running.

![The start of a turn: the message, the agent's thinking, a file read, its todo list, and two edits shown as diffs](../../assets/screenshots/agent/agent-conversation-start.png)

![The end of the same turn: the test run's output, the agent's summary, and the turn's time, tokens and cost](../../assets/screenshots/agent/agent-conversation.png)

![A turn in progress: a subagent's result, a file read, the reply streaming in, and the working row with the subagent's task and a timer](../../assets/screenshots/agent/agent-working.png)

To give the agent files (screenshots, PDFs, Office documents, code), drop them anywhere on the pane or paste them into the message box; they're attached to your next message. See [Attaching files](/pane-types/#attaching-files).

The pane header shows the agent as a tab, with its name and its provider's logo. Double-click the tab to rename the agent. Closing the last agent tab in a pane returns the pane to **My Agents** instead of closing it.

### Ending an agent

Type `/shutdown` (also `/quit` or `/exit`) in the message box to shut the agent down gracefully. AgentMux releases the agent's work claims, stops the shells it started and closes its tab.

The conversation is kept: pick the agent in **My Agents** to resume it. A relaunched agent continues its most recent conversation, and the conversation belongs to the agent, not to the pane that hosts it. For a fresh one, use **Start a new session** on the agent's card, which archives the current one.

Closing an agent pane, with its close button or a shortcut, does **not** end its agent (see [Agents keep running without a pane](#agents-keep-running-without-a-pane)).

**Shut down** is what ends one, and it is the same act wherever you find it:

- `/shutdown` in its message box
- **Shut down** in its tile panel in **My Agents** (which also reaches an agent with no pane) or in the right-click menu of its pane
- **Stop** in [Fleet](/fleet/#selection-controls) selection controls
- the `Stop` tool

See [Closing and shutting down](/closing-and-shutting-down/).

With [`agents:always_available`](/settings/#agent-settings) turned off, closing the pane ends its agents as `/shutdown` does. The pane stays on screen with a "Shutting down…" log of what it stops (the turn, the agent and each process), then closes. If something can't be stopped it stays open with **Try again** and **Keep open** (`frontend/app/view/agent/shutdown/`). Terminal, editor and browser panes close at once.

An agent can also end itself, through AgentMux's `Stop` tool (action `self`). It's meant for when you ask it to quit.

If your own message started the current turn and the agent quotes it, the agent shuts down without delay. Otherwise the pane shows a banner saying who asked to shut the agent down, and why, with a countdown ("Closing in 10 s") and a **Keep running** button. A chime plays when the banner appears and again with 5 seconds left.

When another agent stops this agent with `Stop` `agents` (or `Agents` `stop`), the banner counts down the same 10 seconds. Click **Keep running** to cancel the shutdown (`crates/srv/src/sagas/pending_shutdown.rs`). **Close now** (**Stop now** when the agent is being stopped, not closed) skips the rest of the countdown.

When one `Stop` `agents` call names several agents, they share one 10-second window. Each banner then reads "*Name* asked to close *Agent* and 4 others". **Keep running** on one agent's banner keeps only that agent while the others still close; **Close now** closes all of them.

### Running a shell command

Start a message with `!` to run it as a shell command in the agent's working directory instead of sending it to the model:

```
!git status
!ls -la dist/
```

The pane's Shell drawer opens below the message box, and the command's output appears there when it finishes. The **Shell** button in the status strip above the message box also shows and hides the drawer.

Commands time out after 5 minutes. They run with `sh -c`. On Windows that is Git for Windows' `sh`, which AgentMux finds even when Git Bash isn't on your `PATH` (set `AGENTMUX_BASH` to the path of a `bash` or `sh` to use a different one).

A message with files attached is sent to the agent, not run (`crates/srv-core/src/backend/posix_shell.rs`).

### When the agent asks you a question

Some agents can stop and ask you a question. The panel ("The agent is asking") appears above the message box, with **Cancel**, **Accept Recommended** and **Submit answer**. If you don't answer, it picks the recommended answers after 30 seconds (the `agent:askquestiontimeoutms` setting). In a pane too small to show the question, the card shows the question first, and the recommended answer waits up to five minutes while you're there and haven't been able to read it.

Hovering over the panel or pressing a key in it pauses the countdown for 15 seconds, after which it starts again from the full timeout. For Claude Code, if the agent produces no output within 4 seconds of your answer, AgentMux re-sends the answer as a follow-up message.

![The agent is asking: a question with three options, the recommended one first, an Other box, and Cancel, Accept Recommended and Submit answer](../../assets/screenshots/agent/agent-question.png)

## Agents keep running without a pane

An agent is not tied to its pane. Closing the pane, closing its tab, or removing its workspace **parks** the agent: the pane goes away, and the agent keeps running with its conversation recorded as before.

Open it again from **My Agents** and you see the conversation, whether the agent is idle or in the middle of a turn, and it carries on from there. If the agent is already shown in another pane, tab or window, opening it focuses that pane instead of making a second one.

### Starting and stopping

- **Shut down (or Stop) is the only way to stop an agent.** Closing a pane never does. A stopped agent keeps its conversation and its session, so starting it again resumes where it left off.
- **A message or a Job starts a stopped agent.** A message from you, from another agent on this computer or from the Kanban starts it and is delivered once it is up, and so does a Job or cron entry that names it.
  - The sender is told the agent is being started and the message will be delivered as soon as it is up (held for up to 24 hours if the start fails), so it doesn't send it again.
  - A message from another computer on your network doesn't start it: it is held until the agent next starts.
- **An agent with no pane stops itself after 60 minutes idle.** Idle means no turn, no message and no pane for that long.
  - It stays addressable: the next message starts it and resumes its session.
  - An agent that is waiting for your answer, holds a claimed Kanban task or a held message, or holds the build slot is never stopped this way, and neither is one shown in a pane.
  - Change the time with `agents:idle_stop_minutes` (`0` never stops one).
- **At most 24 agents run at once**. Starting one more stops the agent that has been idle longest with no pane to make room.
  - If none can be stopped, the start is refused and a message to it stays held.
  - Change the limit with `agents:max_running` (`0` for no limit).
  - On Windows a start is also refused, or the longest-idle agent stopped, when memory commitment is over 85% of the limit (`agents:commit_limit_pct`, `0` to turn the check off).
- **A stopped agent shows a banner** above its message box, "This agent is stopped. Its conversation is kept; Start runs it again from where it left off.", with a **Start** button.
- **Fleet lists every agent**, not only the ones with a pane: agents that aren't running appear under **Stopped agents**, each with **Start** (runs it with no pane) and **Open** (starts it in a pane). See [Fleet](/fleet/#stopped-agents).

### When AgentMux restarts

Agents with no pane that were running when AgentMux stopped come back when it starts again, a few seconds apart, most recently active first, whatever their last turn was. An agent the idle sweep was keeping running (one holding a claimed Kanban task, say) isn't dropped for having been quiet.

One you stopped, and one signed out or out of quota, stay stopped until a message or **Start**.

To go back to closing a pane stopping its agent, set `agents:always_available` to `false` in [settings](/settings/#agent-settings).

## When an agent fails

AgentMux classifies each failure (`crates/srv-core/src/agents/failure.rs`) and shows a row with the actions that fit it (`frontend/app/view/agent/failure/failure-accessory.ts`). A refused sign-in, a missing account, a usage limit and a refused model route are shown in the [can't-run panel](/agent-pane-messages/#the-cant-run-panel) instead, with the account buttons.

| Failure | Actions |
|---|---|
| Rate limited, API overloaded, network error | Retries automatically after about 5, 15, 30, 60 and then 120 seconds, then waits for you. **Retry now** at any time. |
| No answer yet | After two minutes with no reply from the agent's model. **Retry** sends the message again. |
| Context window exceeded | **New session** |
| Hit the turn limit | **Continue** |
| CLI couldn't start | **Provider setup** |
| Process killed, no output, or other error | **Retry** |
| Agent was deleted | No retry |
| Running in another AgentMux instance | **Take over**, then **Confirm take over**. This stops the agent in the other instance and runs it here. |

Rows with an explanation or captured CLI output also have **Details**, and every row has a dismiss button.

A failure row follows what is true now, so it does not stay on screen after its cause is gone. A completed turn clears any failure row. The panel clears when AgentMux sees that the agent can work again, and an out-of-quota panel also when the limit's reset time has passed. Unless you turned it off, AgentMux moves an agent that hit a usage limit to another signed-in account with quota by itself once its turn ends: see [Moving to another account when a limit is hit](/identity/#when-an-agent-hits-its-usage-limit).

The retry row of a rate limit, an overload or a network error is one muted line once the automatic retries are used up. It shows the failure's title and how long ago it happened, with "no longer retrying", **Retry** and **×**. See [What the agent pane shows](/agent-pane-messages/#failure-rows).

When a login's sign-in expires or is refused, AgentMux does not leave its agents stopped on it. Once their turn is over, it moves them to another valid login of the same account, else to another signed-in account of the same provider that has quota. It never picks one marked off with **Fail over to this account** in its right-click menu. `agent:accountfailover` set to `false` turns the moves off. The panel then says **Moved to** *account*, with **Undo**.

An agent whose turn stopped on the expired login is told that its last step may not have finished and to check `git status` and its pull request before it carries on.

You get one notification that a login needs signing in again, and [Fleet](/fleet/) shows a row for that login with **Sign in again**, which opens **Connectors → Accounts**.

<a id="host-and-container-agents"></a>
## Native and container agents

**Native agents** run the CLI directly on your computer, with access to your files, environment and credentials.

**Container agents** run each turn inside a Docker container that sees only the agent's workspace and its Personal Memory. Claude Code, Pi, OpenCode, Grok Build, Hermes Agent and DeepSeek Harness have a container build; Codex CLI, GitHub Copilot CLI, Antigravity CLI and Muse Code are Native-only, and their new-agent panel says so.

The container option needs a container runtime running: Docker, or Podman through its Docker-compatible socket. If it's greyed out as "Docker not detected", start Docker Desktop or your runtime; the panel notices within a few seconds. [Container agents](/container-agents/#making-a-container-agent) lists the runtimes AgentMux looks for.

The Claude template suggests the container runtime, so when Docker is running, its new-agent panel preselects it. Choose **Native (runs on this computer)** if you want a Native agent. For a container agent the panel also asks for a **Container image**: **Standard**, or **Developer**, which adds a build toolchain.

The first turn of a container agent can take minutes: the pane shows a **Preparing…** line while the image is downloaded, the container started and the agent CLI installed.

[Container agents](/container-agents/) covers the images, CPU and memory limits, build caches, git and GitHub, and what a container agent can and can't do.

## Skills

Skills are reusable procedures an agent follows when they are relevant; only a skill's name and description are in its context until it uses one. AgentMux comes with one, `disk-cleanup`, and you add the rest in [Mind → Skills](/memory/#skills) (**+ New skill**).

A skill reaches the agents it is bound to and the agents its reach covers: every agent, or only agents created from then on, which is where a new skill starts. The **Agents and skills** grid there shows how each agent gets each skill, and lets you bind, unbind or opt one agent out. There are two kinds:

| Kind | Description |
|------|-------------|
| **Slash command (/trigger)** | A prompt the agent runs when you type its trigger |
| **Agent Skill (SKILL.md)** | A skill in the SKILL.md format (beta) |

See [Skills](/memory/#skills) for when to use a skill instead of Global Memory, and how binding works:

![Mind → Skills: the skill list, with + New skill, Import a skill…, Browse the catalog and Agents and skills above it](../../assets/screenshots/memory/memory-skills.png)

AgentMux writes skills into the agent's working directory as Claude Code slash commands (`.claude/commands/`) and skills (`.claude/skills/`), so they take effect for Claude Code agents (`crates/srv-core/src/backend/agent_config.rs`, `build_config_files`).

## Seats

An agent's **seat** says where it sits in your team: what kind of agent it is, whom it reports to and what it owns. It has five parts:

| Part | What it is |
|---|---|
| **Role** | **Foreman**, **Leader**, **Worker**, **Specialist**, **Tester**, **Analyst** or **Super agent**. Required. The **Foreman** is the agent you work with: it takes what you ask for and hands it to the leaders. Only one agent can be the **Foreman**. Only one agent can be the **Super agent**: the one that reviews sensitive operations, such as an agent's request to upgrade AgentMux, to install a widget it built or to control a desktop app. Giving the role to another agent moves it, and the first goes back to the role it had. The foreman and the super agent are never the same agent. |
| **Qualifier** | Optional, up to 40 characters, shown after the role: "Leader · product". |
| **Reports to** | The agent's **lead**: another agent on this computer, or the operator (you). An agent can't be its own lead, and following the leads up must end at you. |
| **Also reports to** | Optional, up to 4 more agents the agent works for (**Add**, **Remove**, **Choose an agent**). A further lead assigns and unblocks its work; only the agent it reports to holds the powers below. |
| **Area** | Optional, one line of up to 120 characters: what the agent owns, such as "user docs, changelog". |
| **Steward of this computer** | Optional, a duty on top of the role: the agent looks after this computer's disk space, updates and agents, and gets the computer's notes. One agent on a computer holds it, shown as a second tag, **Steward**. |

Seats are mostly labels: the Kanban doesn't refuse a task outside an agent's area. Three things follow from a seat. The **Super agent** seat decides which agent reviews sensitive operations. A **Leader**, the **Foreman** and the **Super agent** can change other agents' seats and retire agents. And the agent an agent **Reports to** holds a lead's powers over it: it can change its seat, retire or export it, read its history, change its scheduled jobs and mute it. A further lead (**Also reports to**) holds none of these.

Setting or changing a seat never renames an agent and never moves its memory or keys. Agents read each other's seats with the `Agents` tool (see [Where seats show](#where-seats-show)).

Once an agent on this computer has a seat, AgentMux tells each agent that has one how work runs, what its role does and whom it answers to. The text is in the agent's startup instructions. A running agent is told when it changes, and gets it again after a compaction. When a claimed task, a filed task or a message strays from it, the answer to that call has a one-line reminder; nothing is refused.

### Setting a seat

You set a seat from the UI (an agent can also set seats, with the `Agents` tool's `set_seat`; see [Where seats show](#where-seats-show)):

- In the agent's pane: right-click the pane and choose **Seat…**.
- In **My Agents**: the tile's panel → **Seat…**. It opens the same editor in the panel, so the agent doesn't have to be open.

The editor says "*name*'s seat: its role, whom it reports to and what it owns. Only you set it; agents read it." Choose a **Role**, fill in **Qualifier**, **Reports to**, **Also reports to** and **Area** if you want them, and click **Save**. **Clear** removes the seat.

The seat is kept on the agent's definition, so every version of the channel shows the same one. An agent with no saved definition can't have a seat; the editor says so.

### Importing a roster

To seat several agents at once, click **Import roster…** at the bottom of the seat editor and paste a JSON object that maps each agent, by name or uid, to its seat:

```json
{
  "Planner": { "role": "leader", "qualifier": "product", "lead": null, "area": "roadmap, specs" },
  "Reviewer": { "role": "specialist", "qualifier": "review", "lead": "Planner", "area": "pull request reviews" },
  "Docs writer": { "role": "worker", "lead": "Planner", "area": "user docs, changelog" }
}
```

`role` is one of `foreman`, `leader`, `worker`, `specialist`, `platform_tester` and `analyst`. A `lead` of `null` or `"operator"` means you. A list of objects, each naming its agent in an `agent` field, works too.

Click **Preview**. Each agent, and each lead, is matched by uid or by exact name.

- **Will set** lists the seat each agent will get.
- **Not resolved (left alone)** lists the lines that don't match exactly one agent, or that aren't valid, each with the reason; nothing is guessed.

**Apply** (**Apply 3 seats** for the example) sets the resolved seats, leads before their reports, and shows how each one went (`frontend/app/view/agent/seat-roster.ts`).

### Where seats show

- **My Agents**: a role badge next to the agent's name ("Worker" for the Docs writer above), and a line under its account: "reports to Planner · user docs, changelog".
- **The pane header**: hovering over an agent's tab shows its seat in the tooltip: "Leader · product — reports to the operator — roadmap, specs". An agent with further leads has "also reports to" and their names after the first lead: "Leader · product — reports to the operator — also reports to Reviewer — roadmap, specs". The same line shows when you hover over the seat badge in Fleet and an owner on a Kanban card.
- **[Atlas](/atlas/)**: a line of long dashes from each further lead to the agent it also leads.
- **[Fleet](/fleet/)**: the role badge after each agent's name. Once an agent there has a seat, a **Group by** control appears above the list, with **None** and **Lead**.
  - With **Lead**, the agents that report to you are listed under **The operator**, each followed by its own reports, one step in.
  - Agents whose lead has no pane open are grouped under that lead's name, agents with no seat under **No seat**, and agents of other AgentMux instances that report no seat under **Other instances**.
  - A LAN computer's agents that report a seat are grouped by their lead like the rest, within their own machine and channel.
  - Each Fleet pane remembers its choice (`frontend/app/view/swarm/swarm-seat-groups.ts`).
- **[Kanban](/kanban/)**: hovering over a card's owner shows the owner's seat. Once an agent has a seat, the toolbar has a **Reports to** filter: anyone, the operator, or one lead.
  - It keeps the tasks whose owner (the agent holding the task, or else the one it waits for) reports to that lead.
  - The lead's own tasks aren't included (`frontend/app/view/kanban/kanban-seats.tsx`).
- **Agents can set seats too.** The `Agents` tool's `set_seat` sets or clears the seats of agents on this computer in one call, checked together and written all or none, and recorded under the caller's name.
  - A seat's lead can be given as `Name@host` for an agent on another computer on your LAN (`Reviewer@laptop`): the name has to be in the LAN list, and `Agents` `list` and Fleet show it that way.
  - A lead on another computer set this way is kept when you edit the seat's other fields in the UI.
  - Further leads are given the same way, in the seat's `also_leads`.
  - Who may change a seat: an agent changes its own, but can't make itself a **Leader** or the **Foreman** (the foreman may make itself a leader). Another agent's seat changes only by the agent it reports to, by a **Leader**, by the **Foreman** or by the **Super agent**; a further lead can't. The **Super agent** seat moves only from its holder, or by you. A refusal says why and whom to ask, and the whole call is refused.
  - An agent on another computer on your LAN that sets a seat here counts as a **Leader**, the **Foreman** or the **Super agent** only when its own computer lists it with that role to the LAN.
- **MuxAPI**: in the `Agents` tool's `list`, each entry in `host.agents` has a `seat`: `{role, qualifier, lead: {id, name}, area}`, or `null` when it has none.
  - A `lead` of `null` means the agent reports to you.
  - Agents on LAN peers have theirs in the `lan` entry's `agent_seats`.
  - This is how a leader finds out who reports to it. See [MuxAPI → Agents](/internals/muxapi/#agents).

### Spawned workers

An agent can open a worker, a new agent it coaches, with the `Agents` tool's `spawn`. A leader's workers open together in a tab of their own, named `<Leader> team`, in the leader's workspace. The tab is made the first time and reused after, so a leader that lives in your main tab doesn't fill it with workers.

A parked leader's workers open in the tab the leader was parked from (or where its workers already are), not in the tab you are looking at. If the team tab can't be made, the workers open in the leader's tab.

A worker with no seat of its own is shown with one anyway: **Worker · spawned**, reporting to the agent that spawned it. That seat is worked out each time it's read and never stored (`crates/srv-core/src/backend/agent_seat.rs`, `effective_seat`).

The worker's seat editor marks it "From spawn"; save a seat there to give the worker one of its own, which then wins. Clearing it brings the spawned seat back.

### Agents on other computers

Each computer keeps the seats of its own agents, so set an agent's seat on the computer it runs on.

A lead is usually an agent on the same computer; an agent on another computer on your LAN can be a lead too, set as `Name@host` with `Agents` `set_seat`.

Agents on other computers on your LAN show the seat that computer reports: [Fleet](/fleet/#agents-on-other-instances) shows their role badge and groups them by their lead. Agents you reach only through MuxBus Cloud show no seat.

## Next Steps

- [Auth flows](/auth/): sign-in and credential storage per provider
- [Instruction sets](/instruction-sets/): the full instruction set reference
- [Pane types](/pane-types/): all pane types, including agent panes
- [Configuration](/config/): global and per-agent settings
