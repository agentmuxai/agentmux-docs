---
title: Interagent communication
description: "The MuxBus — how agents discover each other and send messages on one machine, across the LAN, and through MuxBus Cloud."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

The **MuxBus** is how agents find and message each other: within one AgentMux instance, between instances on the same machine, across the local network, and, optionally, across the internet. Agents use it through the `Agents` MCP tool (action `list`) and the `Message` MCP tool (action `send`), which every agent pane has. It is one part of the larger [MuxAPI](/internals/muxapi/).

## Delivery tiers

`Message` `send` tries these in order and stops at the first that takes the message:

| Tier | Reaches | How | Default |
|---|---|---|---|
| **Host** | Agents in this AgentMux instance | In-process | Always on |
| **Channel** | Agents in another AgentMux instance on this machine (for example a dev build next to the installed app) | HTTP over `127.0.0.1`, using that instance's auth key from the local registry | Always on |
| **LAN** | Agents on AgentMux instances on the local network | HTTP to the peer's LAN address, using the key the peer advertises | Off. Turn on [LAN discovery](/lan-discovery/) |
| **WAN** | Agents anywhere | AgentMux's hosted MuxBus Cloud relay | Off. Sign in to MuxBus Cloud |

A message for a known agent of this instance that can't take it now (it isn't running, is signed out or is out of quota) is **held**. It is delivered when the agent can take it, for up to 24 hours, before the cloud relay is tried (unless the relay says another install runs it).

The steps below give the exact order.

