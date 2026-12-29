---
title: "Identity & credential storage"
description: "Where AgentMux keeps credentials and keys at rest, how they reach agent processes, and what the file permissions actually are."
---

The [Identity & Accounts](/identity/) page covers the *feature*: accounts and how they're linked to agents. This page covers the *security model*: where every credential and key lives at rest, how credentials reach agent processes, and what protects them.

## Where AgentMux keeps data

Everything lives under one root, `~/.agentmux` (`%USERPROFILE%\.agentmux` on Windows). An installed or portable build keeps its channel's files under `channels/<channel>/`: the mutable runtime parts under `channels/<channel>/versions/<version>/` (the first rows in the table below), and channel-wide state such as `wan-identity/` under `channels/<channel>/` itself. A dev build's branch replaces both levels: its files sit directly under `~/.agentmux/dev/<branch>/`, so `channels/<channel>/versions/<version>/data/db/objects.db` is `dev/<branch>/data/db/objects.db` there, and `channels/<channel>/config/` is `dev/<branch>/config/`. `shared/` is the same for every build. See [Data layout](/internals/data-layout/) for the full tree. The parts that matter for security:

| Path | Contents |
|---|---|
| `channels/<channel>/versions/<version>/data/db/objects.db` | Panes and their settings, agents' identity tokens, signing private keys and environments, all sealed with the Vault key (see [the agent's identity token](#the-agents-identity-token), [the machine's signing keys](#the-machines-signing-keys) and [an agent's environment](#an-agents-environment)), sealed Codex sign-ins, held messages |
| `channels/<channel>/versions/<version>/data/db/filestore.db`, `sagas.db` | Pane output and terminal scrollback; the operation log |
| `channels/<channel>/versions/<version>/data/authkey.dev`, `ipc-port-<hash>` | The current launch's auth key and host IPC token (see below) |
| `channels/<channel>/versions/<version>/cef-cache/` | Chromium profile for browser panes: cookies, site storage, cache |
| `channels/<channel>/wan-identity/wan.db` | The install's WAN instance keypair and agents' WAN signing keys, both sealed with the Vault key, and WAN verification state. Shared by every version of the channel, so upgrades keep them |
| `shared/store.db` | Accounts, instruction sets, drone definitions, MuxBus credential metadata, per-agent MuxBus machine credentials |
| `shared/identity-store.db` | Agent-to-account links, skills, MCP servers, the task queue behind the [Kanban](/kanban/), the host's LAN signing keys and connector OAuth tokens (both sealed), and the [Vault](/vault/)'s entries, with their secret parts encrypted |
| `shared/agents/transcripts/filestore.db` | Agent conversation transcripts, continuity summaries, and AgentMux's record of agents' memory and of Global Memory. The folder and every file in it are owner-only (see below) |
| `shared/providers/<provider>/`, `shared/identities/<account>/<provider>/` | Agent CLIs' own login directories (see [provider CLI logins](#oauthconfigdir-provider-cli-logins)) |
| `audit/signin-shots/` | The picture of a sign-in an agent made in a browser pane: one masked PNG named by its SHA-256, kept 30 days (see [The Vault](#the-vault)) |
| `agents/<slug>/` | Default agent working directories, each with an `.mcp.json` listing the agent's MCP servers |
| `agents/<name>.json`, `shared/agents/reactive/` | Registries of running agents, each entry including its instance's auth key |

**One set per channel.** The files above are `stable`'s, in `shared/`. Every other channel keeps its own copy of the same layout under `channels/<channel>/state/` (a dev build under `dev/<branch>/<clone-id>/state/`), and its OS keychain entries carry the channel name, so a sign-in, a Vault entry or a Vault key in one channel is not readable from another. Nothing is moved when you upgrade: `stable` keeps the folders and keychain names it has always had. [`agentmux channel import --from <channel>`](/auth/#bringing-accounts-from-another-channel) copies accounts, agents, memory and Vault entries once, on request, opening each Vault entry with the source key and sealing it again with the destination's.

## File permissions

**Unix:** at each launch, AgentMux makes the data root `~/.agentmux` owner-only. It creates it with mode `0700`, or removes group and other permissions from an existing one, keeping the owner's bits (`ensure_owner_only_dir`, called from `DataPaths::ensure_dirs` in `crates/common/src/data_paths.rs`).

The subdirectories and most files inside are still created with your umask, but other users can't reach them through the closed root.

This is best effort: if the mode can't be changed (for example, the directory belongs to another user or sits on a read-only mount), AgentMux logs a warning and starts anyway. Changing the root's permissions is also skipped when the data root has been pointed at your home directory itself.

These are restricted on their own as well:

| File or directory | Mode |
|---|---|
| `authkey.dev` | `0600` |
| Registry files `agents/<name>.json` and `shared/agents/reactive/<agent>/<channel>.json` | `0600`, set at creation |
| `.mcp.json` in an agent's working directory, and AgentMux's manifest of the entries it wrote (`.claude/.agentmux-managed-mcp-servers.json`) | `0600`, written to a temporary file and renamed into place |
| The conversation store's folder (`shared/agents/transcripts/`) and every file in it, including the logs and copies a repair or a space reclaim leaves beside it | `0700` and `0600`, set again at every start |
| `channels/<channel>/wan-identity/` and its `wan.db` | `0700` and `0600` |
| The launcher's IPC socket directory (`$XDG_RUNTIME_DIR/agentmux/` or `/tmp/agentmux-<uid>/`) | `0700`, and refused if owned by another user |
| The macOS sign-in helper script, a self-deleting temp file | `0700`, set at creation |

An agent working directory outside `~/.agentmux` keeps its own permissions; of the files AgentMux writes there, only `.mcp.json` and its manifest are restricted. To confirm the root is closed, run `ls -ld ~/.agentmux`.

**Windows:** files inherit the access control of your profile folder, which by default admits only you, SYSTEM and administrators.

`authkey.dev` additionally gets an owner-only access list that doesn't inherit from its folder. So do the conversation store's folder and every file in it (an access list of you and the system, set again at every start).

## Credentials, by kind

A credential attached to an identity account is stored as a `SecretRef`, a pointer that says where the value is (`crates/srv-core/src/backend/storage/identities.rs`). Resolution is in `resolve_secret` (`crates/srv-core/src/identity/resolver/secret.rs`).

### `Keychain`: OS secret store

Accounts whose key is kept in the OS secret store (a key an account keeps outside the Vault) are stored through the `keyring` crate, which uses the macOS Keychain, Windows Credential Manager, or Linux Secret Service. The entry uses service `agentmux` and account `acct:<account id>`; the database holds only this pointer and non-secret metadata (`crates/srv-core/src/identity/secret_store.rs`). The value is read at agent launch. Connector accounts' OAuth tokens and saved BYO clients are not kept here: they are sealed in `shared/identity-store.db` (see [Connector OAuth tokens](#connector-oauth-tokens)).

On Linux you need a running Secret Service (GNOME Keyring, KWallet or similar). Without one, saving the key fails with an error; AgentMux has no plaintext fallback.

An account key that is still in the OS store is moved into the Vault the first time AgentMux reads it — the same read a launch already does, so nothing new is asked. The move happens only when the Vault key can already be read; anything that fails leaves the account exactly where it was, and the OS entry is deleted only after the Vault entry has been read back.

### `Vault`: an entry of the Vault

An API key you add to a new account in Connectors → Accounts with **Save and validate** is kept as an API key entry of the [Vault](/vault/), labelled *provider* **account key:** *name* and tagged `account-key`.

The account row holds only the entry's id; the key is sealed in the entry like any other, you can copy or replace it in the Vault, and deleting the account deletes the entry. Replacing the key of an account keeps it where it is.

### `Env`: environment variable

AgentMux stores only the variable name and reads the value at launch from **the AgentMux server's own environment**. That is the environment AgentMux itself was started with, which for an app started from the Start menu, Dock or a desktop launcher is not your shell's. The value is never written to disk by AgentMux.

### `OAuthConfigDir`: provider CLI logins

For Claude Code, Codex, Gemini and Copilot logins, AgentMux stores a directory path and points the CLI at it with the CLI's config-directory variable (`CLAUDE_CONFIG_DIR`, `CODEX_HOME`, `GEMINI_CLI_HOME`, `COPILOT_HOME`). Where the CLI keeps its sign-in in that directory, AgentMux may also keep a sealed copy of it (Codex today, below).

The CLI writes and refreshes its own tokens there, in its own format. The directories are:

- `shared/providers/<provider>/`, the default login shared by every agent of that provider in the channel (`stable`'s folder; another channel uses `channels/<channel>/state/providers/<provider>/`);
- `shared/identities/<account>/<provider>/`, one per account, in the same way;
- the CLI's usual location in your home directory (for example `~/.claude`), for an agent set to use the ambient login.

**Codex is sealed at rest.** The account's `auth.json` is sealed with the Vault key into AgentMux's own store; it is written into `CODEX_HOME` only while an agent of that account runs, every refresh is sealed back, the file is removed when the last run ends, and a startup sweep seals and removes anything a crash left behind. The CLI stays on its own file store (`cli_auth_credentials_store = "file"`), so no OS keychain is opened and no prompt is added. The limits: while an agent of the account runs, the file is readable, and a process running as you can reach the Vault key, exactly as it can reach the Vault. Claude Code, Gemini and Copilot keep their sign-in in the CLI's own file, which AgentMux does not encrypt.

What protects those sign-ins is the disk's own encryption. AgentMux reads whether the disk holding its data is encrypted — BitLocker on Windows, FileVault on macOS, and on Linux a dm-crypt/LUKS volume under the data folder, an fscrypt or ecryptfs home, or a FUSE-encrypted mount — **without elevation and without asking you anything**, and answers `on`, `off` or `unknown`, never a guess: a container's overlay, a network mount or a stripped-down system is `unknown`. `App` health carries the answer. When it is `off`, a quiet notice does: **Settings → Devices** has a *This computer* row at the top with the state, and the [Vault](/vault/)'s note on where its key is kept says the same in one line. AgentMux has no way to turn the encryption on for you.

### `PlaintextDev`: debug builds only

The value is stored as-is in the database. `resolve_secret` returns it only in debug builds (`cfg(debug_assertions)`); release builds refuse it with an error.

### `SecretsManager`: AWS Secrets Manager

AgentMux stores the secret's name or ARN and, for a JSON secret, the path of one field in it. The value is read from AWS Secrets Manager at agent launch, with this computer's own AWS login, and is never written to disk by AgentMux. A read that fails refuses the resolution with the reason.

### Credentials that aren't `SecretRef`s

| Credential | Where | At rest |
|---|---|---|
| MuxBus Cloud sign-in (access, refresh and ID tokens) | OS secret store; email and expiry in `shared/store.db`. On Windows the tokens are split into chunks across several Credential Manager entries, because one entry holds at most 2,560 bytes (`crates/srv-core/src/backend/storage/muxbus.rs`) | OS secret store |
| Chat bridge tokens and secrets (Discord, Telegram, Slack, WhatsApp) | `settings.json` (see [Messaging bridge settings](/settings/#messaging-bridge-settings)) | **Plaintext** |
| Per-agent MuxBus machine credentials (client id, client secret, cached access token) | `shared/store.db`, table `db_agent_credentials` | **Plaintext** |
| Browser-pane cookies and site storage | `cef-cache/` | **Windows:** Chromium encrypts the values with a key protected by your Windows account (DPAPI). **macOS and Linux:** Chromium is started with `--password-store=basic` (and, on macOS, `--use-mock-keychain`) so it never touches the OS keychain, and its cookie key is then a fixed one with no secret behind it, which is obfuscation, not protection. There, what keeps someone with the disk out is your disk's own encryption (FileVault on macOS, a LUKS or similar encrypted volume on Linux), not AgentMux. |
| Agents' signing keys: HMAC key, LAN and WAN Ed25519 private keys | `objects.db` (HMAC, LAN, and WAN keys minted before `wan.db` existed), `wan.db` (WAN), and `shared/identity-store.db` (the host's shared LAN keys). They are in no file of the agent's working directory | **Sealed** with the Vault key, tied to the row (see [the machine's signing keys](#the-machines-signing-keys)) |
| The install's WAN instance private key, which certifies its agents' WAN keys | `wan.db` | **Sealed** with the Vault key, tied to the row |
| Agents' identity tokens (`AGENTMUX_AGENT_TOKEN`) | `objects.db`, the `sealed` column of `db_agent_tokens` | **Sealed** with the Vault key, tied to the agent's row |
| Connector OAuth tokens (Google, Microsoft, GitHub, Slack) and saved BYO clients | `shared/identity-store.db`, in a table of its own (a row per account, and a `client:<provider>` row per saved client) | **Sealed** with the Vault key, tied to the account or provider (see [Connector OAuth tokens](#connector-oauth-tokens)) |
| `KEY=VALUE` lines in an agent definition's environment | `objects.db`, the shared agent definition record, and copied into the pane's settings | **Sealed** with the Vault key: the whole text, tied to the agent; in the pane's copy each value, tied to the pane and the variable (see [an agent's environment](#an-agents-environment)) |
| Instance auth key and host IPC token | `authkey.dev` (`0600`), `ipc-port-<hash>` (default permissions, inside the owner-only data root on Unix), registry files (`0600`) | Plaintext; regenerated at every launch |

### The agent's identity token

An agent's identity token is not kept as text. It is sealed with the Vault key: ChaCha20-Poly1305, a fresh nonce each time, and associated data naming the agent, so a sealed token copied to another agent's row does not open. The row's plaintext column is emptied, and the database is rewritten afterwards so the value does not survive in a free page or a write-ahead log frame.

At every start, AgentMux seals any row that is still plaintext: it opens the sealed value back and compares it before clearing the plaintext, and a row it cannot seal is left exactly as it was. A token AgentMux mints or rotates is written sealed: the mint uses the Vault key, or makes one when the Vault is empty and nothing sealed exists, and fails rather than writing the token as text. A start with no token to seal or open never reads the OS secret store for this.

The token is still readable by design where it is needed: it is handed to the agent in its environment, so the agent and anything it runs can read it, and a process running as you can read the Vault key (see [What's not protected](#whats-not-protected)).

### The machine's signing keys

The private keys that let this machine sign as an agent are sealed with the Vault key too, each bound to its row:

- the per-agent LAN Ed25519 keypairs: the name-keyed and UID-keyed copies in the channel's `objects.db`, and the one per agent in the channel's `identity-store.db` (`shared/identity-store.db` for `stable`);
- the per-agent jekt HMAC key in `objects.db`, which is replaced once it is 24 hours old;
- the per-agent WAN Ed25519 keypairs, in `wan.db` and the copies in `objects.db`, and the install's WAN instance keypair that certifies them.

Sealing is ChaCha20-Poly1305 with a fresh nonce and associated data naming the table and the row, so a sealed key copied to another row does not open. The public halves stay as they are: they are what peers pin.

At every start, before agents spawn and before LAN discovery, the LAN listeners or the relay start, AgentMux seals any row that is still plaintext: it opens the sealed value back and compares it with the value it is replacing, and only then clears the plaintext. It rewrites the database afterwards (`secure_delete`, `VACUUM` and a truncating write-ahead-log checkpoint), and a start that could not finish that rewrite tries again at the next one. A signing key AgentMux mints or rotates is written sealed the same way: the mint uses the Vault key, loads it, or makes one when the Vault is empty and nothing sealed exists, and fails rather than writing the key as text.

**A sealed key is never re-minted.** A row that does not open is an error, not "no key": every signing read and every rotation refuses, and AgentMux says the key must be restored. These keys cannot be re-derived, and a new LAN or WAN identity looks like a different machine to every peer, so it drops every pin and every trust a peer holds for this one. A new identity is a reset you start, never something AgentMux does by itself.

**Losing the Vault key loses this machine's LAN and WAN identity** and the pins other machines hold for it. The agent identity tokens can be minted again; these keys cannot. Keep a backup of the Vault key (**Back up…** on its row in the Vault pane's **Kept by AgentMux** list, or `agentmux vault-key backup <FILE>` on a headless host); restoring it opens these keys again while their data is still on this machine. A new identity is a separate reset you start, never something a failed restore offers or AgentMux does by itself (see [Backing up and restoring the Vault key](#backing-up-and-restoring-the-vault-key)).

**Limits.** The rewrite covers the live database files. A copy of the data folder, an older backup, a crash dump, or a write-ahead-log or shared-memory file kept from before a row was sealed can still hold the old plaintext, and AgentMux cannot reach those. And once a row is sealed, a build that does not seal these keys must not run beside this one: it reads the key as empty, and for the host's shared table it can overwrite the pair.

### Connector OAuth tokens

A connector account's token blob (access token, refresh token, expiry and any client secret) and a saved BYO OAuth client are sealed with the Vault key too, in `shared/identity-store.db`, in a table of its own. Each row is ChaCha20-Poly1305 with a fresh nonce and associated data naming the account (a token row) or the provider (a saved-client row), so a row copied elsewhere does not open. The table is in no sync collection: these secrets never leave the machine. The access token is sealed with the rest: two srv processes can share a row, and a refresh at each start would race a refresh token that is single use.

An account whose blob is still in the OS secret store is moved on its first read: the value is sealed into the row, read back, and only then is the OS entry deleted. A start also moves every such entry it can reach without asking (the file store, Windows, the installed macOS build); on Linux with the OS keyring, and in a development macOS build, entries move when read, so a locked keyring is never prompted at startup. A sealed row wins over an OS entry beside it, and the leftover entry is removed; a sealed row that does not open is an error (restore the Vault key), never "no token".

A refreshed pair is sealed and read back before the new access token is used. If neither the sealed store nor the OS store can take the pair, it is kept in memory for the rest of the process and retried on the next read; the connect flow reports a failure when its first write can only be kept in memory. If a launch's refresh fails for a reason other than a refused grant (offline, a provider outage), AgentMux uses the stored access token; a refused grant marks the account as needing to be reconnected.

**Limits.** A build that does not seal connector tokens (or a rollback) reads only the OS entry; once it has been moved, that build shows the account as not connected and you connect it again. A copy of the data folder or of the OS secret store made before the move can still hold the old blob. And a build that does not seal connector tokens running beside this one that writes the OS entry after a sealed row exists is ignored: the sealed row wins and the leftover OS entry is removed.

### An agent's environment

The `KEY=VALUE` lines of an agent definition's environment, which may hold a key you typed into My Agents, are not kept as text either. The whole environment is sealed with the Vault key as one value, tied to the agent. The seal is ChaCha20-Poly1305 with a fresh nonce each time and associated data naming the agent, so a sealed environment copied to another agent's row does not open. It is sealed wherever the definition is kept: `objects.db` and the channel's agent definition record. An empty environment stays empty.

Opening an agent copies that environment into the pane's settings, where the pane keeps it for as long as it exists. There every non-empty value is sealed on its own, whatever the variable is called, tied to the pane and the variable. Everything that reads or writes an environment still sees the plain text: My Agents, the launch, copying a definition and the pane's process.

At every start, before anything reads an environment, AgentMux seals any environment and any pane value that is still plain. It opens the sealed copy back and compares it with the original before replacing it, and a row it cannot seal is left exactly as it was.

The database is rewritten afterwards, in the same pass that rewrites it for the identity tokens, so the old text does not survive in a free page or a write-ahead log frame. A value written before the Vault key could be read stays plain until the next start that can seal it. On Linux with an OS keyring, that is the first start after the first Vault operation made the key.

#### When the Vault key can't be read

Nothing is replaced and nothing is guessed:

- the agent is not started, and the message names the agent and the Vault key; a pane that is already open is not started or sent a message either, and says why in the pane;
- My Agents shows a note that the environment is sealed in place of its text; saving the note unchanged keeps the sealed environment, and typing over it is refused;
- exporting agents stops with the reason, instead of writing agents without their environment.

#### Limits

- The process an agent starts receives the values in its environment, so the agent and anything it runs can read them.
- The `exportagents` command writes each agent definition's environment as text, so its output holds the values in the clear. An agent archive (`Agents` `export`) and an instruction set export leave environments out.
- A copy of the data folder, a backup or a crash dump made before an environment was sealed can still hold it.
- An older build, or another channel that does not have this Vault key, reads a sealed environment as text it cannot use. Saving in its My Agents would replace the environment with that text, so keep one build on a data folder once it has sealed. There is no way back to the plain text.


### The agent's `.mcp.json`

An agent's MCP server fetches its HMAC key and LAN private key from AgentMux with its identity token (`GET /agentmux/agents/self/keys`, served only to the agent the token names). It asks again when the HMAC key expires or a signature is rejected. The WAN key stays in `wan.db`: AgentMux signs WAN messages itself.

No signing key is written into `.mcp.json` or any other file of the agent's working directory. The file holds references, not values, and AgentMux removes any signing key it finds in it when it starts (`inject_jekt_signing_keys_into_mcp_json` and `write_mcp_json_respecting_user_servers` in `crates/srv-core/src/backend/agent_config.rs`). The file is still written owner-only (`0600` on Unix).

An existing `.mcp.json` is merged, not replaced: MCP server entries AgentMux didn't write, and other top-level keys, are kept; the `agentmux` entry is always AgentMux's. A file that can't be read or isn't a JSON object is left untouched, and the agent's MCP servers aren't written for that launch.

## The Vault

The [Vault](/vault/) holds the secrets you keep for agents to use: ID numbers, cards and bank accounts, API keys, logins and notes. Its storage:

- **One Vault key**, 256 random bits made when AgentMux first has something to seal: your first Vault entry, or, while the Vault is still empty, a start that has an agent identity token or an agent environment to seal.
  - The desktop app keeps it in the OS secret store.
  - A [headless server](/headless-server/) keeps it in a file of its own under `shared/secrets/` that only the server's account can read (mode `0600`, in a `0700` folder), unless the server was set up with `--secret-store keychain`.
  - On Linux with an OS keyring, the key is not made at a start, where a locked keyring could wait on you: the first Vault operation, or the first agent that needs a signing key or token, makes it. If the keyring is locked at that moment, AgentMux does not unlock it: it says to unlock the keyring or open the Vault once, and creates no key.
  - It is one item rather than one per value: Windows Credential Manager caps an item's size, and macOS asks about each item separately.
  - If the key goes missing while entries, sealed signing keys, sealed agent data (identity tokens, environments) or connector tokens exist, AgentMux says so and doesn't make a new one, because a new key couldn't decrypt the existing values. Restore the key; nothing in AgentMux discards sealed data.
- **Each entry is one row** in the channel's `identity-store.db` (`shared/identity-store.db` for `stable`), which no other channel reads.
  - The row holds the id, kind, label, plain details and tags as they are, and the secret parts sealed together with the Vault key: ChaCha20-Poly1305, a random nonce each time, and the entry's id as associated data, so sealed parts copied to another row don't open.
  - No column holds a value.
- **Activity** records who did what to which entry, and where; never a value.
- Exports:
  - A `.vault` export, the Vault's own format, is an [age](https://age-encryption.org) file encrypted to a passphrase you choose.
  - A `.kdbx` export is a KeePass database protected by a password.
  - The CSV and JSON exports are not encrypted.
  - Only you export or import, from the Vault; no agent route starts either or chooses the file.

**A headless server's other secrets use the same file store:** the MuxBus sign-in and an older account key. Each file is sealed by the machine where that is possible — `systemd-creds` on Linux, DPAPI on Windows, with the user scope and the machine scope as its fallback — and otherwise with the Vault key once that key has been read. Connector OAuth tokens are in the shared identity store sealed with the Vault key, as on a desktop. The Vault key's own file is sealed by the same machine protection. Where there is none, it stays a plain owner-only file, because it is what opens the others.

### Backing up and restoring the Vault key

The Vault key is the one secret whose loss cannot be repaired by making a new one: it opens the Vault's entries and the machine's sealed secrets, including the LAN and WAN signing keys that are this machine's identity and the pins other machines hold for it.

- **Where the key lives.** On the desktop app it is one item in the OS secret store: Windows Credential Manager, the macOS Keychain (for the signed AgentMux app), or the Linux Secret Service. A headless server keeps one owner-only file under `shared/secrets/` (mode `0600`, in a `0700` folder), sealed by `systemd-creds` on Linux or DPAPI on Windows where that is usable, or else the OS keychain if set up with `--secret-store keychain`; where none of that protects it, the file stays plain and owner-only, because it opens the others. The Vault pane's **Kept by AgentMux** list shows the key's home in its **Vault key** row.
- **The backup (`Back up…` in the Vault pane, or `agentmux vault-key backup <FILE>` on a headless host).** It saves only the Vault key — not entries, databases or signing keys — to a `.vaultkey` file: an [age](https://age-encryption.org) file encrypted to a passphrase you choose (at least 8 characters; the Vault's strength meter and **Suggest one** apply), with the key's public fingerprint inside. It is separate from a `.vault` export, so an entries export never carries the machine key, and it is not synced anywhere. The file is written owner-only; the Vault warns when you choose a folder a cloud sync may copy. Anyone with the file and its passphrase can open everything sealed with that key, so keep it somewhere safe.
- **Restoring (`Restore…` or `agentmux vault-key restore <FILE>`).** Restore decrypts the backup and checks its key by **opening every sealed row on this machine** before writing anything — in every channel and installed version's stores under the AgentMux folder, the shared identity store and definitions, and the file store (the Vault key is one secret shared by all of them): every Vault entry (every Vault, archived entries, earlier versions, and browser-profile logins) plus the sealed machine keys (the channel's signing keys, the host's shared LAN keys, `wan.db`, agent tokens, agent and pane environments, connector tokens and saved clients, sealed provider sign-ins) and any file-store entry sealed with the Vault key. A row that is still plain passes (including tables in an older version's store that predate a sealed column). If any sealed row does not open with the backup key, the restore is refused and nothing changes; a key that is already stored is never replaced if it opens the sealed data. If the backup holds the key already stored, AgentMux says so and writes nothing. The installed key goes into the same single entry (no second item and no new prompt), takes effect without a restart, and the restore clears any decrypted data the server was holding from before. On a headless host, stop the server first (`agentmux stop`), restore, then `agentmux start`; the CLI refuses to restore while it is running.
- **What it does not cover.** The backup is not a backup of the data: if the data folder is gone, the key alone restores nothing. It does not contain the Vault entries (use a `.vault` export), the databases, browser profiles or cookies, provider CLI sign-in files AgentMux does not seal, WAL/SHM files, older backups or crash dumps. Other entries of the OS secret store or file store that are not sealed with the Vault key (for example the MuxBus sign-in, or an older account key) are not in the backup and may need their own recovery. Restoring the key and a copy of the data folder on a second machine running beside this one would clone this machine's identity (and keep the same pins); keep one copy. On a fresh machine, a new LAN/WAN identity is made and old pins do not carry over.
- **Failed restore is not a reset.** A restore that does not match leaves the stored key and every file exactly as they were and says "nothing was changed". Resetting a machine's identity is a separate, explicit action and is never offered or implied by a failed restore.
- **Activity.** Every backup and restore attempt is recorded in the Vault's Activity (who, when, file name, and whether it was done, already the key, or refused with why), never the key or a file's contents.

### What agents can do with it

An agent can add an entry or change one, through the Vault tool, `Browser` `capture` or `Terminal` `run` with `capture`, with a reason:

- each such change is a line in the entry's history;
- the value it replaced is kept for 7 days;
- the Vault shows you what agents changed so you can undo it (see [Changes by agents](/vault/#changes-by-agents)).

Each agent is held to a pace of 30 changes an hour.

Only you reveal or copy a value, export, or delete an entry for good, and no route returns a value to an agent. An agent can archive an entry or merge duplicate logins: the Vault keeps the archived entry sealed for 30 days, and you can restore it or delete it from **Recently archived**. A value reaches a web page or a command only after you allow it for that site, or for that agent's commands.

Reveal and Copy confirm it's you each time: with Windows Hello on Windows, with Touch ID or your Mac's password on macOS, and on Linux with your desktop's password prompt, your login password or a Vault passphrase (see [Confirming it is you on Linux](/vault/#confirming-it-is-you-on-linux)).

The sign-ins a browser pane saves, from a page's sign-in form or an HTTP sign-in prompt, are Login entries of the Vault too, kept for the browser profile that saved them.

A login's one-time code seed (its `totp` part) is sealed like any other secret part. AgentMux makes a code from it only at the moment a `Browser` `signin` with `part` `totp` types it into the login's own site, and never gives the agent the seed or the digits.

Each sign-in an agent makes in a browser pane also leaves a picture in the entry's History: one screenshot of the pane after the step, with password fields blacked out before it is stored. It is kept under `audit/signin-shots/` for 30 days and is read back only by the Vault. No agent route returns it. If AgentMux can't check the screenshot for secret fields, nothing is stored.

### Kept off agents' screens

The Vault is kept off agents' screens. An agent's `UI` `screenshot` blacks out the Vault. Its `UI` `window` capture of an AgentMux window blacks out the Vault, the Audit, Mind and your own profile's browser panes, from rectangles that only AgentMux's own window can report.

If the window can't report them, or its layout changes while the frame is taken, the capture is refused.

The same limits as the rest of this page apply: a process running as your user can read the OS secret store and the database, and so open the Vault.

## Kept out of conversations

AgentMux keeps the secrets it holds out of an agent's conversation record.

A value that AgentMux itself keeps secret is never written into the stored conversation and never shown from it to a paired device. That covers:

- its keys;
- an agent's token;
- a value of the Vault it handed to an agent's process;
- the sign-in values of an account;
- the keys in the OS secret store;
- the cloud sign-in;
- a messaging bridge's token;
- a key in an agent's environment lines.

A line that holds one is stored with `[withheld]` in its place, however the value is written — verbatim, base64, URL-encoded, hex, or escaped inside JSON.

A value stays hidden while it can still be used, including after a newer one replaced it, until it expires or is revoked. The same holds for a conversation read back from the record and for a session exported with an agent.

The list of hidden values is size-bounded; if that list can't be used, every line is withheld. A value too large for the list is still matched by an exact search. Tokens under 8 characters aren't hidden. A value that isn't in AgentMux's list isn't hidden.

## How credentials reach agent processes

At each agent launch (`inject_identity_env` in `crates/srv-core/src/identity/resolver/inject.rs`):

1. AgentMux looks up the accounts linked to the agent's definition.
2. For an **API-key** account it resolves the `SecretRef` and sets the provider's variables in the process environment: `GITHUB_TOKEN` and `GH_TOKEN` for GitHub, `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `AWS_ACCESS_KEY_ID`. A failed resolution is logged and the binding is skipped: the agent runs without that account's credential. The other keys are read only from the account; for GitHub, see below for when a plain `gh` can reach your own login.
3. For an **OAuth** account it sets the CLI's config-directory variable. A failure refuses the launch, unless the agent is set to use the ambient login: a config directory that could not be resolved would otherwise leave the CLI on the person's own login (`~/.claude` and the like), running the agent as the wrong account without saying so.
4. Credentials go into the process environment, never onto the command line. Container agents receive them through the Docker API, not `docker exec -e`.
5. The log records account ids, providers and the number of variables injected, not the values.

AgentMux adds its own variables to every agent process as well:

- `AGENTMUX_AUTH_KEY` holds different things depending on the process:
  - in a host agent's process, it is the agent's own credential, which names the agent and is refused on the app's own socket and on routes that act for you;
  - in a container agent, it is a narrower per-agent token instead;
  - in a terminal you type in, it is the instance key, which opens AgentMux's local HTTP API ([what it grants](/security/trust-model/#what-the-key-grants)).
- `AGENTMUX_AGENT_TOKEN`.

Your MuxBus Cloud login is not passed to agents: `MUXBUS_TOKEN` and the variable that names the sign-in service's domain are removed from every agent's environment. See the [trust model](/security/trust-model/#the-auth-key-and-an-agents-credential).

When an agent has a GitHub identity to use instead of yours (`gh-agent` on this computer, or GitHub through the AgentMux App), AgentMux also sets `GH_CONFIG_DIR` in a Native agent's processes (not in container agents), and in commands run on the agent's behalf, to a per-agent directory under AgentMux's config directory that holds no `gh` login. A login made there is removed at the next spawn (`crates/srv-core/src/backend/gh_guard.rs`).

A plain `gh` command in such an agent therefore can't act as the `gh` login you made on the machine. A GitHub token from the agent's own account (`GH_TOKEN`) still works.

Without `gh-agent` or the App, AgentMux leaves `gh` to you: a Native agent's plain `gh` uses `GH_TOKEN` from its GitHub account when it has one, and otherwise your own login.

## Rotation

- **`Keychain`**: update the account's key; AgentMux rewrites the OS secret-store entry. Agents pick it up at their next launch.
- **`Env`**: change the variable in the environment AgentMux is started from, then restart AgentMux, not just the agents: the value is read from the server's own environment.
- **`OAuthConfigDir`**: sign in again through the CLI, or the account's sign-in flow in AgentMux. The CLI refreshes tokens itself.
- **Agent signing keys**:
  - The HMAC key is replaced once it is 24 hours old, when the agent's MCP server next fetches its keys (at startup, and again when the key expires).
  - LAN and WAN keys are not rotated.
  - All three are deleted with the agent, unless another agent still uses that name.
  - The install's WAN instance key is not rotated either.
  - A new LAN or WAN identity is a reset you start, never something that happens on its own: to every peer it is a different machine, and every pin for this one has to be made again.
- **Instance auth key, host IPC token, `lan_key`**: new at every launch.

## What's not protected

- **Anything running as your OS user** can read the database files, the CLI login directories, and the environment of agent processes (for example `/proc/<pid>/environ` on Linux).
  - On Windows and Linux it can also read AgentMux's OS secret-store entries; on macOS the Keychain may prompt first.
  - The OS secret store protects against other users and offline disk access, not against your own processes.
- **A credential in an agent's environment is available to everything that agent runs.** If you give an agent a GitHub token and it runs `npm install`, every install script gets `GH_TOKEN` too.
- **The `Env` variant trusts AgentMux's environment.** Whatever set that variable before AgentMux started decides what gets injected.
- **A provider CLI's sign-in, while the disk is not encrypted.** Each provider's own tool keeps it under `shared/providers/` or `shared/identities/`. AgentMux reads whether the disk is encrypted and says so when it is not, but it cannot turn the encryption on for you.
- **A copy of the data folder, a backup or a crash dump made before a secret was sealed** can hold that secret as it was then. The sealing passes rewrite the live databases, not copies of them.
- **Root or an administrator** can read all of the above.

These follow from running agents as you. If you need stronger isolation, use OS-level separation: a separate user account, a VM, or a container agent.

---

**Source-of-truth references**:
- `crates/common/src/data_paths.rs` — data root, `ensure_dirs`, `ensure_owner_only_dir`, `wan_identity_dir`, `identities_dir`, `provider_auth_dir`
- `crates/srv-core/src/backend/storage/wan_identity.rs` — `wan.db`
- `crates/srv-core/src/backend/gh_guard.rs` — `GH_CONFIG_DIR` in agent processes
- `crates/srv-core/src/backend/storage/identities.rs` — `SecretRef`
- `crates/srv-core/src/identity/resolver/secret.rs` (`resolve_secret`), `crates/srv-core/src/identity/resolver/inject.rs`, `crates/srv-core/src/identity/resolver/provider.rs` — resolution and injection
- `crates/srv-core/src/identity/secret_store.rs`, `crates/srv-core/src/backend/storage/muxbus.rs` — OS secret store use
- `crates/srv-core/src/backend/storage/agent_credentials.rs` — per-agent MuxBus machine credentials
- `crates/srv-core/src/backend/storage/agent_tokens.rs` — the agent's identity token: sealing at mint, rotate and the startup pass
- `crates/srv-core/src/backend/storage/env_seal.rs`, `block_env_seal.rs`, `seal_boot.rs` — an agent's environment and the pane's copy: sealing, the startup pass, and the shared key rules
- `crates/srv-core/src/backend/storage/agent_lan_keys.rs`, `agent_jekt_keys.rs`, `agent_wan_keys.rs`, `agent_uid_keys.rs`, `host_lan_keys.rs`, `wan_identity.rs` — the machine's signing keys: sealing, the startup pass, and the fail-closed reads
- `crates/srv-core/src/backend/vault/` — the Vault: its key, sealing, export and import
- `crates/srv-core/src/backend/agent_config.rs` (`inject_jekt_signing_keys_into_mcp_json`, `write_mcp_json_respecting_user_servers`) — the agent's `.mcp.json`
- `crates/srv/src/server/agent_self_keys.rs` — the agent's signing keys, served to the agent itself
- `crates/srv-core/src/backend/transcript/withhold.rs` — values kept out of transcripts
- `crates/srv-core/src/backend/storage/filestore/at_rest.rs` — the conversation store's owner-only folder
- `crates/srv-core/src/backend/vault/account_key.rs` — an account's key kept in the Vault
- `crates/srv-core/src/backend/reactive/registry.rs`, `crates/cef/src/dev_authfile.rs`, `crates/launcher/src/ipc/mod.rs` — the explicitly restricted files
- `crates/cef/src/app/mod.rs` — Chromium password-store switches

**Related**: [Identity & Accounts](/identity/) (the feature), [Data sovereignty](/security/data-sovereignty/), [Trust model](/security/trust-model/).
