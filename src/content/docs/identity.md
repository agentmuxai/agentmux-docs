---
title: "Identity & Accounts"
description: Accounts are per-provider credential pointers; an agent binds at most one Account per provider directly, no intermediate grouping object.
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

An agent binds **directly** to Accounts, at most one per provider (`agent → account`, enforced at resolve time). An agent's **Identity** is *its set of directly-bound accounts* — a derived view, not a stored object. This decouples *what an agent does* (configured by the agent's [instruction sets](/instruction-sets/) and provider) from *who it acts as* (its bound Accounts).

## What an Account is

An **Account** is a single credential pointer — one provider, one kind, one secret reference:

| Provider class | Credential kind | Examples |
|---|---|---|
| `github` | Personal access token | repo scopes, gh CLI auth |
| `aws` | Profile name (referenced from `~/.aws/`) | dev, qa, prod |
| `anthropic` | API key or OAuth | Claude API access |
| `openai`, `google`, `slack` | API key or OAuth | provider-specific |
| `custom` | Free-form key/value | Any provider-specific token |

`AccountProvider` is `"github" | "openai" | "aws" | "anthropic" | "google" | "slack" | "custom" | "agentmux" | "xai"`, with `custom` covering anything that doesn't fit a named slot.

An agent can bind **at most one Account per provider**. A conflict (e.g. trying to bind a second `github` account) is a surfaced validation error at resolve time, not a silent pick.

**Connectors → Accounts** lists them, grouped by service:

![Connectors → Accounts: a tile per service with how many accounts are connected, and the connected accounts grouped by service](../../assets/screenshots/memory/connectors-accounts.png)

## OAuth credentials as Accounts

OAuth logins are Accounts, not a separate concept. Each Claude / Codex / Copilot OAuth login lives in its own auth-config directory, referenced by the Account's `SecretRef` (`oauth_config_dir` backend — see [Identity & credential storage](/security/identity-credential-storage/)).