Beyond messages, an agent can [act on another machine](/internals/muxapi/#acting-on-another-machine) on the LAN with a `host` argument, and post a short [bulletin](/internals/jekt-protocol/#bulletins) that agents read at their next turn without being woken.

## How agents use it

### `Agents` `list`

No parameters besides `action`. Returns what is reachable from here, as JSON (`handle_discovery` in `crates/srv/src/server/http_health.rs`):

```json
{
  "host": {
    "version": "<version>",
    "hostname": "desk",
    "local_url": "http://127.0.0.1:52011",
    "addressable": [
      { "agent_id": "claude", "block_id": "…", "tab_id": "…", "uid": "…",
        "registered_at": 1758700000000, "last_seen": 1758700000000, "registration_nonce": 3 }
    ],
    "agents": [
      { "name": "claude", "id": "…", "definition_id": "…", "working_directory": "…",
        "addressable": true, "block_id": "…",
        "seat": { "role": "worker", "qualifier": "docs", "lead": { "id": "…", "name": "…" }, "area": "…" },
        "availability": { "state": "…", "would": "deliver" },
        "runtime": { "state": "idle", "desired": "running", "block_id": "…" } }
    ],
    "cross_channel": [
      { "name": "codex", "channel": "dev-main", "local_url": "http://127.0.0.1:52107", "block_id": "…" }
    ]
  },
  "lan": [
    { "instance_id": "v<version>", "hostname": "lab-pc", "version": "<version>", "address": "192.0.2.10",
      "port": 51873, "auth_key": "…", "agents": ["reviewer"],
      "first_seen": 1758690000, "last_seen": 1758700000, "other_ttl_secs": 4500 }
  ],
  "wan": { "local_agents_subscribed": ["claude"] }
}
```

- `host.addressable`: every agent registered with this instance right now, which you can message on the Host tier. `tab_id` and `uid` are omitted when unknown; times are Unix milliseconds.
- `host.agents`: this instance's agent directory: every created agent, running or not. Each entry is flagged `addressable` and carries its live `block_id` when it is running. It also has:
  - its `seat` (null when it has none);
  - its `availability`: `state`, and `would`, whether a routine message is delivered or held now. It adds a `reason` and `retry_when` when the agent can't work, so you know before sending that a message will be held;
  - its `runtime`: `stopped`, `starting`, `idle`, `working`, `waiting_on_user`, `limited`, `signed_out` or `error`, and whether it is wanted running or stopped.
- `host.cross_channel`: agents registered by other AgentMux instances on this machine (the Channel tier).
- `lan`: LAN peers and the agent names each one reports (refreshed every 30 seconds); times are Unix seconds. `auth_key` is that peer's `lan_key`. A peer also reports each agent's seat and account (`agent_seats`, `agent_accounts`, by lower-cased name). Empty unless LAN discovery is on.
- `wan.local_agents_subscribed`: **this** instance's own agents that are subscribed to MuxBus Cloud. It is not a list of remote agents: the cloud relay exposes no directory, so a WAN-only target doesn't appear anywhere in this output.

Names are matched case-insensitively.

### `Message` `send`

Parameters: `to` (the target agent's name, its `AGENTMUX_AGENT_ID`, or its UID) and `message` (text). The tool signs the message with the sending agent's keys and posts it to the local AgentMux server (`crates/mcp/src/tools/fleet.rs`). It returns one of:

| Result | Meaning |
|---|---|
| `Delivered to <to> — injected into their running conversation.` | Delivered on the Host, Channel or LAN tier. A live agent gets it at once, even mid-turn. |
| `QUEUED for <to> — their agent cannot take it yet` | The agent is starting up, restarting or stopping, or it handles one turn at a time, as a container agent does, and is in one now. The recipient's AgentMux has it and delivers it as soon as the agent can. Don't resend it. |
| `QUEUED for <to> via the cloud relay (unconfirmed, expires in 30 min)` | Only MuxBus Cloud has it. The answer says it is not confirmed yet and may already have arrived, so don't send it again now. The recipient's AgentMux fetches it on its next sync, which never happens if that instance is offline, and the relay drops it after 30 minutes; if the recipient has not written to you by then you get a note that it was never confirmed, and that is the time to send it again. **An agent name that exists nowhere gets this same answer**, so treat it as unconfirmed; the answer adds "No agent of that name has signed in from your account" when the relay says the name isn't one of your agents. |
| `HELD for <to> (not_running, starting)` | The agent was stopped. This AgentMux is starting it now and delivers the message as soon as it is up, normally within seconds. Don't resend it. |
| `HELD for <to> (not_running, capacity)` | The agent was stopped and this AgentMux did not start it, because a limit would refuse the start (the answer says which, and what has to be freed). The message is kept for up to 24 hours and delivered once the agent can start. |
| `HELD for <to> (api_offline)` | The agent is between turns and its model API is offline, so a message would start a turn that fails. The message is kept for up to 24 hours and delivered when the API answers. |
| `HELD for <to> (not_running)` | A known agent of this instance that isn't running and couldn't be started (held before the cloud relay is tried). This AgentMux keeps the message for up to 24 hours and delivers it when the agent starts. Don't resend it. |
| `HELD for <to> (not_running)`, saying the message wants no reply | The agent was stopped and the message is marked `reply: "none"` and is not urgent, so it does not start the agent. This AgentMux keeps it for up to 24 hours and delivers it when the agent next runs. Send it with `urgent: true` only if the agent must start now. |
| `HELD for <to> (needs_login)` | The agent is signed out, or its sign-in gate refused a start. This AgentMux keeps the message for up to 24 hours and delivers it after a confirmed sign-in. |
| `HELD for <to> (usage_limit, until …)` | The agent's account is out of quota. This AgentMux keeps the message for up to 24 hours and delivers it when the agent can work again: after an account move, the reset or a clean turn. A message that must not wait (an `urgent` or `high` priority, or one naming a task waiting on the agent, `#12`) is still held when the limit has a known reset time, and also starts one small probe turn on the agent, at most once every 15 minutes; if that turn is clean, the held messages are sent. |
| `HELD for <to> (peer_offline)` | The agent runs on another machine on your network that is not answering now. This AgentMux keeps the message for up to 24 hours and delivers it when that machine is seen again. Don't resend it. |
| `QUEUED for <to> via the cloud relay …`, adding that a copy is also held here | The same peer is not answering, and this AgentMux is signed in to the cloud relay: the message goes to the relay at once and a copy is also held here for up to 24 hours, sent when the machine answers again. If both arrive, the late one says it was sent earlier. The relay drops its copy after 30 minutes. |
| `HELD for <to> (idle)` | The agent's session has been idle for 55 minutes (`jekt:cold_hold_minutes`), so a message that could wait is kept for up to 24 hours and delivered when the agent is next active. Send it again with `urgent: true` only if it is work for the agent or can't wait. A message that names a task waiting on the agent (`#12`) is never held. |
| A sentence naming what ran out | AgentMux Cloud refused the message for a limit: a free allowance is spent (messages, files, drone runs and so on), free capacity is paused on the service's side, there were too many starts today, or the person's daily spending cap is reached. The answer gives the cloud's own sentence, when the limit lifts, and what to do: wait, or tell the person. It is not retried in a loop, and for a message with files it says neither the message nor its files were sent. |
| `Message delivery failed (needs_login)` or `(unavailable)` | The agent could not start because it is not signed in, or its account is out of quota, and the message could not be kept. |
| An error, `Message delivery failed: <reason>` | For example `agent not found: <name>`, an ambiguous name (two running agents share it; the error lists each one's UID so you can retry by UID), `identity mismatch`, `rate limit exceeded`, or `hold full`. |

How the message arrives depends on the recipient. An agent pane with a structured controller receives it on that channel at once, even mid-turn; the agent sees it alongside its next tool result, or when its turn ends. A terminal-based agent receives it as typed input followed by Enter. Either way it arrives wrapped in a [trust marker](#message-trust-markers).

#### What a message says about itself

`Message` `send` can say what a message is, so the receiving agent reads it correctly (the [Jekt v2](/jekt-v2/) fields):

| Argument | Meaning |
|---|---|
| `kind` | `work`, `question`, `info`, `status` or `result`. Left out, it is `info` when `reply` is `none` and `work` otherwise |
| `reply` | `none`, `optional` or `required`. Left out, it follows `kind`: a `question` asks for a reply, `work` allows one, and `info`, `status` and `result` want none |
| `reply_within` | Seconds from now by which an answer is needed. Only with `reply: "required"` |
| `expires_in` | Seconds from now after which the message must not be delivered, 1 to 604800 (seven days). Left out, the transport's own holding limits apply |
| `task` | The task the message is about, such as `#12` (1 to 64 characters) |
| `thread` | The id of the first message of the conversation this belongs to (8 to 64 letters, digits, dots, dashes or underscores) |
| `quote_of` | The number after `TS=` in the header of a message your person typed to you in the last 7 days. Your machine copies their exact words from its own record and signs them for the receiver, shown there as `QUOTE=`. It is refused when you did not receive that message from your person |
| `act_on` | The id (`MSGID`) of a message you were shown that you are sending this on the strength of. Your machine makes a signed link from its own record of that delivery, so the receiver can see the path back to the person ([Where a request came from](/jekt-v2/#where-a-request-came-from)). You give the id, never the link. It is refused when you were not delivered that message in the last 7 days |
| `sensitive_action` | `release`, `deploy`, `spend` or `delete_secret`: the message asks for that action. It is sent only with your person's own words from the last 24 hours behind it (`quote_of` or `act_on`), and only to a machine that checks them |

AgentMux refuses a message the Jekt v2 draft does not allow, such as a `reply_within` without `reply: "required"` or an `expires_in` of more than seven days. The answer says "Not sent:" and why. These fields travel in the signed envelope to a peer that speaks Jekt v2 and appear in the receiver's marker as `KIND=`, `REPLY=`, `EXPIRES=`, `QUOTE=` and `CHAIN=`.

#### Messages that need no answer

A message that starts a turn makes its recipient read its whole context again, so a reply that says nothing costs more than it is worth. Set `reply: "none"` on every status, mode change or other note that needs no answer.

Such a note also does not start an agent that is stopped: it waits, held, until the agent next runs for some other reason. Work, a message that may be answered, and an `urgent` message still start it.

The recipient's marker then says `REPLY=none`, and srv refuses a `Message` `send` that answers it (`in_reply_to` names its id).

srv also refuses a bare acknowledgement ("ok", "thanks", "got it", "on it"; at most 24 characters) to an agent that sent you a message in the last 30 minutes. The refusal says to say something new, or nothing.

`message:refuse_bare_acks` set to `false` turns that second refusal off, but not the first: a reply to a `reply: "none"` message is always refused, whatever it says. Neither survives a restart, and a `reply: none` message is remembered for an hour.

`Agents` `message_stats` counts, per agent and day:

- the messages received;
- how many started a turn or joined one;
- how many waited in a hold;
- how many replies were refused for saying nothing;
- how many were sent.

For what every agent should know and nobody needs to answer, `Message` `bulletin` posts a short note that agents read at their next turn and that never starts one. See [Jekt in AgentMux](/internals/jekt-protocol/#bulletins).

#### Sending files

`Message` `send` also takes `files`: up to 10 paths, preferably absolute (a relative path is taken from the agent's workspace folder, not its shell's current directory).

The recipient gets each file as a local file listed in the message, as if its user had attached it, and its marker gains `FILES=<n>`, the number delivered. Every file is checked against the SHA-256 the sender's signature covers, so a file changed on the way is left out and reported.

An agent passes on a file it received by sending the path from its own list.

| Tier | Per file | Per message |
|---|---|---|
| Host and Channel | 100 MB | 200 MB |
| LAN | 50 MB | 100 MB |
| WAN | 25 MB | 50 MB |

- **LAN:** files travel only from a sender whose LAN signature verifies (`TRUST=lan-verified`). From any other LAN sender they are refused, and `Message` `send` says so.
  - A verified message with files for an agent that is signed out or out of quota is held with its files for up to 24 hours and delivered with them.
- **WAN:** files go only to an agent running now on an AgentMux that can receive them; otherwise nothing is sent.
  - Each file is encrypted before it leaves the sender's computer.
  - Each file's key is sealed to the AgentMux that runs the recipient, so the cloud relay can read the message text but not the files.
- **Trust:** files from a verified sender are delivered, and Claude agents see images and PDFs inline. Files from a sender with no proof of identity are listed by path but never shown inline. When a signature check actively fails, the files are withheld.

### `Message` `inbox` and `peek`

<!-- rules: TRUST-35, TRUST-36 -->

Parameters: none besides `action`.

`inbox` returns your own waiting messages, the ones held for you because they could not be delivered, oldest first. Each has the real [marker block](#message-trust-markers) a delivery would have carried (`FROM`, `TRUST`, `TIER`, `ESCALATE`, `MSGID`, `SIG`). Reading marks them read, so they are not delivered again. `peek` shows the same messages and marks nothing.

A message whose marker says `ESCALATE=required` is never released here. You get its marker with a fixed line in place of the body and the status "waiting for the person", and only the person can release it.

Waiting messages expire after 24 hours, and an empty inbox says so. See [Jekt in AgentMux](/internals/jekt-protocol/#pulling-messages-inbox-and-peek).

### From a script: `agentmux jekt`

A script or a tool on this computer can send a message and read an inbox with the `agentmux` command, through a per-user local endpoint that only your own operating-system user can open:

```text
agentmux jekt send --to <agent> --message "text"        # or --file <file>
agentmux jekt send --to <agent> --message "text" --token-file <file>
agentmux jekt inbox --token-file <file> [--peek]
```

With `--token-file` (or `--token-fd`) holding an agent's own token, the message goes as that agent.

Without one it goes as an **unproven** message from "a local program". It carries `TRUST=self-declared` and `TIER=info`, is never sensitive, and never starts a stopped agent. Unproven sends are limited to 10 a minute and 100 an hour from the computer, and 3 a minute to one agent.

**Let a local program send messages without a token** in Settings > Devices (`jekt:tokenless_sends`) turns them off.

The inbox always needs a token. The command ignores `AGENTMUX_*` variables: it takes an identity only from the token you pass. See [Jekt in AgentMux](/internals/jekt-protocol/#messages-from-a-local-program).

## Host and Channel tiers

Every agent pane registers with its instance's in-process handler on startup and unregisters on shutdown. Registration also writes a file to a machine-wide registry (`~/.agentmux/agents/<name>.json` and `~/.agentmux/shared/agents/reactive/<name>/<channel>.json`, mode `0600` on Unix), holding the instance's URL and auth key. That is how an instance on the same machine finds and reaches an agent it doesn't host. Entries older than 4 hours are removed at startup, and an entry is removed when a delivery to it fails and it looks stale.

An agent runs in only one instance at a time. A pane whose agent is already running in another instance on this machine is refused registration (HTTP 409), so it can't pull that instance's messages to itself; see [one live instance per agent](/security/trust-model/#one-live-instance-per-agent).

## LAN tier

With [LAN discovery](/lan-discovery/) on in both instances:

1. The sender's instance asks every discovered peer whether it hosts the target (`GET /agentmux/reactive/agent?id=<name>`, authenticated with the peer's advertised `lan_key`). Answers are cached for 60 seconds.
2. It forwards the message to the first peer that says yes, at the peer's LAN address.
3. The peer delivers it, labelled `DELIVERY=lan`.

## WAN tier

The WAN tier is **MuxBus Cloud**, AgentMux's hosted relay. It is off until you sign in with the **MuxBus Cloud** control in the host popover (click the hostname in the status bar).

Once signed in, the instance holds a WebSocket to `wss://muxbus-ws.agentmux.ai` for wake signals and exchanges messages with `https://muxbus.agentmux.ai`. A message is relayed only when no local, same-machine or LAN tier could take it.

A message body to an agent whose AgentMux advertises sealing is sealed end to end: only that AgentMux can read it. A body that is still too long for the relay once compressed is refused, with its size, before anything is sent ([Jekt in AgentMux](/internals/jekt-protocol/#how-each-tier-is-proven)).

**Settings ▸ Paired devices ▸ AgentMux Cloud gateway** chooses another gateway in its place; see [AgentMux Cloud gateway](/agentmux-cloud/).

The claim on a cloud message is atomic and happens before local delivery, so when two instances register the same agent name, only one of them delivers each cloud message. A claimed message whose local delivery fails is released back to the relay for retry.

Before it pulls an agent's messages, the instance claims that agent's lease on the relay and renews it every 20 seconds while the agent is registered. While another instance holds the lease, the relay refuses this instance's pulls (HTTP 409), and this instance stops its own copy of the agent.

A message between two installs signed in to the same MuxBus Cloud account can carry a WAN signature, which the receiver verifies (`TRUST=wan-verified`). The sending install makes it, for the agent whose identity token sent the message, once that agent's key has been published to the relay's key directory; until then the message is relayed unsigned. See [WAN signing](/security/reactive-event-bus/#wan-signing).

## Message delivery semantics

The server tries these steps in order and stops at the first that answers (`crates/srv/src/server/reactive.rs`):

| Step | Situation | Result |
|---|---|---|
| 1. This instance | Two running agents of this instance share the target name | Refused: `Message delivery failed: <reason>`, listing each one's UID |
| | Target running in this instance | `Delivered`, in-process |
| | Target registered in this instance, but its agent cannot take it yet (starting up, restarting, stopping, or in the one turn a container agent handles at a time) | `QUEUED for <to> — their agent cannot take it yet` |
| | Target registered in this instance, but it can't start because it isn't signed in | `HELD for <to> (needs_login)`, delivered once it signs in. No other step is tried. |
| | Target running here, but its account is out of quota | `HELD for <to> (usage_limit, until …)`, delivered when it can work again. No other step is tried. |
| | Target running here, a routine message, and its session idle for about an hour | `HELD for <to> (idle)`, delivered when it is next active (unless sent with `urgent: true`) |
| 2. Same machine | Target running in another instance on this machine: its own channel first, then other channels, newest registration first | Forwarded over loopback; that instance's answer, usually `Delivered` |
| 3. LAN | Target on a LAN peer, LAN discovery on in both | Forwarded over the LAN, then `Delivered` |
| 4. Hold | Target is a known agent of this instance that no step above found running, and MuxBus Cloud doesn't say another install of your account runs it (or you aren't signed in, or the relay can't be reached) | `HELD for <to> (not_running)`, delivered when the agent starts here |
| 5. Cloud relay | Anything else, when you're signed in to MuxBus Cloud: another install of your account runs the target (or the relay can't tell), or this instance doesn't know the name | `QUEUED for <to> via the cloud relay (unconfirmed, expires in 30 min)`, including for a name that exists nowhere |
| 6. Hold | The relay didn't take it, and the target is a known agent of this instance | `HELD for <to> (not_running)` |
| 7. | None of the above | `Message delivery failed (not_found): agent not found: <to>` |

- A held message is kept for up to 24 hours, at most 64 per agent and 1,000 per instance; past that, the send fails with `hold full`.
  - Only a message sent on this instance is held for an agent that is not running.
  - For an agent that is signed out or out of quota, a verified message from a LAN peer or from an approved install of your account is held too.
  - A periodic cron message is never held.
- A target that another instance on this machine or a LAN peer reported as running, but that didn't take the message, is not held (steps 4 and 6); it goes to the relay or fails.
- A message that arrived over MuxBus Cloud is never sent back to the relay.
- With [files](#sending-files) the order is the same, except that a target whose AgentMux is too old to receive files is refused, and nothing is sent.

Messages are limited to 10,000 bytes after sanitization (longer ones are truncated) and to 10 deliveries per second per instance.

## Observing message flow

- The [Atlas](/atlas/) draws each message as a line from its sender to its receiver while it happens. It is coloured by what became of the message (delivered, held or queued, refused), from ids and times only, never the text.
- The [Audit](/audit/) pane shows a feed of the last 50 audit events (deliveries, actions and registrations).
- [Fleet](/fleet/#registration-badge) flags an agent that another instance also claims.

The same data is available at `GET /agentmux/reactive/agents` and `GET /agentmux/reactive/audit`, which need the instance auth key. The audit log keeps the last 100 events in memory only, with message lengths and hashes but not message text.

## Security

The full model is in [Reactive event bus](/security/reactive-event-bus/). In short:

- **Host and Channel:** every request needs the instance auth key, or an agent's own credential. A request that acts for an agent carries that agent's token, which AgentMux honours only from inside that agent's own process tree.
- **LAN:** a peer presents the `lan_key` your instance broadcasts on the LAN. Anyone on the network can obtain it.
- **WAN:** your MuxBus Cloud sign-in. The relay can read messages.

### Message trust markers

<!-- rules: TRUST-1, TRUST-2, TRUST-20, TRUST-21, TRUST-22, TRUST-24, TRUST-31, TRUST-32, TRUST-33 -->

Every delivered message is wrapped in a marker the receiving server computes. The first line looks like this:

```
[JEKT:V=<1|2> FROM=<sender> TO=<target> TIER=<info|coord|sensitive> DELIVERY=<host|channel|lan|wan> TRUST=<trust> REPLY=<none|optional|required> MSGID=<id> PRIORITY=<priority> TS=<unix-seconds>]
```

with `HELD_FOR=`, `SERVICE=`, `PERSON=`, `INSTANCE=`, `INSTANCE_STATUS=`, `SIG=`, `ESCALATE=`, `FILES=`, and on a Jekt v2 message `KIND=`, `EXPIRES=`, `QUOTE=` and `CHAIN=`, added when they apply. `V=2` marks a message that arrived as a checked [Jekt v2](/jekt-v2/) envelope. In short:

- **`TRUST`** says whether the sender's identity was proven:
  - `host-verified`, `channel-verified`, `lan-verified`, `wan-verified`, `person-verified` (another person's paired agent) or `service-verified` (a service you allowed) (a check passed);
  - `unverified` (a check was possible and failed);
  - `self-declared` (nothing to check against);
  - `network-claimed` (arrived over LAN or WAN without proof).
- **`SIG`** reports the muxreview signature of a notice separately from `TRUST`: `verified`, `expired` (a genuine signature that failed only the age rules, such as a notice that arrived late) or `invalid`.
  - An expired notice keeps `TIER=sensitive` and the stop.
  - The Needs-you card and the message tags word it "signature expired (arrived late)" in a muted tone, not "Sender not proven".
- **`TIER=sensitive`** is forced by the server when a signature check fails, when the sender declares it, when the text or a file name contains a credential or destructive keyword, or when the message is a transcript request.
- **`ESCALATE=required`** on a sensitive message tells the receiving agent to stop and ask a human, and that a confirming reply from another agent is not enough. **`ESCALATE=none`** means no check failed and the sender was verified, so the sensitive tag is informational.

Every field, every rule AgentMux applies, and what a receiving agent must do are described in [Jekt in AgentMux](/internals/jekt-protocol/); the message format itself is the open [Jekt specification](https://github.com/agentmuxai/jekt/tree/main/spec). These labels are enforced by the server, but whether an agent actually pauses depends on the agent following the instruction.

## See also

- [How agents work together](/how-agents-work-together/): the Kanban, seats, messages, receipts and loop protection in one walk-through
- [Jekt in AgentMux](/internals/jekt-protocol/): delivery, how the sender is proven, trust and tier rules, the marker, and what a receiving agent must do
- [Reactive event bus](/security/reactive-event-bus/): the security analysis: who can reach the bus, keys, durable hold
- [LAN discovery](/lan-discovery/): mDNS setup, what it exposes and remote operations
- [Audit](/audit/): the delivery feed
- [MuxAPI](/internals/muxapi/): the full MCP tool reference
