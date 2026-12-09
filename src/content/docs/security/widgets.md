---
title: "Widget security"
description: "How AgentMux keeps your own widgets from doing more than you approved: the sandbox, the approval, and the checks on every call."
---

A widget is code someone else may have written, running in your AgentMux. This page says what keeps it to what you approved, and what doesn't. For using widgets, see [Your own widgets](/widgets/); for the wider picture, the [Trust model](/security/trust-model/).

## The short version

- **No widget runs until it is approved**, and only the exact version that was approved. Any change to its files asks again.
  - You approve in AgentMux's own window.
  - For a widget an agent installs, the super agent reviews it and you can veto it during a countdown.
- **A sandboxed widget can't reach AgentMux, your files or the network** except through the widget API, and only for the permissions you approved. AgentMux checks every call against them twice: in the app and in the server.
- **A trusted widget has full access**, by design, and its prompt says so in those words.

## Approval

- Installing a widget copies it in and does nothing else. It runs once you approve it.
- The prompt lists its permissions in plain words, or, for a trusted widget, the full-access warning.
- **Only AgentMux's own window can approve a widget or veto an agent's install.** The approval, and the veto of a countdown, reach the server with a secret that only AgentMux's window process holds; panes and agents never see it.
  - The server's auth key, which every terminal pane and agent holds, can install a widget but can't approve one.
  - So an agent can ask, the super agent reviews, and you can stop it before it happens.
- **An agent's install is a sensitive request.** When a verified agent installs a widget, AgentMux files a [sensitive request](/security/trust-model/#sensitive-operations) naming the agent, the widget, its publisher and every permission, in full. A request with too many permissions to show whole is refused.
  - If the super agent approves, a 30-second countdown starts, and AgentMux approves that exact version when it ends unless you veto it.
  - With no super agent reviewing, the countdown is 60 seconds.
  - The approval is for the version and signing key the request named: if the files or the signature change meanwhile, nothing is approved.
- **An approval names exactly what you saw.** AgentMux hashes every file in the widget, and the approval is for that hash.
  - Every file is hashed again each time it's served.
  - An edited file is never served, whether or not AgentMux has noticed the change yet, and the widget asks for approval again.
- **Each AgentMux installation on your computer asks for itself.** They share the widgets folder, but not approvals.

The prompt in **Settings → Widgets**:

![Settings → Widgets: a widget waiting for approval, with its prompt: who made it (not signed), and what it can do](../../../assets/screenshots/memory/settings-widget-approval.png)

## Signatures

- A signed widget carries `widget.sig`: an Ed25519 signature over its id, its version and the hash of all its other files. A signature that doesn't match the files makes the widget invalid; it can't be installed.
- AgentMux remembers each publisher's key from the first signed widget of theirs you approve, the way SSH remembers a server. A later widget of that publisher signed with another key, or unsigned, is flagged in the prompt, and approving it doesn't replace the remembered key.
- **An approval names the key you saw.** The signature isn't part of the files' hash, so the prompt's answer carries the fingerprint it showed, and the server refuses the approval if a different key signs the widget by then.
- Forgetting a publisher's key goes through AgentMux's own window, like an approval: the server's auth key can't do it.
- A signature names a key, not a person, and says nothing about what the code does. It doesn't widen a sandboxed widget's permissions or narrow a trusted widget's access.

## The catalog

- The catalog's list is signed with a key whose public half is built into AgentMux. A list from anywhere else, or changed after signing, isn't read.
- AgentMux downloads a widget only from the catalog's own site, follows no redirects, and stops a download at the size limit.
- Before copying a widget in, it checks the download's hash, the widget's files, that it's sandboxed, and that the author's signature is from the key the catalog lists. Then the widget asks for your approval, like any other: the catalog can't approve one.

## The sandbox

A sandboxed widget's page runs in a frame with an opaque origin, isolated from the AgentMux window around it:

- It can't read AgentMux's page, storage or cookies, or any of the secrets the app holds.
- It can't navigate AgentMux, open windows, or show `alert`, `confirm` or `prompt` dialogs, which would look like the app's own. If it navigates its own frame away from its page, AgentMux stops it.
- To open a web page it calls `am.ui.openUrl`, which needs the `links:open` permission and opens an `http` or `https` link in a browser pane next to it.
- It loads code only from its own approved files. A content security policy blocks scripts, styles and frames from anywhere else.
- It can't make network requests at all from its page. Requests go through `net.fetch`, below.
- Its files are served at an address that includes the approved version and a key only AgentMux knows, so another web page on your computer can't load them.

## Every call is checked twice

The widget talks to AgentMux over one message channel, opened after its page loads. Each request is checked by the pane that hosts the widget, against the permissions you approved.

Calls that reach AgentMux's server (storage, the network, your agents) go through a session for that pane. Only AgentMux's own window opens a session, never an agent. On every call the server checks again that the widget is:

- still approved, at the version the session was opened for;
- turned on;
- granted what the call needs.

So a mistake in the app can't widen what a widget can do. A widget that changed or was turned off loses its sessions at once.

## The network

`net.fetch` requests are made by the AgentMux server, not by the widget's page:

- They carry no cookies and no browser session, and don't go through a proxy.
- The address must match one of the widget's `net:` permissions, and so must every redirect.
- The server looks the address up once and connects to the addresses it checked. A name can't point somewhere harmless for the check and somewhere else for the request.
- Addresses on your computer or your network (loopback, private and link-local addresses) are refused, unless the permission names that address itself (an IP address, or `localhost` for this computer).
- A public name that turns out to point into your network is refused, and so is any wildcard.
- The widget can't set the connection's own headers, and bodies are limited in size and time.

## Your agents

A widget with `agents:send` can message your agents. Each message is marked as sent by that widget and as unverified, so your agents treat it like any message whose sender they can't check. Content that looks sensitive is flagged as for any message. A widget can send at most 10 messages a minute.

Even so, an agent acts on what it's told. Approve `agents:send` only for a widget you trust; the prompt says so.

## Commands and status bar items

A widget's palette commands and status bar items are declared in its `widget.json`, so you approve them with the widget. A running widget can change how its own items look, never add one or touch AgentMux's.

Its items always show the widget's name in their tooltip, and only Font Awesome icons. Its commands run only when you click them: they can't be bound to keys, so an agent can't run one through AgentMux's shortcut commands.

## What this doesn't protect against

- **A trusted widget.** It runs as part of AgentMux, with everything AgentMux can do. The sandbox doesn't apply to it.
- **Anything with your server's auth key.** Every terminal pane and agent holds that key (see the [Trust model](/security/trust-model/)), and can already reach the network, your agents and AgentMux's data directly. A widget's session gives it nothing more. What it can't do is approve a widget.
- **What you approve.** A widget granted `net:https://example.com` can send that site whatever it has: its own storage, files you picked for it. Grant what the widget needs for its job, no more.
