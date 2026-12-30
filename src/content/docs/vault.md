---
title: The Vault
description: "The Vault pane: your secrets (ID numbers, cards and bank accounts, API keys, logins, notes), which agents use by name without ever seeing a value."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

The **Vault** keeps your secrets: Social Security and other ID numbers, payment cards and bank accounts, API keys and tokens, site logins and secret notes. Agents use an entry by its name, to fill a web form field or to run a command, and never see its value. You decide where each entry may go.

Only you reveal, delete or export entries, or import them from a file. Agents can add and change entries, and the Vault records each change for you to look at (see [Changes by agents](#changes-by-agents)). No agent tool returns a value.

## Where to find it

The Vault is a pane of its own (icon: `lock`, view `vault`). It is **not pinned** to the widget bar by default. Open it in any of these ways:

- Click **more** at the end of the widget bar and choose **Vault**. Right-click it there and choose **Pin to bar** to keep it on the bar.
- **Open Vault** in the command palette (`open:vault`).
- **Fill it in** on an agent's request for an entry, or **Open the Vault** in the [Audit](/audit/) pane's Secrets block.

A tab holds one Vault: each of these brings back the Vault already open in the tab instead of opening a second. The pane's title reads **Vault · Cards and banks**, naming the Vault's own section.

The Vault reads its entries only while it is shown. Opening the Audit or any other pane never reads them.

The whole pane scrolls as one. The entry sections flow into as many columns as the pane has room for (about 22 rem each) and each stays whole in its column. **Kept by AgentMux**, **Activity** and **Recently archived** are folded until you open them and take the full width under the columns.

## What it holds

The Vault has its own row of sections:

| Section | Kinds | Secret parts | Plain details |
|---|---|---|---|
| **Personal data** | Social Security number, ITIN, Taxpayer ID, EIN, Date of birth, Passport, Driver's licence, Other ID number | The number or date | Whose; for an ID document also issued by and expiry; notes |
| **Cards and banks** | Payment card, Bank account | Card number, expiry month and year, security code, name on card, billing ZIP or postal code; account and routing numbers | Whose; for a card its brand (worked out from the number) and **Default card**; for an account the bank; notes |
| **API keys** | API key or token | The key | Service, environment variable (`STRIPE_API_KEY`), expiry, notes |
| **Logins** | Login, Passkey (see [Passkeys](#passkeys)) | Password, one-time code seed (see [One-time codes](#one-time-codes)); a passkey's key | Site, username, browser profile, expiry, notes |
| **Notes** | Secret note | The text | Expiry |
| **Kept by AgentMux** | Secrets AgentMux keeps for itself (account keys, the MuxBus sign-in, the **Vault key**), with where each is managed. They are kept where the Vault key is: in the OS credential store in the desktop app, and on a headless server in files only the server's own account can read (see [Where it is stored](#where-it-is-stored)). The Vault key's row shows its home and has **Back up…** and **Restore…** (see [Back up and restore the Vault key](#back-up-and-restore-the-vault-key)) | | |
| **Activity** | Every change to the Vault and every use of an entry: when, who, what, which entry, where. Never a value | | |
| **Recently archived** | Entries an agent archived or merged away, kept sealed for 30 days (see [Archived entries](#archived-entries)). Shown only while there are some | | |

### Payment cards

A **Payment card** keeps the whole card: the form has the number, an **Expiry month** and **Expiry year** choice, the security code, the name on the card and the billing ZIP or postal code.

The brand is worked out from the number each time you save, and **Default card** marks your default; turning it on for one card turns it off for the others.

An expiry shows in the list as "expires in 12 days", turns to the warning colour at 14 days or fewer, and reads "expired on 2026-10-31" after the date.

### The entry row

Each entry is one row. The row has:

- a **kind chip** (the kind's icon, in its section's colour),
- the entry's label,
- up to two status pills,
- a muted line under the label (for a login the user name and the site's host, for a card its brand, owner and expiry, for an API key its service and environment variable),
- the last few characters of its main value (`•••• 6789`; none for a short value, a password, a date of birth or a note),
- and, when agents hold standing permissions on the entry, a robot with their number.

The row's buttons are **Show or copy** (the eye), **Change** (the pen) and **Details**. The list never shows a value.

The **status pills** say what needs a look, in this order, two on the row and the rest as **+*n*** (hover it for their words):

| Pill | Means |
|---|---|
| **Expired**, **Expires today**, **Expires tomorrow**, **Expires in *n* days** | The entry's expiry date has passed or is within 30 days; the pill turns to the warning colour at 14 days or fewer |
| **new**, **changed by *agent*** | An agent added or changed the entry since you last looked |
| **Machine copy differs** | The newest [check](#check-the-machine-copy) found that the copy outside the Vault holds something else |
| **Unused** | The entry was never used and was made over 30 days ago, or was last used over 90 days ago |
| **Default** | The entry is your default card |

**Details** opens a panel with everything else about the entry:

- its label and kind,
- its **Id** (for example `ssn-alex`),
- the **Vault** it is in (when there is more than one),
- when it was **Made**, **Changed** and **Last used**,
- its plain details, its expiry and machine copy,
- its [standing permissions](#permissions-and-activity),
- and the buttons **History** and **Delete** and, when they apply, **Earlier values**, **Move to another Vault** and **Share with an agent**.

The panel opens as soon as the pointer is on the entry's label or on **Details**, or **Details** has keyboard focus, and closes shortly after the pointer leaves. Click **Details** to keep it open, and press `Esc` to close it. It never shows a value.

A key you add to a new API key account in [Connectors](/connectors/) is kept here as an API key entry labelled *provider* **account key:** *name* and tagged `account-key`. You can copy or replace it here, and deleting the account deletes the entry.

## Add an entry

In a section, click **Add**, choose the **Kind**, give it a **Label** (how you and agents name it; agents see labels, never values), type the secret parts and any plain details, and **Save to Vault**. Secret parts are typed into hidden fields and never sent back to the pane.

An entry's id is made once from its kind and label and never changes. So an agent's reference survives a rename.

**Change** (the pen) replaces only the parts you type; leave a part empty to keep it. **Delete** (the bin) deletes the entry, its value and its permissions.

A login's **Browser profile** says whose browser tabs may use it: **Personal**, or one of your [browser profiles](/browser-pane/#profiles-and-incognito). Incognito tabs never save a sign-in. A login with a site belongs to Personal unless you pick another profile; one without a site belongs to none.

The sign-ins a browser pane saves are Login entries too:

- Those from a page's sign-in form (see [Sign-ins on web pages](/browser-pane/#sign-ins-on-web-pages)).
- Those from an HTTP sign-in prompt, which also have the **Realm** (and the proxy, for a proxy's prompt) that the browser set, shown with the entry and not typed.

The form keeps a login's **Realm** under **Advanced**, out of the main rows. AgentMux fills it in the first time a site's sign-in prompt accepts the login. So you set it only when that cannot happen (several logins for one site, or a login the site's own forms also use). A realm that is already set opens the section.

Deleting a browser profile in **Settings ▸ Browser** asks whether to move its sign-ins to Personal or delete them with it. See [Sign-in prompts](/browser-pane/#sign-in-prompts-http-authentication).

An agent can ask you for an entry it needs. Before it asks you, `request` searches the entries the agent may already use (a login by its site, and by user name when the agent gives one; anything else by the words of its label and tags). When one fits, the agent gets the matches and nobody is asked. Only when nothing fits does every AgentMux window show its request, naming the agent, the kind, the label and why, with **Fill it in** and **Not now**. The Vault lists it at the top with **Fill in** and **Dismiss**.

**Fill it in** opens the Vault on a new entry of that kind. For a login the agent can start the form with the site (one exact address) and the user name it expects: you keep or change them.

The agent gets the new entry's id, never its value. The same request shows as a card in the asking agent's own pane.

A request waits for your answer for up to seven days, also when AgentMux restarts or updates.

## One-time codes

A login's **One-time code seed** (its `totp` part) lets the Vault make the login's six-digit codes, the ones your authenticator app shows. Type it into the login's form as `otpauth://` link or as the base32 key a site shows under "can't scan it". A bare key makes 6-digit codes with SHA-1 every 30 seconds, as authenticator apps read it. A link keeps its own algorithm (SHA-1, SHA-256 or SHA-512), its digits (6 to 8) and its period.

**One-time code** (the QR-code button beside Import and Export, an icon in a narrow pane) opens **Add one-time code**, a panel in the pane, to bring the codes of your authenticator in without typing them:

1. Paste a screenshot of the QR code (`Ctrl+V`), drop an image on the panel, or choose images. A screen with several QR codes is read in one go. The image is read in this pane and is never saved. You can also paste an `otpauth://` link, an authenticator's export link, or a key as text, or choose or drop a **file**: a backup of Aegis or 2FAS, or a text file of links such as Ente Auth's export (a file may be at most 256 KB).
   If a backup is protected by a password, the panel asks for it as soon as you add the file: type the password you gave the backup in your authenticator app. It is used once to open the file and is not kept, and a wrong password says so and lets you type it again. A backup that asks for more key stretching than AgentMux will spend is refused.
2. Press **Continue**. Each account found is a row: tick the accounts to keep and choose the login each one belongs to. The logins that fit the account come first in the list, and a login you flagged `master` is left out. A login that has a code already shows "This login has a code already: it is replaced." An account that can't be added says why ("Not added: …").
3. Press **Add**, then **Done**.

A login that holds a one-time code seed shows a **Code** mark in its row, so you can see which sign-ins can make codes. An agent sees the same fact in the Vault's `list` (`has_code`).

### Show code

Open a login's **Reveal** panel to see its **One-time code** row beside the seed. **Reveal** shows the code of this moment with the seconds left in its step, and hides it when the step ends (or after 15 seconds, or when the window loses focus). **Copy** puts it on the clipboard, which is cleared after 30 seconds. Both confirm it is you first, as revealing a password does, and each is a line in the login's History (by you, with no digits). Use it to type a code on a phone or another computer, so you do not need a second authenticator app. The code reaches this window only, never an agent.

### How an agent uses a code

No agent tool returns a seed or a code. An agent has the code used in two ways, and both go ahead on its reason, with no question, like a password:

- **On a page.** The `Browser` tool's `signin` with `part` `totp`: AgentMux makes the code at that moment and types it into the code field of the sign-in page, only in the page's own frame and only when the page is of exactly the site the login is saved for. A second code in the same time step in a pane is refused. The agent never sees the seed or the digits, and submits the page's own button itself.
- **In a command.** The `Terminal` tool's `secrets` or `stdin_secret` with `<login id>.totp`, for a command-line sign-in that asks for a code (`aws sts get-session-token --token-code`, a `--code-stdin` flag). The command is given the code of the moment, never the seed: AgentMux waits for the next step if fewer than 3 seconds are left in this one, and cleans the code out of the command's output. A code is not put in a file (`secret_files`), and a command on WSL or an SSH host is refused, as for any secret. A prompt that reads the terminal itself, not standard input, is not covered.

The guards are the same as for a password: the agent must give a reason, it is held to the pace below, each use is a line in the login's History, and the use is refused at another site than the login is saved for. A code has two more: one login's codes are limited to 20 an hour, for all agents together, and a login tagged `person-only` (or `master`) still asks you each time, with **Deny** and **Allow once**, no **Always**, and no answer is a no.

### How an agent brings a key in

An agent can add authenticator keys itself, with the `Vault` tool's `add_code` action, from a **file in its own workspace**: a picture with QR codes (a site's setup page, a screenshot, a Google Authenticator export), a text file of `otpauth://` links (Ente Auth's export is one), or an Aegis or 2FAS backup saved as plain JSON. The agent never types or sees a key: no argument takes one, AgentMux reads the file itself, and the answer lists only each account's issuer, name and what happened. A backup that is protected by a password is for you to open in the Vault pane, where you type the password.

- **Where each account goes.** To the login the agent names, or the one that clearly fits (the user name matches and the issuer is in its site or label). An account that fits no login waits 15 minutes, and the agent places it by naming a login, or a site and user name for a **code-only login**: a login that holds a user name and the key, with a password to come. A site that none of the agent's logins already has is not added on its word: it goes to the super agent for review, and you can veto it, as for any first site of a login.
- **No duplicates.** The same key already on the login changes nothing. The same key on another login is reported, and added only if the agent says so. A different key replaces the one there, which is kept for 7 days like a replaced password.
- **What it cannot do.** A login you flagged `person-only` or `master` takes no key from an agent. The agent is held to the pace above, each login it makes or changes is one write, and every line in the login's History is the agent's, with its reason.
- **The file is deleted** once every account in it is in (or was skipped as not supported). It is kept while an account was refused, is a duplicate, or still waits for a login.
- **Pictures** are at most 4096 x 4096 pixels and 16 megapixels, and 10 MB; a picture that can't be read, however it is damaged, is answered with "couldn't read the code".

Counter-based codes (HOTP), Steam-style codes and keys that are not valid base32 are not added anywhere: the Vault lists them as skipped, with the reason, when you import a password manager's file or when an agent adds a file, so a key that can't make codes is found when it is brought in and not at a sign-in.

### From the page that shows it

An agent that is setting up an authenticator on a site can also keep the key right from the page, with the Browser tool's capture and the code option, naming the login that takes it. It reads either the text of the setup key or the picture of the QR code: for a picture, AgentMux takes the pixels of the image or canvas, reads the code inside the app and keeps only the key. The agent is told the key was kept, never what it is, and the picture is not saved or shown to it.

- **Only a key is read.** Text that is not shaped like an authenticator key (letters A to Z and digits 2 to 7, in one piece or in groups) is not saved, and a picture that holds no code, or more than one, is refused.
- **Only the site's own login.** The login must be saved for the very site the page is on; a look-alike address is another site.
- **The same rules as a file.** A login flagged `person-only` or `master` takes none, the same key again changes nothing, a different key replaces the old one (kept 7 days), the agent is held to the same pace, and the History line is the agent's, with its reason. Nobody is asked.

## Passkeys

A **passkey** is a sign-in a site keeps without a password: your browser holds a key and proves it has it. The Vault can hold passkeys for agents: an agent signs in to a site with one you saved, or registers a new one on an account, in a browser pane, and never sees the key.

A passkey is its own entry, in the **Logins** section, one for each passkey, with its site, its user name and a fingerprint icon. In the list it sits directly under the login of the same site and user name. One is made when an agent registers a passkey on a page in a browser pane (below), or comes in with [Import](#import); there is no form to make one by hand. Nobody is shown a passkey's key: not an agent, and not you (**Show or copy** is not offered for a passkey), and it is never part of an export file. What an agent is told is the label, the user name as the Vault masks it and the site.

### How an agent uses a passkey

The Browser tool's passkey action works in steps the agent asks for. Between steps nothing in the page answers a passkey request, so a site cannot use a passkey on its own.

- **Sign in.** The agent asks to sign in with a passkey on the page it has open. The Vault finds the passkeys saved for that tab's browser profile and the page's exact site, and, when more than one fits, the agent names one. It goes ahead on the agent's reason, with no question, unless the passkey is tagged `person-only` or `master`: then it asks you each time, with **Deny** and **Allow once**, and no answer is a no. The pane's browser then holds the passkey for 30 seconds, the agent clicks the site's own sign-in-with-a-passkey button, and the step ends as soon as the site has used it. The agent can then ask how it ended.
- **Register.** For an account that has a saved login for the site, the agent asks to make a passkey. The browser holds an empty authenticator for 120 seconds; the agent clicks the site's own create-a-passkey button, and the Vault keeps what the page makes as a new passkey entry for the same browser profile. You are asked first, with **Deny** and **Allow once**, unless the login is tagged `test-account` (the tag you give a throwaway account made for testing).
- **What is written down.** Each use is a line in the passkey's History with the agent's reason (never the key), and a sign-in keeps the passkey's sign count, as a browser would. One passkey can be used 10 times an hour; a step in which the page never used it is given back.

A few limits to know:

- A passkey is offered only in tabs of the browser profile it was saved for, and never in a container agent's pane on your Personal profile.
- Only passkeys of the common kind (ES256) are kept. A site that asks for another kind, or that needs a maker's certificate (attestation) from the device, refuses the Vault's passkey, and the agent is told so.
- A passkey you made on your phone or in your browser can't be moved here: it is tied to the place that made it. Register a new one for the account instead. One kept in Bitwarden or KeePassXC can come in with [Import](#import).
- A passkey is sealed in the Vault like any entry, so a lost computer takes its passkeys with it unless the Vault is also kept somewhere else. Keep another way into a real account: a one-time code key on the same login counts, a recovery code is better.

## Expiry dates and reminders

An API key, login or secret note can have an **Expires** date (`YYYY-MM-DD`). The entry's details show it (**expires in 20 days**, **expires tomorrow**, **expired on 2026-11-01**) and its row carries an expiry pill.

**Expiring soon** (shown when a section has dated entries) keeps the entries that expire within 30 days or have already expired.

AgentMux notifies you 14 days before the date, 3 days before and on the day, once each (an entry saved with its date closer than that gets only the nearest reminder). The notification names the entry by its label, never its value.

Turn these notifications off with Settings ▸ Notifications & Tray ▸ **A Vault entry is expiring** (`notify:os:vaultexpiring`). Each reminder is recorded in **Activity**, so a restart never repeats one, and a new date starts the reminders again.

The first reminder for a date also files a task in the [Kanban](/kanban/) to rotate the value: **Rotate *label*: it expires on *date***. It goes to the agent that made or last replaced the value, when an agent did, and to anyone otherwise. An expired entry keeps working, so a reminder never breaks a running job; each use of it is recorded in Activity with "(expired)".

## Earlier values

When an entry gets a new value, the value it replaces is kept for 7 days. A new value comes when you change it, an agent captures or rotates it, or you restore one.

**Earlier values** (the arrow button; shown when an entry has any) lists them with when and by whom each was replaced and the last characters, never the value.

**Restore** makes one the value agents use again; the current one is kept in its place. After 7 days an earlier value is deleted.

The label, plain details and tags that an edit replaced are kept for 7 days too, so an agent's change to them can be put back.

A rotation that did not finish leaves its new value there too, marked with the step that failed, because the service may already hold it.

## Changes by agents

An agent adds or changes an entry without asking you first. These are the calls:

- `generate`, `import` and `import_batch`.
- `Browser` `capture`.
- `Terminal` `run` with `capture` (a new entry, or a new value for an existing one).
- `update`.
- `archive` and `merge`, which you can undo for 30 days.

The entry's history line is the record. It names:

- which agent,
- its one-line reason,
- where the value came from (the AWS secret's name, the page's address, the start of the command; never a value),
- and the version the value is on.

What an agent later does with a value (fills it into a page, runs a command with it, shares it into a browser profile) is a use. It goes ahead or asks as described under [How agents use entries](#how-agents-use-entries).

### The pace

Each agent has a pace over an hour: 30 changes, of which at most 6 replace an existing entry's value (at most 5 for one entry) and at most 20 make new entries. A call over the pace is refused at once and says when there is room again.

### Looking at the changes

**You look at the changes afterwards.** When agents have changed entries you haven't marked seen, a strip at the top of the entries list says so. It shows:

- **Other changes** are one count ("*n* changes by agents") with **Review** and **Seen all** on the bar.
  - **Review** opens a list, newest first.
  - Each row says who did what to which entry, when, and the agent's reason in quotes.
  - A replacement of the value of an entry you made comes first.
  - A row has:
    - **Undo**, which puts back what the change replaced: the earlier value (see [Earlier values](#earlier-values)), the earlier details, or, for an entry the agent added, removes the entry.
      - Removing it asks in the row (**Remove it** or **Keep it**), and its history stays.
      - An entry's own **History** shows **Undo** on the same changes.
    - **Seen**, which marks the change as looked at on this computer. **Seen all** marks every change.

This applies to a value an agent set with `import` or `capture`, and to a site, realm, proxy or extra origin an agent set on a login. None of them holds a use: a use goes ahead on the agent's reason, and its History line says the value was not yet seen (see [Uses that need no question](#uses-that-need-no-question)).

### Agents using the Vault

Under the changes strip, a second strip lists the agents that used the Vault this week. It shows how many, and for each agent how many lines it wrote in Activity, which entries they were on and when the last one was. **Review** opens the list.

Each agent has **Turn off** beside it. A turned-off agent is refused every use at once (a fill, a sign-in, a command, a share into a browser profile), with the words "the person turned you off from using the Vault", and is told to ask you. The turn-off is yours alone: no agent tool can turn an agent off or back on. Turning an agent off or back on is written as a line in Activity, under your name.

**Turn back on** lifts it. An agent that is turned off is marked "turned off" in the strip, and it stays in the strip so you can find it.

### A login's site, realm and proxy

An agent can give a login its `site`, `realm`, `proxy` and extra origins (**Also used on**) with `update`, and the change goes ahead at once and is recorded with its reason, on any login the agent may use. A value it replaces is kept for 7 days and **Undo** puts it back.

A site is added at once only when it is https (or already on the login) and of the same registrable domain as a site the login already has: `us-east-2.signin.aws.amazon.com` joins `signin.aws.amazon.com`, and `amazon.com.evil.io` does not. A login with no site yet takes its first one at once only when the agent made its password itself. The same holds for an API key's **Service** host.

Any other site is not added on the agent's word. The change is held and goes to the super agent as a sensitive request: the super agent reviews it, then you get a countdown and can veto it. It is made only when the countdown ends without a veto, and the entry's history records it as the agent's, with its reason.

A site an agent adds, or asks to add, is shown whole in the change and in the review, as the exact address, with any warning in words:

- the address is not https, so what is sent to it is not encrypted;
- there is a user name in front of an `@`, and the site it really goes to is named;
- the name uses letters from another alphabet, and its address is written as `xn--…`; letters of two alphabets are mixed in one word; or letters that look Latin are not, listed by code point;
- the name ends with a dot, which is a different address;
- it looks almost like the login's own site, or like a word in the login's label, but is a different address (names under a shared host such as `github.io` are compared as different sites);
- it is an address on this computer or network, including one written inside an IPv6 address.

Who may use a login is never an edit: sharing it with a browser profile is a use, and it goes ahead on the agent's reason.

### Archived entries

An agent that finds a dead or stray entry, a test entry or a superseded value tidies it:

- `archive` (with the entry's `id` and a `reason`) takes the entry out of every list, use and share. The Vault keeps it sealed for 30 days.
- `merge` joins logins for the same site, user name, browser profile and Vault into one (`ids`, 2 to 10, and `keep` for the one that stays, else the most recently used). The others are archived, and their tags and shares are added to the one kept. Logins with different user names are different accounts and never merge. No value is compared or shown.
- An entry that other agents share, or that a model route or a drone reads, is refused with who uses it, unless the agent passes `force` with a reason that says why it is safe.

The strip of agent changes says "*agent* archived *label*. It is kept 30 days; Undo puts it back." **Undo** restores it. **Recently archived** in the list shows every entry still kept: who archived it, when, the agent's reason, and "Deleted for good on *date*". **Restore** brings one back. **Delete** asks in the row (**Delete** or **Keep**) and then deletes its value from this computer at once, for good.

### Uses that stand out

Agents use entries with no question, so the Vault shows you afterwards, quietly, the uses that stand out. They appear in a strip above the list, for the last 7 days, and never hold a value: an agent, an entry, a time and, for a host, its name.

- **A first use.** An agent used an entry for the first time.
- **A burst.** An agent used one entry 8 or more times within 10 minutes.
- **Another computer.** An entry that had been used from one computer was used by an agent running on another.

**This is fine** hides that kind of notice about that agent and that entry up to now; for **Another computer**, it hides only that computer, and the next unusual use or a different computer shows again. A computer you have accepted stays quiet while it goes on being used. If the Vault cannot read its activity for these notices, the strip shows the error instead of staying hidden. **Turn off for this agent** turns that agent off for the whole Vault, the same switch as **Turn off** in [Agents using the Vault](#agents-using-the-vault): every use it asks for is refused until you turn it back on.

## To review

The **To review** section of the Vault list gathers what is worth a look, with a chip for each kind and its count, and the entries under them. Each entry opens its row. The section is folded until you open it, is not there while nothing needs a look, and follows the Vault the list is narrowed to. It reads the entries' details only: nothing in it opens a value.

- **Past their date.** Entries whose expiry date has passed.
- **Refused by the site.** Logins a site turned down after they were filled.
- **No site.** Logins that say no site, which an agent cannot use until one is set.
- **Duplicates.** Logins for the same site, user name, profile and Vault, shown together.
- **Unused for 90 days**, and **Never used** (an entry made more than 30 days ago and never opened).
- **Proposed by agents.** Changes an agent asked for and you have not answered.

Changes agents made that you have not looked at are counted there and shown in the strip above the list. A link to the section is `agentmux://vault/review`.

## Machine copies and linked entries

An entry can say where a copy of its value lives outside the Vault, for a service or a build to read: its **machine copy**. Only the place is kept, never the value.

### Say where the copy is

In the form of an API key, a login or a secret note, **Machine copy** takes the kind of place and where it is:

| Kind | What you give |
|---|---|
| **AWS Secrets Manager** | **Secret**: its name or ARN (`staging/app`). **Key in the secret**: a field of a JSON secret as a dotted path (`db.password`), empty for the whole secret. **Region** and **AWS profile**: what a check reads it with, empty for this computer's default |
| **GitHub Actions secret** | **Repository**: `acme/web`, or `acme/web@production` for an environment's secret. **Secret name**: `DEPLOY_TOKEN` |
| **Somewhere else** | **Where**: a line of text, such as the build server's settings page. **Name there**, if it has one |

**None** removes the record. The list then shows the place under the entry's other details, with what the newest check of it found:

```text
Machine copy: AWS secret staging/app, key db.password · not checked yet
```

### Check the machine copy

**Check the machine copy**, the button beside that line, does three things. It reads the place with the AWS login of this computer (or of the profile you named). It compares what it read with the entry's value inside AgentMux. It writes the answer on the line with when it was checked:

| The line says | What it means |
|---|---|
| same as the Vault's value, checked just now | The copy holds the entry's value |
| different from the Vault's value, checked just now | The copy holds something else: one of the two was changed and the other was not |
| could not be read, checked just now: *the reason* | Nothing is known about the copy; the reason follows on the line |

Neither value is shown, and nothing about how they differ. A copy that differs and one that could not be read are in the warning colour.

Only an AWS secret's value can be read back. A GitHub Actions secret gives no value back. Its check reads the secret's listing entry with the GitHub CLI signed in on this computer and says whether the secret is there and when it last changed.

Another place always answers "could not be read". Each check is a line in the entry's history, naming the place.

### What agents can do with it

Agents see the place and can ask for the same check, with the `Vault` tool:

- `list` gives an entry's machine copy as `source`: the kind of place, its location and key, and what the newest check found. No value.
- `check`, with the entry's `id` and a `reason`, answers same, different or could not read (with why), and when it was checked.
  - AgentMux reads the place with the agent's own access and compares inside itself, so the agent gets neither value.
  - A place that refuses the read is the answer.
  - Agents together get 6 checks of one entry an hour.
- `update` records or changes the place, in the fields `source_kind` (`aws-secret`, `github-secret` or `other`), `source_location`, `source_key`, and for an AWS secret `source_region` and `source_profile`. Nobody is asked: the history line names the change and the agent's reason, and you can put it back with **Undo**.

### Linked entries

A **linked** entry (the **Link only** switch, or `import_batch` with `link: true`) holds no value at all. It records where a key lives that a service or a build reads. It also records:

- who reads it (**Who reads it**, one line each, up to 8),
- when it last changed (**Last changed**),
- and **Other places it is kept** (up to 4).

The list marks it **Linked**, shows "no value kept" where a value's last characters would be, and gives its place as **Kept at:**

```text
Kept at: AWS secret staging/app, key db.password · it is there, checked just now
```

**Check the place** reads only the place's description, never the key. It answers that it is there, **changed since recorded** (the place changed after the date in **Last changed**), missing, or that it could not be read.

As with a machine copy, only an AWS secret's value can be read; a GitHub Actions secret answers from its listing entry. Agents get the same answers from `check`.

A request, a fill or a command that names a linked entry is refused with the place the key is kept at, and you aren't asked.

### Entries managed in AWS Secrets Manager

An entry made with `import_batch` and `backed: true` is a linked entry whose key the Vault reads from its AWS secret at each use, with this computer's AWS login, and keeps no copy.

The list marks it **Managed in AWS Secrets Manager**. It shows "read from AWS at each use" where a value's last characters would be. It also marks the entry as readable outside the Vault, because anyone who can read that secret there can read it without asking the Vault.

A fill or a command with it works as with any entry of its kind (see [Uses that need no question](#uses-that-need-no-question)). You change the key in AWS: the entry says where it is and who reads it.

Because the Vault keeps no value, a rotation, a `capture` or an `import` into it, and `<id>@previous` are refused.

## Reveal and Copy

The eye button on an entry opens **Show or copy**, with **Reveal** and **Copy** for each part that is set. Each one asks Windows Hello (your PIN, fingerprint or face) on Windows, or Touch ID or your Mac's password on macOS, to confirm it's you, every time; nothing stays unlocked. [On Linux](#confirming-it-is-you-on-linux) it is your desktop's password prompt, your login password or a Vault passphrase.

- **Reveal** shows the value for 15 seconds. It hides sooner on **Hide**, when the AgentMux window loses focus, when you close the dialog, and when you leave the Vault section.
- **Copy** puts the value on the clipboard without showing it, and clears it 30 seconds later if the clipboard still holds it. On Windows and macOS the copy is kept out of clipboard history.

### Confirming it is you on Linux

Reveal and Copy try three ways, in this order, and use the first that is available and answers. None asks for administrator rights, and none stays unlocked: each Reveal and each Copy asks again.

1. **Your desktop's password prompt.** The desktop shows its own dialog, and your password goes to the desktop, never to AgentMux. A fingerprint works wherever the desktop has one set up. The prompt needs a policy file that the `.deb`, `.rpm` and Arch packages install. With the AppImage or the tarball, the Vault note shows **Copy the command**, which installs the policy once with `sudo`. A desktop with no authentication agent has no prompt to show, so the same press goes on to the next way.
2. **Your login password.** The Vault asks for it in a box in the card, and your system checks it (PAM). AgentMux keeps nothing. If your login also uses a fingerprint reader, the box shows the system's line (for example "Place your finger on the reader") and may wait up to the system's own time before the password is asked. At most two wrong passwords in 15 minutes (fewer where your system locks an account sooner) pause this way for 15 minutes, so that the Vault cannot lock your own account; if the system reports a lockout, it stops at once. The packages install `/etc/pam.d/agentmux`, which includes your login rules and which you can edit; without it the system's `login` rules are used.
3. **A Vault passphrase.** Used where the first two are not available, or, once you have set one, when you pick **Use my Vault passphrase instead**. You choose it (at least 8 characters) the first time it is asked, and it only confirms it is you: it does not lock the Vault or encrypt anything. Three wrong answers are free; after that the wait doubles up to 15 minutes, and ten wrong answers in a row pause this way for an hour. **Change passphrase** needs the old one. **Forgot it** starts a 24-hour wait, after which you choose a new one; nothing is lost, because nothing is encrypted by it.

The Vault note says which way is in use on your computer and why a way is not available.

The Vault opens with a note, **What the Vault may ask you**, listing what your OS may ask and when. Dismiss it with **Got it**; the ⓘ button beside Import and Export brings it back.

## How agents use entries

Agents have a `Vault` MCP tool with sixteen actions. None of them returns a value.

- `list`: each entry's id, label, kind, section, Vault, expiry date and machine copy, no values.
- `request`: ask you for an entry, as above.
- `generate`.
- `share`: share a login with the agent's own browser profile so Browser sign-in can use it there.
  - It goes ahead on the agent's reason and is recorded in the login's History; the agent never sees the user name or password.
  - Sharing with another agent is yours to do from the login's card.
- `rotate`, `import` and `import_batch` (below).
- `add_code`: add authenticator keys to logins from a file in the agent's workspace (see [How an agent brings a key in](#how-an-agent-brings-a-key-in)).
- `history`, `check`, `show`, `update`, `verify` and `health` (below).
- `archive` and `merge` (see [Archived entries](#archived-entries)).

An action that makes or changes an entry takes a `reason`: one line of 8 to 300 characters saying what and why. You see it on the approval, and it is kept in the entry's history. To use an entry they name its id.

### On a web page

- **In a web form:** the `Browser` tool's `fill` with `vault: "<id>"`, or `"<id>.<part>"` for one part (`card-company.cvc`). For a card, ID or bank entry you are asked where it may go (the site and the field); for an API key, a login or a secret note it goes ahead on the agent's reason (see [Uses that need no question](#uses-that-need-no-question)).
  - Once it is approved, or goes ahead, AgentMux sets the value on that approved field itself, in one step, after checking it is still that field on that site, so a page can't redirect it by moving the focus.
  - The agent gets back only that the field was filled. From then on the field reads as secret to the agent in snapshots, read-backs and screenshots.
  - An agent never fills a password or a one-time code from an entry this way: for a password it uses a saved sign-in (next), or a value you gave it for the task.
- **A whole card in a payment form:** `fill` with `vault: "<card id>"`, or `vault: "card"` for your **Default card**, fills every card field the form has (number, expiry, security code, name and ZIP, including month and year lists) after one question.
  - The question names the card and the parts, and the agent gets back which parts were filled and which the form wanted that were left.
  - When the agent names no card and you have no default, or you have more than one card, the question has a **Card** list (**Choose a card…**) and you pick which card is filled.
  - A card past its expiry month asks every time and never offers **Always**.
  - A card field that sits in a payment provider's frame (Stripe, Braintree or Adyen, say) is filled inside that frame.
  - The question and an **Always** cover that frame on that page only (**Always on *page* (*frame* fields)**), so the same frame on another page asks again.
  - A field that ignores a value set on it is typed into key by key.
- **Signing in:** the `Browser` tool's `signin` types a Login you saved for the site of the sign-in form the page shows, in that browser tab's profile, into the form.
  - The agent never sees the user name or the password. It gets back which entry was used, the site, and the account the page itself shows (up to four addresses from the page's account chooser, heading or labels), or a line saying the page does not show which account the sign-in is for. If the page shows an address other than the login's user name, the answer warns that submitting may sign in as that account and to check the page first; the warning never reveals the login's user name.
  - If more than one saved sign-in fits the page, it names one by its id.
  - It goes ahead on the agent's reason, with no question, when the form is of a site the login is saved for (see [Uses that need no question](#uses-that-need-no-question)).
  - It still asks, with **Deny**, **Allow once** and **Always for *agent* on *site***, for a login tagged `person-only` or `master`. The prompt reads "*agent* wants to sign in to *site* as *al\*\*\**".
  - It is refused, not asked, when the form is of a site the login is not saved for, or when the form sits in a frame of another site than its page. The agent is told to record the site first (see [A login's site, realm and proxy](#a-logins-site-realm-and-proxy)).
  - An Incognito tab keeps no sign-ins of its own and may use Personal's: the use goes ahead the same way, is recorded, and offers no **Always**.
  - Where you already gave an **Always**, the pane shows a notice with a **Stop** button for 5 seconds before it types.
  - An agent can also fill a password, a one-time code, a card, bank or taxpayer ID field with a value you gave it for the task, only in a pane limited to sites: that doesn't use the Vault. See [Secrets on a page](/browser-pane/#secrets-on-a-page).
- **A password for an account the agent signs up for:** the `Browser` tool's `generate_password`, on a sign-up form's new-password field.
  - The question reads "*agent* wants to create an account on *site*", with **Deny**, **Allow once** and **Always for *agent* on *site***, and no answer is a no. The pane then shows a notice with a **Stop** button for 10 seconds.
  - After that the Vault makes a password that follows the field's own rules, and keeps it as a Login of the tab's browser profile before the site sees it.
  - It types the password into the field and into the confirmation field of the form, however the page names it (never a current-password field or a PIN). The agent never sees it.
  - The entry is marked "unconfirmed: made on sign-up, not yet sent" until the form is sent with it.
  - An Incognito tab keeps no sign-ins, so the password is kept in Personal (tagged "made in an Incognito tab"), and the question never offers **Always** there.
  - **Always for *agent* on *site*** adds a **Make accounts (the Vault makes the password)** row under **Page permissions** in **Settings ▸ Browser**, where **Revoke** ends it. With it the question is skipped and the notice with **Stop** stays.
  - A form that also asks for the current password changes an existing account's password.
    - The question reads "*agent* wants to change your password on *site*", and is asked every time with no **Always**.
    - The new password waits beside the saved sign-in until the form is sent with it. Then it becomes the sign-in, and the old password is kept for 7 days as an earlier value.
    - The agent fills the current password with `signin` first, and a change needs a saved sign-in for the site, so it isn't available in an Incognito tab.

### In a command or an environment

- **In a command:** the `Terminal` tool's `run` with `secrets: {"STRIPE_API_KEY": "<id>"}` (with `background: true`, or as a foreground run).
  - The value goes into that one process's environment, and the job's output is cleaned of it, shown as `[vault:<id>]`.
  - A run with secrets is a job in a shell of its own, not the terminal drawer: `cmd.exe` on Windows and `sh` on Linux and macOS. (A background run over WSL uses the distro's `sh`, and over SSH the remote host's login shell; secrets are not delivered there.) The answer names the shell and lists the secret variable names with that shell's read syntax: `%NAME%` in `cmd.exe`; `$NAME` or `${NAME}` in `sh` and a POSIX login shell. `$env:NAME` is PowerShell syntax and no job shell here expands it unless the command starts a shell in that step.
  - When the command names a given secret in a form that shell does not expand (`$NAME`, `${NAME}` or `$env:NAME` under `cmd.exe`; `%NAME%` or `$env:NAME` under `sh`), the answer warns with the exact forms found. The warning follows the outer shell's quoting: under a POSIX shell a `$env:NAME` is exempt inside single quotes or when its `$` is escaped with an odd number of backslashes, a child shell started in the same step may expand its own form, and the `$` that starts the second half of `$$` is not a placeholder.
  - Commands with secrets run only on this computer, not over WSL or SSH.
  - A login's one-time code is named `<login id>.totp`: the command gets the code of the moment, never the seed (see [One-time codes](#one-time-codes)).
- **In a command, by another way in:** some tools won't read a key from the environment.
  - `stdin_secret: "<id>"` writes the value to the command's standard input, then a newline, and closes it (for `docker login --password-stdin` or `gh auth login --with-token`).
  - `secret_files: {"GOOGLE_APPLICATION_CREDENTIALS": "<id>"}` writes each value to a file only you can read, puts the file's path in that variable, and removes the file when the command ends.
  - Both are asked about and cleaned like `secrets`, and run only on this computer.
- **In an agent's environment:** a variable in an agent's [environment](/first-agent/#environment-variables) whose name ends in `_KEY`, `_TOKEN`, `_SECRET`, `_PASSWORD`, `_PASSWD`, `_CREDENTIAL` or `_CREDENTIALS` can be written as `vault:<entry id>`, for any harness.
  - At each launch AgentMux puts the entry's value in that process's environment, so the key is in no definition, transcript or file.
  - The entry must be an API key in a Vault you opened to that agent.
  - Each launch it is put into is recorded under the agent's name, and a reference that is refused leaves the variable empty.
  - An agent can write such a reference into another agent's environment only for `GOOGLE_CLOUD_API_KEY`, `GOOGLE_API_KEY`, `GEMINI_API_KEY` and `XAI_API_KEY`, with the `Agents` tool's `env_set`.
  - That works only for an API key in a Vault you opened to both agents.

### Making and looking after entries

- **A secret nobody has chosen yet:** the `Vault` tool's `generate` makes an API key, login or note whose value the Vault creates itself (a strong random value; for a login, its password).
  - Use it for a webhook signing secret, for example, or the password of an account the agent is setting up.
  - The agent gets the new entry's id and how it was made, never the value, and you aren't asked, since nobody has seen it: the entry appears in the Vault, where you can reveal it.
  - The agent can ask for a value that follows a site's own rules (8 to 128 characters, required and allowed characters), or for 6 to 12 words when a person has to type it.
  - It can give the date it stops working (`expires`), which sets the reminders above and files the rotation task for that agent.
- **A new value for an existing secret:** the `Vault` tool's `rotate` makes a new value for an API key, login or note.
  - It runs the agent's `set` command to put it at the service (the new value in `NEW_SECRET`, the old in `OLD_SECRET`), and its optional `verify` command to check it works.
  - The entry takes the new value only if both exit 0; otherwise it keeps the old one, and the new one is kept as an earlier value for 7 days, marked with the step that failed.
  - You approve the rotation once, with both commands as written.
  - The agent sees each command's exit code and output, cleaned of both values.
  - After a rotation `Terminal` `run` can name the old value as `<id>@previous`, to delete the old key at the service.
- **A secret that already lives in AWS Secrets Manager:** the `Vault` tool's `import` copies it into the Vault, so nobody types it and the agent never sees it.
  - The agent names the secret (`aws_secret_id`, its name or ARN), a field of a JSON secret as a dotted path (`key`), and a `region` and `profile`.
  - It gives a `kind` and `label` to make a new entry, or an `id` to replace an entry's value; the old value is kept as an earlier value for 7 days.
  - Nobody is asked: the Vault makes the copy, and the entry's history line names the agent, its reason, the secret, the key, the region and the Vault.
  - A value it copied is unseen until you have looked (see [Changes by agents](#changes-by-agents)).
  - For a new login saved for a site, the agent can add `share: true` to ask for it to be shared with its own browser profile; the share goes ahead with the copy, on the agent's reason (see [Uses that need no question](#uses-that-need-no-question)).
  - The agent gets back the entry's id, label and Vault, never the value.
- **Many secrets from AWS at once:** the `Vault` tool's `import_batch` copies up to 20 secrets from AWS Secrets Manager into one Vault, instead of one `import` for each.
  - The agent names the list (`batch`), the one `source` (region and profile) every secret is read under, and the Vault.
  - It also names the `items`, each an `aws_secret_id` and `key` with a `kind` and `label` for a new entry or an `id` to replace one.
  - Nobody is asked: each row has its own history line, and each counts as one change against the agent's pace.
  - A row that fails doesn't stop the others and nothing is undone.
  - The agent gets back a row per secret with its id or its error, never a value.
- **What happened to an entry:** the `Vault` tool's `history` returns an entry's history, newest first.
  - It lists each change and each use, with when, who (an agent's id, or you), the machine, what was done, where, which version of the value, the outcome, the reason given and any references.
  - A row never holds a value.
  - An agent reads it to see why and by whom an entry was last rotated before it rotates it again, and only for entries in Vaults it may use.
- **Looking after entries:**
  - `show` gives one entry's kind, label, plain fields, tags, which secret parts are set (names only), expiry state, Vault, how many times its value was set, how many earlier values are kept and when it was last used.
  - `update` changes an entry's label, plain fields and tags, with a reason.
    - Each change is a line in its history, and the details it replaced are kept 7 days.
    - The value itself is only ever changed by `rotate`, `generate`, `import` or `capture`.
  - `verify` checks one entry or every entry the agent may use and returns the problems found. It checks for:
    - a known kind,
    - a main secret part that is set,
    - plain fields that suit the kind,
    - an expiry date that is a date and not past,
    - and a Vault key that opens it.
  - `health` reports the key store's state, how many entries and Vaults the agent may use (expiring within 14 days, expired, unused for 90 days), and the history chain's state.
  - `verify` and `health` need no reason.
  - `check` asks whether an entry's machine copy still matches it (see [Machine copies and linked entries](#machine-copies-and-linked-entries)).

### Capturing a value

- **A value a command prints:** the `Terminal` tool's `run` with `capture` puts a value the command prints (`gh auth token`, `aws iam create-access-key`) straight into the Vault.
  - It is saved as a new entry or as a new value of an existing one, and `[vault:<id>]` shows in its place in the output.
  - A rule picks the value from standard output: all of it, a JSON path, a regular expression's group or a line.
  - A command that prints a whole card can be captured into one new Card entry (number, expiry, security code, name and ZIP, each by its own rule), or into the expiry of a card you already have.
  - The output is cleaned of every part.
  - If a rule matches nothing, the command fails or a value is under 8 characters, the whole output is withheld and kept as a note only you can open.
- **A secret a page shows once:** a new client secret, or a key next to a **Copy** button, is hidden from the agent's snapshots and screenshots (a snapshot shows it as `[secret: shown once; use Browser capture to save it]`).
  - The `Browser` tool's `capture` saves it straight into the Vault as an API key, login or note, with the page's address kept with it.
  - With `download: true`, `capture` clicks a button that downloads a file shown once, such as a GitHub App's private key, and the file goes into the Vault as a note without being written to disk.
  - A secret split across highlighted text is hidden too.
  - Text a page hides with CSS (transparent, zero size or moved off the page) is never returned to the agent when it has a secret's shape or sits in a row, control or label named like a secret (a key, token, password or credential).
  - The snapshot shows a placeholder with a reference that `capture` can use.
  - Text with no reference of its own, such as a secret an eye button revealed, is saved in one of two ways:
    - by the label beside it (`near`, with an optional `prefix`, `shape` or length limit so only the value you mean is saved),
    - or from the page's own **Copy** button (`copy: true`), which AgentMux presses with the page's copy intercepted, so the system clipboard is never written.
- **A card a page shows:** `capture` can also save a card the page displays (a virtual card, or a bank's show-card-details view) as one new Card entry.
  - The agent names the element that shows each part (number, expiry, security code, name, ZIP), and each is read whole, kept, and never returned.
  - All the parts must be on one site.
- **A value you don't have stored yet:** the `Browser` tool's `request_value` asks you to type one value for one field, in AgentMux's own prompt.
  - **Save to the Vault** keeps it as a new entry.
  - With kind `card` the prompt is a card form (**Card number**, **Expiry**, **Security code**, **Name on card**, **Billing ZIP**) and every card field of the page's form is filled from it.
  - The card is kept only if you tick **Save to the Vault as "*label*"**.
  - An agent that asks again for an entry (the `Vault` tool's `request`, for the same kind and label), for example after its session restarted while you were away, doesn't open a second form.
  - It waits on the open one, or gets the entry you already saved.

### Uses that need no question

An agent's use of an API key, a login or a secret note goes ahead with no question: a sign-in, a value filled into a page, or a value put in a command's environment. The agent gives a **reason** (a call without one is refused, and the agent is told to give one), and AgentMux writes a line in the entry's **History** before the value moves: which agent, when, what for, the site or the command, and the computer. The agent never sees the value.

- **A pace.** One agent may make 120 uses an hour, at most 60 of one entry, and use at most 20 different entries. Over it, the agent is refused and told in how many minutes it has room again. The first refusals an hour are recorded as lines.
- **A login is used only on the site it was saved for** (its site and its **Also used on** origins), and an API key whose **Service** names a host (such as `api.example.com`) in a web form only on that host and its subdomains. When **Service** is only a name (such as `Stripe`), filling the key into a web form is refused until the host is recorded there; a command can still use it. A use at another site, or in a frame of another site than its page, is refused and the agent is told to record the place first. The browser's own sign-in box on one of a login's **Also used on** sites [asks you each time](/browser-pane/#sign-in-prompts-http-authentication).
- **Entries you keep behind a question.** Tag an entry `person-only` and every use of it asks you, whatever its kind. The `master` tag does the same.
- **To bring every question back,** start AgentMux with `AGENTMUX_VAULT_ASK_EVERY_USE` set.
- **A sign-in with a login** (the `Browser` tool's `signin`, with the password) goes ahead the same way, on the site the login is saved for. The browser types the user name and password; the agent never sees them. The one-time code step of a sign-in (`part` `totp`) goes ahead the same way, and so does a code given to a command (see [One-time codes](#one-time-codes)).
- **Sharing a login with the agent's own browser profile** goes ahead the same way, every time, with its reason recorded. Copying a secret in from another service already needed no question, and the share of the login it makes goes ahead with the copy.
- **A value an agent set and you have not looked at** is used on the agent's reason, and its History line says so. A web page gets it only where the entry is bound to a site (a login's saved site, an API key's service host).

These still ask you: IDs, cards and bank accounts; rotating a key, a new account or a password change; a drone's call; and a payment frame on another site.

### Questions you answer

Where a use still asks, as listed above, every AgentMux window asks you. The question also shows as a card in the asking agent's own pane.

The prompt names the agent, the entry, and the site and field, or the command and where it runs, with **Deny**, **Allow once** and an Always choice:

- For an API key, a login or a secret note filled into a page or used in a command: **Accept always for *agent*** (a command) or **Accept always for *agent* on *site*** (a form field).
  - It is a standing permission for that one agent and that one entry, kept under the agent's permanent id, so a renamed agent keeps it and another agent never has it.
  - A fill covers the one site; a new site asks again.
  - It is listed in the entry's details panel with an **×** that revokes it, it ends when the entry's value changes or the entry is deleted, and it ends with the agent.
  - Each use under it is recorded in Activity as "done, under its standing grant", and the entry's history names the agent that was given it.
- For a sign-in or a new account: **Always for *agent* on *site***.
- For an ID, a card or a bank entry: **Always on *site*** for a form field, which covers any agent on that one site.

"Always" covers that one entry and nothing wider. Auto-approve never answers these prompts.

What happens when you don't answer depends on the entry.

For an API key, a Login or a secret note without the `person-only` or `master` tag, the prompt reads **Goes ahead in 0:30 unless you deny**. After 30 seconds without a **Deny** the use goes ahead once, never as an "Always" on silence. Reading or answering in the prompt holds the countdown a little longer. If you choose an **Always** answer after the agent's request has already given up waiting, that use is not performed, but the standing permission is saved for later uses unless the entry was changed while the prompt was open.

The agent is told that no one answered and it went ahead, and Activity records the use as "approved: no answer in 30 s".

An ID, card or bank entry, and any entry tagged `person-only` or `master`, never goes ahead on its own: the prompt reads **Waiting for you**, and without a yes the use is refused. A value only you can type (an agent's `request_value`) waits for you as well.

Cleaning a command's output is a guard, not a boundary: a command can transform a value and print it, or send it wherever the command line says. Read the command before you allow it, and prefer keys scoped to the task.

## Several Vaults

The Vault pane can hold several Vaults. Each entry is in one Vault, and a Vault says which agents may use its entries.

In the **Vaults** dialog you add a Vault with a **Name** and **Agents that may use its entries**: **All agents**, or **Named agents** with their ids separated by commas. An agent can't tell a Vault it may not use from one that doesn't exist; you can always use every entry.

The picker above the list narrows it to one Vault, or **All Vaults**. **Move to** on an entry moves it to another Vault. Opening a linked entry that is in another Vault switches to that Vault and clears the list filter and **Expiring soon** narrowing, so its row is shown and marked.

When an agent makes an entry (`request`, `generate`, `import` or `import_batch`) it can name the Vault with `vault`. Otherwise the entry goes to the first Vault it may use. The exception is a batch of linked entries: it goes to a Vault named Fleet when you made one it may use.

With more than one Vault, **Vault for browser sign-ins** lets each browser profile keep its sign-ins in a Vault of its own. The profile saves new sign-ins there, and its key button offers the sign-ins kept there.

Sign-ins already saved stay where they are, so move them to the profile's Vault to keep them offered. Incognito always uses Personal.

### Share a Vault with your other computers

A Vault can be shared with your other computers on the same network. This is off until you turn it on in `settings.json`: set `"network:vault_sync": true` on each computer (there is no switch in Settings). [LAN discovery](/lan-discovery/) has to be on there too.

Then change a Vault in the **Vaults** dialog and turn on **Share with my other machines on this network**. AgentMux asks first, because every value in that Vault is then shown to the computers that are proven to be yours.

On each of those computers the Vault arrives with a notice. Agents there can't use it until you choose **Allow agents**. A copy is kept on every computer, and changes travel both ways.

- **Stop syncing on this computer** deletes this computer's copy. It does not cut this computer off from the Vault.
- **Remove**, beside a computer in the Vault's list of machines, gives the Vault a new key that computer never gets. It keeps what it already had, so change the passwords and keys that matter.

## Permissions and Activity

The entry's details panel lists its standing permissions:

- **Agents may fill it on** the sites you allowed always for any agent.
- **Agents may fill it:** the agents (and the sites) you gave **Accept always for *agent* on *site***.
- **Agents may run commands with it:** the agents you gave **Accept always for *agent***.
- **Agents may sign in with it:** the agent and site pairs you allowed always.
- **Read by a setting:** a setting you let read it.

The row shows only how many there are. The × next to one revokes it; the next use asks again.

A setting that names a Vault entry (Voice input's Groq key, chosen in Settings) reads only the one entry you chose for it. Choosing another entry takes the setting off the first, and the Vault's Activity says so.

The right to make accounts on a site is kept in **Settings ▸ Browser**, not on an entry (see [Standing powers](/browser-pane/#standing-powers)).

The Vault's **Activity** records every change and every use: saving, revealing, copying, generating, capturing, rotating, archiving and restoring, each one-time code typed, each fill, sign-in and command with its outcome, expiry reminders, imports and exports. The section lists the newest 200 lines. **History** (the book button) on an entry lists that entry's own lines, newest first, with **All**, **Changes** and **Uses** to choose from.

A sign-in an agent makes (a password or a one-time code typed into a page) leaves a **Picture** on its line in the entry's History. **Picture** shows one screenshot of the pane after the step, with password fields blacked out, and **Hide picture** closes it. AgentMux takes the picture itself, keeps it on this computer for 30 days and shows it only here. When the host can't check the pane for secret fields, no picture is kept and the sign-in goes on. After 30 days the row says the picture is gone. A sign-in you pick yourself in the page's key menu leaves none.

**See agents' use in the Audit** opens the [Audit](/audit/) pane, which ends with **Secrets**. It lists the 50 most recent times an agent filled a web form from an entry, ran a command with one, or had the Vault generate one. It also lists every standing permission with a way to stop it.

Everything else agents do with an entry, and everything you do, is in Activity and in the entry's History.

## Export and import

**Import** and **Export** are buttons in the Vault's body, beside its Vaults (icons in a narrow pane).

### Export

**Export the Vault** saves a file of the entries you choose (all are selected). Passkeys are left out of every format (see [Passkeys](#passkeys)): before you wipe or give up a computer, add another way in to the accounts that use them. Pick a **File format**:

| Format | What it is |
|---|---|
| **AgentMux Vault file** (`.vault`, recommended) | Every kind, part and detail except passkeys, protected by a passphrase you type twice (at least 8 characters; **Suggest one** makes one from random words). It is an [age](https://age-encryption.org) file, so you can open your own export without AgentMux with `age -d`. |
| **KeePass database** (`.kdbx`) | A KDBX 4.1 file protected by a password, for KeePassXC, KeePassDX or Strongbox. A KeePass app from before 2022 can't open it. |
| **Linked entries only** (`.vault`) | Offered when the Vault has a linked entry. A passphrase-protected `.vault` file of the linked entries alone: where each key lives and who reads it. No value is in the file. |
| **CSV, unencrypted** (`.csv`) | Bitwarden's layout, which most managers import. |
| **JSON, unencrypted** (`.json`) | Every kind and detail except passkeys; AgentMux imports it back. |

A `.vault` or `.kdbx` export holds every value, label and detail of the entries you chose except passkeys, but not permissions or Activity. Anyone with the file and its passphrase can read every secret in it.

The two unencrypted formats hold their secrets in plain text, so they ask more of you:

- Type `export` to confirm.
- Then confirm it is you as for **Reveal**.
- See where the file will be saved (**Choose another place**), with a warning if that folder is synced to a cloud service.

Import the file into the other manager, then delete it and empty the trash or recycle bin. Don't open a CSV in a spreadsheet and save it: a spreadsheet changes values it takes for numbers or formulas.

### Import

**Import into the Vault** reads a file and works out its format from its contents:

- an AgentMux `.vault` file, with its passphrase (a linked entry in it comes in as a linked entry, and one whose place matches a linked entry you have counts as one you already have);
- a KeePass database (`.kdbx`, KDBX 3.1 and 4), with its master password, its key file, or both (**Choose a key file…**);
- LastPass's CSV export;
- 1Password's `.1pux` or CSV export;
- Bitwarden's JSON export, unencrypted or password-protected (with the password it was exported with);
- the CSV exports of Dashlane (a zip of CSV files), Keeper, NordPass, RoboForm and Zoho Vault;
- Proton Pass's zip, JSON or CSV export (an export protected with a passphrase isn't opened: export it again without one);
- Enpass's JSON or CSV export;
- Sticky Password's XML export (its logins);
- a browser's password CSV: Chrome, Edge, Brave (and Google Password Manager, which writes the same columns), Firefox, Safari or Apple Passwords;
- a `.env` file (each variable becomes an API key named for it);
- any other CSV, where you say which column is the label, the value, and for logins the site and username.

Nothing is added until you press **Import**. First a preview lists what will come in, what can't and why, and the entries you already have. For those you choose **Skip them**, **Replace mine** or **Keep both**.

A Chrome-style export (Chrome, Edge, Brave or Google Password Manager) makes its logins usable in the browser. Each login's address is kept as its exact site (the address's origin, so a path or query is dropped), and the preview adds **Browser profile for the sign-ins**.

The logins that have a site go to that profile's sign-in Vault, where the profile's browser offers them, whatever Vault **Import into** names; the rest go to **Import into**.

Passkeys come in from three of these: Bitwarden's JSON export, a KeePassXC database, and a single `.passkey` file from KeePassXC. Each becomes a passkey entry, the same as one the browser makes. Only passkeys with an ES256 key come in; any other is listed as skipped, with the reason, and its key is kept nowhere. An imported passkey is kept for the browser profile you choose in the preview (Personal by default), and only a tab of that profile offers it on its site. A passkey you import twice is a duplicate, and a replace never lowers its use count. Proton Pass's passkeys are not imported.

Folders and groups become tags, and notes and custom fields come in as secret notes. After importing a plaintext export, the Vault says the file holds every secret unencrypted and offers to delete it (not a secure erase).

## Where it is stored

- **One Vault key**, made when AgentMux first has something to seal: your first entry, or an agent's identity token while the Vault is still empty.
  - The desktop app keeps it in the OS credential store: Windows Credential Manager, the macOS Keychain, or your desktop's keyring.
  - On Linux, a locked keyring keeps the Vault from opening its entries. AgentMux doesn't ask for it by itself: the Vault pane says the keyring is locked and has **Unlock**. One unlock brings the Vault back, without a restart.
  - A [headless server](/headless-server/) keeps it in a file only the server's own account can read, unless you set the server up to use the machine's keychain.
- **Each entry** is one row in `shared/identity-store.db`. Its secret parts are encrypted together with that key (ChaCha20-Poly1305, tied to the entry's id); its id, kind, label, plain details and tags are stored as they are. No column holds a value, and Activity never records one.

Each channel has its own Vault and its own Vault key, and an update keeps them. A channel other than `stable` starts with an empty Vault; [`agentmux channel import --from <channel> --vault <filter>`](/auth/#bringing-accounts-from-another-channel) copies entries once. It is not synced anywhere unless you [share a Vault with your other computers](#share-a-vault-with-your-other-computers): otherwise a `.vault` export is how its entries move to another computer, except passkeys, so add another way in to those accounts before you wipe the old one. On macOS, the keychain may ask whether AgentMux may use the Vault key; the note in the Vault says when. See [Identity & credential storage](/security/identity-credential-storage/#the-vault) for what protects it.

## Back up and restore the Vault key

The Vault key is what opens the Vault's entries and the machine's sealed secrets, including the LAN and WAN signing keys that are this machine's identity and the pins other machines hold for it. Without it those sealed values are unreadable, so keep a backup.

- **Back up:** in the Vault pane, open **Kept by AgentMux** and find the **Vault key** row (it also shows where the key lives: Windows Credential Manager, macOS Keychain, Linux keyring, or the headless file store). Choose **Back up…**, type a passphrase twice (at least 8 characters; **Suggest one** makes one from random words), choose where to save the `.vaultkey` file, and save it. The warning when a folder may sync (OneDrive, Dropbox, iCloud and the like) says the file is a secret. On a headless host, `agentmux vault-key backup <FILE>` does the same from the terminal.
- **What the backup is:** a password-protected [age](https://age-encryption.org) file holding only the Vault key and its public fingerprint, separate from a `.vault` entry export. It is not a backup of the entries, the databases or the signing keys: if the data is gone, the key alone opens nothing. Anyone with the file and its passphrase can open everything sealed with the key.
- **Restore:** choose **Restore…** on the Vault key row, pick the `.vaultkey` file and type its passphrase (on a headless host: stop the server with `agentmux stop`, run `agentmux vault-key restore <FILE>`, then `agentmux start`). AgentMux opens every sealed row on this machine with the backup key first — in every channel and installed version's stores, the shared stores and the file store — covering every Vault entry and earlier value, the machine's signing keys, agent tokens, agent and pane environments, connector tokens, sealed sign-ins and file-store entries sealed with the Vault key. If any does not open, the restore is refused and **nothing is changed**; a stored key that already opens the sealed data is never replaced. If the key is already the one stored, AgentMux says so and writes nothing. A restored key takes effect without a restart; run a restart only if something still says the key is missing. Restoring does not bring back lost entries or data, and a failed restore never resets anything: resetting the machine's identity is a separate, explicit action.
- **Activity:** each backup and restore attempt is a line in Activity, with the file name and outcome (done, already the key, or refused and why); never the key.
- **Where the key lives, and what a backup does not cover:** see [Identity & credential storage](/security/identity-credential-storage/#backing-up-and-restoring-the-vault-key). The short version: the key stays in the same OS credential store or owner-only headless file store; a backup adds no new keychain item and no prompt, and it does not contain the entries, browser profiles, CLI sign-in files or older database copies.

## Kept off agents' screens

- `UI` `screenshot` is clipped to the agent's own pane, and the Vault is blacked out in it even when it floats over that pane.
- `UI` `window` captures a whole OS window.
  - For an AgentMux window it blacks out the Vault, the [Audit](/audit/), Mind and browser panes in your own profile, and the panels that show them, using the rectangles the window itself reports at the instant of the frame.
  - It refuses the capture, and says what to use instead, when the window can't give them, when its layout moves or changes while the frame is taken, or when more than one AgentMux window has the same title.
  - A window of another AgentMux isn't captured, and a container agent can't capture host windows.
- `UI` `query` and `click` reach only the agent's own pane, and the Vault's forms and dialogs are drawn inside the Vault.

## See also

- [Audit](/audit/): agents' recent fills, commands and generated values, and where they may use entries without asking
- [Identity & credential storage](/security/identity-credential-storage/): every secret AgentMux keeps, and how
- [Identity & Accounts](/identity/): the accounts agents run as, which are not Vault entries
- [Model routes](/model-routes/): the API key a route needs, and how an agent spends it
