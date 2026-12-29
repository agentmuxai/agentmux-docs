---
title: "Data sovereignty"
description: "What stays on your machine, what AgentMux sends out and when, and what works offline — itemized."
---

AgentMux runs locally and has no telemetry. It still makes some network calls of its own, a few of them automatically. This page lists every one, so you can verify the claims and decide what to allow.

## What stays on your machine

These are stored only on the local filesystem, under `~/.agentmux` (see [Identity & credential storage](/security/identity-credential-storage/#where-agentmux-keeps-data) for the layout):

- **Session state:** panes, layout, settings, terminal scrollback, and agent output, in local SQLite databases.
- **Conversation transcripts**, continuity summaries, held messages, and AgentMux's record of your agents' memory and Global Memory. AgentMux keeps the secrets it holds out of the stored conversation (see [Kept out of conversations](/security/identity-credential-storage/#kept-out-of-conversations)).
- **Identity metadata:** accounts, instruction sets, and pointers to credentials. Most secrets are in the OS secret store or the provider CLIs' own login directories; [Identity & credential storage](/security/identity-credential-storage/#credentials-that-arent-secretrefs) lists the ones kept in plaintext.
- **Logs** and, on Windows, crash dumps (written to a folder of your own profile, `%LOCALAPPDATA%\CrashDumps\agentmuxsrv\`, never uploaded).

AgentMux doesn't upload any of this. But your prompts and your agents' work do leave the machine whenever an agent talks to its model provider, and AgentMux itself sends excerpts of Claude agents' conversations to Anthropic (see [Background model calls](#background-model-calls)).

## What AgentMux never does

- **No telemetry, analytics or usage pings.** The frontend's telemetry hooks have no backend: the server accepts `TelemetryUpdate` and discards it. The `telemetry:*` settings only control the local system-stats graph.
- **No crash reporting.** Crash dumps stay on disk.
- **No license check.** AgentMux is open source under Apache 2.0.
- **No Chromium background traffic.** The embedded Chromium is started with background networking, component updates, domain reliability reporting and field trials disabled (`crates/cef/src/app/mod.rs`).

## What leaves your machine, and when

### Your agents' model traffic

Each agent CLI (Claude Code, Codex, Gemini, and the rest) talks directly to its provider over HTTPS. **AgentMux is not a proxy for this traffic**, with one exception. An agent on a [model route](/model-routes/), and a container agent that uses an Anthropic API key or a model server of its own, sends its requests to AgentMux's server on this computer. The server adds the key and passes them on to `openrouter.ai`, to Amazon Bedrock (`bedrock-runtime.<region>.amazonaws.com`), to `api.anthropic.com` or to your model server. The provider's own terms govern the data. To inspect or block it, use OS-level tools (proxy, firewall, packet capture); the CLIs use whatever you configure.

### Harness defaults AgentMux changes

Some harnesses send telemetry, update themselves, or read other tools' configuration by default. For OpenCode, Grok Build, DeepSeek Harness, Muse Code and Hermes Agent, AgentMux sets each documented opt-out it can when it launches the agent:

| Harness | What AgentMux turns off |
|---|---|
| OpenCode | Self-update (`OPENCODE_DISABLE_AUTOUPDATE=1`), and reading your Claude Code instructions in `~/.claude/` (`OPENCODE_DISABLE_CLAUDE_CODE_PROMPT=1`) |
| Grok Build | Telemetry (`GROK_TELEMETRY_ENABLED=false`), self-update (`GROK_DISABLE_AUTOUPDATER=1`), and importing Claude Code's and Cursor's rules, skills, agents, MCP servers, hooks and sessions (the `GROK_CLAUDE_…_ENABLED` and `GROK_CURSOR_…_ENABLED` variables, set to `0`) |
| DeepSeek Harness | Telemetry (`DSH_TELEMETRY_DISABLED=1`), and the upload of session logs to DeepSeek with each request. No variable controls that upload, so AgentMux writes a profile patch into DeepSeek Harness's config folder that turns it off. It does this only when you have no patch there; delete or edit the file to change it. |
| Muse Code | Telemetry (`TBH_DISABLE_TELEMETRY=1`) and self-update (`MUSE_NO_AUTO_UPDATE=1`) |
| Hermes Agent | Installing optional packages while it runs (`HERMES_DISABLE_LAZY_INSTALLS=1`), so the pinned install does not change under a running agent |

What AgentMux doesn't change:

- **Muse Code** subscriptions run in contributor mode by default, which lets Meta train on your content. That is an account setting; change it in Muse Code's settings.
- **Grok Build** and **Muse Code** read project rules only in a trusted folder. AgentMux trusts the agent's own folder for them, not the repositories the agent works in.

### Automatic, without a click

| Call | Destination | What is sent | When |
|---|---|---|---|
| AgentMux update check and download | `github.com` (the releases page and API, then the release file and its signed manifest) | An ordinary HTTPS request for the latest release | A minute after start and about every six hours, with the download in the background; switch off with `update:auto` and `update:autodownload`. See [Update model](/security/update-model/) |
| DeepSeek account balance | `https://api.deepseek.com/user/balance` | The DeepSeek API key from the Vault entry labelled **DeepSeek API key**, in one request header | About every five minutes, only while an agent runs on the DeepSeek Harness and the Vault holds that entry (`crates/srv-core/src/backend/dsh_balance.rs`) |
| Background model calls | Anthropic, through the Claude agent's own CLI | Excerpts of that agent's conversation | See [Background model calls](#background-model-calls) |
| Supervisor verdicts | Anthropic, on the judging Claude account (or that agent's own model server), or the route model or local model server that [`supervisor:judge`](/fleet/#who-judges) uses | The end of the supervised agent's conversation and, when it holds Kanban tasks, their titles, the start of their briefs and the state of their pull requests | Only for agents the Supervisor is on for, when a turn ends or looks stuck. **Off by default** (`supervisor:enabled`); once on, a worker holding a task is put in Steady unless `supervisor:autoworkers` is off |
| Pull request status for Kanban | `api.github.com` | The repository's name and the pull request's number or branch, with no credential | When an agent holding a task opens a pull request, and then about every ten minutes while a task's linked pull request is open. While a merged task waits for a release, the repository's releases are read about every half hour (`crates/srv-core/src/backend/kanban/prs.rs`) |
| Link favicons | `https://www.google.com/s2/favicons?domain=<host>` | The hostname of each result | Whenever an agent's web-search or web-fetch results are shown |
| Markdown images | The image's own server | An ordinary image request | Whenever rendered Markdown contains an image URL |
| Browser pane Home page | `https://agentmux.ai` | An ordinary page load | When a browser pane opens without a URL |
| Browser address bar | Your default search engine (Google) | Each edit of what you type, before you press Enter, to get suggestions; on Enter, text that isn't a URL is searched | Suggestions are on by default, as in Chrome. Turn them off with **Settings ▸ Browser ▸ Search suggestions while typing** (`browser:searchsuggestions`); then only the search on Enter is sent. Incognito tabs never ask for suggestions. See [Suggestions as you type](/browser-pane/#suggestions-as-you-type) |
| MuxBus Cloud | `wss://muxbus-ws.agentmux.ai`, `https://muxbus.agentmux.ai` | Your local agent names (to subscribe), relayed message bodies and sender names, keep-alives. Agent leases, renewed every 20 seconds per registered agent, with this machine's hostname, channel and AgentMux version. Each agent's WAN public key, certified by this install and labelled with the install's id and hostname, for the account's key directory; and, on messages whose signature is carried, that signature and the ids it covers | **Only after you sign in**; from then on, at every launch until you sign out |
| This computer's entry in your device list | `https://muxbus.agentmux.ai` | Hostname, platform, channel and AgentMux version, how many channels are running, and for each agent its name, whether it is native or in a container, its state and its one-line summary of what it is working on | **Only while signed in to MuxBus Cloud**: at start, on changes and about once a minute. On by default: `cloud:publishpresence` turns the entry off, and `swarm:sharesummaries` leaves the summaries out. A headless server does the same; dev builds and isolated homes don't ([Publish this computer to my devices](/lan-discovery/#publish-this-computer-to-my-devices)) |
| LAN discovery | Your local network | See [Network exposure](/security/network-exposure/#mdns-and-the-udp-probe-what-they-reveal) | **Only with LAN discovery on** (off by default) |
| Remote operations and fleet Global Memory | Other AgentMux machines on your local network that this one has proven | Signed requests from your agents (start or stop an agent, accounts, tasks, logs) and the Global Memory entries whose reach is `fleet`: name, instructions and context files | **Only with LAN discovery on.** Set `network:remote_ops` to `false` to turn off both (see [Remote operations](/lan-discovery/#remote-operations)) |

MuxBus Cloud is AgentMux's hosted relay for agent-to-agent messages across machines. Relayed messages travel over TLS but are not end-to-end encrypted, so the service can read them. Signed out, the app makes no MuxBus connections.

### Background model calls

For a Claude agent that belongs to an agent definition, AgentMux runs extra, short model calls through that agent's own Claude CLI and account (model `claude-haiku-5-5`, `invoke_haiku` and `AMBIENT_MODEL` in `crates/srv-core/src/ambient/cli.rs`). These calls send excerpts of the agent's conversation to Anthropic, the same provider the agent already uses. The purposes defined in code are:

- a running **continuity summary** of the conversation, written after the first completed turn and refreshed once three new user turns have accumulated, or after ten minutes with at least one new turn (`crates/srv-core/src/backend/continuity_state.rs`). Set `agent:continuity` to `off` on an agent pane to stop it;
- activity summaries, agent-definition summaries, names for subagents and dispatches, next-prompt suggestions, and narration.

Obvious secrets are redacted from the continuity-summary prompt, but it is still your conversation.

### When you ask for it

| Feature | Destination |
|---|---|
| Checking for an AgentMux update on request (**Check for update** in the instance panel, or an agent's `App` tool) | `github.com` (the releases page and API) |
| Installing an agent CLI | `registry.npmjs.org`; your own npm configuration is ignored |
| Toolchain pane version check | `registry.npmjs.org/<package>/latest`, when the pane opens (cached 6 hours) or on request |
| Installing jq or ripgrep from the tool catalog | GitHub release downloads |
| Browsing the widget catalog or the skill catalog, and installing from them | `agentmuxai.github.io` |
| Installing a harness that isn't on npm | AgentMux downloads it, never the vendor's installer script. Grok Build: `x.ai`. Muse Code: `lookaside.facebook.com`. Hermes Agent: `github.com` (the pinned `uv` and its Python), `pypi.org` and `files.pythonhosted.org` (its wheels). |
| One-click Node.js, Git or Python install | winget, Homebrew, or your Linux package manager |
| Validating a credential in Connectors → Accounts | `api.github.com/user`, `api.openai.com/v1/models`, `api.anthropic.com/v1/models`, or Slack `auth.test`, carrying the credential. An agent can also trigger this with the `Identity` tool (action `validate`). |
| Signing in to MuxBus Cloud | AgentMux's sign-in service (`auth.agentmux.ai`) and `muxbus.agentmux.ai` |
| OAuth sign-in for Google, Microsoft, GitHub or Slack accounts | That provider's OAuth endpoints. Google Calendar, Google Drive, Microsoft and Slack run only with an OAuth app of your own. Gmail can also use AgentMux's own early-access client, which first reads whether early access is open from `raw.githubusercontent.com`. GitHub uses AgentMux's GitHub App through AgentMux Cloud, or an OAuth app of your own. |
| Agents using a Google account you connected | Google's Gmail, Calendar and Drive APIs (`gmail.googleapis.com`, `www.googleapis.com`). What an agent reads there goes to its model provider. |
| Voice input | Groq's transcription API by default, and only once you set a Groq API key. The local Whisper engine runs offline, but downloads its model from Hugging Face the first time unless you point it at a model file. |
| Discord, Telegram, Slack and WhatsApp bridges | Those services' APIs. Each bridge is off until you enable it and supply a token. |
| Drone workflow API steps | The URLs you configure. Private addresses are blocked. |

### MCP servers

MCP servers are programs your agents run. What they connect to is up to them. AgentMux's default MCP catalog includes servers that reach the internet when used (fetch, playwright, context7), and every default server is downloaded from npm or PyPI when an agent first starts it (see [Update model](/security/update-model/#default-mcp-servers)).

## What you control

| Setting | Default | Effect |
|---|---|---|
| LAN discovery | Off | LAN listeners, mDNS, UDP discovery, messages to and from LAN peers, remote operations |
| `network:remote_ops` | On (needs LAN discovery) | Whether this machine carries out typed requests from agents on other machines, and takes part in the fleet Global Memory sync |
| MuxBus Cloud sign-in | Signed out | All MuxBus traffic |
| `cloud:publishpresence` | On (needs a MuxBus Cloud sign-in) | This computer's entry in your device list |
| `swarm:sharesummaries` | On | Each agent's one-line summary of its work, shown to your signed-in devices and, with LAN discovery on, to your network |
| `agent:continuity` (per agent pane) | On for Claude agents with a definition | Continuity-summary model calls |
| `supervisor:enabled` | Off | Supervisor verdicts, which send an agent's conversation to a judge |
| Voice engine | Groq (inactive without a key) | Where audio is sent |
| Messaging bridges | Off | Discord, Telegram, Slack, WhatsApp |
| Crash reporting | Not applicable: it doesn't exist | — |
| Update check and download | On (`update:auto`, `update:autodownload`) | `github.com`: the releases page and API, then the release file and its signed manifest |

## Offline and air-gapped use

**The AgentMux app itself works offline:** terminals, editors, layout, stored conversations, and local agent-to-agent messaging. Calls that need the network degrade: favicons don't load, MuxBus is unavailable.

**Agents need a model endpoint.** Without network access to a provider, an agent can't work. What AgentMux itself supports:

- A **Claude Code** agent can be pointed at another Anthropic-compatible endpoint, for example one inside your network, with the agent definition's model vendor base URL. AgentMux passes it as `ANTHROPIC_BASE_URL` (`crates/srv-core/src/backend/providers.rs`).
- For every other provider, AgentMux has no base-URL setting and rejects one. An agent definition's environment block can set extra variables, but not ones AgentMux already sets.
- AgentMux has no setting of its own for a local model with any provider. Whether a CLI can use a local model is up to that CLI.

**Agent CLIs must be installed first.** AgentMux installs them itself, at the version it was tested with, from the public npm registry, from the vendors' release addresses and, for Hermes Agent, from GitHub (its pinned `uv` and its Python) and PyPI (its wheels). It ignores your own npm configuration, so a mirror you name there is not used.

On an isolated network, you have two options:

- Install on a connected machine running the same AgentMux version and copy the folders: CLIs live in `~/.agentmux/shared/cli/<provider>/<pinned version>/`.
- Switch on **Use my own installed harness** for a harness in the Toolchain pane and put your own copy on `PATH`.

Remove or pre-install the default MCP servers, which are otherwise downloaded on first use.

## Verifying the claims

- **Watch the traffic.** Run AgentMux behind a proxy or packet capture. Expect your agents' provider traffic, the model-list call at launch, favicon and image loads, and the features you use from the tables above.
- **Read the source.** Outbound HTTP in the Rust code goes through `reqwest`: search for `reqwest` and `https://` under `crates/srv/src`, `crates/cef/src` and `crates/launcher/src`. The frontend's external loads are the favicon URLs in `frontend/app/view/agent/components/tool-renderers/SearchResults.tsx` and `WebFetchResult.tsx`, and the browser pane's `DEFAULT_BROWSER_URL` in `frontend/app/view/browser/browser-model.ts`.
- **Inspect the databases.** The `.db` files under `~/.agentmux` are ordinary SQLite files; open them with the `sqlite3` CLI.

---

**Source-of-truth references**:
- `crates/srv/src/server/service/client.rs` — `TelemetryUpdate` accepted and ignored
- `crates/srv/src/server/app_api/session.rs`, `crates/srv-core/src/backend/continuity_state.rs` — background model calls
- `crates/srv-core/src/muxbus/cloud_subscriber.rs`, `crates/srv-core/src/muxbus/relay.rs`, `crates/srv-core/src/muxbus/pkce.rs`, `crates/srv-core/src/muxbus/wan_lease.rs`, `crates/srv-core/src/muxbus/wan_publish.rs` — MuxBus Cloud
- `crates/srv-core/src/identity/key_validator.rs`, `crates/srv-core/src/identity/oauth_client.rs` — validation and OAuth
- `crates/srv/src/server/cli_handlers.rs`, `crates/srv-core/src/backend/tool_store.rs`, `crates/srv/src/server/system_install_handlers.rs` — installs
- `crates/srv/src/server/voice.rs` — voice input
- `crates/cef/src/app/mod.rs` — Chromium background networking switches

**Marketing claims this page substantiates**: "zero telemetry" on [agentmux.ai](https://agentmux.ai).
