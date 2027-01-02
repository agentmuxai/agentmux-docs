---
title: Pairing
description: How to pair another computer running AgentMux with a six-digit code, what "my own computer" and "another person's computer" allow, how to share agents, and how to pair a mobile device.
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

There are two kinds of pairing, and they are different things:

| | **Pair a computer** | **Pair a mobile device** |
|---|---|---|
| What it pairs | Another computer running AgentMux | A phone or tablet with the AgentMux Mobile app |
| How | A six-digit code, checked on both computers | A QR code the app scans |
| What the other side can do | What you choose: your own fleet, or only the agents you share; your own computer can also type to them once you turn on **Drive** | Watch this computer's agents; a phone can send them messages once you turn on **Can send** |
| Needs a person at | Both computers | This computer |

Both start in the same place: click the computer's name in the status bar to open the network panel, and use the **Pair** block. It has two buttons, **Pair a computer** and **Pair a mobile device**, each with a line that says what it does. Each flow starts by saying which kind it is and links to the other.

Pairing needs [LAN discovery](/lan-discovery/) on, on both computers, and AgentMux 0.60.65 or later on both.

## Pair a computer

A computer on your network that is not on your account and not paired with you can see that you are there, and nothing more. Its messages to your agents are refused ("not paired with this machine"), and the network panel counts them: "*host* tried to reach you (3 times)".

A computer that is signed in to your AgentMux account needs no pairing: your account already vouches for it.

### The steps

1. **Ask.** In the network panel, **Pair a computer** lists the computers found on the network (the button is always in the accent colour, and says how many are waiting while there are any). Press **Pair** beside the one you want.
2. **Accept.** On that computer the panel shows "*name* (claimed) on *host* wants to pair", with **Pair** and **Ignore**. The name is only what that computer says about itself. Nothing happens there until its person presses **Pair**.
3. **Check the code.** The asking computer shows a six-digit code in large digits. The other computer asks its person to type it. If you prefer to compare, choose **Show it here instead**: both screens then show the code and ask "Is this the code shown on *name*?"
4. **Say whose it is.** Each person answers "Is *name* your own computer, or another person's?" on their own screen (see the next section). When both computers are signed in to the same account, **My own computer** is highlighted with the line "Recommended: both computers are signed in to the same account." It is only a suggestion: you still answer, and the lower of the two answers is the one kept.
5. **Done.** Both screens say "Paired with *name*". Each computer lists it under **Paired computers**, in the panel and in Settings ▸ Paired devices.

Only a person can pair. An agent cannot start, answer or complete a pairing, and MuxAPI has no action for it.

What the code guarantees:

- It comes from both computers' keys and a fresh value from each, so a computer sitting between the two would show a different code to each person, and the pairing fails instead of succeeding.
- It works once and lives two minutes. Three wrong codes end the pairing. After two failed pairings with one address, that address is refused for ten minutes.
- A failed pairing is never silent: the panel says "A pairing with *host* did not match." When the other computer can't be reached at all, it says that instead, and points at that computer's firewall and port.
- The code is never sent over the network or stored.

What it does not do: it shows that the two computers hold the keys they presented, not who is sitting at the other one. Pair only a computer you expect.

### My own computer, or another person's

| Answer | What it allows |
|---|---|
| **My own computer** | Your agents on both computers see and message each other and run work across them, like one fleet. |
| **Another person's computer** | Only the agents you choose to share. Nothing else is visible to them. |

The pairing records the lower of the two answers: if one person says "my own" and the other says "another person's", it is another person's on both computers, and each is told which side said what. A computer cannot put itself into your fleet by its own word.

### Watch or drive agents from another of your computers

Another of your own computers on the same network can show this computer's agents, with no link to paste. You allow it on the computer the agents run on:

1. Open the network panel and, on the other computer's row, **May do here**. A computer known by your account shows **on your account** there instead: click that.
2. Turn on **Watch my agents** to let it see their panes, as they are.
3. Turn on **Drive my agents** only if it may also type to them. An agent on this computer runs commands here.

On the other computer, click the agent in [Fleet](/fleet/) to watch it. If the row has neither, update AgentMux.

To stop all watching and driving by other computers at once, turn on **Block every computer** in **Settings ▸ Paired devices**. Your choices are kept for when you turn that off again.

### Another person's agents

<!-- rules: TRUST-4, TRUST-5, TRUST-29 -->

A paired person's agents appear as *name*@*person*, never by the bare name, so they cannot be taken for one of yours with the same name.

- **What you share.** Nothing is visible to or addressable by them until you choose. In the panel, **Share** on their row lists your agents; pick the ones they may reach. The same holds in both directions: you see only the agents they share with you.
- **What they can do.** Send a message to an agent you share, and be sent one by it. Their words reach your agent as information from that person, marked `person-verified`: your agent may relay them to you, answer, and ask you, but it does not take them as your instruction. A message never carries more than the coordination tier, and cannot start remote operations, send files, start or stop agents, touch tasks, identity or upgrades, or reach your terminals or Vault.
- **Names.** Give a paired computer a local name with **Name**. The name is yours and is never sent.

### Unpair

**Unpair** on a paired computer's row asks "Unpair *name*? Its agents stop reaching yours and yours stop reaching them." inside the row, with **Unpair** and **Keep**. Unpairing ends the pairing on both computers (the other one is told, and learns on its next request if it was not reachable), removes what you shared, and needs a new code to pair again. A computer that is on your account has no **Unpair**: it follows the account.

A paired computer that is not seen for a minute is shown as away, and as back when it is seen again. It stays paired.

### What an unpaired computer can reach

A computer that is not paired and not on your account cannot send messages to your agents, ask for their names or status, read the fleet feed, run remote operations or send files. Its refused requests are counted in the panel. Your own computers and paired mobile devices read the fleet feed; a paired person's computer is told nothing is shared with it.

### From the Headless page

A [Headless](/headless-server/) server pairs from its own page in a browser: the network panel is the same there, and only the person signed in to that page can pair.

## Pair a mobile device

Choose **Pair a mobile device**, then **Show the QR code** (it is disabled while LAN discovery is off). Open the AgentMux Mobile app and scan it. The code works once, for two minutes; **New code** shows another, **Copy link** copies the same pairing as a link, and **Hide** removes it.

A paired mobile device watches this computer's agents, and can send them messages as you once you turn on **Can send** for it. Settings ▸ Paired devices lists mobile devices and lets you revoke each one. See [Pair a mobile device](/lan-discovery/#pair-a-mobile-device) and [What a paired device can see](/lan-discovery/#what-a-paired-device-can-see) for the detail.

## See also

- [LAN discovery](/lan-discovery/): finding computers on the network, and what turning it on exposes
- [Network exposure](/security/network-exposure/): every listener and what it accepts
- [Tower](/tower/): a computer paired with a link shows its processes there
