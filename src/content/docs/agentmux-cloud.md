---
title: AgentMux Cloud
description: Which AgentMux Cloud gateway this computer uses, how to choose production or a gateway of your own, and what a gateway of your own has to serve.
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

**AgentMux Cloud** is the set of web services AgentMux talks to once you sign in: your account, the relay that carries messages to this computer's agents from your other computers and from GitHub reviews and CI, and the list of your devices. The service this computer talks to is its **gateway**. By default that is AgentMux's own, called **production**.

## When the sign-in needs you

- **It is about to end.** Three days before your AgentMux Cloud sign-in ends, and again on the last day, a notice says so and has **Sign in**. When it ends, this computer stops getting cloud messages and review notices.
- **The keyring is locked (Linux).** The sign-in is kept in your desktop's keyring. While that is locked, the status bar reads **MuxBus: keyring locked** and cloud messages pause or will soon. Click it and choose **Unlock**; messages come back by themselves.

## Choose a gateway

**Settings ▸ Paired devices ▸ AgentMux Cloud gateway** offers two choices:

- **Production**: AgentMux's own gateway. This is the default; nothing is stored in `settings.json` for it.
- **Your own**: a gateway someone runs for you (see [Use your own gateway](#use-your-own-gateway)). Type its address and choose **Save**.

The line under the choice says which gateway is **in use** and where that came from: the setting, the `AGENTMUX_MUXBUS_REST_URL` environment variable, or the default. The environment variable (used for tests and for a relay running on the same computer) wins over the setting when it is set, and the line says so.

A change **applies the next time AgentMux starts**. Until then the line says that the setting names another gateway than the one in use, and the cloud item in the status bar shows **Cloud gateway changes on restart**.

An agent can change the setting the way it changes any other setting (`cloud:gateway` in `settings.json`, or through the settings command). The change is recorded in [Audit](/audit/) with the agent that made it, and the status bar shows it as above.

## Where you are is always shown

With production the status bar's cloud item stays quiet while messages arrive, as before. With any other gateway it always says where you are: **Cloud: gateway.example.org**, and its tip names the relay address that sign-in and messages go to. While the gateway is not production, the cloud item is a bright yellow pill with dark words, so an instance on another gateway stands out even when nothing is happening.

## A sign-in belongs to one gateway

Each gateway has its own sign-in. Switching to another gateway:

- does not use the old gateway's sign-in there, and never sends the old gateway's tokens to the new gateway's host: you sign in to the new gateway with the sign-in it offers;
- keeps the old gateway's sign-in where it is, so switching back finds it again;
- uses nothing of production's sign-in settings that are built into AgentMux. A gateway without a discovery document (below) cannot be signed in to.

## Use your own gateway

A gateway of your own is a service that speaks the same relay protocol as AgentMux Cloud. What AgentMux checks:

- The setting is `https://` followed by a **host name** only: no port, path, query, user name or password, and not an IP address. Anything else is refused with the reason, and production stays in use.
- The gateway serves a JSON **discovery document** at `https://<its host>/.well-known/agentmux-cloud.json`.

### The discovery document

```json
{
  "version": 1,
  "api": "https://gateway.example.org",
  "ws": "wss://gateway.example.org",
  "console": "https://gateway.example.org",
  "cognito": {
    "domain": "https://auth.example.org",
    "clientId": "the desktop's public PKCE app client",
    "region": "us-east-1",
    "userPoolId": "us-east-1_example",
    "identityProviders": ["Google"]
  }
}
```

| Field | Meaning |
|---|---|
| `version` | Always `1`. Another number is not read. |
| `api` | The relay's REST address. |
| `ws` | The relay's WebSocket address, `wss://`. |
| `console` | The web console, when there is one. May be empty. |
| `cognito.domain` | The sign-in service's hosted page, `https://`. |
| `cognito.clientId` | The public client AgentMux signs in with. It must not be empty. |
| `cognito.region`, `cognito.userPoolId` | Optional. |
| `cognito.identityProviders` | Optional: the social sign-ins the gateway offers (`Google`, `SignInWithApple`). Leave it out or empty to offer none. |

Every address the document names (`api`, `ws`, `console`, `cognito.domain`) must be on the gateway's own host. A document that names another host is refused, and AgentMux then does not sign in to that gateway. Other fields are ignored.

AgentMux asks for the document when it needs it and keeps it for five minutes; if a later request fails it keeps using the last good copy.

## Related

- [Auth flows](/auth/) for signing in and out.
- [Connectors](/connectors/) for the accounts agents use.
- [settings.json reference](/settings-json-reference/): `cloud:gateway`.
