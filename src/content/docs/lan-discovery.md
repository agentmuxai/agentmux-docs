---
title: LAN discovery
description: How AgentMux instances on the same network discover each other via mDNS, what turning it on exposes, how to enable it, and what to expect on Windows.
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

AgentMux instances can **discover each other on the local network** using [mDNS / DNS-SD](https://en.wikipedia.org/wiki/Multicast_DNS), the zero-configuration protocol behind Bonjour and printer discovery. With it on, every AgentMux on your LAN appears in the status bar's network pill (the host popover), with its hostname and version. Agents can send messages directly to agents on those machines and, once the machines trust each other, [do things there](#remote-operations).

Click a peer's row for its address and port, operating system and channel, its agents and when it was last seen: see [the network pill](#the-network-pill).

LAN discovery is **off by default** and can be switched on and off live from the status bar.

## What turning it on does

While LAN discovery is on, your instance:

- **opens its API to the network.** The AgentMux server binds its two ports on every non-loopback address of the machine (IPv4, and IPv6 except link-local), in addition to loopback.
  - On Windows it binds only on the IPv4 addresses of networks that Windows Firewall is proven to let other computers reach (see [Windows Firewall](#windows-firewall)).
  - These listeners serve the full server API, protected by the instance's keys;
- **advertises itself** as mDNS service `_agentmux._tcp.local.`. The record carries:
  - the hostname and the AgentMux version
  - an instance id (`v` plus the version)
  - the server's port and IP addresses
  - the instance's **`lan_key`**;
- **answers discovery probes** on UDP port 47891 from private and link-local addresses, replying with the same details and the same `lan_key`;
- **browses for peers** and keeps the peer list up to date in the network pill;
- **asks every peer for its agent names** every 30 seconds, so you can see which agents live where.

### Agents and messages

While LAN discovery is on, your instance also:

- **checks that an agent isn't already running on another computer**: before an agent starts, and every 30 seconds while it runs, it asks each peer whether it is running that agent.
  - If one is, the agent isn't started here, or, if both are running it, the later start is stopped.
  - See [one live instance per agent](/security/trust-model/#one-live-instance-per-agent);
- **forwards messages**: a `Message` `send` to an agent that isn't on this machine is tried on the LAN peers before MuxBus Cloud;
- **carries out [remote operations](#remote-operations)**: signed, typed requests from agents on peers it has proven;
- **tells a lead on another machine when an agent goes quiet**: when an agent that owes a lead whose seat names another machine (`Name@machine`) has gone quiet, a note signed by this machine goes to the one LAN peer that lists the lead.
  - The other machine accepts it only when the signature checks out, it trusts the install that vouches for the sender, and the sender lists the agent.
  - The lead reads it at its next turn, and at most four an hour per sending machine;
- **keeps fleet-scoped [Global Memory](/memory/#global-memory-across-machines) in step** with the peers it has proven: within about 15 seconds of a change, and again for a peer that comes back after being offline.

What it does not do: enforce any policy on peers, or share workspace state between instances beyond that.

## What the `lan_key` allows

The `lan_key` is sent in cleartext, so **treat it as known to every device on the network.** It is a separate key from the instance's full auth key and opens only a short list of routes. What it gets a caller depends on [pairing](/pairing/): a computer that is on your account or paired with you as your own is served as below, and one that is neither is refused a message, the agents' names and status, the fleet feed, files and every remote operation, with the reason "not paired with this machine". For a week after this computer first runs a version with pairing, a computer that still runs an older AgentMux keeps the routes that were open to it, and a caller holding only the `lan_key` reads the minimal fleet feed (names, where each agent runs and its state); both are logged, so computers you already trusted keep working while you pair them. With the `lan_key` alone, anyone on the LAN who is served can:

- send a message into any of your agents' conversations, with files if the message carries a valid signature.
  - The message is marked `DELIVERY=lan` and, when it carries no signature that could be checked, `TRUST=network-claimed`; it is not flagged sensitive unless its content triggers that.
  - A message whose signature was checked and failed is marked `TRUST=unverified` and flagged sensitive;
- list your agents' names, with each agent's state and, unless you turn that off (see [Fleet summary lines](#fleet-summary-lines)), its one-line summary of what it's working on;
- look up one agent's registration details and public signing key;
- ask whether a given agent is running on this machine, and since when;
- send a request for a [remote operation](#remote-operations). The key only gets the request to the door: the operation runs only if the request is signed by an agent key this machine has pinned.
  - A request with just the `lan_key` is refused.

Answers from peers aren't authenticated either: a device that pretends to be a peer and claims to be running one of your agents can keep that agent from starting here, or stop it.

It can't reach anything else in the API. The `lan_key` is regenerated each time AgentMux starts. See [Network exposure](/security/network-exposure/#lan-listeners) and [Reactive event bus](/security/reactive-event-bus/#who-may-call-the-bus) for the details.

## Enable it

Click the hostname in the status bar to open the host popover, and flip the **LAN discovery** toggle.

The network part of the popover is the same on every page, the AgentMux Headless page in a browser included, so a Headless server turns LAN discovery on from its own browser window. The popover then lists the peers found (see [The network pill](#the-network-pill)), or says `Searching for peers…`.

![The host popover with LAN discovery switched off, and Pair a mobile device](../../assets/screenshots/chrome/chrome-status-host.png)

The toggle writes `"network:lan_discovery": true` to `settings.json` and starts discovery and the LAN listeners **immediately**, with no restart. Turning it off stops advertising, closes the LAN listeners and clears the peer list.

You can also set `"network:lan_discovery": true` in `settings.json` by hand (`~/.agentmux/channels/settings.json` on the stable channel).

A hand edit takes effect at the next start of AgentMux; only the toggle applies immediately.

### What the popover says about this computer

The network part of the popover lists, in order:

1. **This computer's name**, with one line that says where it stands on the network:

   | Line | Meaning |
   |---|---|
   | Off: other computers can't find this one | LAN discovery is off |
   | On and listening; no other computer found yet | Discovery is on and this computer is announced; no peer has answered yet |
   | On and listening | Discovery is on, this computer is announced, and peers were found |
   | On, but it could not start | LAN discovery is on but could not start; the reason is shown under the switch |
   | On, but other computers can't see this one | This computer hears peers but is not announced on any address (see [The network pill](#the-network-pill)) |
   | On, but the firewall stops other computers reaching this one | A firewall rule blocks incoming connections (see [Windows Firewall](#windows-firewall)) |
   | On, but your administrator's firewall may stop other computers reaching this one | The firewall is managed by your administrator, so AgentMux cannot tell |

2. The **LAN discovery** switch, with its warnings and the peers it found.
3. The **Publish to my devices** switch: whether this computer tells your signed-in devices it is online when they are not on this network.
   - It is the same setting as [Publish this computer to my devices](#publish-this-computer-to-my-devices) (`cloud:publishpresence`, on unless set to `false`) and applies at once.
4. The **MuxBus Cloud** sign-in.
5. **All network settings**, which closes the popover and opens the Devices settings.

A change to either switch applies at once. If it fails, the reason is shown under that switch.

The computer's own rows (operating system, IP address, process id, data folder and ports) and the pairing panel are shown only on the machine that runs the page: a page served from another machine never describes that machine as this one.

## The network pill

The hostname in the status bar is the network pill: its glyph shows where LAN discovery stands, and its popover lists the peers.

A filled ◆ means peers were found, and its tooltip reads "*n* on LAN". An empty ◇ means one of the following:

| Tooltip | Meaning |
|---|---|
| LAN discovery off | Click to enable it |
| LAN discovery on, no peers found | Nothing else is out there yet |
| LAN discovery failed | The discovery service could not start; the reason follows |
| Other machines can't see this one | This computer hears peers but is not announced on any address, often because another program holds the mDNS port (UDP 5353). AgentMux retries on its own; turning LAN off and on retries at once |
| LAN: Windows Firewall is blocking incoming connections to AgentMux, through a Block rule or the "Block all incoming connections" setting. Other devices can't reach this one | On Windows: a Block rule matches AgentMux, or the network's profile blocks all incoming connections |
| Not on the LAN: Windows Firewall setup is needed so other devices can reach this AgentMux. Open this menu and choose Set up | On Windows: no rule lets other devices in. The host panel's **Set up** fixes it (see [Windows Firewall](#windows-firewall)) |
| LAN: Windows treats this network as Public, which blocks incoming connections. Mark it Private to use LAN | On Windows: the network is classed Public |
| LAN: your administrator manages the firewall for this device, so AgentMux cannot open it | On Windows: a policy decides the firewall's rules |

When peers were heard and one of the last four applies, the tooltip leads with the count and reads as one sentence, for example "2 peers heard, but Windows Firewall is blocking incoming connections to AgentMux…". The glyph is then the filled ◆: this computer hears the peers, but the firewall keeps them from reaching it.

With discovery on, each AgentMux found on your network is a row in the popover. To pair one of them, use **Pair a computer** in the **Pair** block (see [Pairing](/pairing/)). Click a row to expand it:

| Row | What |
|---|---|
| **Address** | The peer's IP address and port |
| **Runs** | Its operating system and channel |
| **Agents** | How many agents it has, with **Show in Fleet** |
| **Last seen** | How long ago the peer was last seen |

After an AgentMux upgrade on a peer, the list shows that computer once: the older release's entry, which stays until its record expires (about 75 minutes), is hidden while the newer one answers. Two computers that look alike in everything a name can say are listed with the port added (`name:port`), and a `host` argument accepts either form.

A peer whose agent sent a message that was refused because its key changed has a warning on its row, with **Review in Settings › Devices › Pinned senders**. Accepting a new key stays in Settings, beside its explanation.

The pill doesn't change a peer's trust by itself, and has no control to send to or quarantine a peer: agents send with the `Message` tool.

## Pair a mobile device

With LAN discovery on, the network panel's **Pair** block has **Pair a mobile device** (its **Show the QR code** is disabled while discovery is off). It shows a QR code for the AgentMux mobile app. To pair another computer instead, see [Pairing](/pairing/).

The code holds a one-time pairing code and the fingerprint of this computer's certificate, never the instance's auth key or the `lan_key`. It works once, for two minutes (the panel counts it down):

- **New code** cancels it and shows another.
- **Copy link** copies the same pairing as a link for another AgentMux computer's Tower.
- **Hide** removes it.

A wrong code is refused: five wrong tries from one address in a minute lock that address out for the minute, and ten wrong in a row cancel every code on show.

Show the code only to your own devices: whoever redeems it watches this computer's agents (see below). When a device pairs, the popover says "Paired *name*. Settings › Paired devices lists it."

## What a paired device can see

A device paired with this computer (the AgentMux mobile app) watches it. It can also send messages to your agents as you, once you turn on **Can send** for it. Settings ▸ **Paired devices** lists the paired devices, and you can revoke each one there.

- **Its panes.** The device can list every pane on this computer, window by window and tab by tab: agents, by the name their live feed opens by; terminals, including each agent's shell, and whether they are running; and every other pane by name.
- **Agents' live feeds.** A feed keeps following an agent after it restarts in another pane, and shows lines that another pane or another AgentMux instance adds to the agent's conversation.
- **Terminals, only if you allow it.** Turn on **Share terminals with paired devices** (`viewer:shareterminals`) and a paired device can watch this computer's terminals, read-only and live.
  - It's off by default, because terminals often show passwords and keys.
  - Turning it off closes any terminal a device is watching.

An agent you hide from paired devices is left out of the list and can't be watched. Its shell stays hidden too, even with terminal sharing on.

Hide an agent in **Settings ▸ Paired devices ▸ Hidden from devices**: choose it under **Choose an agent…** and click **Add agent**; **Remove** shows it again.

### Publish this computer to my devices

While you are signed in to MuxBus Cloud, this computer tells the cloud it is online, so your signed-in devices can list it from anywhere, not only on your network. The setting is **Settings ▸ Paired devices ▸ Publish this computer to my devices** (`cloud:publishpresence`), on by default.

Your devices see this computer go offline at once when you quit AgentMux, sign out of MuxBus Cloud or turn the setting off. A headless server publishes as the desktop does. Dev builds and isolated homes don't, whatever the setting says, and Settings says why.

### The cloud tier in the Fleet

The same list works the other way. While you are signed in to MuxBus Cloud, [Fleet](/fleet/#agents-on-other-instances) and the [Atlas](/atlas/) list your account's other machines that publish and are not on this network, with the badge **cloud**.

Each row shows the agent's state, where it runs (native or in a container) and, unless that machine turned off **Share what my agents are working on**, its summary line.

A cloud row has no provider, seat or account, and it is display only: a broadcast or a stop can't reach it, and clicking it doesn't focus a pane.

- A machine not heard from for 3 minutes shows as stale, and one not heard from for 10 minutes is left out.
- A machine that is also a LAN peer, or another channel of this computer, is listed once, as that.
- Two machines with one name and one channel are told apart by the instance id each LAN peer advertises.

`Presence` `who` reports the same agents' states.

### Fleet summary lines

[Fleet](/fleet/) shows agents running in this computer's other AgentMux instances (other channels) and on LAN peers, each with its status. By default it also shows each agent's one-line summary of what it is working on. Your signed-in devices see the same lines, over the cloud and on the local network.

The summaries go out through the same route as your agents' names, so your own computers on the network (on your account, or paired as your own) can read them. To share status only, turn off **Settings ▸ Paired devices ▸ Share what my agents are working on** (`swarm:sharesummaries`).

## Remote operations

With LAN discovery on, an agent can do on another machine what it can do on its own, without a person's agent over there having to read a message and act.

It names the machine in a `host` argument of the [`Agents`, `Tasks`, `Identity`, `Drone` and `App` tools](/internals/muxapi/#acting-on-another-machine). It can:

- start, open or stop an agent there
- set its seat or environment
- file a task on its board or read it
- start one of its [drones](/drone/#the-drone-tool-for-agents) (`Drone` `fire`), as the agent, never as you: its owner there is asked first unless the drone was given to that agent
- list or switch its accounts and start a sign-in
- read what each of its agents runs on (`Agents` `list` and `status`)
- read its version, health and logs
- ask it to reclaim its pane-history store
- ask it to upgrade itself
- see what AgentMux has filled on its disk (free space, the largest build folders, older versions)
- ask it to clear its idle build folders

An upgrade and a cleanup are filed there as sensitive requests: its super agent decides, and the person at that machine can veto the countdown.

### How the other machine decides

Your AgentMux signs each request with the asking agent's own key, and the other machine carries the operation out itself. The other machine decides, with its own rules:

- **Who may ask.** Only an agent whose key this machine has pinned, on a request meant for this machine and sent within the last minute. The broadcast `lan_key` never authorizes one.
- **How far it is trusted.** Reading a version or the health report needs only the pinned key.
  - Anything that changes something, or reads personal data (account emails, the task board, Global Memory entries, logs), also needs this machine to trust the install the agent runs on.
  - That means it has pinned a key from that install for an agent, or both machines are signed in to the same MuxBus Cloud account and the account lists that install.
  - A peer this machine has only seen for the first time is refused with a message that says to approve it.
- **The same rules as a local call.** What is sensitive on this machine goes through its super agent and its countdown, shown on this machine's screen. An agent stopped from afar gets the same keep-running window its user would get for a local stop.
- **A record on both machines.** Each machine writes an audit row under `agent@machine`, never the operator: `remote.request` on the asking machine, `remote.<operation>` here, with how the request was proven and how it ended.
  - Requests refused before their signature checked out leave one row a minute per address.
  - They show in the [Audit](/audit/) pane.
- **An off switch.** Set `"network:remote_ops": false` in `settings.json` and this machine refuses every typed request. It is on by default, and applies without a restart.

Remote operations travel over the LAN only: a peer has to be found by LAN discovery, on both machines.

## Messages between machines

A message sent to an agent on another machine on your network arrives as `DELIVERY=lan`, marked `TRUST=lan-verified` when the sender's signature checks out. A verified message can carry files (up to 50 MB each and 100 MB in all).

If the agent it is for is signed out or out of quota, a verified message is held on the receiving machine for up to 24 hours, with its files. It is delivered with its original trust when the agent can work, as a message from that machine's own agents would be; see [Durable hold](/internals/jekt-protocol/#durable-hold).

A message that isn't verified is refused instead, with a reason the sender can read. The answer to `Message` `send` says which happened.

## Windows Firewall

On Windows, AgentMux reads the firewall's rules while LAN discovery is on, and the host panel says what they mean for this computer (the lines in [What the popover says about this computer](#what-the-popover-says-about-this-computer)). Reading changes nothing.

### Where the listeners bind

The LAN listeners bind only on the IPv4 addresses of networks that the firewall is proven to cover: a Private or Domain network with an allow rule for AgentMux's ports and no Block rule.

They bind nowhere until the first reading, on a Public network, or when a policy or an unreadable rule keeps the cover from being proven. On Windows there is no IPv6 listener. Once the firewall changes (after **Set up**, say), the listeners bind at once.

While the setup is outstanding after an upgrade, AgentMux keeps the addresses that were proven last (on a computer with none recorded, those of its Private and Domain networks) for up to 24 hours, so a LAN that worked keeps working; the notice stays until you run **Set up**.

### Set up

When the verdict is that setup is needed, or that a Block rule is in the way, the host panel, and **Settings ▸ Paired devices**, show the line and a **Set up** button. Only your click starts it.

AgentMux says "AgentMux will ask Windows for permission to accept connections from other devices on your private network", then asks Windows once for administrator permission. It then:

- adds two inbound rules, **AgentMux LAN (TCP)** for ports 29700 to 29799 and **AgentMux LAN (UDP)** for ports 5353, 29700 and 47891, for Private and Domain networks and the local subnet only
- removes the Block rules that a cancelled Windows prompt left for AgentMux

The rules name ports, not the program, so an update or a new install at another path needs no new prompt.

When it ends, the line next to the button says how it went: "LAN is on: Windows now lets other devices reach this AgentMux." when it worked, or what stopped it (you declined Windows' prompt, your administrator manages the firewall, or Windows did not answer within about six minutes: "If a permission prompt is still open, answer it; the LAN status will update when it does."). A "no" is final until you click again.

A Public network and a firewall your administrator manages are not changed by **Set up**: mark the network Private, or ask your administrator.

### The installer

The Windows installer has an **Allow LAN access (asks for administrator permission)** task, unticked by default, that does the same setup at install time; uninstalling removes the two rules.

### Which networks to allow

- Allow AgentMux on **Private** networks, and make sure your home or office network is classed as Private in Windows.
- Don't allow it on **Public** networks unless you want the LAN listeners reachable from coffee-shop and conference Wi-Fi.

If Windows Firewall asks whether to allow AgentMux anyway, answer for Private networks only. To change an answer later, edit the rule in Windows Defender Firewall (`Allow an app through firewall`), or run **Set up** again.

## macOS Local Network

macOS refuses every send on the local network, without saying so, until you allow the program in **System Settings > Privacy & Security > Local Network**. When LAN discovery is on and AgentMux finds that macOS is what stops this computer being found, the network panel shows a notice beside the **LAN discovery** switch: "macOS is blocking the local network". It says other computers cannot find this one and which entry to switch on. For [AgentMux Headless](/headless-server/) the entry is listed as `agentmux_srv`, with letters and digits after it.

**Open Local Network settings** in the notice opens that page. It is offered in the desktop app, and in a browser on the same Mac as the server; a browser on another computer would open its own settings, so it has no button.

## Why it's off by default

Turning it on exposes the server to the network, announces this computer to everyone on the LAN, and triggers a firewall prompt on Windows. Leaving it off means a fresh install never does any of that. See [Network exposure](/security/network-exposure/) for the full picture.

## Privacy considerations

While it's on, anyone on your broadcast domain learns:

- your machine's **hostname** and IP addresses;
- the **AgentMux version** and the server's port;
- the **`lan_key`**. It doesn't show your agents by itself: their names, states and one-line summaries go to your own computers (on your account, or [paired](/pairing/) as your own) and to devices you paired. Another person's paired computer reaches only the agents you share with it. (For a week after this computer first runs a version with pairing, the names and states can still be read with the key alone.)

The broadcast carries no conversation content, files, or credentials other than the `lan_key`.

mDNS and the UDP probe replies stay on your local network, but the LAN listeners bind every non-loopback address, including globally routable IPv6 addresses and VPN adapters (on Windows, only IPv4 addresses that the firewall covers). On a network you don't trust (public Wi-Fi, a conference network, a shared office VLAN), leave LAN discovery off.

## Multiple instances on the same machine

Two instances on the same machine that both have LAN discovery on see each other as LAN peers: they share addresses but not ports. They don't need it to message each other, though. Instances on the same machine reach each other's agents through a local registry, whether or not LAN discovery is on. See [Running multiple instances](/multi-instance/).

## Same-network setup

For peers to appear, you need:

1. **LAN discovery on** on both instances.
2. **The same subnet or broadcast domain.** Most home and office networks satisfy this.
3. **mDNS not blocked by the network.** Some corporate networks and many VPNs filter UDP 5353. The UDP probe on port 47891 is a fallback used by the mobile app.
4. **Each peer's firewall allowing the connection.**

If a peer is missing, the usual causes are a firewall (yours or the peer's), VPN or VLAN isolation, or LAN discovery being off on one side.

## See also

- [Network exposure](/security/network-exposure/): every listener and what it accepts
- [Running multiple instances](/multi-instance/): multiple AgentMux processes side by side
- [LAN discovery (internals)](/internals/lan-discovery/): the mDNS module, listeners and live toggle
