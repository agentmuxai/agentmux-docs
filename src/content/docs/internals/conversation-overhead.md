---
title: Conversation overhead & provider mechanics
description: What AgentMux injects into every agent session, what the underlying provider CLI injects, and how prompt caching affects the real token cost per turn.
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

When an agent pane is open and you send a message, there are two distinct layers that add context to the conversation before it reaches the AI provider. Understanding both layers — and how provider-side prompt caching interacts with them — is what distinguishes "sent every turn" (technically true) from "costs full tokens every turn" (not true, after turn 1).

## The two layers

### Layer 1 — AgentMux injects once, at agent launch

Before the provider CLI process starts, AgentMux assembles and writes a `CLAUDE.md` file (or equivalent) to the agent's working directory. This file is built from:

| Component | Source | Purpose |
|---|---|---|
| Soul | Agent definition | Core identity and behaviour instructions |
| Agent MD | Agent definition | Per-agent task instructions |
| Global Memory | Global bundles (ordered) | `# [Workspace] <name>` sections every agent gets, after Operator Config's `# [AgentMux System]` ones |
| The agent's instruction sets | Instruction sets picked for the agent (ordered) | `# [Bundle] <name>` sections, after Global Memory ([An agent's instruction sets](/instruction-sets/#give-an-agent-instruction-sets)) |
| Skills index | Installed skills | `# Available Skills` section listing callable skills |
| Template vars | Runtime | `{{AGENT}}`, `{{AGENT_DISPLAY}}`, `{{AGENT_SLUG}}`, `{{AGENT_ID}}`, `{{DATE}}`, `{{WORKING_DIR}}` substituted at write time. |

Source: `crates/srv-core/src/backend/agent_config.rs` `build_config_files()`, `crates/srv/src/server/app_api/agent_open.rs` `write_agent_config_files()` (single call site: the `agent.open` RPC handler — fires once per agent-pane open, confirmed no other caller exists).

This file is written **once per agent launch**, not once per turn. AgentMux does not call the provider's API directly — it hands the file off to the CLI and steps back.

**Startup payload (separate from the CLAUDE.md file):** On the first turn of a new session (not on `--resume`), AgentMux also sends a structured user-turn message. It contains runtime identity, assigned accounts, peer agents, date/version, and any custom startup instructions. This is a one-time cost, not repeated.

Source: `frontend/app/view/agent/startup/buildStartupPayload.ts`, invoked from `frontend/app/view/agent/agent-view.tsx` (guarded so it's skipped whenever the block already carries a session ID, i.e. on resume).

### Layer 2 — The provider CLI injects on every API call

The provider CLI reads its project instructions file from disk and includes its contents as the **system prompt** on every HTTP request it makes to the provider's API. The file is:

- `CLAUDE.md` for Claude Code
- `AGENTS.md` for Codex
- `GEMINI.md` for Gemini

From the API's perspective, the system prompt is re-sent on every turn.

This is where prompt caching matters.

## Prompt caching and the real per-turn cost

Each provider CLI manages system prompt caching using its own provider-specific mechanism. The details below cover Claude Code, which is the most documented case. Other providers use different caching APIs with different semantics.

### Claude Code (Anthropic)

The Claude Code CLI applies `cache_control: {"type": "ephemeral"}` to the system prompt block — this is Anthropic's explicit prompt caching header (`anthropic-beta: prompt-caching-2024-07-31`). The Anthropic API caches the system prompt server-side after the first request; subsequent turns in the same session pay cache-read rates.

| Turn | Token type charged | Notes |
|---|---|---|
| Turn 1 | `cache_creation_input_tokens` | Full cost to write the cache entry |
| Turn 2+ | `cache_read_input_tokens` | ~10× cheaper than full input tokens |

AgentMux tracks all three token types — `input_tokens`, `cache_creation_input_tokens`, and `cache_read_input_tokens` — and sums them to show real context size. The correct formula is:

```
real_context_tokens = input_tokens + cache_creation_input_tokens + cache_read_input_tokens
```

Source: `frontend/app/view/agent/providers/claude-translator.ts` (token accumulation), `docs/specs/SPEC_CONTEXT_VISIBILITY_2026_06_17.md`. The Rust-side struct is `TokenCounts` in `crates/srv-core/src/agents/types.rs` — it uses shortened field names (`input`, `output`, `cache_creation`, `cache_read`); the `_input_tokens`-suffixed wire names above only exist in the frontend's raw usage parsing, not as Rust struct fields.

**Note:** these three fields are parsed per-turn for the live UI counters only — they are not persisted anywhere queryable. There is currently no way to check historically whether caching landed for a past session; only live, in the moment.

### Codex (OpenAI)

OpenAI applies prompt caching automatically for inputs over 1,024 tokens — no explicit header is required. Common prompt prefixes are cached server-side; the cost reduction is reflected in the `cached_tokens` field of the usage response. AgentMux does not currently surface Codex cache token counts separately.

### Gemini (Google)

Gemini supports context caching via a separate explicit API call (not an in-request header). The Gemini CLI manages this internally. Token cost reporting follows Gemini's usage response format, which differs from Anthropic's.

## What makes AgentMux's system prompt larger than a bare CLI session

A standard `claude` CLI session uses whatever CLAUDE.md files it finds in the project directory hierarchy. AgentMux replaces that with its assembled file, which combines soul + Global Memory + the agent's instruction sets + skills index on top of the agent's own instructions. The assembled file is typically larger than a bare project's CLAUDE.md.

Practical implications:

- **Turn 1 is more expensive** — the cache-write covers a larger payload.
- **Per-turn cost (turn 2+) is the same model** — cache-read is cache-read regardless of size (though larger = more cache-read tokens).
- **Cache invalidation resets the cost to turn-1 levels** — see below.

## Cache invalidation: when turn-1 cost recurs

The provider's cached system prompt entry is invalidated whenever the system prompt content changes. For AgentMux agents, this happens when:

- The agent's soul or agentmd is edited, or an instruction set's instructions or Global Memory change
- An instruction set is added to or removed from the agent's instruction sets list
- The skills index changes (skill installed/removed)
- The agent's working directory changes, when its soul or agentmd uses `{{WORKING_DIR}}` (the launch writes the instructions file with the directory substituted)
- A new session is started without `--resume` (the session ID changes, and the CLI opens a fresh context)

On invalidation, turn 1 of the next session pays full `cache_creation_input_tokens` again.

:::note[Working directory and the cache]
`build_config_files` (`crates/srv-core/src/backend/agent_config.rs`, called from `write_agent_config_files` in `crates/srv/src/server/app_api/agent_open.rs`) substitutes `{{WORKING_DIR}}` along with `{{AGENT}}`, `{{AGENT_SLUG}}`, `{{AGENT_ID}}` and `{{DATE}}`. The directory therefore changes the assembled instructions file only where the agent's soul or agentmd uses `{{WORKING_DIR}}`; an agent that doesn't use it keeps the same file, and the same cached prompt, when its directory changes.
:::

**Mitigation for cross-instance cache reuse:** the Claude Code provider's launch args include `--exclude-dynamic-system-prompt-sections`. It moves per-machine content (cwd, env info, memory paths, git status) out of the CLI's own dynamically-generated system-prompt sections and into the first user message instead. The same assembled CLAUDE.md then produces the same cached prompt prefix across different machines/instances, rather than each one minting its own cache entry.

This only applies to content the CLI itself injects dynamically (separate from the CLAUDE.md-content invalidation triggers above). It is a no-op if an agent's `provider_flags` sets a custom `--system-prompt` (a free-form, user-configurable field), since that flag's own documented behavior only applies to the default system prompt.

## Conversation history ownership

AgentMux does not re-send conversation history on each turn. History ownership depends on the controller type:

- **`persistent` (Claude Code):** The CLI subprocess stays alive between turns and owns the `messages` array for the session. AgentMux communicates via PTY stdin and reads structured events from stdout — it never reconstructs or replays history.
- **`subprocess` (Codex, Gemini, others):** A fresh CLI process is spawned per turn. The provider's API holds session state server-side (via a session or thread ID), so history is not re-sent by the client on each turn either — it is referenced by ID.

In both cases the provider holds the session, and AgentMux sends no history with a turn.

AgentMux keeps its own record of every conversation (see [Persistence](/internals/persistence/#filestoredb--content-blobs)), and uses it in one case. When a pane shows earlier history but its process starts fresh, because the provider can't resume the session (after an account switch, for example), the first message carries a continuation packet.

The packet holds the recent turns from that record, with each tool call and its output shortened, and stays within a budget of 24,000 characters (`crates/srv-core/src/backend/continuity.rs`). That first message is the one place the record's text adds to what the provider reads.

Context compaction (summarizing the conversation when the context window fills up) happens inside the CLI. It starts automatically when the CLI decides the window is nearly full, or when you click **Compact** in the agent pane, which sends `/compact`.

The CLI decides when auto-compaction happens, but AgentMux sets the point. For a Claude agent it writes Claude Code's `autoCompactWindow` from the `agent:compactat` setting (600,000 tokens by default; `0` leaves Claude Code's own point, its window minus 33,000). It also asks the running CLI where it will compact, so the context meter's countdown follows the real point.

After a compaction the agent pane shows two rows:

- **Context compacted**, with the token count before and after.
- **Agent given a summary of the conversation**, with a one-line excerpt. Claude Code writes this summary and gives it to the agent; AgentMux only displays it, and sends nothing extra.
  - Click the card to read the full summary.
  - It's a [context delivery](/glossary/#context-delivery), not a message you sent.

When the CLI hasn't said where it compacts, the pane estimates it as `contextWindow - 33,000` tokens. Source: `frontend/app/store/agent-pane-state/context-window.ts` — `const COMPACTION_BUFFER = 33_000`.

## Provider summary

| Provider | API call maker | Caching applied | History owner | AgentMux API calls |
|---|---|---|---|---|
| Claude Code CLI | CLI subprocess | Yes (`prompt-caching-2024-07-31`) | CLI subprocess | None |
| Codex CLI | CLI subprocess | Yes (provider-side) | CLI subprocess | None |
| Gemini CLI | CLI subprocess | Yes (provider-side) | CLI subprocess | None |

AgentMux makes zero direct HTTP calls to any AI provider API. All provider interaction flows through the CLI subprocess via PTY.

## See also

- [Provider CLI integration](/internals/provider-cli-integration/) — how the CLI subprocess is spawned, PTY mechanics, and per-provider launch arguments
- [Instruction sets](/instruction-sets/) — how an agent's instruction sets are picked and ordered
- [MuxAPI](/internals/muxapi/) — the API surface available to running agents
- [Environment variable contract](/internals/env-vars/) — env vars injected into the agent PTY at launch
