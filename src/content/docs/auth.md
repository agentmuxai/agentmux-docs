---
title: "Auth flows"
description: Per-provider sign-in (OAuth vs API key), how AgentMux runs each CLI's login, and where it keeps provider credentials.
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

AgentMux supports ten providers: `claude`, `codex`, `agy`, `pi`, `copilot`, `opencode`, `grok`, `dsh`, `muse` and `hermes`. Each provider's CLI does its own sign-in and keeps its own credentials. AgentMux doesn't implement those logins: it runs the CLI's own login command and points the CLI at a config directory AgentMux manages, through the environment variable that CLI already supports (for example `CLAUDE_CONFIG_DIR` or `CODEX_HOME`).

The per-provider values come from `frontend/app/view/agent/providers/catalog.ts` (`PROVIDERS`: `authType`, `authCheckCommand`, `authLoginCommand`, `authConfigDirEnvVar`, `authExtraEnv`) and `crates/srv-core/src/backend/providers.rs`.

## Per-provider summary

| Provider | `authType` | Login command AgentMux runs | Config dir env var |
|---|---|---|---|
| Claude Code | `oauth` | `claude auth login` | `CLAUDE_CONFIG_DIR` |
| Codex CLI | `oauth` | `codex login` | `CODEX_HOME` |
| Antigravity CLI | `cli-managed` | `agy acp --login` (a link, then a code pasted back) | an account's folder, given to agy as `--gemini-dir`, with its file-token-storage switch on |
| Gemini CLI (an agent made before Antigravity CLI replaced it) | `oauth` | `gemini auth login` | `GEMINI_CLI_HOME` (plus `GEMINI_FORCE_FILE_STORAGE=true`) |
| GitHub Copilot CLI | `oauth` | `copilot login --device-code` (a link and a code) | `COPILOT_HOME` |
| Pi | `cli-managed` | `pi auth login --no-browser openai-codex` for ChatGPT (Codex); an API key for Claude or OpenRouter; `pi-acp --terminal-login` for the rest | `PI_CODING_AGENT_DIR` |
| OpenCode | `cli-managed` | `opencode auth login` | `XDG_DATA_HOME` |
| Grok Build | `oauth` | `grok login --device-auth` | `GROK_HOME` |
| DeepSeek Harness | `cli-managed` | `dsh web` (set the key on its Models page) | `DSH_HOME` |
| Muse Code | `oauth` | `muse login` (a link that carries its code) | `XDG_CONFIG_HOME` |
| Hermes Agent | `cli-managed` | `hermes auth add nous --type oauth --no-browser` (Nous Portal); `hermes setup --portal` in a Sign in pane | `HERMES_HOME` |

OpenCode keeps its sign-in under `XDG_DATA_HOME`, and Muse Code under `XDG_CONFIG_HOME`. AgentMux sets that variable to the provider's folder, and the CLI makes its own `opencode` or `muse` folder inside it. Each of these variables was checked against the installed CLI: setting it moves where the CLI keeps its sign-in.

AgentMux checks whether a CLI is signed in by running its own status command (for example `claude auth status --json` or `codex login status`).

The newest harnesses (OpenCode, Grok Build, DeepSeek Harness, Muse Code and Hermes Agent) have no status command AgentMux can rely on, so for them there is no check. The launch goes ahead, and a CLI that isn't signed in says so in the pane when its session starts.

## OAuth providers

Six providers use a login of their own:

- Claude Code
- Codex CLI
- Gemini CLI
- GitHub Copilot CLI
- Grok Build (`grok login --device-auth`, with a Grok or X account; a SuperGrok or X Premium subscription on it is used)
- Muse Code (`muse login`, with a Meta account)

