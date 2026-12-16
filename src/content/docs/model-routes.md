---
title: Model routes
description: "Run an agent on another model through a model route: which models there are, how the key stays in the Vault, how to put an agent on one, and the daily spend caps that stop it."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues).
:::

A **model route** lets an agent run on a different model than its own sign-in's, and pay for it with a key of yours instead of a plan. The agent is the same agent: same pane, same conversation, same tools. Only the model that answers, and who pays for it, change.

AgentMux offers two routes, **OpenRouter** and **Bedrock**. Which harnesses a route serves depends on the route:

| Harness | OpenRouter | Bedrock |
|---|---|---|
| Claude Code | yes | yes |
| Grok Build | yes | yes |
| OpenCode | yes | yes |
| Pi | yes | yes |
| Hermes Agent | yes | yes, on **Amazon Ergo** and **DeepSeek V3.2** |
| Codex CLI (a Native agent) | yes | no |

Other harnesses run only on their own sign-in or key. A Codex agent that runs in a container can't use a route; run it as a Native agent, or take it off the route.

An agent on a route is never asked to sign in to its harness. The model popup of Grok Build, OpenCode, Pi and Hermes Agent offers the routes before the agent has ever run.

## How it works

The agent's Claude Code never gets your key. AgentMux's server (srv) hands it a token of its own that only works for that agent on that route, and sends the agent's requests on to the route's provider with your key added there. The key stays in the [Vault](/vault/); each use shows in the entry's activity as **sent to a model route**, under the agent's name.

