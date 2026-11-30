---
title: "Data sovereignty"
description: "What stays on your machine, what AgentMux sends out and when, and what works offline — itemized."
---

AgentMux runs locally and has no telemetry. It still makes some network calls of its own, a few of them automatically. This page lists every one, so you can verify the claims and decide what to allow.

## What stays on your machine

These are stored only on the local filesystem, under `~/.agentmux` (see [Identity & credential storage](/security/identity-credential-storage/#where-agentmux-keeps-data) for the layout):

- **Session state:** panes, layout, settings, terminal scrollback, and agent output, in local SQLite databases.
- **Conversation transcripts**, continuity summaries, held messages, and AgentMux's record of your agents' memory and Global Memory. AgentMux keeps the secrets it holds out of the stored conversation (see [Kept out of conversations](/security/identity-credential-storage/#kept-out-of-conversations)).
- **Identity metadata:** accounts, bundles, and pointers to credentials. Most secrets are in the OS secret store or the provider CLIs' own login directories; [Identity & credential storage](/security/identity-credential-storage/#credentials-that-arent-secretrefs) lists the ones kept in plaintext.
- **Logs** and, on Windows, crash dumps (written to a folder of your own profile, `%LOCALAPPDATA%\CrashDumps\agentmuxsrv\`, never uploaded).

AgentMux doesn't upload any of this. But your prompts and your agents' work do leave the machine whenever an agent talks to its model provider, and AgentMux itself sends excerpts of Claude agents' conversations to Anthropic (see [Background model calls](#background-model-calls)).

## What AgentMux never does

- **No telemetry, analytics or usage pings.** The frontend's telemetry hooks have no backend: the server accepts `TelemetryUpdate` and discards it. The `telemetry:*` settings only control the local system-stats graph.
- **No crash reporting.** Crash dumps stay on disk.
- **No license check.** AgentMux is open source under Apache 2.0.
- **No Chromium background traffic.** The embedded Chromium is started with background networking, component updates, domain reliability reporting and field trials disabled (`crates/cef/src/app/mod.rs`).

## What leaves your machine, and when

### Your agents' model traffic

Each agent CLI (Claude Code, Codex, Gemini, and the rest) talks directly to its provider over HTTPS. **AgentMux is not a proxy for this traffic.** The provider's own terms govern the data. To inspect or block it, use OS-level tools (proxy, firewall, packet capture); the CLIs use whatever you configure.

### Harness defaults AgentMux changes

Some harnesses send telemetry, update themselves, or read other tools' configuration by default. For the nine newest harnesses, AgentMux sets each documented opt-out it can when it launches the agent:

| Harness | What AgentMux turns off |
|---|---|
| Kilo Code CLI | Self-update (`KILO_DISABLE_AUTOUPDATE=1`), and reading your Claude Code instructions in `~/.claude/` (`KILO_DISABLE_CLAUDE_CODE_PROMPT=1`) |
| Cline CLI | Self-update (`CLINE_NO_AUTO_UPDATE=1`) |
| OpenCode | Self-update (`OPENCODE_DISABLE_AUTOUPDATE=1`), and reading your Claude Code instructions in `~/.claude/` (`OPENCODE_DISABLE_CLAUDE_CODE_PROMPT=1`) |
| goose | Telemetry (`GOOSE_TELEMETRY_OFF=1`), and the OS keyring (`GOOSE_DISABLE_KEYRING=1`): goose keeps its keys in a file in its config folder instead |
| Grok Build | Telemetry (`GROK_TELEMETRY_ENABLED=false`), self-update (`GROK_DISABLE_AUTOUPDATER=1`), and importing Claude Code's and Cursor's rules, skills, agents, MCP servers, hooks and sessions (the `GROK_CLAUDE_…_ENABLED` and `GROK_CURSOR_…_ENABLED` variables, set to `0`) |
| DeepSeek Harness | Telemetry (`DSH_TELEMETRY_DISABLED=1`), and the upload of session logs to DeepSeek with each request. No variable controls that upload, so AgentMux writes a profile patch into DeepSeek Harness's config folder that turns it off. It does this only when you have no patch there; delete or edit the file to change it. |
| Aider | Analytics (`--analytics-disable`), update checks (`--no-check-update`), release notes, and edits to your repository's `.gitignore` (`--no-gitignore`) |
| Crush | Usage metrics (`CRUSH_DISABLE_METRICS=1`, `DO_NOT_TRACK=1`), and downloading a newer model-provider list (`CRUSH_DISABLE_PROVIDER_AUTO_UPDATE=1`) |
| Muse Code | Telemetry (`TBH_DISABLE_TELEMETRY=1`) and self-update (`MUSE_NO_AUTO_UPDATE=1`) |

What AgentMux doesn't change:

- **Cline CLI** and **Kilo Code CLI** have telemetry on by default, and AgentMux sets no opt-out for it. Turn it off in their own settings if you want it off.
- **Muse Code** subscriptions run in contributor mode by default, which lets Meta train on your content. That is an account setting; change it in Muse Code's settings.
- **Crush** adds an `Assisted-by` line to the commits it makes. AgentMux leaves that to your Crush configuration.
- **Grok Build** and **Muse Code** read project rules only in a trusted folder. AgentMux trusts the agent's own folder for them, not the repositories the agent works in.

### Automatic, without a click

| Call | Destination | What is sent | When |
|---|---|---|---|
| AgentMux update check and download | `github.com` (the releases page and API, then the release file and its signed manifest) | An ordinary HTTPS request for the latest release | A minute after start and about every six hours, with the download in the background; switch off with `update:auto` and `update:autodownload`. See [Update model](/security/update-model/) |
| Claude model list | `https://api.anthropic.com/v1/models` | Your Claude login token | At each launch, if a Claude login is found in `~/.agentmux/shared/providers/claude/` or in `CLAUDE_CODE_OAUTH_TOKEN` (`crates/srv-core/src/backend/model_catalog.rs`) |
| Background model calls | Anthropic, through the Claude agent's own CLI | Excerpts of that agent's conversation | See [Background model calls](#background-model-calls) |
| Link favicons | `https://www.google.com/s2/favicons?domain=<host>` | The hostname of each result | Whenever an agent's web-search or web-fetch results are shown |
| Markdown images | The image's own server | An ordinary image request | Whenever rendered Markdown contains an image URL |
| Browser pane Home page | `https://agentmux.ai` | An ordinary page load | When a browser pane opens without a URL |
| Browser address bar | Your default search engine (Google) | Each edit of what you type, before you press Enter, to get suggestions; on Enter, text that isn't a URL is searched | Suggestions are on by default, as in Chrome. Turn them off with **Settings ▸ Browser ▸ Search suggestions while typing** (`browser:searchsuggestions`); then only the search on Enter is sent. Incognito tabs never ask for suggestions. See [Suggestions as you type](/browser-pane/#suggestions-as-you-type) |
| MuxBus Cloud | `wss://muxbus-ws.agentmux.ai`, `https://muxbus.agentmux.ai` | Your local agent names (to subscribe), relayed message bodies and sender names, keep-alives. Agent leases, renewed every 20 seconds per registered agent, with this machine's hostname, channel and AgentMux version. Each agent's WAN public key, certified by this install and labelled with the install's id and hostname, for the account's key directory; and, on messages whose signature is carried, that signature and the ids it covers | **Only after you sign in**; from then on, at every launch until you sign out |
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
| Installing Crush | npm, then Crush's install script downloads its binary from GitHub release downloads |
| Installing a harness that isn't on npm | AgentMux downloads it, never the vendor's installer script. goose: `github.com` release downloads. Grok Build: `x.ai`. Muse Code: `lookaside.facebook.com`. Aider and Kimi Code CLI: `github.com` for the pinned `uv`, then `uv` fetches its private Python, and `pypi.org` serves the packages. |
| One-click Node.js, Git or Python install | winget, Homebrew, or your Linux package manager |
| Validating a credential in Connectors → Accounts | `api.github.com/user`, `api.openai.com/v1/models`, `api.anthropic.com/v1/models`, or Slack `auth.test`, carrying the credential. An agent can also trigger this with the `Identity` tool (action `validate`). |
| Signing in to MuxBus Cloud | AgentMux's sign-in service (`auth.agentmux.ai`) and `muxbus.agentmux.ai` |
| OAuth sign-in for Google, Microsoft, GitHub or Slack accounts | That provider's OAuth endpoints. AgentMux ships no OAuth client ids, so this runs only with your own OAuth app's credentials. |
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
| `agent:continuity` (per agent pane) | On for Claude agents with a definition | Continuity-summary model calls |
| Voice engine | Groq (inactive without a key) | Where audio is sent |
| Messaging bridges | Off | Discord, Telegram, Slack, WhatsApp |
| Crash reporting | Not applicable: it doesn't exist | — |
| Update check and download | On (`update:auto`, `update:autodownload`) | `github.com`: the releases page and API, then the release file and its signed manifest |

## Offline and air-gapped use

**The AgentMux app itself works offline:** terminals, editors, layout, stored conversations, and local agent-to-agent messaging. Calls that need the network degrade: the Claude model list falls back to a built-in one, favicons don't load, MuxBus is unavailable.

**Agents need a model endpoint.** Without network access to a provider, an agent can't work. What AgentMux itself supports:

- A **Claude Code** agent can be pointed at another Anthropic-compatible endpoint, for example one inside your network, with the agent definition's model vendor base URL. AgentMux passes it as `ANTHROPIC_BASE_URL` (`crates/srv-core/src/backend/providers.rs`).
- For every other provider, AgentMux has no base-URL setting and rejects one. An agent definition's environment block can set extra variables, but not ones AgentMux already sets.
- AgentMux has no setting of its own for a local model with Mux Code or any other provider. Whether a CLI can use a local model is up to that CLI.

**Agent CLIs must be installed first.** AgentMux installs them itself, at the version it was tested with, from the public npm registry and from the vendors' release addresses; it ignores your own npm configuration, so a mirror you name there is not used. On an isolated network, install on a connected machine running the same AgentMux version and copy the folders: CLIs live in `~/.agentmux/shared/cli/<provider>/<pinned version>/`. Or switch on **Use the CLI on my PATH** for a CLI in the Toolchain pane and put your own copy on `PATH`. Remove or pre-install the default MCP servers, which are otherwise downloaded on first use.

## Verifying the claims

- **Watch the traffic.** Run AgentMux behind a proxy or packet capture. Expect your agents' provider traffic, the model-list call at launch, favicon and image loads, and the features you use from the tables above.
- **Read the source.** Outbound HTTP in the Rust code goes through `reqwest`: search for `reqwest` and `https://` under `crates/srv/src`, `crates/cef/src` and `crates/launcher/src`. The frontend's external loads are the favicon URLs in `frontend/app/view/agent/components/tool-renderers/SearchResults.tsx` and `WebFetchResult.tsx`, and the browser pane's `DEFAULT_BROWSER_URL` in `frontend/app/view/browser/browser-model.ts`.
- **Inspect the databases.** The `.db` files under `~/.agentmux` are ordinary SQLite files; open them with the `sqlite3` CLI.

---

**Source-of-truth references**:
- `crates/srv/src/server/service/client.rs` — `TelemetryUpdate` accepted and ignored
- `crates/srv-core/src/backend/model_catalog.rs`, `crates/srv/src/server/providers_handlers.rs` — model-list call
- `crates/srv/src/server/app_api/session.rs`, `crates/srv-core/src/backend/continuity_state.rs` — background model calls
- `crates/srv-core/src/muxbus/cloud_subscriber.rs`, `crates/srv-core/src/muxbus/relay.rs`, `crates/srv-core/src/muxbus/pkce.rs`, `crates/srv-core/src/muxbus/wan_lease.rs`, `crates/srv-core/src/muxbus/wan_publish.rs` — MuxBus Cloud
- `crates/srv-core/src/identity/key_validator.rs`, `crates/srv-core/src/identity/oauth_client.rs` — validation and OAuth
- `crates/srv/src/server/cli_handlers.rs`, `crates/srv-core/src/backend/tool_store.rs`, `crates/srv/src/server/system_install_handlers.rs` — installs
- `crates/srv/src/server/voice.rs` — voice input
- `crates/cef/src/app/mod.rs` — Chromium background networking switches

**Marketing claims this page substantiates**: "zero telemetry" on [agentmux.ai](https://agentmux.ai).