All six are account-backed: an agent using one of them must have an account bound for that provider (see [Connectors → Accounts](/connectors/#accounts)).

Otherwise AgentMux refuses to start the CLI (`provider_class` in `crates/srv-core/src/identity/resolver/provider.rs`, enforced in `inject_identity_env` in `crates/srv-core/src/identity/resolver/inject.rs`).

AgentMux does not pass an API-key environment variable to these CLIs as a fallback.

## CLI-managed providers

For Pi and the five newest harnesses (OpenCode, Grok Build, DeepSeek Harness, Muse Code and Hermes Agent), the CLI keeps its own sign-in and AgentMux binds no account. AgentMux points the CLI at its shared folder for the provider, so every agent of that provider uses the same sign-in, kept apart from any copy of the CLI you use outside AgentMux.

- **OpenCode** runs signed out on its own free models. Sign in to use your own account or keys.
- **Grok Build** refuses to start a session until you sign in. It also takes `XAI_API_KEY`.
- **DeepSeek Harness** starts signed out but needs a DeepSeek API key for its first prompt. Set it on the Models page of `dsh web`, or as `DEEPSEEK_API_KEY`.
- **Muse Code** takes `META_API_KEY`.
- **Hermes Agent** keeps its sign-in, keys and settings in the folder `HERMES_HOME` points at. **Sign in** is the Nous Portal sign-in in your browser; a provider key such as OpenRouter is set with `hermes setup` under **Sign in with terminal**. Every Hermes agent has a Hermes home of its own, for its memory, skills and sessions, and reads the one sign-in the shared folder holds, never a copy of it. With no sign-in and no endpoint it says so when its session starts: "No LLM provider configured". An agent that names an OpenAI-compatible endpoint in its environment (`OPENAI_BASE_URL`, and `HERMES_MODEL` for the model it serves) gets a Hermes folder of its own, with only that endpoint in it, so two agents of one account can use different endpoints.

## Antigravity: personal and Google Workspace accounts

Antigravity CLI (`agy`) works with a personal Google account and with a Google Workspace account, and the two get different plans.

| | Personal Google account | Google Workspace account |
|---|---|---|
| Plan | The free plan, or Google AI Pro or Ultra | Workspace plans carry no Antigravity plan, higher limits or AI credits, even where the organisation has Gemini features |
| Signing in from AgentMux (a link, then a code) | Works as it is | Gives a limited starter quota, or no access at all where the admin turned off access for individuals |
| To use it fully | Subscribe to Google AI Pro or Ultra | Sign in with a Google Cloud project: **Use a Google Cloud project…** on the agent's panel (below), or in `agy`'s own sign-in in a terminal ("Use a Google Cloud project", then "Continue with Google Cloud", and pick a Gemini Enterprise license) |

AgentMux shows which account an Antigravity agent is signed in as, and which kind it is: the address is on the sign-in line (**Logged in as …**) and in the tooltip of the account chip under the composer, with "personal Google account" for gmail.com and googlemail.com and "Workspace or other domain account" for any other address. Google doesn't say, so the kind is read from the address.

When the agent runs on a Google Cloud project or a Gemini API key, the account chip's menu shows that route in a disabled row (its name only); **Sign in with another account…** changes the Google account but does not change the route.

A new sign-in for the same agent replaces the old one, and the agent restarts on it.

What a Google refusal means, and what to do. AgentMux shows each as a panel on the agent, with the fix in it, and never sends you round the sign-in again:

| The agent says | Meaning | What to do |
|---|---|---|
| "Individual quota reached" (Out of quota) | The account's plan limit (the 5-hour or the weekly window) is used up | Wait for the reset, upgrade the plan or add credits, or use another account |
| "This Google Workspace account is on Antigravity's free starter quota" (Out of quota) | The same limit, on a Workspace account: its plan is only the free starter quota | **Use a Google Cloud project…** (below), and ask your Workspace admin to turn on AI developer tools; or use a personal Google account |
| "No Antigravity license" | Google found no license for this account | A Workspace admin assigns a Gemini Enterprise license and, in the Google Cloud console under Gemini Enterprise → Settings → AI developer tools, turns on AI developer tools for the region; or use a personal Google account |
| "Account not eligible" | A Workspace admin turned off access for individuals, or the account's country or age does not qualify | The admin enables it for the organisation, or use a personal Google account |

### Using a Google Cloud project

A Workspace account's own plan is the starter quota. For real use the agent runs on a Google Cloud project instead, and the usage is billed to that project (a Gemini Enterprise license, or pay-as-you-go). On the panel of a Workspace account that is out of quota, **Use a Google Cloud project…** opens a field for the project ID (for example `my-project-123`: 6 to 30 lowercase letters, digits and hyphens). **Use this project** writes four lines into the agent's environment and starts the agent again:

```
AGY_ADC_AUTH=true
GOOGLE_CLOUD_PROJECT=<your project ID>
GOOGLE_CLOUD_QUOTA_PROJECT=<your project ID>
GOOGLE_CLOUD_LOCATION=global
```

It needs two things on the computer the agent runs on: Google Cloud's Application Default Credentials (run `gcloud auth application-default login` once, with an account that can use the project), and AI developer tools turned on for the project's region by your Workspace admin (Gemini Enterprise → Settings → AI developer tools in the Google Cloud console). Another line of the same name in the environment is replaced; every other line stays. The lines are in the agent's Environment, so you can change or remove them there; removing them puts the agent back on its Google account.

The panel's **Add account** button signs in another account for the agent. Agents with a Workspace account on Gemini Enterprise through an identity provider such as Okta or Entra ID sign in with `agy`'s "use advanced SSO config" option in a terminal.

### Which route is billed where

Each way of running an Antigravity agent is paid from a different place. “Free”
and “trial” describe a provider or project allowance, not an unlimited
AgentMux allowance; a credit only pays the route it belongs to. Choose the
route whose quota and billing owner you understand.

| Route | Billed to |
|---|---|
| `agy`'s own Google sign-in, personal account | The account's Antigravity plan (the free plan, or Google AI Pro or Ultra) |
| `agy`'s own Google sign-in, Workspace account | The free starter quota; there are no AI credits on a Workspace plan |
| A Gemini API key (`GEMINI_API_KEY=vault:<entry id>`) | Google AI Studio's own prepaid balance. A Google Cloud credit, such as a free-trial credit, does not pay it: with no balance the key answers HTTP 402 ("prepayment credits are depleted") |
| A Google Cloud project, with your own Application Default Credentials (above) | The project, on Vertex AI: its credit, a Gemini Enterprise license, or pay-as-you-go |
| A service account kept in the Vault (below) | The project, on Vertex AI, as the line above, with no `gcloud` sign-in needed |

When an agent on a Gemini API key gets that 402, the notice says so and points at the two Vertex routes.

### Billing guardrails on Vertex prompts

Billed prompts on either Vertex route (a Google Cloud project with your credentials, or a service account from the Vault) are guarded locally before they run. Until you confirm the project, a prompt is refused with a message naming the project and the two settings to set: `agy:vertex:owner_confirmed` (`true`) and `agy:vertex:confirmed_project` (the project ID). Set them in `settings.json` (or Settings).

AgentMux keeps an estimate of Vertex spend for each project and UTC month, saved across restarts, and caps it at `agy:vertex:monthly_cap_usd` (default `150` dollars). Before a prompt it estimates that prompt's cost; a prompt whose estimate would pass the cap is refused, and the message gives the cap and the amounts used and requested. The estimate is local (from model prices and token counts), not Google's bill.

**Settings → Advanced → Google Cloud billing** has the same guardrails as a panel, **Antigravity Vertex monthly cap**. It shows the connected **Project** ("No Vertex project connected" until a Vertex account is connected), the **Service account** ("Not available" when there is none) and the **Monthly cap (USD)**, and says the cap resets at the start of each UTC month. **Confirm billing guardrails** sets `agy:vertex:owner_confirmed` and `agy:vertex:confirmed_project` for the connected project, and the panel then reads "Billing guardrails confirmed". Changing the cap clears the confirmation, so you confirm again.

### Using a service account from the Vault

For an agent that should run on a Google Cloud project's credit without your own `gcloud` sign-in, give it a service account whose key stays in the Vault:

1. In the project, make a service account with only the **Agent Platform User** role (`roles/aiplatform.user`), and a key for it. An organisation may forbid service account keys (the `iam.disableServiceAccountKeyCreation` policy): the policy is changed by whoever administers the organisation, for the project or the whole organisation, and that is outside AgentMux.
2. Keep the key file in the Vault as an **API key** entry (the whole JSON file as its value; its type must be "service_account"). The Vault pane or **Terminal** `run` with `capture` does that without the file touching the disk or the chat.
3. Write one line in the agent's Environment: `AGY_VERTEX_CREDENTIALS_ENTRY=vault:<entry id>`, and start the agent again. The other lines (the project, `AGY_ADC_AUTH`, the location) are filled in from the key file unless you wrote them.

The agent never holds the key. AgentMux reads it, gets a one-hour access token from Google, and serves that token to the agent's Google libraries through a credentials file made for the launch, which names a local address that answers only the agent that file belongs to. Every exchange of the key for a token, and every refusal by Google, is a line in the entry's history in the Vault, under the agent's name. The Vault's say is asked again at every token: close the Vault to the agent, archive or delete the entry, or tag it `person-only`, and the agent gets no more tokens (the one it has lives out its hour). An entry tagged `person-only` or `master` is never used for a launch. The route doesn't run for a container agent, and a Gemini API key next to it is refused: pick one route. A process of your own user on the same computer can read the launch's credentials file, as it can read anything of yours.

## Signing in from an agent pane

When an agent pane launches, AgentMux runs the CLI's auth check. If the agent can't take a turn for want of an account or a sign-in, the pane shows the [can't-run panel](/agent-pane-messages/#the-cant-run-panel) with **Sign in** (**Sign in again** after a turn has been refused) and **Open Connectors → Accounts**; when the provider refused the sign-in, it also offers **Sign in with terminal**. When an existing account for the provider can be used instead, **Use an existing account…** is offered. See [First agent setup](/first-agent/#sign-in).

**Sign in** goes through `frontend/app/view/agent/flows/run-provider-login.ts` (`runProviderLogin`):

1. For the account-backed providers (Claude Code, Codex CLI, Gemini CLI, GitHub Copilot CLI, Grok Build and Muse Code), AgentMux first allocates an account directory and points the login there.
   - If the agent already has an account bound for the provider, that account's directory is reused.
2. It runs the login command and waits about 15 seconds for a login link in the CLI's output.
   - If it finds one, it opens it in your browser and shows the link on a **Sign in to *provider*** card in the pane. When the CLI asks for an authorization code, the card has a box for pasting it, which is passed to the running login command. A device code (GitHub Copilot CLI) is shown on the card with **Copy code**, and nothing is pasted.
   - Claude Code runs the login in a pseudo-terminal.
   - AgentMux then waits up to 5 minutes for the login to finish. **Cancel login** stops the login and everything it started.
3. A normal **Sign in** or **Connect** never opens a terminal by itself. If the CLI prints no link, it stops with "Couldn't open a browser sign-in for this provider."; only a harness whose CLI never prints a browser link runs in a **Sign in** pane on a normal **Sign in**.
   - Choosing **Use terminal instead** on the card, or **Sign in with terminal** in the agent's failure row or panel when the provider refused the sign-in, opens the login in a **Sign in** pane, a terminal pane inside AgentMux, never a window of your system's terminal.
   - For the account-backed providers it waits up to 5 minutes for the CLI's auth check to succeed in the account directory.
   - For the other providers it can't detect completion: finish the login in the pane, then sign in again from the agent.
4. On success, the account is saved and linked to the agent.

With the setting **Sign-in test mode** on (`browser:signintestmode`, see [Settings](/settings/)), step 2 opens the page in an AgentMux browser pane the agent owns instead of your own browser.

**Sign in with terminal** skips step 2 and goes straight to the **Sign in** pane.

For every other provider, no account is created: the login writes to the ambient directory described next. OpenCode, DeepSeek Harness and the sign-ins that need a terminal run in the **Sign in** pane. Pi, Muse Code and Hermes Agent sign in through the card (Pi for ChatGPT (Codex), or with an API key for Claude or OpenRouter; Hermes Agent for Nous Portal).

On a [headless server](/headless-server/) the login opens no browser on the server: the card shows the link, and you sign in from it in your own browser.

## Where credentials are stored

There are two places.

**Ambient directory.** AgentMux points every agent's CLI at the channel's directory for that provider unless a bound account overrides it (`crates/srv/src/server/app_api/agent_open.rs`):

```
~/.agentmux/shared/providers/claude/
~/.agentmux/shared/providers/codex/
~/.agentmux/shared/providers/gemini/
…
```

That is `stable`'s folder. Another channel keeps its own, at `~/.agentmux/channels/<channel>/state/providers/<provider>/`.

This is `DataPaths::provider_auth_dir` in `crates/common/src/data_paths.rs`. The subdirectory name is the provider's `authDirName` (`frontend/app/view/agent/providers/types.ts`), which is the provider id (`claude`, `codex`, `gemini`, `copilot`, `pi`, `opencode`, `grok`, `dsh`, `muse`). It belongs to one channel: every version and instance of that channel on the machine shares it, and no other channel sees it.

On Linux and macOS, AgentMux keeps its data root `~/.agentmux`, which holds both kinds of credential directory, readable only by your user account.

It creates the folder with mode 0700, and on startup it removes group and other access from an existing one (`ensure_owner_only_dir` in `crates/common/src/data_paths.rs`). On Windows your user profile's permissions already restrict it to you.

Every provider except the six account-backed ones runs on the ambient directory. The six account-backed providers need a bound account: without one the agent can't start until you sign in or bind an account.

**Account directories.** An OAuth login made through AgentMux for Claude Code, Codex CLI, Gemini CLI, GitHub Copilot CLI, Grok Build or Muse Code is saved as an account with its own directory, `<identities>/<account_id>/<provider>/`. Here `<provider>` is the `authDirName`.

When an agent is bound to such an account, AgentMux points the CLI's config-dir variable there instead of at the ambient directory. Where `<identities>` lives depends on the channel, as described next.

### Each channel keeps its own sign-ins

A channel is a complete, separate AgentMux. Besides `stable`, every channel keeps its own account list, provider sign-ins, ambient provider directories, agents, Global Memory and Vault, and its own OS keychain entries. That covers a `dev-<branch>` build from `task dev` and a local `task package` build's `local-<branch>-<hash>-<build-id>` channel. A new channel starts with nothing, and a sign-in made in one channel is not seen by another.

- **`stable`** keeps the folders and keychain names it has always used, so nothing is moved when you upgrade. `~/.agentmux/shared/` is `stable`'s own data. The headless service uses the same folder, one writer at a time.
- **Every other channel** keeps its state under its own folder (`~/.agentmux/channels/<channel>/state/`; a dev build uses `dev/<branch>/<clone-id>/state/`), and its keychain entries carry the channel name.
- **Nothing is linked.** You bring accounts across once, on purpose, with [`agentmux channel import`](#bringing-accounts-from-another-channel), which copies and never links.

See [Identity & Accounts](/identity/#persistence) for how an agent's link to an account survives an upgrade, and [Multi-instance & dev mode](/multi-instance/) for channels in general.

### Bringing accounts from another channel

`agentmux channel import --from <channel>` copies what you name from another channel on the same computer and user into the channel you run it in. Stop that channel's server first (`agentmux stop`): the command refuses while it runs, and starts nothing.

| Option | Copies |
|---|---|
| `--accounts` | Accounts and their API keys. A provider's own OAuth sign-in is listed as "sign in again here", not copied. |
| `--accounts --copy-oauth` | Also copies those OAuth sign-ins. A provider can sign the original out when either side refreshes its copy, so use it only when you accept that. |
| `--agents` | Agent definitions, not their conversations. |
| `--memory` | Global Memory and agents' native memory. |
| `--vault <filter>` | Vault entries: `all`, `tag:<tag>`, `kind:<kind>` or `id:<entry id>`. Each entry is opened with the source channel's key and sealed again with this channel's key. |

The command shows the source channel and a count per group, then asks. Accounts and the Vault are separate questions. `--yes` answers them for you, so type it yourself.

- **Missing rows are added; nothing is overwritten.** Run it again and it adds only what is still missing. Afterwards the two channels are independent.
- **Never copied:** the AgentMux Cloud sign-in (sign in again in the channel), LAN and WAN keys, per-agent cloud credentials and people. Accounts whose keys sit in another channel's sealed secret files are named as not copied.
- **Test builds.** `--import-test-account` (or `AGENTMUX_IMPORT_TEST_ACCOUNT=1`) copies only Vault entries tagged `test-account` from `stable` into a test channel, and nothing else.

### One AgentMux Cloud environment per channel

A channel remembers which AgentMux Cloud gateway its sign-in was made on. If it starts against a different gateway, it starts signed out of AgentMux Cloud: the status bar shows **Cloud: signed out (other gateway)** and `agentmux account` prints the reason. Sign out to clear the record, then sign in on the new gateway. Signing in never carries over from another channel. While the record belongs to another gateway, the AgentMux tile hides the sign-in choices and offers only **Disconnect**; a gateway record written after AgentMux starts is picked up without a restart.

## Connectors: Accounts

The **Accounts** section of [Connectors](/connectors/) (**Connectors → Accounts**) manages accounts. It shows a tile per service: **AgentMux**, **GitHub**, **Google**, **AWS**, **OpenAI**, **Anthropic**, **xAI**, **Slack** and **Custom** (`frontend/app/view/accounts/accounts-catalog.ts`, `SERVICE_CATALOG`).

### AgentMux tile

Clicking **AgentMux** opens its own sign-in panel for AgentMux Cloud.

If that sign-in stops working (its refresh was refused, or the cloud moved to a new sign-in service), the panel and the host popover in the status bar show your email with a **Sign in again** button.

AgentMux stops reconnecting with the old sign-in until you do (`frontend/app/view/accounts/AgentMuxConnectPanel.tsx`, `frontend/app/statusbar/HostPopover.tsx`).

### Other tiles

Clicking any other tile offers **Connect with OAuth**, **Add API key / token**, or both:

- **Anthropic → Connect with OAuth** runs the Claude Code login inside AgentMux.
- **OpenAI → Connect with OAuth** runs Codex's own login with a ChatGPT account.
- **xAI → Connect with OAuth** runs Grok Build's own login (`grok login --device-auth`) with a Grok or X account.
  - AgentMux opens the sign-in page in your browser with the device code already on its address, the sign-in finishes by itself, and there is no code to paste.
  - The tile has no key to add: set `XAI_API_KEY` on the agent instead.
  - The new-agent panel offers the same one-click sign-in, and **Sign in with terminal** runs the same command in a **Sign in** pane.
- **GitHub → Connect** uses AgentMux's own GitHub App through AgentMux Cloud, so it needs an AgentMux Cloud sign-in.
  - Without one the tile says **Sign in to AgentMux Cloud to connect GitHub** and offers the sign-in.
  - If you save an OAuth app of your own for GitHub (its client ID), Connect uses GitHub's device flow with it, and needs no sign-in.
  - A connected GitHub account reads "Connected as @login" in its details and asks to reconnect if you revoke it on GitHub.
- **Google** and **Slack** use a PKCE browser login with an OAuth app of your own: paste its client ID and client secret (`frontend/app/view/accounts/oauth-catalog.ts`). Gmail can also connect without one, through AgentMux's [early access](/connectors/#google-calendar-drive-and-gmail).
  - A Google account can give agents Gmail, Calendar and Drive, service by service: see [Connectors → Google](/connectors/#google-calendar-drive-and-gmail).
- **AWS** and **Custom** offer only **Add API key / token**.
- **Add API key / token** opens the Add Account form. A key you paste is kept as an `api-key` entry in the [Vault](/vault/), and the account holds only the entry's id. **Validate & Save** checks the key against the service first; this is available for GitHub, OpenAI and Anthropic keys. **Save without validating** skips the check.

The Add Account form:

![Connect Custom, a provider with no validator: Name, Provider, Kind, Display name, Secret backend, Key / token and Notes, with Save without validating and Cancel](../../assets/screenshots/memory/connectors-account-add.png)

Each account shows a status dot: green (valid), red (expired or invalid), amber (checking) or grey (unknown). For Claude Code and Codex CLI accounts, the status is refreshed from the account's credential file each time AgentMux starts a bound agent's CLI.

An agent's account is chosen from the agent: click the login email in its composer strip (see [Identity & Accounts](/identity/#changing-an-agents-account)). When an agent bound to one of these accounts starts, AgentMux sets that account's key in the agent's environment:

| Account | Environment variables |
|---|---|
| GitHub | `GITHUB_TOKEN`, `GH_TOKEN` |
| Anthropic | `ANTHROPIC_API_KEY` |
| OpenAI | `OPENAI_API_KEY` |
| AWS | `AWS_ACCESS_KEY_ID` |

These mappings are in `crates/srv-core/src/identity/resolver/provider.rs` (`provider_class`). Keys for other services are not put in the environment.

## Accounts vs the ambient directory

These are independent layers:

- **The ambient directories** are provider-scoped and belong to one channel: every instance of that channel on the machine shares them.
- **[Accounts](/identity/)** are bound per agent: a new agent takes the provider's first account, and you change it later from the account chip in the agent's composer strip. They override the ambient directory for that agent, and the six account-backed providers require one.
  - Like the ambient directories, they belong to one channel; [`agentmux channel import`](#bringing-accounts-from-another-channel) copies them to another.

Two agents in the same instance can use different accounts for the same provider.

## Manual login

For a provider that runs on the ambient directory, you can sign its CLI in yourself, outside AgentMux, by setting its config-dir variable first:

```bash
export XDG_DATA_HOME=~/.agentmux/shared/providers/opencode
opencode auth login
```

Agents using that provider without a bound account then pick up the login.

This doesn't work for the six account-backed providers: a login in the ambient directory doesn't satisfy their account requirement, so use **Sign in** in the agent pane or Connectors → Accounts. This is rarely needed; **Sign in** in the agent pane covers the usual case.

## See also

- [First agent setup](/first-agent/): provider install and sign-in
- [Identity & Accounts](/identity/): per-agent account binding
- [Multi-instance & dev mode](/multi-instance/): instance and channel layout
- [Settings reference](/settings/): settings and environment variables