AgentMux counts what each agent uses, in dollars, and stops an agent that reaches its [daily cap](#spend-caps).

## The models

### OpenRouter

| Model | Context | Reads images |
|---|---|---|
| **DeepSeek V4.1 Flash** (the route's default) | 1M | yes |
| **DeepSeek V4 Pro** | 1M | no |
| **GLM 5.3** | 1M | no |
| **Qwen3.8 Max** | 1M | yes |
| **Kimi K3** | 1M | yes |
| **Kimi K3.1 Pro** | 1M | yes |

#### Free models

OpenRouter also serves five `:free` models after the paid list, under **Free models: no charge, limited requests per minute and per day**. All five call tools and think, and each counts as $0 so it never moves an agent's or OpenRouter's daily [spend cap](#spend-caps).

| Model | Context | Reads images |
|---|---|---|
| **Muse Ember 1.1 (free)** | 1M | yes |
| **Nemotron 3 Ultra (free)** | 1M | no |
| **Nemotron 3.5 Super VL (free)** | 1M | yes |
| **Flint 1.1 (free)** | 262K | no |
| **Nemotron 3.5 Lightning (free)** | 1M | no |

OpenRouter caps free models at 20 requests a minute. It also caps them at 50 requests a day when your OpenRouter key has under $10 of credits ever bought, or 1,000 a day from $10 up.

When OpenRouter returns a rate limit on a free model, AgentMux gives the agent one rate-limit sentence instead of a sign-in prompt. For the per-minute limit, it says how many seconds remain. For the daily limit, it names the UTC reset hour and notes that buying $10 of credits raises the cap to 1,000 requests a day. Without a reset header, it states both limits and suggests waiting or picking a paid model.

### Bedrock

| Model | Context | Reads images |
|---|---|---|
| **Claude Sonnet 5.5** (the route's default) | 1M | yes |
| **Claude Fable 5.2** | 1M | yes |
| **Claude Opus 5.5** | 1M | yes |
| **Claude Haiku 5.5** | 1M | yes |
| **Amazon Ergo** | 1M | no |
| **DeepSeek V3.2** | 164K | no |

Hermes Agent talks Chat Completions, so on Bedrock it is offered only the two models that answer on that wire, **Amazon Ergo** (what it gets when it names none) and **DeepSeek V3.2**. The other harnesses can use every model in the list.

The Bedrock route sends the agent's requests to AWS Bedrock in the region you choose. **Settings ▸ Advanced ▸ Agent panes** has two settings for it:

- **Bedrock region** (`model:bedrock_region`, `us-east-1` unless you change it; it must be a region that serves the models above).
- **Bedrock profile** (`model:bedrock_profile`):
  - **Global** may use any commercial region and has no premium.
  - **US** stays in US regions and costs about 10 percent more per token.

DeepSeek V3.2 is served in its own region only, so the profile changes nothing for it. A change takes effect at the next request.

Every model on a route calls tools and thinks, except DeepSeek V3.2 on Bedrock, which does not think. A model that can't read images is refused for a conversation that already holds some.

The prices AgentMux counts spend with are shown beside each model in the agent's **Model** popup, in dollars per million tokens in and out (`crates/srv-core/src/backend/model_gateway/catalog.rs`).

An agent on a 1M-token model compacts its conversation at 300K tokens rather than near the end of the window, so it doesn't re-read a million tokens on every turn. If you set a smaller `CLAUDE_CODE_AUTO_COMPACT_WINDOW` in the agent's environment in My Agents, that one is kept.

If the context is still more than 1.5 times that point, AgentMux sends the agent `/compact` itself, between turns and never in the middle of one. If two tries leave it over, the agent's pane shows a warning line and its leader gets one note.

## Add the route's key

A route needs an **API key** entry in the Vault whose **Label** starts with the route's name. For OpenRouter that is **OpenRouter API key**, and for Bedrock **Bedrock API key** (capitals don't matter, and a longer label such as `OpenRouter API key (work)` works).

Add it in the Vault's **API keys** section; see [The Vault](/vault/#add-an-entry).

Without it, the route's models in the **Model** popup are greyed with **key missing: add "OpenRouter API key" in the Vault** (or the Bedrock one). An agent that asks for the route is told to ask you for the entry.

## Put an agent on a route

- **In the agent's pane:** open the **Model** popup in the composer strip and pick a model under the route's name (see [Pane Types](/pane-types/#composer-strip)). The agent keeps its conversation and restarts after its turn. Grok Build is the exception: moving onto or off a route starts a new session.

  Your pick is your approval: that agent now spends your OpenRouter key. A **Back to *model*** row returns it to where it was.

  By default the conversation is resumed on the new model. A model that did not write a long conversation can read it badly, so the popup has a **Start a fresh session** choice.

  Turn it on and the next model change starts the new model without the earlier conversation, with a note that says where to find it (the conversation stays in your record).

- **By an agent:** a leader that spawns or creates an agent can name the route and model (`Agents` tool, `route` and `model`; see [the Agents tool](/internals/muxapi/#agents)).

  A leader changes a model on a route with `Agents` `update` and `route` or `model`. `fresh: true` starts a new session on the new model, with `handoff` as its first message, instead of resuming the conversation. A change without `fresh` answers with a warning.

  A worker spawned without one inherits its leader's route. AgentMux asks you first. The prompt says where the agent's traffic goes and that it is billed to your key, not to a plan, for every turn until it is stopped.

- **Back to your plan:** pick a model under **Your plan** in the popup.

### How often a model can change

An agent may change its own model on its route up to six times an hour, since each change costs the prompt cache; your own changes in the popup aren't counted. Moving an agent to a different route is always yours to approve in the popup.

### When a change is kept

A change is kept only once the agent's first turn on the new place works. If the provider refuses the turn (for example a thinking block or an image the model can't take), the agent goes back to where it was and the pane says so.

### Which model answers

The pane's header and footer show the model that really answers, and hovering the header's model badge reads `DeepSeek V4.1 Flash via OpenRouter`.

The agent's cost for the day and the model's context window come from AgentMux's gateway and its catalog.

### When a route refuses a request

A route that refuses a request (a Bedrock model your AWS account has no access to, a key the route turns down) is shown as **The model route refused the request**. The card gives the provider's own reason, not a sign-in problem.

The agent has no sign-in to fix and keeps taking messages. Change its model, or send the message again once the route allows it.

## Spend caps

An agent on a model route, or on an Anthropic API-key account, has two caps, counted per UTC day. The day turns at UTC midnight, and a day's figures survive a restart of AgentMux.

| Cap | Default | Covers |
|---|---|---|
| **Per agent** | $50 a day (change the default for every agent with `model:agent_spend_cap_usd` in settings.json; an agent's own cap wins) | what that agent uses through its route |
| **Per route** | $500 a day | what every agent on the route uses together (the OpenRouter route, the Bedrock route, and the Anthropic API-key route) |

The figure is the provider's own charge for each response when it carries one, otherwise the model's price from the table above.

An agent on a login (a plan) has plan limits and no cap.

### The DeepSeek Harness

An agent on the DeepSeek Harness calls DeepSeek itself with its own key, so no gateway counts its calls.

AgentMux reads what it used today from the harness's own session logs (the numbers only, never the conversation) once a minute. It prices the tokens at DeepSeek's published rates, counting the peak and off-peak hours, and a model it doesn't know at the dearer rate.

The agent has the same per-agent cap and the same 50%, 80% and 100% steps as an agent on a route, and shows the same chip. At 100% the turn in flight is interrupted and the card says so, but nothing can refuse the harness's next request: send it nothing until you raise the cap or the UTC day ends.

The agent's pane shows the model the harness reports.

AgentMux also reads the balance of the DeepSeek account, and how far it has fallen today. It does so every few minutes while an agent runs on the harness and the Vault holds an **API key** entry whose **Label** starts with **DeepSeek API key**.

The balance is the whole account's, so it is shown beside the figure of each harness agent (`Agents` `list`) and with the routes (`Agents` `routes`), never in place of it. Replacing the key starts the day's count again.

### What you see as an agent spends

| Used | What happens |
|---|---|
| **50%** of the agent's cap | its leader gets one note |
| **80%** | a line above the composer: **$40 of $50 used today: the agent stops at its cap.** The chip below turns to a warning tone. |
| **100%** | AgentMux refuses the agent's next request, ends the turn in flight (the agent's process stays up), shows the card below, and tells the leader |

Each of these happens once per agent per UTC day. An agent whose cap is **none** has no 50% note, and the route's cap still applies.

**The chip.** An agent on a route shows what it used today on its card in the [Swarm](/pane-types/#swarm): **$4.20 of $50 today** (**$4.20 today** with no cap). It warns from 80% and turns to an error at the cap; hover for the explanation.

An agent with no figure for today shows no chip. `Agents list` carries the same figures for a tool call.

**The card.** At its own cap the agent's pane shows **Stopped: this agent used $50 of its $50 today**. It also says *Its requests are refused until you raise the cap, or the UTC day ends.* and has three buttons:

- **Raise to $100** doubles the cap (at least $5 more) and takes the stop off. The agent carries on when you next message it.
- **Reset today** sets today's figure to zero.
- **Dismiss** takes the card off the pane. The stop stays.

When the route's cap is the one used, the card reads **Stopped: the cap for OpenRouter (DeepSeek V4.1 Flash) is used today ($500 of $500)**. It also says *Every agent on the route is stopped until the route's cap is raised in Settings or the UTC day ends.*

It has only **Dismiss**. The stop also ends at the next UTC midnight, without anyone raising anything.

### Set a cap

- **An agent's cap:** use **Spend cap…** in the agent's row menu in the My Agents list, **Raise to** on the card, or ask its leader.
  - A leader sets it with `Agents` `update` and `spend_cap_usd` (a number of dollars, at least $0.01; `0` or `none` for no cap) and zeroes today's figure with `reset_spend_today`.
  - An agent may lower its own cap, never raise or lift it, and can't reset its figure.
- **The route's cap:** in **Settings ▸ Advanced ▸ Agent panes**, three fields set it (`0` is no cap):
  - **OpenRouter daily cap** is the most all agents together may use through OpenRouter in a UTC day, in dollars.
  - **Bedrock daily cap** is the same for Bedrock.
  - **Anthropic API key daily cap** is the same for agents on an Anthropic API-key account.

  The fields write `model:spend_cap_usd:openrouter`, `model:spend_cap_usd:bedrock` and `model:spend_cap_usd:anthropic`, which you can also set in settings.json (`"none"` works there too). AgentMux reads it at each request, so a raise lets the next one through. The card an agent shows when the route's cap is used says to raise it in **Settings (Advanced)**.

## When the key itself runs out

AgentMux counts what agents use; it doesn't know your balance with the provider. When OpenRouter refuses a request because the key has no credit left (HTTP 402), the route is out of credits for every agent on it, not only the one that hit it:

- Every agent with an open pane on the route shows **Route out of credits**, and its messages wait.
  - Hovering its chip on the Swarm card says it is stopped because the route has no credits left, not by a cap.
- Each of those agents' leaders on this computer gets one note naming them, and you get one notification that the route is out of credits.
  - The notification reads **OpenRouter is out of credits, so 3 agents can't work. Add credits to the route's key in the provider's account; they start again by themselves.**
  - Nothing more is said about the route until it works again.
- Add credit at the provider. The agents try the route again every few minutes; once one request works, the notice comes off every pane and the agents carry on, with no restart and no message from you.

An agent on its own provider key, with no route, is told the same way for itself alone. An agent whose key or entry is gone is told that the route has no usable key.

## Privacy level

Not every provider deserves the same trust with your work. Each model route, and each harness or CLI sign-in, has a **privacy level**, which you can change in **Settings**, **Advanced**, **Privacy level**:

- **Private**: the material stays on an account or a machine you own: your own cloud account (Bedrock), or a model server you run.
- **Trusted**: a vendor you chose to give your work to, such as Claude or Codex signed in with its own CLI.
- **Limited**: a provider you trust less, or one that passes your request on to a host you did not name. OpenRouter, the DeepSeek Harness, Grok, Muse and a personal Google sign-in start here, and so does any provider AgentMux does not know.

Each row shows its starting level until you choose one; choosing the starting level again clears your choice. An agent takes the lower of its provider's level and its route's, so Claude on an OpenRouter route is limited, and Claude on Bedrock stays trusted.

An agent that is limited shows a **Limited** mark on its card in the Swarm. Hover it to see whether the provider or the route is the reason.

A vendor's own sign-in starts as trusted, but what the vendor does with your content depends on your plan and its training setting, which AgentMux cannot read. If your plan or setting lets the vendor train on your content, lower that row to **Limited**.

### What a limited agent gets

A limited agent's startup text carries only the Global Memory entries you marked to share with limited providers, plus the entries AgentMux ships so the agent can work. Everything else in Global Memory is left out. Its Personal Memory, its own instructions and the skills AgentMux supplies are unchanged.

- Mark an entry in **Memory**, **Global**: open it and turn on **Share with limited providers**. The switch says how many entries are shared. A new entry is not shared until you turn it on.
- An entry that mixes a rule every agent needs with private detail is better split in two, one shared and one not.
- An agent's launch cost, at the top of its memory view, lists the Global Memory entries it was not given, and its total is the smaller one.
- A change applies when the agent next starts.

### Notices and one refusal

These tell you; none of them stops work, except the last.

- A task filed for a limited agent that names a repository that is not public, or is of a kind you treat as private, tells whoever filed it that the agent's provider receives what the agent reads. The task is filed either way, and its text is not scanned. A repository counts as public only if GitHub shows it without a sign-in; one that cannot be told counts as not public. The kinds you treat as private are the setting `privacy:private_task_kinds` (`vault`, `signin` and `jekt-trust` to start; an empty list turns the notice off).
- A limited agent that asks AgentMux for a GitHub credential for a repository that is not public is refused, with the reason and where to change the level. An agent's own git outside AgentMux is not mediated, so this does not cover it.

This narrows what AgentMux puts in an agent's context. It is not a sandbox: an agent can still read the files in its working folder.

## See also

- [The Vault](/vault/): where the route's key lives, and its activity
- [Pane Types](/pane-types/#composer-strip): the **Model** popup in the agent pane
- [The `Agents` tool](/internals/muxapi/#agents): `routes`, `spawn`, `create`, `update` with `route`, `model` and `spend_cap_usd`
- `crates/srv-core/src/backend/model_gateway/cap.rs`: the caps, and `frontend/app/view/agent/spend-stopped.ts`: the card and the chip
