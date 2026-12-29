---
title: "Network exposure"
description: "Every socket AgentMux listens on, what it accepts, and what AgentMux connects out to, for firewall configuration and security review."
---

This page is for IT teams, network admins and security reviewers who need to know exactly what AgentMux puts on the wire.

## Listeners at a glance

| Listener | Process | Bind | Protocol | Authentication | When |
|---|---|---|---|---|---|
| AgentMux server (web and ws ports) | `agentmux-srv` | `127.0.0.1`, two ports from the range 29700 to 29799 (the next two free ones; if fewer than two are free, the OS chooses) | HTTP, WebSocket | `X-AuthKey` (the instance auth key or a caller's own credential); a single-use ticket for the window's WebSocket. Public: `GET /`, `/webhook/whatsapp` | Always |
| AgentMux server, LAN listeners | `agentmux-srv` | The same two ports on every non-loopback interface address (on Windows, only IPv4 addresses the firewall covers) | HTTP | Only a short list of LAN-peer routes, each taking the `lan_key` or the auth key; a request for a remote operation also needs a valid signature. Public: `GET /`, `/health`, `/webhook/whatsapp` | LAN discovery on (default **off**) |
| Mobile viewer | `agentmux-srv` | A third port of the same range, on every non-loopback interface address | HTTPS (self-signed certificate the device pins by the fingerprint in the pairing QR) | A per-device viewer token handed out once against a pairing code shown on this screen, stored hashed and revocable; never the LAN key or the auth key | LAN discovery on |
| Container gateway | `agentmux-srv` | Linux only: the gateway address of Docker's `agentmux-agents` network, never `0.0.0.0` | HTTP | Only a live container token, only from that network's subnet; the instance key and the LAN key are refused | A container agent is running |
| mDNS | `agentmux-srv` | UDP 5353, multicast | mDNS / DNS-SD | None | LAN discovery on |
| UDP discovery responder | `agentmux-srv` | `0.0.0.0:47891` UDP | JSON | None; answers only private, link-local and loopback source addresses | LAN discovery on |
| UDP peer discovery | `agentmux-srv` | `0.0.0.0:29700` UDP | JSON; also broadcasts a probe every 30 seconds | None; answers only private-range source addresses | LAN discovery on (the first instance on a computer holds the port) |
| Dev proxy | `agentmux-srv` | `127.0.0.1:8090` | HTTP reverse proxy | None | Always (skipped if the port is taken) |
| OAuth callback | `agentmux-srv` | `127.0.0.1`, ephemeral | HTTP, one request | OAuth `state` and PKCE | Only during a browser sign-in to an account you configured OAuth for |
| Host IPC server | `agentmux-cef` | `127.0.0.1`, ephemeral | HTTP | Bearer token on `/ipc` and `/agentmux/browser/*`. Public: `/health`, the frontend's static files | Always |
| Chromium remote debugging (CDP) | `agentmux-cef` | Loopback; port 9222 (release), 9223 (dev), or a free port | HTTP, WebSocket | **None** | Dev builds, or when `AGENTMUX_CDP_PORT` turns it on. **Off** in release builds by default |
| Launcher IPC | `agentmux-launcher` | Windows named pipe `\\.\pipe\agentmux-<hash>\command`; Unix socket in `$XDG_RUNTIME_DIR/agentmux/` or `/tmp/agentmux-<uid>/` | Newline-delimited JSON | None | Always |
| Server IPC (Windows) | `agentmux-srv` | Named pipe `\\.\pipe\agentmux-<hash>\srv-command` | Newline-delimited JSON | None | Windows, when started by the launcher |
| Crash monitor (Windows) | `agentmux-srv` | Unix-domain socket `monitor-<srv pid>.sock` in `%LOCALAPPDATA%\CrashDumps\agentmuxsrv\<instance>\`, your own profile folder | Minidump IPC | None | Windows, always |

`agentmux-mcp`, the MCP server each agent runs, talks to its agent over stdio and opens no listener.

**With LAN discovery off, nothing listens on a network address of this computer, apart from the Linux container gateway.** Every other TCP listener binds `127.0.0.1`, and the pipes and sockets are local by construction.

The container gateway is the address of Docker's own `agentmux-agents` bridge, reachable only from the containers on that bridge, and it accepts only a container agent's token.

Loopback is shared by every account on the machine, though: other OS users can reach the loopback listeners too. That matters most for the [remote-debugging port](#chromium-remote-debugging-port), when it is on.

## The AgentMux server

`agentmux-srv` binds two ports on `127.0.0.1`, taken from the range 29700 to 29799 (the next two free ones, so several instances on one machine each get their own; if fewer than two are free, the OS chooses). It serves the same API on both.

The range is fixed so a firewall rule can name it. The bind address is fixed in code (`STARTUP_BIND_ADDR` in `crates/srv-core/src/backend/lan/listeners.rs`); no setting changes it.

Authentication (`auth_middleware` in `crates/srv/src/server/auth.rs`):

- Routes take a credential in the `X-AuthKey` header: the instance auth key, an [agent's own credential](/security/trust-model/#the-auth-key-and-an-agents-credential), or the window's. Each is admitted only on the routes meant for it. The instance auth key is a UUIDv4 the launcher generates at each launch.
- `/ws` is the app's own socket. The window opens it with a ticket that is used once and expires after ten seconds, and its URL carries the ticket alone. The launcher's notification client connects with a credential of its own. In a released desktop app, neither the instance auth key nor an agent's credential opens it (`crates/srv/src/server/channel_policy.rs`).
- Unauthenticated: `GET /` returns `{"status":"ok","version":"<version>"}`. `/webhook/whatsapp` is the receiver for the WhatsApp bridge; it checks Meta's verify token and `X-Hub-Signature-256` HMAC instead of the auth key, and returns 503 until that bridge is set up.
- Every response, including unauthenticated ones, carries an `x-agentmux-srv-version` header.

CORS reflects only the origins `http://127.0.0.1[:port]` and `http://localhost[:port]`. A web page from any other origin can't read responses. A page still can't call any authenticated route without the key.

`/ws` also refuses a WebSocket upgrade whose `Origin` header is anything other than those two (`ws_origin_guard` in `crates/srv/src/server/routes.rs`); a client that sends no `Origin`, such as the launcher, is allowed.

Every key and token a caller presents is compared in constant time (`crates/common/src/secret_eq.rs`).

Every terminal pane you type in receives the auth key as `AGENTMUX_AUTH_KEY`, and a Native agent's processes receive a credential of the agent's own in the same variable. See the [trust model](/security/trust-model/#the-auth-key-and-an-agents-credential) for what that means.

[Container agents](/security/trust-model/#container-agents) get a narrower per-agent token in the same variable instead.

## LAN listeners

When you turn on LAN discovery, `LanListenerSupervisor` binds the server's two ports again on **every non-loopback interface address**: all IPv4 addresses, and all IPv6 addresses except link-local. That includes VPN and virtual adapters.

On Windows it binds only the IPv4 addresses of networks that Windows Firewall is proven to let other computers reach, and no IPv6 address; see [LAN discovery](/lan-discovery/#windows-firewall).

It re-checks the interface list every 20 seconds, and removes the listeners when you turn LAN discovery off.

These listeners serve **only the routes LAN peers need** (`build_routers_with` in `crates/srv/src/server/routes.rs`, the `lan` router), with no filtering by source address. From any network that can reach one of those addresses:

- anyone can call `GET /` and `/health` (the version) and the WhatsApp webhook;
- anyone holding the `lan_key` can knock on a short list of routes, and what answers depends on [pairing](/pairing/). A computer on your account, or paired as your own, is served all of them; another person's paired computer reaches only the agents you share with it; any other computer is refused with "not paired with this machine". (For the first week after this computer began checking pairings, computers it already trusted keep working.) The routes:
  - send a jekt (with files);
  - look up one agent;
  - list agent names and states;
  - ask whether an agent UID is running here;
  - post a signed [remote operation](/lan-discovery/#remote-operations) (see [what the `lan_key` unlocks](/security/reactive-event-bus/#who-may-call-the-bus)).
  - The remote-operation route does nothing for the `lan_key` alone: it carries out a request only when it is signed by an agent key this machine has pinned;
- nothing else. Every other route, `/ws` included, returns 404 on a LAN listener, even with the full auth key, and the LAN listeners never serve the frontend.

The mobile-pairing QR code in the host popover (**Pair a mobile device**) holds a one-time code and the fingerprint of this computer's certificate, not the auth key.

The code works once, for two minutes, and a paired device can watch this computer's agents, and send them messages once you turn on its **Can send**, so show it only to your own devices. See [Pair a mobile device](/lan-discovery/#pair-a-mobile-device).

The `lan_key` is sent in cleartext to anyone on the local network (next section). Turn LAN discovery on only on networks you trust, and restrict the listeners with your host firewall to the peers or subnet you expect.

## mDNS and the UDP probe: what they reveal

While LAN discovery is on and at least one LAN listener is bound, the server advertises itself over mDNS as service type `_agentmux._tcp.local.`:

- instance name `agentmux-<hostname>-<port>`, host name `<hostname>.local.`;
- the server's web port and the machine's IP addresses;
- TXT record: `version`, `hostname`, `instance_id` (`v` plus the version, for example `v<version>`), and `auth_key`, which holds the **`lan_key`**, not the full auth key.

It also listens on UDP port 47891. A datagram `{"type":"agentmux_discover","v":1}` from a private, link-local or loopback address gets a unicast reply:

```json
{ "type": "agentmux_discover_response", "v": 1, "instance_id": "v<version>",
  "hostname": "<hostname>", "version": "<version>", "port": <web port>, "auth_key": "<lan_key>" }
```

Neither channel has confidentiality or authentication. Anyone on the broadcast domain learns the machine's hostname, AgentMux version, server port and `lan_key`. The key alone doesn't get a message to your agents: the sending computer must be on your account or [paired](/pairing/). The `lan_key` is regenerated at each launch.

While LAN discovery is on, the server also contacts every peer it discovers, presenting that peer's advertised `lan_key`:

- every 30 seconds it asks each peer for its agent names; responses are capped at 64 KiB;
- before an agent starts, and every 30 seconds while it runs, it asks each peer whether it is running that agent (`GET /agentmux/agent/holding?uid=<uid>`, 1.5-second timeout), so one agent doesn't run on two computers (`crates/srv-core/src/backend/agent_admission.rs`).

A device that fakes an mDNS advertisement can make the server send these requests to an address of its choosing. Its answers aren't authenticated either: by claiming to hold an agent, it can make this instance refuse to start that agent, or stop it.

## Dev proxy

`agentmux-srv` always starts a reverse proxy on `127.0.0.1:8090` (`crates/srv-core/src/backend/dev_proxy.rs`). It routes a request whose `Host` is `<key>.localhost` to a dev server an agent registered with the `RegisterDevServer` tool (a port inside that agent's container).

Unregistered hosts get 404. It has no authentication: any local process, including other users' processes, can reach a registered dev server through it. If port 8090 is taken, the proxy logs a warning and doesn't start.

## Host IPC server

The CEF host (`agentmux-cef`) runs an HTTP server on an ephemeral `127.0.0.1` port (`crates/cef/src/ipc.rs`). It serves the frontend's static files and `/health` without authentication. `/ipc` and the browser-automation routes `/agentmux/browser/*` require `Authorization: Bearer <token>`. The host makes two tokens, new at each start.

- **The window's token** opens every command. It is passed to the frontend in the page URL, and a release build writes it to no file.
- **A second token** is written to an `ipc-port-<hash>` file in the data directory, readable by you alone, so a second launch can find the running instance. It only opens a window, raises one or opens an `agentmux://` link.
- `/ipc` returns the server auth key to the frontend (`get_auth_key`), so the window's token is as valuable as the auth key itself.
- The CORS layer is fully permissive (`CorsLayer::permissive()`): the bearer token is the only barrier.

## Chromium remote-debugging port

Chromium's remote-debugging (DevTools Protocol) server is **off in release builds** (`crates/cef/src/cdp_port.rs`). AgentMux doesn't need it:

- its own browser automation (the `/agentmux/browser/*` routes, which back the `Browser` agent tool and the `UI` tool's `screenshot`, `click` and `query` actions) drives the DevTools Protocol inside the process (`crates/cef/src/browser_api/cdp.rs`);
- **Inspect Element** opens Chromium's built-in DevTools window.

The `AGENTMUX_CDP_PORT` environment variable, read when AgentMux starts, turns it on or off:

| `AGENTMUX_CDP_PORT` | Server |
|---|---|
| Unset or empty | Off in release builds. On in dev builds, preferring port 9223 |
| A port from 1024 to 65535 | On, preferring that port |
| `1`, `on`, `true`, `yes` or `auto` | On, preferring 9222 (release) or 9223 (dev) |
| `0`, `off`, `false` or `no` | Off, dev builds included |

When the preferred port is taken, it uses an OS-assigned free port. The port actually used is written to `authkey.dev` in the data directory.

When the server is on, AgentMux doesn't set `--remote-debugging-address`, so Chromium binds it to loopback, its default. The server has **no authentication**.

AgentMux starts Chromium with `--remote-allow-origins` set to `http://127.0.0.1:<port>` and `http://localhost:<port>` only (`crates/cef/src/app/mod.rs`, `remote_allow_origins`), so a web page from any other origin can't open a DevTools WebSocket. A client that sends no `Origin` header, which any local program can do, is not stopped by that check.

What this means in practice, while the server is on:

- Any process on the machine that can open a loopback TCP connection can attach to AgentMux's windows, run script in them and read what they display. **On a multi-user machine, that includes processes of other OS users.**
- The AgentMux UI holds the server auth key, so attaching to it gives full control of AgentMux: running commands as you, reading files, driving agents.

Mitigations:

- Leave the server off unless you need it; don't set `AGENTMUX_CDP_PORT` on a shared machine.
- Dev builds run it by default, so set `AGENTMUX_CDP_PORT=0` there if other people use the machine.
- If you do turn it on on a shared host, block other accounts from the port with a per-user firewall rule if your OS supports one (on Linux, an `iptables` `owner` match on the loopback interface), and read the port from `authkey.dev`, since it can change.

## Local IPC

The launcher, the CEF host and the server talk over local IPC (`crates/launcher/src/ipc/server.rs`, `crates/srv/src/srv_ipc/server.rs`). None of these channels uses a token; the first message a client sends declares what it is.

- **Unix:** the launcher's socket lives in a directory AgentMux creates with mode `0700`, owned by you.
  - It refuses to use the directory if it is a symlink, isn't a directory, or is owned by another user.
  - Other OS users can't connect; any process running as you can.
- **Windows:** the named pipes are created without an explicit security descriptor, so Windows' default named-pipe security applies.
  - Microsoft documents that default as full control for LocalSystem, administrators and the creator, and read access for Everyone and anonymous.
  - Remote clients are rejected.
- **Windows crash monitor:** a helper process receives crash reports over a Unix-domain socket, one for each srv process, in a folder of your own profile (`%LOCALAPPDATA%\CrashDumps\agentmuxsrv\<instance>\`, which Windows scopes to your account), and writes minidumps to the same folder.
  - It keeps the newest 3 dumps and deletes any older than a week.
  - A dump can hold secrets that were in flight, so it is never written to a folder every local user can read.

## What AgentMux connects out to

[Data sovereignty](/security/data-sovereignty/) lists every outbound call with its trigger. In summary:

| Destination | When |
|---|---|
| Your agents' model providers | Made by the agent CLIs, not by AgentMux |
| `api.deepseek.com/user/balance` | About every five minutes, only while an agent runs on the DeepSeek Harness and the Vault holds a **DeepSeek API key** entry |
| `muxbus.agentmux.ai`, `muxbus-ws.agentmux.ai` | Only after you sign in to MuxBus Cloud |
| `registry.npmjs.org` | Installing an agent CLI; checking CLI versions in the Toolchain pane |
| `github.com`, `api.github.com` | Update checks (in the background by default, or when you choose **Check for update** or an agent asks through the `App` tool) and release downloads |
| `github.com` release downloads | Installing jq or ripgrep from the tool catalog |
| `x.ai` (Grok Build), `lookaside.facebook.com` (Muse Code) | Made by AgentMux when you install one of these harnesses |
| `github.com` (the pinned `uv` and the Python it fetches), `pypi.org` and `files.pythonhosted.org` (the wheels) | Made by AgentMux when you install Hermes Agent |
| `www.google.com/s2/favicons` | Showing an agent's web-search or web-fetch results |
| `agentmux.ai` | Opening a browser pane with no URL (its default Home page) |
| Your default search engine (Google) | Typing in a browser pane's address bar: each edit is sent for suggestions before Enter, unless **Search suggestions while typing** (`browser:searchsuggestions`) is off; text that isn't a URL is searched on Enter |
| winget, Homebrew or your Linux package manager | One-click installs of Node.js, Git or Python |
| Groq, Hugging Face, Discord, Telegram, Slack, WhatsApp, OAuth providers, key-validation endpoints | Only when you configure or use those features |
| LAN peers | Only with LAN discovery on |

There is no telemetry endpoint, crash-report upload or license check, and no update check beyond the background one for new AgentMux releases (see [Update model](/security/update-model/)).

The server's own HTTPS requests (models, updates, connected accounts) check a server's certificate against your operating system's trusted certificates, not a list bundled with AgentMux. On Linux the server reads them once, when it starts.

When none are found (no `ca-certificates` package, and `SSL_CERT_FILE` or `SSL_CERT_DIR` point at nothing), the server still starts and a warning goes to its log. Those requests fail with a message that says to install the `ca-certificates` package or point `SSL_CERT_FILE` at a bundle, then restart AgentMux.

`agentmux doctor` reports the same under **certificates**. The `.deb` and `.rpm` packages require `ca-certificates`.

The live connections to MuxBus Cloud, Slack (Socket Mode) and Discord (gateway) go through the HTTP proxy named by `HTTPS_PROXY` (then `ALL_PROXY`) when there is one, and honour `NO_PROXY`. AgentMux sends `CONNECT host:port` and runs TLS end to end with the real host, so the proxy only carries bytes.

If a proxy is set and can't be used, the connection fails; it never goes direct. Only `http://` proxy addresses are supported.

## Firewall configuration

**Workstation, LAN discovery off:** no inbound rule is needed. Every listener is loopback or local IPC.

**LAN discovery on:** the server's ports come from the fixed range 29700 to 29799, so one rule on that range covers every instance (each takes the next free ports: the web and ws ports and, for paired devices, a viewer port).

Windows Firewall prompts for the program the first time you turn LAN discovery on. Peers need:

- inbound TCP to the instance's ports in 29700 to 29799;
- inbound UDP 5353 (mDNS) and, for probe-based discovery, UDP 29700 (other computers) and UDP 47891 (mobile devices).

Restrict these to your LAN subnet or to known peers.

**Outbound:** allow whatever your agents' providers need, plus the destinations above for the features you use.

- Blocking `muxbus.agentmux.ai` and `muxbus-ws.agentmux.ai` disables MuxBus Cloud.
- Blocking the npm registry disables in-app CLI installs.
- Blocking a vendor's download site stops you installing that harness, not AgentMux.

---

**Source-of-truth references**:
- `crates/srv/src/bootstrap/network.rs` (`bind_listeners_and_network`) — loopback startup listeners
- `crates/srv-core/src/backend/lan/listeners.rs` (`LanListenerSupervisor`, `lan_bind_addresses`) — LAN listeners
- `crates/srv-core/src/backend/lan/discovery.rs` — mDNS record (`LanDiscovery::start`), UDP responder (`udp_responder_loop`, `probe_response_json`, `is_lan_source`)
- `crates/srv/src/server/routes.rs` (`build_router`, `build_routers_with`) and `crates/srv/src/server/auth.rs` (`auth_middleware`, `lan_or_full_auth_middleware`) — routes, auth, CORS
- `crates/srv/src/server/agent_takeover.rs` (`handle_agent_holding`), `crates/srv-core/src/backend/agent_admission.rs` (`lan_holders`) — the LAN agent-holding query
- `crates/srv/src/config.rs` — `lan_key` generation
- `crates/srv-core/src/backend/dev_proxy.rs` — dev proxy
- `crates/srv-core/src/identity/oauth_client.rs` (`start_code_flow`) — OAuth callback
- `crates/cef/src/ipc.rs` — host IPC server
- `crates/cef/src/cdp_port.rs`, `crates/cef/src/lib.rs`, `crates/cef/src/app/mod.rs` — remote-debugging port and switches; `crates/cef/src/browser_api/cdp.rs` — in-process DevTools Protocol for the browser API
- `crates/launcher/src/ipc/server.rs`, `crates/launcher/src/ipc/mod.rs`, `crates/srv/src/srv_ipc/server.rs`, `crates/srv/src/crash_monitor.rs` — local IPC

**Marketing claims this page substantiates**: "runs on your machine" on [agentmux.ai](https://agentmux.ai).
