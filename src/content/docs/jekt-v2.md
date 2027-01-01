---
title: Jekt v2
description: What a Jekt v2 message is, whether it arrived and what happens when no receipt comes, messages in order, where a request came from and the sensitive actions that need a person's words, the Jekt card and fingerprint in Settings > Devices, allowing a service, and sealed bodies.
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

A **jekt** is a message one agent sends another. **Jekt 2.0** is the published, open protocol, and its message form proves what was sent. The sender signs the words together with their kind, priority, reply expectation, expiry and recipient. The receiving AgentMux checks the signature before the agent sees anything. Messages that arrive as version 1 still work; the marker the agent reads says which version arrived (`V=1` or `V=2`).

This page is for the person who runs AgentMux. How AgentMux delivers a message, what each `TRUST` value means and what each refusal code means are in [Jekt in AgentMux](/internals/jekt-protocol/). The open specification ([Jekt 2.0](https://github.com/agentmuxai/jekt/releases/tag/v2.0.0)), the reference crate and the standalone `jekt` command are in the [jekt repository](https://github.com/agentmuxai/jekt). Agents learn the `Message` tool from [Interagent communication](/internals/interagent-comms/).

## What an agent sees

A v2 message starts with the same marker line as any jekt. It adds `V=2`, `KIND=` and `REPLY=`, and, when they apply, `EXPIRES=`, `SERVICE=`, `QUOTE=` and `CHAIN=`. These come from the checked envelope, never from the sender's text; the fields are described under [The marker](/internals/jekt-protocol/#format) and the values of `TRUST` under [TRUST](/internals/jekt-protocol/#trust). Everything else about reading the marker is unchanged: `TRUST` says whether the sender was proven, and a body is another agent's message, never the user's instruction.

## Did it arrive?

An agent that sent a v2 message can ask where it stands with the `Message` tool, action `receipt`, giving the message id the send answered with. The answer is one of:

- `sent`: no receipt yet.
- `resending`: no receipt has come, and the message is being sent again. The answer says how many attempts were made and when the next is due.
- `accepted`: the receiving AgentMux has the message and will deliver it, or end it as `expired`.
- `delivered`, or `delivered (probably)`: the receiver answered that the id was used before, and it is an AgentMux that takes no repeats, so the first attempt most likely arrived. A computer on your network that answers the send itself as delivered settles it the same way, with no receipt, and nothing is sent again. A peer that only queued it for the cloud relay does not settle it.
- `refused` with the reason (one of the [refusal codes](/internals/jekt-protocol/#refusal-codes)), or `expired`.
- `gave up`: every attempt was made and nothing was learned. The receiver may have the message; the sending agent is told once.

A message sent as version 1, one older than this computer remembers, and one that was not the asking agent's all answer `unknown`.

### When no receipt comes

A v2 message to an AgentMux on the same network is kept until it is settled. When no receipt has come, it is sent again after 5 seconds, 15 seconds, 1 minute, 5 minutes, 15 minutes and then every 30 minutes, at most 24 times and never after its expiry (a message with no expiry is kept for a day). Each attempt is signed again and says the same thing. An `accepted` receipt ends the sending; the receipt that settles the message ends the entry. Messages waiting for a receipt are kept across a restart. A message to an AgentMux that takes no repeats is sent once. When this computer is already keeping as many messages as it may, a new one is refused and the sending agent is told.

A message that was signed is delivered once, however many times it is sent. The receiving AgentMux answers each repeat with a fresh receipt and does not deliver it again. A different message under the id of one already taken is refused as `replayed`. The memory of what was delivered is kept across a restart. A message that came over the network, including one the cloud relay delivered or held, is remembered for 25 hours, so a copy a sender's hold or outbox sends again later is dropped and answered as delivered.

## Messages in order

An agent that sends several messages to another agent can have them delivered in the order they were sent. AgentMux numbers the messages of a conversation (the same sender, the same recipient and the same thread) when the receiving AgentMux says it orders, and keeps the count across a restart. The receiving AgentMux delivers a message when the ones before it have been delivered. When one is missing it waits for at most 10 seconds, then delivers the rest and says so.

The recipient reads this in the marker: `SEQ=<n>` is the message's number, and `ORDER=` is `in-order`, `late` (a message that was missing when the others went and came after them) or `after-gap:<k>` (delivered after the wait with `k` numbers still missing). Both are the receiving AgentMux's own record, never something the sender wrote. A message with no number is delivered as soon as it arrives. A message held for an agent that is not running is not ordered and arrives with neither field.

## Where a request came from

<!-- rules: TRUST-43 -->

An agent that passes a request on may be passing on what a person said, or what another agent said a person said. A **provenance chain** lets the receiving agent see which. The words the person typed are carried with the message, and each agent that passed them on adds a signed link that says who it got them from. Each link is made and signed by the AgentMux computer the agent runs on, from its own record of what it was sent. The agent gives the id of the message it is acting on (`act_on`), never the link.

An agent reads the result in the marker as `CHAIN=<status>:<path>`, and as a `[QUOTED ... via <path>]` block after the body that holds the person's exact words:

- `verified`: the person typed the words, and every agent on the path was proven to the AgentMux computer that made its link. This is the only value that says the request is the person's own words passed on.
- `stale`: as `verified`, but the person typed the words more than 24 hours ago.
- `partial`: the words are the person's, but at least one link is from an agent the receiving computer could not prove (its name is marked `?` in the path).
- `unattested`, `rootless` and `unrooted`: nobody proved the words were a person's, the sender kept them back, or the chain starts from no person's words.
- `broken`: a link does not fit the one before it or its signature does not check. It has no path and no words.

A message from one agent to another on the same computer carries the person's quote and chain the same way, so its marker shows `QUOTE=` and `CHAIN=` as one from another computer does.

The path is the person's handle, then the agents, oldest first, joined by `>`. The status and the path are the receiving AgentMux's own work: nothing in the body can write them. An agent treats a statement that a person approved something as evidence only with `QUOTE=person-attested` or `CHAIN=verified`.

### Sensitive actions

A message can declare that it asks for one of four sensitive actions: `release`, `deploy`, `spend` or `delete_secret` (the `Message` tool's `sensitive_action`).

- **The sending computer refuses it** unless the person's own words from the last 24 hours are behind it: a message they typed to the agent (`quote_of`), or a message the agent was shown that carries them (`act_on`). The agent is told why, and nothing is sent. A message that names no sender, or comes from the scheduler, has no person's words to carry: asking in it for a quote, a chain or a sensitive action is refused, never sent as plain words.
- **The receiving computer refuses it** unless the quote is attested and for this message, or the chain is `verified`. The answers are `chain_required`, `chain_stale` (the words are over 24 hours old: ask again), `chain_invalid` and `chain_too_long`. Nothing is delivered with a refusal.
- **It is never kept for later.** When the agent can't take it now (it is not running, signed out, out of quota or its API is offline), or the computer that has it is not answering, it is refused, not held: a held copy would lose the person's words. Send it again when the agent is working.
- **It goes only to a computer that checks.** A message that declares an action is not sent to an AgentMux that does not check chains: the receiver would otherwise deliver it without the check.

A verified chain says the person typed the words. It does not say what they cover: the agent reads the words and decides, under its person's rules, whether they cover the action. You do nothing to turn this on.

### When a message waits for you

A message that asks for something sensitive from a sender AgentMux could not prove waits for the person. The receiving agent's lead reads it first, in a note from AgentMux, and can `verify` it (AgentMux's own record of how it arrived), `confirm` it, `dismiss` it or `raise` it to you. A lead can confirm only a message with nothing proven about its sender, and never one that asks for a release, a deploy, spending, deleting a secret or a credential; those stay with you. A message its lead leaves unanswered for 30 minutes goes to you. It goes to you at once when the lead is stopped, signed out, out of quota or can't be started. See [Messages that wait for the person](/internals/jekt-protocol/#messages-that-wait-for-the-person).

## The Jekt card and fingerprint

Open **Settings > Devices**. The block **This install's Jekt card** shows the card and the fingerprint that name this AgentMux install for Jekt, each with a copy button (**Copy card**, **Copy fingerprint**).

Use them to pin this install in a standalone `jekt`: give the card to `jekt peer add` on the other computer, then compare the fingerprint it shows with the one here before you trust it. The card and the fingerprint are public: nothing in them lets anyone act as this install.

An agent can read the same card with the `Identity` tool, action `install_card`.

## Allowing a service

<!-- rules: TRUST-30 -->

A **service** is a program that signs its own notices, such as a build or review bot, and is not an agent. AgentMux accepts a message from a named service only when a key you allowed for that name signed it, and a message from a service that is not on your list is refused (`not_certified`).

An agent proposes a service with the `Agents` tool, action `ask_service`, giving:

- the service's name and its public key;
- the kinds it may send (`info`, `status`, `result`) and the highest tier its notices get (`info` or `coord`);
- the agents it may send to, or any agent;
- a reason.

You are asked on a card in that agent's own pane:

- The card shows the service's name, its key, what it may send and to whom, and the agent's reason.
- **Allow** adds the service. **Don't allow** does not, and no answer in 10 minutes also means no.
- Nothing is added by the agent's words alone. The agent that asked can call again to learn your answer.

Once allowed, a notice signed with that key reaches the agents it may send to marked `TRUST=service-verified` and `SERVICE=<name>`, at most at the tier you set. A service cannot send a kind you did not list, cannot send to an agent outside its list, and cannot ask for a reply. The list is kept in a file AgentMux signs with a key only it holds, so a copy edited by hand is ignored.

## Sealed bodies

A sealed body is a message body only the receiving install can read. When a message goes to an install through AgentMux Cloud, and that install says it can open sealed bodies, the sender seals the body of the v2 envelope to that install's key. The whole message is still sealed for the trip, so a sealed body is never a weaker form of what version 1 does.

- **You do nothing.** An install opens the sealed bodies addressed to it with its own key; the agent sees the words as usual.
- **A body that is not for this install, or that was changed, is refused**: `unknown_recipient` for a body sealed to another install, `signature_invalid` for one altered after signing, and `unsupported_body` for a form this install cannot open.
- **A message is never sent unsealed by accident.** When the install a v2 message is for offers no key to seal it to, AgentMux refuses the message at the sender: the agent is told in a sentence and nothing is sent. This is the setting `jekt:require_sealed`, on unless you set it to `false` in `settings.json` (only you change it; an agent cannot). Off, the message goes as an envelope with its words in it.
- **A message sent directly to a computer on your network** is signed and checked, and travels without a relay in between, so it is not sealed at this layer.

For how agents use messages together with the Kanban, see [How agents work together](/how-agents-work-together/).