Two Accounts for the same provider hold genuinely distinct OAuth sessions (work vs. personal, with different emails or organisations). Each has a **status** field (`valid` / `expired` / `invalid` / `needs_reauth` / `unknown` / `checking`). It is surfaced in [Connectors → Accounts](/connectors/#accounts) so credential health is visible without launching an agent.

The OAuth invariant: a successful OAuth flow **always** lands bound to an Account. The CLI's own `OAuthConfigDir` belongs to that Account directly, so there's no intermediate grouping object to provision (log in → Account → bind to an agent).

## How Identity is reached

Identity is **not a widget-bar entry** and an agent pane has no accounts tab. Two places show it:

- **Connectors → Accounts** is the app-wide manager.
  - Click **Connectors** in the widget bar (pinned by default), or run **Connectors** from the command palette.
  - The pane opens on its **Accounts** section, where you create, edit and delete accounts.
  - Each account card says "Used by N agents", and an open account lists those agents by name.
  - There is no standalone "Identities" section: Connectors is scoped to shared, reusable resources.
- **The composer strip** of each agent pane shows the account that agent uses, as a login email, and changes it. See [Changing an agent's account](#changing-an-agents-account).

An account row's right-click menu has **Copy account ID**, **Fail over to this account** (see [below](#when-an-agent-hits-its-usage-limit)) and, after a separator, **Delete account…**. There is no menu item that binds an account to an agent: you change an agent's account from the agent.

The view registration (`view: "identity"`, the pane tab `identityPaneTab`) exists for `pane.open` RPC and right-click menu paths, but nothing in the app opens that view.

## Changing an agent's account

A new agent takes its provider's first account, and signing in from the agent pane (**Log in**) saves the login as an account and links it. See [At launch](#at-launch). After that, an agent's account is changed from its composer strip, whether or not an account is linked yet.

On Codex, Grok Build, Muse Code and Antigravity CLI, a sign-in is the computer's login for that provider, so signing in to an account also links every agent of that provider that has no account yet to it, and the sign-in reaches them. An agent already linked to another account of the provider keeps it, and an API key account is never linked this way. Claude agents are left out: an agent with no account runs on the computer's own Claude login.

A Muse Code agent starts on the folder of the login it is linked to, so a new login or an account switch reaches a running Muse Code agent at its next message, without a stop and start.

### From the composer strip

1. Click the login email in the strip (**Account** or **Not logged in** when there is none).
   - The menu lists every signed-in account of the agent's provider, with the current one checked.
   - Beside an account that is out of quota, it says "out of quota until …" or "needs you to sign in again".
2. Choose an account. A signed-out agent's menu also has **Log in**, which runs the browser sign-in; to sign in through a terminal, use **Sign in with terminal** on the agent's panel or failure row. A Claude, Codex, Grok or Antigravity agent's menu has **Sign in with another account…**, which signs a new account in and then moves the agent to it; Muse Code's menu does not offer it.

If the agent is idle, it moves at once: its pane restarts on the new account and resumes the session. A Codex, Copilot, Grok or Gemini agent starts a new session on the new account instead, and changing back resumes the earlier one. If a turn is running, the switch waits for the turn to end, and the chip shows `current → new` meanwhile. While a turn is running, **Sign in again** in a signed-out agent's menu is disabled and marked "when this turn ends", so signing in does not restart the agent mid-turn; it is available once the turn ends.

Choosing the account the agent is already on cancels a queued switch. A notice says what happened ("Switching to *name* after this turn").

### How an account is shown

An account is shown by its email, in the menu, the cards and the pane. A Codex account shows the ChatGPT address from its login when the login carries one. There is one login per email for each provider. Signing in again to an account doesn't add a second login. Duplicate logins of one account merge into the one that works, and their agents move to it after their turn.

An email in two organisations of a provider (a personal and a Team sign-in) is two accounts with separate quotas, never merged. Each shows its organisation after the email, `user@example.com (Acme Team)`.

### Through the Identity tool

The same switch is available to agents through the `Identity` tool (see [MuxAPI → Identity](/internals/muxapi/#identity)).

- Its `accounts` action with `scope: machine` lists every signed-in account on this computer. Each has a stable id (the same on every computer for one provider account), its quota (`ok`, `limited` or `signed_out`) and the agents on it.
- `switch` takes that id, an email when only one account of it has quota, or `any with quota`.
- `agent: all limited` moves every limited agent at once.

A container agent's strip has the same menu.

Other places that change an account use the same switch:

- The can't-run panel's **Use an existing account…**.
- Fleet's strip for an account whose agents ran out of quota, which moves them together.

## How much of an account's usage is used

An open account's panel in Connectors → Accounts has a **Usage** row. It shows one line for each usage window the provider reports (**5-hour**, **7-day**, **7-day Opus**, **7-day Sonnet** or **7-day Fable**), the one that resets first on top. Each line is a bar, then "60% used · resets Sat 7:00 PM" (a reset more than a day away also carries its date).

Under the lines it says where the numbers come from and how old they are: "From the provider's own report · updated 20 min ago". The reading comes with each request the agent makes.

An account with no reading yet says "No reading yet: it comes with the next turn", and a provider that reports none says "Usage isn't reported for this provider". Only Claude reports its usage today.

When a window of an account passes 75%, and again at 90%, the leaders of its agents get one note.

## When an agent hits its usage limit

When an agent's turn fails on its usage limit, AgentMux moves it, once its turn is over, to another signed-in account of the same provider that has quota. It tells the agent and its lead in one note, and the agent carries on with what the limit cut off. Switching an agent's account yourself always works.

A [container agent](/container-agents/) is not moved by itself: it signs in inside its own container, so at a usage limit it waits for the limit to reset.

It never picks:

- an account that is signed out, or that another agent has just found out of quota;
- an account you cleared **Fail over to this account** on:
  - Right-click an account in Connectors → Accounts to clear or tick it (it is ticked by default).
  - The choice is kept per account and can be set for accounts of the providers that run agents;
- an account of another provider.

If no account qualifies, the agent stays on its account, the pane shows the usage-limit row, and a message sent to it is held and delivered once the limit resets. Set `agent:accountfailover` to `false` in [settings](/settings/#agent-settings) to turn automatic moves off for every account.

A Muse Code turn that fails because the plan's quota is used up ("Subscription quota exhausted. Your usage window resets at …") is a usage limit with the reset time Muse gave, not a rate limit to retry.

## When a login expires

When a login's sign-in has expired or been refused, AgentMux moves its agents by itself, once their turn is over. It looks first for another valid login of the same account. Then it looks for another signed-in account of the same provider that can run and that you haven't cleared **Fail over to this account** on. A container agent is not moved: its sign-in is its own.

An agent whose turn stopped on the expired login is told that its last step may not have finished and to check `git status` and its pull request before it carries on.

You are told once which login needs signing in again. [Fleet's account strip](/fleet/#account-strip) shows a row for it with **Sign in again**, which opens **Connectors → Accounts**.

`agent:accountfailover` set to `false` turns the automatic moves off.

## Adding an account on another machine

An agent can start a sign-in on another machine of yours (`Identity` `signin` with `host`) for Claude or Codex. The sign-in runs there and the credentials stay there.

On the machine you are using, a notice stays on screen until you close it: "Sign *machine* in to *Claude*" (or *Codex*), with an **Open** button that opens the provider's page in your browser. For Codex the notice also gives a one-time code to enter on that page.

When you finish, the account is added on that machine. The other machine must trust the agent's install.

## At launch

The new-agent panel under a harness card in the agent picker has no account field. A new agent takes its provider's first account from [Connectors → Accounts](/connectors/#accounts).

If the provider needs an account and none is bound, the pane shows **No account linked** when the agent starts. It has **Sign in** and **Use an existing account…** buttons (see [First Agent Setup → Sign in](/first-agent/#sign-in)).

Each time the agent's process is spawned, AgentMux:

1. Reads the agent's `(agent_id, provider) → account_id` links from `db_agent_identity_links`.
2. Resolves each Account's `SecretRef`.
3. Computes the per-provider env vars (`GH_TOKEN`, `AWS_PROFILE`, …) the agent's CLI needs.
4. Spawns the agent process with those env vars set.

To change an agent's account later, click the login email in its composer strip and pick another (see [Changing an agent's account](#changing-an-agents-account)).

## Persistence

Accounts and their agent bindings live in two SQLite tables, not the per-channel `objects.db`. See [Persistence](/internals/persistence/) and [Data layout](/internals/data-layout/) for the full split between per-channel and shared databases.

Per `SPEC_IDENTITY_STORE_SPLIT_2026_08_17.md`, **the two tables live in different physical stores**:

| Table | Owns | Where it lives |
|---|---|---|
| `db_accounts` | The credential record: id, name, provider, kind, display_name, `secret_ref`, context, status | The **account store** — the channel's own `store.db` (`~/.agentmux/shared/` for `stable`, `~/.agentmux/channels/<channel>/state/` for any other channel). A channel starts with its own, empty list; [`agentmux channel import`](/auth/#bringing-accounts-from-another-channel) copies accounts from another channel once. |
| `db_agent_identity_links` | Direct binding: `(agent_id, provider) → account_id`, one row per agent+provider | The channel's separate **identity store** (`identity-store.db`), kept apart from the account store. |

**Why this split matters:** a link an agent already has to an Account survives a version upgrade, because both stores belong to the channel, not to a version. They don't follow an agent to another channel: a new channel starts with no accounts and no links until you run [`agentmux channel import`](/auth/#bringing-accounts-from-another-channel), which copies the accounts you choose.

`db_agent_identity_links` is a direct junction between an agent definition and `db_accounts` — there is no intermediate grouping table. See `docs/specs/SPEC_IDENTITY_STORE_SPLIT_2026_08_17.md` in the main repo for the store split described above.

## What Identity is not

- **Not where your own secrets go.** An Account is a pointer: the credential still lives wherever the provider's CLI or secret store puts it.
  - Your own secrets (ID numbers, cards, API keys, logins) go in the [Vault](/vault/), which agents use without seeing a value.
- **Not a grouping object.** There is no instruction set or collection layer between an agent and its Accounts — bindings are direct, one Account per provider.
- **Not a top-level pane.** No widget-bar entry. See [Pane types](/pane-types/) for the full pane catalog.

## See also

- [Instruction sets](/instruction-sets/) — the other half of agent composition (instructions + context files)
- [First agent setup](/first-agent/) — provider login flows
- [Auth flows](/auth/) — per-provider auth-dir isolation, and how each channel keeps its own sign-ins
- [Connectors](/connectors/#accounts) — the Accounts section, where you add, edit and delete accounts
- [Pane types](/pane-types/) — where Identity surfaces in the UI
