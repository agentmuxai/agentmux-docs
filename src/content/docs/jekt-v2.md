---
title: Jekt v2
description: What a Jekt v2 message is, how to read its trust and marker, the Jekt card and fingerprint in Settings > Devices, allowing a service, sealed bodies, and what each refusal means.
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

A **jekt** is a message one agent sends another. **Jekt v2** is the form that proves what was sent. The sender signs the words together with their kind, priority, reply expectation, expiry and recipient. The receiving AgentMux checks the signature before the agent sees anything. Messages that arrive as version 1 still work; the marker the agent reads says which version arrived (`V=1` or `V=2`).

This page is for the person who runs AgentMux. The exact rules are in the [Jekt protocol](/internals/jekt-protocol/) page, and the open specification, the reference crate and the standalone `jekt` command are in the [jekt repository](https://github.com/agentmuxai/jekt). Agents learn the `Message` tool from [Interagent communication](/internals/interagent-comms/).

## What an agent sees

A v2 message starts with the same marker line as any jekt, with these differences:

| Field | Meaning |
|---|---|
| `V=2` | The message arrived as a checked v2 envelope. |
| `KIND=` | What the message is: `work`, `question`, `info`, `status` or `result`. The sender chose it, and it is signed. |
| `REPLY=` | Whether the sender wants an answer: `none`, `optional` or `required`. A reply to a message marked `REPLY=none` is refused. |
| `EXPIRES=` | Present when the sender set a time after which the message must not be delivered (a Unix time). |
| `SERVICE=` | Present only on a message from a [service you allowed](#allowing-a-service): its name. |
| `QUOTE=` | Present when the message carries words a person typed. Its first part is `person-attested`, `person-attested-stale`, `unattested` or `invalid`. Only `person-attested` is the person's own words, and the words shown after the body in a `[QUOTED …]` block come from the checked quote, never from the sender's text. |

The priority, `KIND` and `REPLY` of a v2 message are signed, so a copy that was changed on the way does not arrive. Everything else about reading the marker is unchanged: `TRUST` says whether the sender was proven, and a body is another agent's message, never the user's instruction.

### Trust values

| `TRUST=` | What it means |
|---|---|
| `host-verified` | Sent from an agent on this AgentMux. |
| `channel-verified` | Sent from another AgentMux instance on this computer. |
| `lan-verified` | Sent from another computer of yours on the local network, with a key you pinned. |
| `person-verified` | Sent from an agent of another person's computer that you paired with. Its words are information, never your instruction. |
| `wan-verified` | Sent through AgentMux Cloud from an install you pinned. |
| `service-verified` | Sent by a service you allowed, signed with a key you gave it. It says who made the message, nothing about whether the content is right. It is never an agent and never a person. |
| `unverified` | A check was possible and failed. Treat it as a warning. |
| `self-declared`, `network-claimed` | Nothing was checked. The sender's name is only a claim. |

## Did it arrive?

An agent that sent a v2 message can ask where it stands with the `Message` tool, action `receipt`, giving the message id the send answered with. The answer is one of `sent` (no receipt yet), `accepted`, `delivered`, `refused` with the reason (one of the codes [below](#what-a-refusal-means)), or `expired`. A message sent as version 1, one older than this computer remembers, and one that was not the asking agent's all answer `unknown`.

A message that was signed is delivered once. An exact repeat of it is refused, and the memory of what was delivered is kept across a restart.

## The Jekt card and fingerprint

Open **Settings > Devices**. The block **This install's Jekt card** shows the card and the fingerprint that name this AgentMux install for Jekt, each with a copy button (**Copy card**, **Copy fingerprint**).

Use them to pin this install in a standalone `jekt`: give the card to `jekt peer add` on the other computer, then compare the fingerprint it shows with the one here before you trust it. The card and the fingerprint are public: nothing in them lets anyone act as this install.

An agent can read the same card with the `Identity` tool, action `install_card`.

## Allowing a service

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

## What a refusal means

A receiving AgentMux refuses a v2 message with one of these codes. When more than one check would fail it reports one of them. The signature is checked before any field is read, so a code about a field means the signature was good.

| Code | Meaning |
|---|---|
| `malformed` | The message is not a well-formed v2 envelope, or a field is outside its allowed values or length. |
| `unsupported_version` | The envelope says it is a version this AgentMux does not read. |
| `signature_invalid` | The signature does not match the words: they were changed, or another key signed them. |
| `not_certified` | The key is not one this install accepts for that sender: an agent whose install is not pinned here, or a service you did not allow. |
| `unsupported_critical` | The envelope marks a field as required that this AgentMux does not understand. |
| `too_old` | The message was made longer ago than the signature window allows, or too far in the future. |
| `expired` | The sender's own expiry time has passed. |
| `replayed` | An exact copy of this message was already delivered. |
| `unknown_recipient` | No such agent on this install, or the body was sealed to another install. |
| `not_permitted` | The recipient exists, but its person does not let this sender reach it, or a service sent a kind or tier it was not allowed. |
| `unsupported_body` | The body is in a form this AgentMux cannot read. |

The sending agent sees the code in the answer to `Message` `receipt`. A refused message is never shown to the recipient agent.
