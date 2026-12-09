---
title: "Contributing"
---

:::caution[Alpha Software]
AgentMux is **alpha software** and under heavy active development. Many features described in these docs may be incomplete, unstable, or not yet implemented. Expect breaking changes between releases. We welcome bug reports and feedback on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues) or [Discord](https://agentmux.ai/discord).
:::

We welcome contributions to AgentMux. This page covers how to set up, where the code lives, and the conventions we follow for the things that have hurt us the most when they were ignored.

## Ways to contribute

- Report bugs or request features on [GitHub Issues](https://github.com/agentmuxai/agentmux/issues)
- Fix outstanding [issues](https://github.com/agentmuxai/agentmux/issues)
- Improve the documentation
- Star the repository

Please respect our [Code of Conduct](https://github.com/agentmuxai/agentmux/blob/main/CODE_OF_CONDUCT.md).

## Getting started

1. [Build from source](/internals/building/) — set up your dev environment
2. Create a feature branch from `main`
3. Make your changes
4. Submit a pull request

### Branch naming

Use `yourname/feature-description`:

```bash
git checkout -b yourname/fix-terminal-scroll
```

### Licensing of contributions

There is no contributor agreement to sign. Contributions are licensed under the project's licence, Apache 2.0 (see [License](#license) below), and you keep the copyright to your work.

## Development workflow

```bash
# 1. Fork and clone
git clone https://github.com/YOUR_USERNAME/agentmux.git
cd agentmux

# 2. Install dependencies
npm install

# 3. Create a feature branch
git checkout -b yourname/feature-name

# 4. Start the dev server (Vite + host hot-reload)
task dev

# 5. Make changes
#    - Frontend changes auto-reload
#    - Rust crates: task build:backend (or task build:host) and restart task dev

# 6. Run tests (see Building from Source → Tests)
npx vitest run
cargo nextest run --workspace

# 7. Run the pre-push gates CI runs on a PR that needs no build, one line per gate
node scripts/preflight.mjs

# 8. Add a changeset, then commit and push
scripts/changeset.sh patch "fix(term): what changed, for the changelog"
git commit -m "feat: description of change"
git push -u origin yourname/feature-name

# 9. Open a pull request on GitHub
```

## Project structure

```
agentmux/
├── crates/launcher/          # Launcher: spawns the host and the sidecar, owns the Layer 1 reducer
├── crates/cef/               # Host: embeds Chromium via CEF, owns the OS window
├── crates/srv/               # srv binary: startup, HTTP and WebSocket server, sagas
├── crates/srv-core/          # srv's engine: workspaces / tabs / blocks / agents, persistence, migrations
├── crates/common/            # Shared library: path resolution, runtime mode, IPC types
├── crates/mcp/               # agentmux-mcp: the MCP server that gives agents MuxAPI
├── crates/bashwrap/          # Streaming bash wrapper + CLI hook helper
├── crates/remote/            # Helper installed on SSH hosts: durable sessions, remote files
├── crates/procstats/         # Per-process CPU and memory for Tower
├── frontend/                 # SolidJS + TypeScript renderer (Vite)
│   ├── app/view/             # Pane view implementations (term, browser, agent, drone, …)
│   ├── app/block/            # Block / pane rendering + registry
│   ├── app/store/            # State management (Solid signals and stores, slice reducers, RPC client)
│   └── app/element/          # Reusable UI components
├── docs/                     # Specs, plans, status documents
│   └── specs/                # Architecture specs (read these for design context)
├── schema/                   # JSON schema definitions
└── Taskfile.yml              # Build tasks
```

### Where to look

| You're touching | Start here |
|---|---|
| A new pane type | `frontend/app/view/<view>/` + `frontend/app/block/block.tsx` to register |
| RPC commands the frontend calls | `crates/srv/src/server/app_api/mod.rs` (high-level) or the per-domain handler files |
| Window / pool / OS state | `crates/launcher/src/reducer/` + `docs/specs/` |
| Browser pane behavior | `frontend/app/view/browser/` + `crates/cef/src/browser_pane/` |
| Persistence | `crates/srv-core/src/persist*.rs`, `crates/srv/src/sagas/`, `crates/launcher/src/event_log.rs` |
| Reducer-stack work | [`docs/specs/MASTER_REDUCER_STACK_STATUS_2026-05-05.md`](https://github.com/agentmuxai/agentmux/blob/main/docs/specs/MASTER_REDUCER_STACK_STATUS_2026-05-05.md) and [Discussion #707](https://github.com/agentmuxai/agentmux/discussions/707) — append PRs and analyses there, don't fork threads |

## Style

- **Language:** American English
- **Docs:** the docs describe only the current release while AgentMux is in alpha.
  - A renamed or removed thing leaves no note, and a page doesn't narrate its history.
  - The past stays in the repository's `docs/` folder and in code comments.
  - See the agentmux-docs repository's `CLAUDE.md`, "Docs for alpha"
- **Formatting:** Prettier + EditorConfig (`npx prettier --write <files>`; there is no `task format`)
- **TypeScript:** strict mode; prefer narrow return types; avoid `any`
- **Rust:** `cargo fmt` + `cargo clippy --workspace -- -D warnings` before pushing

## Pull request guidelines

- Branch from `main`; don't commit directly to `main`
- Link the relevant issue or spec in the PR body — every architectural change should reference a spec or discussion thread
- Add a changeset (see [Version management](#version-management)); the `changeset` check fails a PR without one
- For minor changes (a typo, a one-line fix), open a PR directly
- For major changes (a new pane type, a reducer slice, a saga refactor), open an issue or comment on [Discussion #707](https://github.com/agentmuxai/agentmux/discussions/707) first

### Reviews

Every PR is auto-reviewed by:

- **muxreview** (`muxreview[bot]`) — surfaces P1/P2/P3 issues; addresses correctness, missing tests, and consistency
- **`chatgpt-codex-connector[bot]`** — second-opinion review focused on code quality and architecture.
  - Codex isn't run on every push: muxreview asks it once muxreview has approved a commit, and again only when a push could change its answer.
  - The `Codex review` status on the PR shows where that stands.

Address every `CHANGES_REQUESTED` finding from muxreview. Codex inline comments are P2-level signal — read both `/pulls/N/comments` (inline) and `/issues/N/comments` (top-level).

To ask for another Codex pass, comment `@muxreview codex re-review` on the PR. Codex only responds to requests from the maintainer account, so a direct `@codex review` from anyone else is ignored — muxreview relays the request for you.

### State-machine discipline

If your change touches the reducer stack or a saga:

- Read [`docs/specs/MASTER_REDUCER_STACK_STATUS_2026-05-05.md`](https://github.com/agentmuxai/agentmux/blob/main/docs/specs/MASTER_REDUCER_STACK_STATUS_2026-05-05.md) first
- For new slices, follow [`frontend-reducer-conventions-2026-05-03.md`](https://github.com/agentmuxai/agentmux/blob/main/docs/specs/frontend-reducer-conventions-2026-05-03.md) (Command/event types, slot lifecycle, audit, echo-loop guard)
- Test inputs MUST replay the production emit order; out-of-order tests give false confidence
- Property test inputs MUST pass the SUT's filter — add an anti-vacuity assertion before the property loop

These rules each cost real PR rounds. The reducer-stack maintainers will push back hard on changes that don't follow them.

## Version management

Feature PRs don't change version numbers. Each PR adds one **changeset**, a small file in `.changesets/` that says what changed, for the changelog:

```bash
scripts/changeset.sh patch "fix(term): what changed, for the changelog"
# or: task changeset -- patch "..."
```

`type` is `patch`, `minor` or `major`. Commit the file it writes with your change; the `changeset` check fails a PR without one. The version moves only in a release commit: `task release` folds the pending changesets into `VERSION_HISTORY.md` and bumps the version files. See `.changesets/README.md` in the repo, and [Local build labels](/internals/building/#local-build-labels) for how local builds are labelled without a bump.

## License

AgentMux is licensed under Apache-2.0. By contributing, you agree that your contributions will be licensed under the same terms.

## See also

- [Architecture overview](/internals/architecture/) — what each crate owns
- [Reducer stack](/internals/reducer-stack/) — the state model new contributors hit first
- [Debugging](/internals/debugging/) — log discovery + drift diagnostics
- [Building from Source](/internals/building/) — environment setup
- [MuxAPI](/internals/muxapi/) — RPC surface
