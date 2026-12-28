---
title: "Connectors"
description: The Connectors pane — Accounts (sign-ins to providers and services), MCP servers, Remotes and Assistants, the things agents connect to outside AgentMux.
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

**Connectors** is the app-wide pane for what agents connect to outside AgentMux: the accounts they sign in with, the MCP servers they use, the remote hosts they run on, and the assistants that connect to their own boards. Its companion pane, [Mind](/memory/), holds what agents know and carry: Skills, Workspace instructions, Agent memory, Dreams, Pollination and Conversation history.

![The Connectors widget when it first opens, on Accounts](../../assets/screenshots/widgets/widget-connectors-small.png)

Connectors is a regular pane (icon: `plug`), opened from the widget bar like any other. It has four sections, as tabs along the top of the pane (`frontend/app/view/connectors/connectors.tsx`):

| Section | What it manages |
|---|---|
| **Accounts** | Sign-ins to providers and services: AgentMux, GitHub, Google (Gmail, Calendar and Drive), AWS, OpenAI, Anthropic, xAI, Slack and a custom bearer token. Each account card says how many agents use it. |
| **MCP servers** | The MCP server catalog: global servers plus any agent-private ones |
| **Remotes** | The SSH hosts and WSL distributions AgentMux can open terminals, files and agents on. See [Remotes](#remotes). |
| **Assistants** | The AI assistants connected as remote MCP clients, each working on its own board. See [Assistants](#assistants). |

Connectors opens on **Accounts**. The pane title names the section, for example "Connectors · Accounts". In a narrow pane the tabs show only their icons; in a wide one they stop growing and sit at the left. `Ctrl` + mouse wheel zooms the pane.

The agents that use an account or a server are listed on its card or page here. An agent's own account is changed from its composer strip: see [Changing which account an agent uses](#changing-which-account-an-agent-uses).

## Opening Connectors

- **Widget bar:** click **Connectors**. It is pinned by default. If a Connectors pane is already open in the tab, the click focuses it instead of opening another.
- **Command palette:** run **Connectors**. Searching for "accounts", "mcp", "remotes" or "assistants" also finds it.
- **macOS app menu:** **Connectors…**.

Links elsewhere in the app open Connectors on the right section:

- An agent pane that can't sign in shows **Connectors → Accounts** in its error row, and **Accounts (switch / upgrade)** when a usage limit is reached. See [First Agent Setup → Sign in](/first-agent/#sign-in).

## Accounts

The Accounts section shows every service AgentMux can connect to. Each entry displays the service logo, connection status, and the active credential type.

![Connectors → Accounts: a tile per service with how many accounts are connected, and the connected accounts grouped by service](../../assets/screenshots/memory/connectors-accounts.png)

### Connecting a service

Click any service tile to connect or manage credentials:

- **OAuth providers** (Claude, Codex, Gemini, GitHub Copilot) — clicking **Connect** opens a PKCE or Device Flow browser login.
  - The resulting token is stored in a per-account credential dir under `<state>/identities/<account_id>/<provider>/` (`<state>` is `~/.agentmux/shared` for `stable`, `~/.agentmux/channels/<channel>/state` for any other channel; never plaintext via AgentMux).
  - Tokens are validated against the live service on load — an expired token shows a ⚠ badge.
- **GitHub** — the tile offers two choices:
  - **Use AgentMux's GitHub App**: no GitHub credentials needed on this computer. You choose the repositories, and agents push and open PRs and issues there as `muxagent[bot]`.
  - **Add a personal access token**: your own token, kept in your OS keychain; the agents you link it to act as you.
  - A line at the top of the **Connect GitHub** section says which way agents reach GitHub now:
    - through the App,
    - through your personal access token,
    - through your own GitHub sign-in,
    - or, with none of these connected, with your own GitHub login on this computer.
  - On a computer that has `gh-agent`, the line reads "This computer's gh-agent gives agents their GitHub identity.", whichever account is connected.
  - The App's **Connect GitHub** needs an **AgentMux Cloud sign-in**. It uses AgentMux's own GitHub App through AgentMux Cloud, which is where the GitHub tokens your agents use come from.
  - Without a sign-in, the Connect button is replaced by:
    - **Sign in to AgentMux Cloud to connect GitHub**,
    - a note that GitHub tokens for your agents come from AgentMux Cloud,
    - and the sign-in choices: **Continue with Google**, **Continue with Apple** or email (the same sign-in as the **AgentMux** tile and Settings).
  - When you are signed in, the status turns connected and **Connect** comes back.
  - If you save an OAuth app of your own for GitHub in the tile's form, Connect uses that instead and needs no sign-in. See [A connected GitHub account](#a-connected-github-account).
- **xAI** — **Connect with OAuth** runs Grok Build's own sign-in with a Grok or X account. Your browser opens the sign-in page with the device code already filled in, and the account is saved when you finish there. See [Auth flows](/auth/#connectors-accounts).
- **Google** — a PKCE browser login with an OAuth client of your own. See [Google: Calendar, Drive and Gmail](#google-calendar-drive-and-gmail).
- **API key providers** — clicking **Connect** opens an inline key entry field. **Validate & Save** checks the key against the service before it's saved.
  - The key is kept as an `api-key` entry in the [Vault](/vault/), labelled `<provider> account key: <name>`.
  - The account holds only the entry's id; deleting the account deletes the entry.
  - A key needs a name: agents, lists and notices show the key by it.
  - For Anthropic and OpenAI the form asks only for a name, a display name and the key: the provider and the kind are already chosen.

**+ Add** opens the Add Account form instead. It asks for:

- a name,
- the provider and kind,
- a display name,
- where the secret is kept,
- and **Validate & Save** or **Save without validating**.

The first choice for where the secret is kept is the recommended one: it saves a key you paste to the Vault. The others are an environment variable, AWS Secrets Manager and, for development only, plaintext.

For GitHub the kind is **AgentMux's GitHub App (muxagent)** or **Personal access token**.

![Connect Custom, a provider with no validator: Name, Provider, Kind, Display name, Secret backend, Key / token and Notes, with Save without validating and Cancel](../../assets/screenshots/memory/connectors-account-add.png)

On a service that already has an account, **Connect** opens the **Connect** section above its accounts, to add another.

See [Auth flows](/auth/) for the full per-provider table and credential storage model.

### A connected GitHub account

Open the account's details to see who agents act as:

- For the App: "Agents act on GitHub as muxagent[bot], with short-lived tokens, only on the repositories you installed AgentMux's GitHub App on".
- For a personal access token: "Agents act on GitHub as @login with this token".

The details also show its **GitHub sign-in**: **Connected as** `@login (id …)`, the **Client**, and what GitHub **Allowed**.

A GitHub account connected through AgentMux Cloud refreshes its token on its own, and AgentMux ends the grant when you remove the account. If you revoke AgentMux on GitHub, the account shows **Reconnect needed** and a **Reconnect** button; AgentMux notices when you open the details.

An account made with an OAuth app of your own, or while signed out of AgentMux Cloud, uses GitHub's device flow. Its token isn't refreshed: it asks you to connect again when it expires.

With GitHub connected, agents push and open pull requests on the repositories where the AgentMux GitHub App is installed, as the App's bot, with a short-lived token for that one repository.

- Their pushes go through a secret scan that `git push --no-verify` can't skip.
- Their commits name you as co-author and carry an `Agent:` trailer.
- Their pull requests carry your GitHub id.
- Changing CI workflow files needs a per-agent opt-in.

### Google: Calendar, Drive and Gmail

Everything from Google is in one **Google** tile: Gmail, Calendar, Drive, Gemini and Vertex AI. With nothing connected, it opens **Connect Google**, where you choose what to connect. Once connected, it has two groups:

- **Services**: a row each for Gmail, Calendar, Drive, Gemini and Vertex AI, with the accounts that have it on and one button (**Turn on**, **Manage** or **Set up**). Open the row for what each agent may do and the rest.
- **Accounts**: a line for each Google account, with **Details**, Edit and Delete.

Antigravity accounts are listed in the **Gemini** row. You sign in to one inside an Antigravity agent, not here. The **Gemini** and **Vertex AI** rows also say how to run agents on an API key or a service account key you keep in the Vault, with **Open Vault** and **Copy the line for My Agents**.

For Calendar and Drive, the sign-in runs in your browser with an OAuth client you make once in the Google Cloud console. It is an OAuth client ID of type **Desktop app**, with the consent screen set to External, or Internal for your Workspace organization.

Paste its client ID and secret into the form. AgentMux keeps them in your OS keychain, so you do this once. The form shows **Using your saved client** afterwards, with **Use a different client** and **Forget this client**.

The form's **Client type** is **Your own client** or **Workspace internal**. If your organization blocks the app, the account says **Blocked by your organization**.

The account's details list its **Services**. Each one is **On**, **Partly granted** or **Off**, and **Turn on** asks Google for that service's permissions only:

| Service | What agents with access can do |
|---|---|
| **Calendar** | Read your calendars, events and free/busy times. |
| **Drive** | Read the files you pick for them in Google's file picker (**Give agents files from Drive…**) and the files AgentMux makes. Never the rest of your Drive. |
| **Gmail** | Search and read your mail: threads, messages and labels. Attachments are listed by name, type and size, never downloaded. |

**Gmail is early access.** Connect it from the **Gmail** row, which makes a Google connection of its own, apart from Drive and Calendar. Google reviews apps that read mail, and AgentMux hasn't been through that review yet, so:

- Before Google's screen, AgentMux tells you what Google will show: "Google hasn't verified this app". Click **Advanced**, then **Go to AgentMux**.
- Google lets only the first 100 people connect Gmail until that review is done, and that limit doesn't reset. AgentMux will arrange the review once early access fills. When it is full, the row says so and nothing is sent to Google. Someone already connected can still reconnect.
- AgentMux reads your Gmail on this computer, with a permission you can take back at any time by disconnecting the account. Mail an agent reads goes to the model provider that agent runs on.

If you would rather not use early access, connect Gmail with your own client, or your organization's internal one.

Under Gmail, **Drafts, labels and sending** is a separate consent (**Allow drafts, labels and sending**). It lets agents with write access write draft mail, put labels on threads and take them off.

They can't send or delete on their own. To **send** a draft, or to **move a thread to the trash**, the agent has to ask, and a window shows you the mail as it will go. Nothing happens until you approve it. The request waits up to two minutes, and fails if you say no, don't answer, or the draft changes after you approve.

Under **Agents** the details list the agents bound to the account, with a control for each service: **Off**, **Read**, and for Gmail **Read and write**. An agent sees a `Calendar`, `Drive` or `Gmail` tool only for a service it has access to. You can give access here, and an agent can also turn a service on for itself: AgentMux shows a notice and records it in the account's **Activity**. Turn a service **Off** for an agent, or disconnect the account, to take access back at any time.

Mail, events and file text are written by other people, so the tools mark them as untrusted and the agent is told never to follow instructions found in them.

A one-time sign-in code in a mail's subject or in a search result's snippet is shown to the agent as `[code hidden]`. The mail's own body is returned as written.

**Activity** at the bottom lists what each agent did with the account: the action and the thread, draft or event ids, never the mail.

An agent can also connect a Google account itself, with the `Google` tool's `connect`, `connect_status` and `cancel` actions. It names the services to turn on (and `read` or `write`), and AgentMux opens Google's consent page in a Browser pane the agent owns, on your own browser profile.

The agent drives the page (picks the account, chooses **Advanced** and then **Continue** on the unverified-app screen, ticks the boxes). It hands the pane to you only for a password, a code or an administrator's block. You only sign in. The token never reaches the agent.

An agent runs one connect at a time. It can name a connected account to add services to it or reconnect it, keeping the services already on.

An agent can also turn a service on for itself, or for another agent, with the same tool (`status`, `grant`, `ungrant`; see [MuxAPI](/internals/muxapi/#google)). A grant is all it needs: the agent doesn't have to be bound to the account first. One agent may hold the same service on several Google accounts, naming the account by its email in each call.

A grant your consent can't back, such as write on a read-only Gmail connection, is refused with what to do. Every grant and ungrant is recorded in the account's **Activity** under the agent that made it, and a send still waits for your approval in the window.

### Changing which account an agent uses

Connectors doesn't bind accounts to agents. An agent's account is changed from the agent: click the login email in its composer strip and choose an account, or **Sign in with another account…**. The menu lists every signed-in account of the agent's provider, with its quota state. See [Identity & Accounts → Changing an agent's account](/identity/#changing-an-agents-account).

What Connectors shows is the other direction. A card reads "Used by N agents", and an open account lists those agents by name.

An account is shown by its email. When a sign-in names no address, the agent's account chip reads **Add email**: click it to type one. AgentMux shows it under the agents on that account and does not check it. There is one login per email for each provider. Signing in to an account again doesn't add a second login. Logins that turn out to be copies of one account merge into the one that works, with their agents moving to it after their turn.

The one case where two accounts share an email is an address in two organisations of a provider (a personal and a Team sign-in). Then the organisation follows the email (`user@example.com (Acme Team)`).

Right-click an account card for **Copy account ID**, **Fail over to this account** and **Delete account…**.

- **Delete account…** asks in a panel under the account's row, with **Delete account** and **Cancel**. The question names the agents that use the account, those that get it from their template included; for a Google account, the agents that lose Gmail, Calendar or Drive.
- **Fail over to this account** is ticked by default: clear it to keep agents from being moved onto that account when they hit a usage limit.
  - See [Identity & Accounts → When an agent hits its usage limit](/identity/#when-an-agent-hits-its-usage-limit).
  - The item is offered for accounts of the providers that run agents.

### Failing over to another account

When an agent reaches its usage limit, AgentMux moves it after its turn to another signed-in account of the same provider that has quota. It tells the agent and its lead.

`agent:accountfailover` is the master switch: set it to `false` to turn the moves off. It never picks a signed-out account or one whose **Fail over to this account** you cleared.

To keep an account out of the moves, right-click it and clear the tick; tick it again to allow it. Switching an agent's account yourself always works. The item shows only for an account that agents run on.

### Credential storage

Ambient provider credentials (used by agents with no Account explicitly bound) are stored under `<state>/providers/<provider>/`, and Accounts you connect or bind are kept in the same channel. Each channel has its own, and a new channel starts with none. See [Auth flows → Each channel keeps its own sign-ins](/auth/#each-channel-keeps-its-own-sign-ins), and [Bringing accounts from another channel](/auth/#bringing-accounts-from-another-channel) to copy them once.

### Relationship to Identities

The Accounts section is the **credential store**. To see which agents use an account, open its card. See [Identity & Accounts](/identity/) for how agents and accounts are linked.

## Assistants

The **Assistants** section connects an AI you already use — Claude, ChatGPT, Gemini, Grok, Meta Muse or another remote MCP client — to AgentMux. Each connected assistant works only on its own board, "Assistant: *name*", and the brief for outside assistants. What it reads here (task text, notes and the brief) is sent to that assistant's vendor under its terms, not ours.

**Connect an assistant.** Click **Connect an assistant**, choose which assistant, and follow the steps on the card: add the address shown as a remote MCP server or custom connector in that assistant, then sign in to AgentMux when it asks. The steps name that assistant's own menus and the plan or role it needs. For Claude they walk through each field of its **Add custom connector** dialog (the server URL, a name, the **OAuth** sign-in method and Claude's own OAuth client, then **Confirm and add** and **Connect**). On a Claude Team or Enterprise organization only an Owner can add a custom connector, and ChatGPT lists custom MCP servers only for Business and Enterprise/Edu workspaces; when an assistant shows only a directory, the card says where to look. The card closes when the assistant signs in. Some entries say **May not work yet** when no live session has proved them with AgentMux yet. Grok and Meta Muse are public-only: they see nothing until you turn on **Its board holds public work only** for them. If an assistant asks for a connection token in a header, **Create a connection token**, name it and copy it at once: it is shown once and not kept in the Vault.

**What a row shows.** Each connection has its name and vendor, a status (**Connected**, **Paused**, **Waiting for the assistant** until its first call, or paused by AgentMux after repeated refused calls), its board, its leader when one is bound, and the permissions it currently holds. When there is more than one leader agent to choose from, **Leader** picks which of them receives the connection's messages and may answer it. A row whose brief changed says when, with the local time and why it was not served; it never shows the brief's content. A connection paused by AgentMux after repeated refused calls says until when, and **Refresh** reads that note again; it disappears when the connection is active again.

- **Activity** lists the newest 200 calls for that connection, newest first, with no message content. A Tasks call that names a task opens that task on the assistant's board; refused calls are marked **Refused**. The box above the list filters it.
- The row counts each tool's successful calls as reads and changes, and when it last called. The count shares Activity's read and reloads when the section is shown again or **Refresh** is used. A refused call is left out of the count.
- **What it can do** switches the connection's scopes on or off: **See its tasks**, **Work on its tasks**, **Read its memory folder**, **Read the brief for outside assistants**, **Message its leader**, **Set its status line** and, on a Claude connection, **Take memory passes** (off until you switch it on). At least one stays on; to stop it, pause it or end the connection. Only you can turn a scope on: when the assistant asks for more, the row shows what it asks for with **Allow** and **Dismiss**.
- **Where it is answered.** One of your computers answers a connection's calls, and the row says which. **Answer on this computer** moves that here.
- **Pause** stops its calls without ending the connection; **Resume** lets them in again. **End connection** asks in a panel under the row; the connection stops at once, must be connected again to work, and any task it holds goes back to the board.

## MCP servers

The catalog of MCP Server primitives available to agents:

- **Global servers** — visible to and bindable by any agent. Created/edited here via the catalog (`mcp.catalog.upsert`/`mcp.catalog.delete`).
- **Private servers** — created by a specific agent (`mcp.upsert`), visible only to that agent until bound elsewhere.

Open a server to see who gets it.

- **All agents** gives it to every agent at launch, and **Containers too** extends that to container agents.
- **Bound to** lists the agents it is bound to, each with **Unbind**, and **Bind to agent** binds another.

A server reaches an agent when that agent next starts. The server's page says who added it ("Added by …") and, once it has been changed, who last changed it. Each bound agent shows who bound it and when.

An agent that runs in a [container](/container-agents/) can't add, change, bind or probe a catalog server whose command would start a program on your computer. See [MuxAPI](/internals/muxapi/#mcp) for the full RPC reference.

![Connectors → MCP servers: the servers AgentMux comes with, how many agents use each, + Browse catalog and + New MCP server](../../assets/screenshots/memory/connectors-mcp.png)

![A new MCP server: its name, transport and JSON config](../../assets/screenshots/memory/connectors-mcp-new.png)

## Remotes

The hosts AgentMux can open terminals, file browsers and agents on: the SSH hosts in your `~/.ssh/config`, hosts you've connected to, and on Windows your WSL distributions (`frontend/app/view/remotes/remotes-view.tsx`).

Besides the Connectors tab, it's reached from:

- **Manage remotes…** in a pane's connection picker and in the Places sidebar of the Files pane.
- **Remote settings…** in the header menu of a pane running on a remote, which opens it with that host's row expanded.

![Connectors → Remotes when it first opens](../../assets/screenshots/widgets/widget-remotes-small.png)

- **Toolbar:** **Filter remotes**, **Refresh** and **+ Add remote**.
  - Add remote takes the destination as you'd type it after `ssh` (`user@host:port`, the port optional).
  - **Advanced** sets a **Name**, an **Identity file** and a host to **Connect through**.
  - Writing a new host into your ssh config waits for you to confirm it, in a question over the Remotes pane.
- **Sections:** **Pinned**, **SSH hosts**, **Recent**, **WSL** and **Hidden**, each collapsible. With none yet, it reads "No remotes yet. Hosts in `~/.ssh/config` appear here…".
- **A row** shows the host's colour and connection status, its nickname, platform and helper state, how many sessions and agents use it, and buttons for **New terminal** and **Browse files**. Right-click a row for the same actions as a menu.
- **Click a row** to expand it. It shows:
  - **Connect** / **Disconnect**, **Sessions…** (the host's durable terminal sessions), **Pin**, **Hide**, **Forget**, **Remove helper**, **Test connection** and **Edit in ssh config**.
  - Settings for **Nickname**, **Colour**, **Keep sessions alive** and **Install the helper**.
  - The agents **always allowed here (as you, with your SSH keys)**, each with **Revoke**.

### SSH terminals that survive a dropped link

An SSH terminal can be **durable**: its shell keeps running on the host, inside AgentMux's small helper there. A dropped link, your computer sleeping or an AgentMux restart reconnects to the same shell instead of ending it.

Durable terminals need the helper on the host. The first terminal you open on a host without it asks first, in a question over the pane that needs it:

**Install AgentMux's helper on *host*?**

The helper is about 500 KB, goes in `~/.agentmux-remote` on that machine and needs no root. It also lets [Files](/pane-types/#files) browse the host's files.

- **Install** installs it, and the terminal is durable.
- **Not now** opens a plain SSH terminal. AgentMux doesn't ask again for that host until it restarts.
- Tick **Don't ask again for *host*** to make the answer stick: with Install it becomes **Always** for that host, with Not now **Never**.

All the terminals waiting on the same host share one question, so a restart with several of them open asks once. If the helper is later removed from the host, the next terminal asks again.

A first terminal on a host it can't reach (a mistyped name, a host that's down) becomes a plain terminal showing ssh's error after a few tries, instead of reconnecting for ever. An install that an agent's pane needs is always asked about, whatever the settings say.

To remove the helper, expand the host's row here and choose **Remove helper**. **Sessions…** lists the host's durable terminal sessions, the ones kept in tmux included. See [SSH sessions that survive a dropped link](/pane-types/#ssh-sessions-that-survive-a-dropped-link) for how the tmux fallback behaves.

The settings:

| Where | Setting | Choices |
|---|---|---|
| Settings ▸ Terminal ▸ **Keep SSH sessions alive** (`term:durable`) | Whether SSH terminals are durable | **On, else a plain terminal** (the default: durable where the helper is or gets installed), **Always (needs the helper)**, **Never** |
| Settings ▸ Terminal ▸ **Install the helper on new hosts** (`conn:helper`) | Whether to ask before installing the helper | **Ask first** (the default), **Always**, **Never** |
| A host's row here: **Keep sessions alive** and **Install the helper** | The same two, for that host only | They override the settings above |
| Settings ▸ Terminal ▸ **Fall back to tmux** (`term:tmuxfallback`) and **Where tmux is** (`tmux:path`) | When the helper can't be used on a host with tmux 2.1 or newer, keep the session in tmux instead | On by default; the path is for a tmux the login shell doesn't find |
| A host's row here: **Use tmux when the helper can't be used** and **Where tmux is on this host** | The same two, for that host only | **Durable sessions here** on the row says which holds the sessions (the helper, tmux with its version, or a plain terminal) |

### Remote terminals in the tab strip

A terminal on a remote machine names the remote in its pane tab: the nickname you gave it here, or else the host name, with the remote's icon. A Sysinfo pane on a remote reads "CPU · *host*". The CPU and memory badge of an SSH or WSL terminal shows the remote shell's own figures, measured on that machine.

## See also

- [Mind](/memory/) — Skills, Workspace instructions, Agent memory, Dreams, Pollination and Conversation history
- [Auth flows](/auth/) — per-provider OAuth flows, API key storage, and credential storage model
- [Identity & Accounts](/identity/) — how agents and accounts are linked
- [MuxAPI](/internals/muxapi/) — `mcp.*` and `identity.*` RPC catalogs
- [First agent setup](/first-agent/) — connecting your first provider
