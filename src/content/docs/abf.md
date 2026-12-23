---
title: "AgentMux file (.abf)"
description: "The .abf file moves an instruction set between AgentMux installs: instructions, context files, skills and widgets in one archive, built from existing standards."
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. The format below can change between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

An **AgentMux file** (`.abf`) is a zip archive that carries an [instruction set](/instruction-sets/): its instructions, context files, skills and, if you choose, the [widgets](/widgets/) its agents use. An agent-scoped export adds that agent's Personal Memory. You import one from **Settings → Agents → Advanced → Instruction sets → Import instruction set**, after a review that shows what is inside.

ABF composes standards that already exist: skills are [Agent Skills](https://agentskills.io) (`SKILL.md`) and instructions are `AGENTS.md` files, both verbatim. The only thing ABF defines itself is the manifest, `bundle.json`.

## What is in an `.abf`

An instruction set is a folder in the archive, named after it:

```
my-set/
├── bundle.json                  # the manifest
├── instructions/
│   ├── AGENTS.md                # the instruction set's instructions
│   ├── <provider>/AGENTS.md     # instructions used only on that provider (for example claude/)
│   ├── context/…                # context files
│   └── project/…                # project instruction files (agent-scoped export only)
├── skills/
│   └── <skill-name>/SKILL.md    # one folder per skill
├── widgets/
│   └── <publisher.name>/…       # a whole widget package: widget.json, its files, widget.sig
├── memory/…                     # Personal Memory files (agent-scoped export only)
└── history/<provider>/…         # session transcripts (agent-scoped export with history only)
```

| Part | What it holds |
|---|---|
| Instructions | The instruction set's instructions, plus one override per provider. A provider's override replaces the default when the instruction set runs on that provider. |
| Context files | Files the instruction set carries, such as `AGENTS.md` or `CLAUDE.md` for a project. |
| Skills | Only skills in the Agent Skills format. A slash-command skill (the **Slash command (/trigger)** type) is skipped and the export says which. |
| Widgets | Sandboxed widgets only. See [Widgets in an instruction set](#widgets-in-an-instruction-set). |
| Personal Memory | The memory files of **one agent**. Only an agent-scoped export writes them. |
| Project instructions | The instruction files the agent was reading in its repository, recorded for reference. An import lists them and never installs them. |
| Session history | The agent's conversations from AgentMux's own record, in its compact form, one `.jsonl` file per session. Only the export with history writes them. |

An instruction set holds no MCP servers and no account requirements: MCP servers belong to [Connectors](/connectors/#mcp-servers) and are bound to agents there. An export adds no accounts, sign-ins or Vault entries of its own, but it does not check what is written in the files it carries: see [Before you share a file](#before-you-share-a-file).

## `bundle.json`

```json
{
  "$schema": "https://docs.agentmux.ai/schemas/agent-bundle/v0.3/bundle.schema.json",
  "name": "acme-backend-dev",
  "version": "0.1.0",
  "description": "Backend dev instruction set: repo conventions, GitHub tooling, deploy skills",
  "suggestedFor": { "provider": "claude", "vendor": "anthropic" },
  "components": {
    "instructions": {
      "default": ["instructions/AGENTS.md"],
      "claude": ["instructions/claude/AGENTS.md"]
    },
    "skills": ["skills/deploy-checklist"]
  },
  "metadata": {}
}
```

| Field | Meaning |
|---|---|
| `$schema` | The format version. AgentMux writes the one above. |
| `name` | The instruction set's name, as a folder-safe slug. |
| `version` | The instruction set's own content version. AgentMux writes `0.1.0`; bump it yourself before you share it. |
| `description` | The instruction set's description. |
| `suggestedFor` | Which provider (`claude`, `codex`, `gemini`, …) and vendor (`anthropic`, `openai`, or `custom` for a non-default base URL) the instruction set was made for. A hint, left out when it has neither. The agent's own provider decides which CLI runs. |
| `components` | What the archive holds, as paths inside it. `instructions` is an object with a `default` list and one list per provider. A key AgentMux doesn't know is ignored. |
| `metadata` | Free-form, empty on export. |

The JSON Schema is published at [`/schemas/agent-bundle/v0.3/bundle.schema.json`](/schemas/agent-bundle/v0.3/bundle.schema.json).

An agent-scoped export adds `components.memory` (the `memory/` files), `components.projectInstructions` (entries with the file's original `path`, a `contentHash` and an `owner`) and, with history, `components.history`.

## Widgets in an instruction set

An instruction set can carry the [widgets](/widgets/) its agents use. `bundle.json` lists them under `components.widgets`, each with its package's content hash, and the archive holds each package whole under `widgets/<id>/`, binary files included:

```json
"components": {
  "instructions": { "default": ["instructions/AGENTS.md"] },
  "widgets": [{ "id": "acme.board", "version": "1.2.0", "hash": "<content hash>" }]
}
```

- Only **sandboxed** widgets travel in an instruction set; a trusted one is shown as not importable.
- Importing offers each widget with its version, who signed it and what it may do. Each one you keep is copied in and **asks for your approval** like any widget. An import never approves a widget; declining one leaves the rest of the instruction set imported.
- A widget whose files don't match the hash `bundle.json` lists isn't offered.
- At most 20 widgets and 100 MB of widget files per instruction set. Only a zip carries widgets.

## Importing

**Settings → Agents → Advanced → Instruction sets → Import instruction set** asks for an `.abf` file and reads it. Nothing is created until you confirm. The review shows:

- **Instruction set name**, with a hint and a suggested alternative when an instruction set of that name already exists.
- **Include instructions**, with a preview of the text.
- **Context files** the archive carries.
- The skills, each of which you can leave out. A skill whose name is already in use is shown as a collision.
- The widgets, each with its signer and permissions.
- **Not imported: MCP servers**, when the archive lists any. Add them in [Connectors](/connectors/#mcp-servers).
- **Account requirements**, when the archive lists any, matched against your accounts. An unmatched one is shown as unresolved.

A warning on the review (a path that isn't safe, a missing file, an entry left out) can be dismissed with **Dismiss warnings**; the import itself never installs what it flagged. An archive is refused as a whole when it is over 100 MB, when one entry is over 10 MB uncompressed, or when its entries total over 50 MB uncompressed.

Personal Memory travels differently from the rest. The review's Import never writes it into an instruction set, and says so. An agent-scoped import (`bundle.import_for_agent`) writes the `memory/` files into one agent, and only an agent that has no Personal Memory yet: it refuses rather than overwrite.

## Exporting

There is no export button in the app yet. Export is a MuxAPI command, so an agent or a script runs it:

| Command | What it writes |
|---|---|
| `bundle.export` | One instruction set: its instructions, context files and skills. With `format: "zip"` it returns the archive, and `widgets: ["<id>", …]` adds installed sandboxed widgets. Without `format` it returns the file list. |
| `bundle.export_for_agent` | The same, plus one agent's Personal Memory and project instructions. |
| `bundle.export_for_agent_with_history` | The same, plus the agent's session transcripts under `history/`, newest first, until 500 MB in all. A transcript over 200 MB is skipped whole, with a warning. It always returns a zip. |

Every export lists what it could not carry: skills in the prompt format, a malformed context-file list, two paths that would collide. Read the warnings in the response before you share the file.

## Before you share a file

An `.abf` file is a zip of files that you and your agents wrote. The three commands above don't look for keys or passwords in them:

- Instructions, context files, skills, widget files and project instruction files go in as they are.
- Personal Memory goes in as it is.
- Session history hides only the values AgentMux itself holds secret (see [Kept out of conversations](/security/identity-credential-storage/#kept-out-of-conversations)). A key or password that someone pasted into a conversation stays in.

Open the zip and read it before you give it to anyone.

The agent archive that the `Agents` tool's `export` writes is a different file (see [Importing an agent from another computer](/first-agent/#importing-an-agent-from-another-computer)). It also withholds anything shaped like a key by default, but a password that doesn't look like one stays in, so read it too.

## See also

- [Instruction sets](/instruction-sets/): what an instruction set is and how an agent takes several.
- [Mind](/memory/): where Global Memory, Personal Memory and skills are managed.
- [Connectors](/connectors/): the accounts and MCP servers an instruction set doesn't carry.
- [Widgets](/widgets/): the widget packages an instruction set can carry.
