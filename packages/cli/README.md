# @sddio/cli

**A spec-driven development tool for coding agents. The spec lives in your repo.**

`sddio` writes a context layer and an empty workspace into a project, then hands your agent its first coding task. All of it is plain Markdown committed with your code: what the project requires (`SPEC`), why it's built this way (`ADR`), and what's still unresolved (`DISCUSSION`). Artifacts are written during implementation when the task makes them necessary; work in progress is deliberately not one of them — that belongs to your board.

[Repository](https://github.com/benxgao/sddio) · [FAQ](https://github.com/benxgao/sddio/blob/master/docs/faq.md) · [How it works](https://github.com/benxgao/sddio#readme) · Node ≥ 18 · MIT

![A session writes its decisions into the repository; the next session reads them instead of starting from zero](https://raw.githubusercontent.com/benxgao/sddio/master/assets/how-it-works.svg)

## Install

```bash
npx -y @sddio/cli@latest init
```

Nothing is added to the project: the CLI runs from npm's cache, so a repository with no `package.json` — a Python, Go or Rust project — needs no special case and never gains `node_modules`. `init` records the release it ran in the `sddio` block of `AGENTS.md`, and that block is the command every later session runs: pinned, reviewable, and the only version record the project keeps.

Then **paste the prompt `init` prints** into your coding agent with the first coding task. The task is what turns an empty scaffold into project knowledge; the files on their own do nothing.

```text
────────────────────────────────────────────────────────────────
Paste this into your coding agent
────────────────────────────────────────────────────────────────

Read `.sddio/context/instructions.md` and follow it.

This project has just been initialised with sddio. The workspace is intentionally empty.
Do not run a project-wide bootstrap, ask initiation questions, or invent SPEC, ADR,
or DISCUSSION entries before coding.

Start with the coding task below. While implementing it:
1. Read only the entries that `start` or `brief` names for the files you will touch.
2. Write an artifact only when this task settles durable knowledge that the code cannot
   say. Keep that artifact in the same change as the implementation.
3. If the task settles no such knowledge, leave `sddio_docs/` empty.

After the task, follow `instructions/reconciliation.md`: update the cursor only when
the same change includes new or changed artifacts. Do not create artifacts merely
because implementation changed.

Then answer this: <your first task>
```

Finally, commit `.sddio/` and `sddio_docs/` together with your next change. That's the whole install. `init` writes nothing outside the project, doesn't touch an agent's config directory, and runs no git command.

## What `init` prints

| Situation | Prompt | Why |
| --------- | ------ | --- |
| First run, files created | first-task | the workspace is empty; the agent waits for coding and writes artifacts only when the task needs them |
| Only `.sddio/` changed | reconcile | package upgrade; the rules may have changed, the knowledge did not |
| Nothing changed | none | already up to date |
| `--dry-run` | none | nothing was written, so there is nothing to hand over |

## Upgrading

```bash
npx -y @sddio/cli@latest init
```

`.sddio/` and the version in `AGENTS.md` are refreshed in place, and `sddio_docs/` is left alone. `init` then prints the reconcile prompt, so paste it in and let the agent update only the artefacts the upgrade affects. The cursor survives the upgrade: it describes this project's history, not the package's, so nothing is stale merely because you upgraded.

Two fields survive the refresh in `.sddio/context/config.json`: the `hooks` array and `reconcileCursor`. An upgrade must not silently re-wire the project to a caller it abandoned, or forget the commit it last reconciled against.

A file the new version stopped shipping is printed as `orphaned`, with one clause saying where its content belongs, and kept: `--prune` deletes it and touches nothing else. Passing `--hook` runs that hook's installer only when the declaration actually changes; `--no-install` declares it without fetching anything.

## Commands

```text
sddio init [--dir <path>] [--hook <name>] [--no-install] [--yes] [--force] [--dry-run]
sddio start [<path>...]      # cursor, hint and brief in one call
sddio brief [<path>...]      # entries that name those paths
sddio show <id>              # one entry, body included
sddio check [--json] [--strict] [--claims]  # behind HEAD? did a moved file go unrecorded?
sddio diff [--json]          # the worklist: what each moved file touches
```

| Command / flag | Effect |
| -------------- | ------ |
| `init` | Create `.sddio/`, `sddio_docs/` and the seed collections; register `AGENTS.md`; ask which hook to use; print the next step |
| `start` | The one call a hook makes: cursor state, a hint, and a brief, in ten lines or fewer |
| `brief` | Titles of the entries that name the given paths. Reads nothing else |
| `show` | One entry by ID, body included |
| `check` | Cursor state plus the files nobody wrote about. Prints, exits 0; `--strict` is the gate |
| `--claims` | Run the `- Check:` commands a SPEC bullet carries; drift exits 1 |
| `diff` | Which entries name a moved file, and which files nobody named. Prints; never writes |
| `--dir <path>` | Target project root (default: current directory) |
| `--hook <name>` | `none` (default) or `flow-trail`. Naming `flow-trail` installs it unless `--no-install` is given |
| `--no-install` | Declare the hook in `config.json` without running its installer |
| `--yes` | Take the default (`none`) without asking |
| `--force` | Re-initialise: refresh everything, and reset the `sddio_docs/` seeds to empty |
| `--prune` | Remove the files this version no longer ships, and nothing else |
| `--dry-run` | Report what would change without writing |

With a terminal attached, `init` asks one question: which hook should keep the workspace current. The default is `none`, so a first run installs nothing and fetches nothing. Choosing `flow-trail` runs its own bootstrap in the target project — a card board in `flow-trail/`, a pointer in `AGENTS.md`. `--no-install` declares it without the fetch, for CI. A project that has already answered is not asked again, and an upgrade never re-downloads the hook.

`.sddio/` belongs to the package and gets refreshed on init. `sddio_docs/` is yours and is only touched with `--force` or `--prune`. A run that finds everything up to date reports all files as skipped.

`--force` resets the workspace seeds to empty files — it is meant for re-initialising a project, not for merging. It is not the way to remove an orphan: `--prune` deletes those and touches no entry.

## What lands in a project

```text
.sddio/                      # context layer, generated from the sddio repository's own .sddio/
  context/                   # instructions, schema, routes, writing
sddio_docs/                  # the user's workspace: layout only, empty seeds
  spec/spec_100.md           #   → 0 bytes
  adr/adr_100.md             #   → 0 bytes
  discussions/discussions_100.md
AGENTS.md                    # sddio snippet appended, existing content preserved
```

The workspace ships no starter prose on purpose. It belongs to your project, and placeholder text would be rewritten immediately anyway. See ADR-005 in the sddio repository.

## Requirements

- Node ≥ 18. No Python, no global install.
- git optional: without a repository — or without the git binary — the commit check is skipped and the cursor is left untouched.

## Questions

**Does it need a specific agent?** No. `init` writes `AGENTS.md` and nothing else agent-specific; any agent that reads repository files works, and the prompt it prints is plain text. No skill is installed and no agent configuration directory is read or written.

**Does it send anything anywhere?** No account, no server, no telemetry, no update check. It reads and writes files inside the target directory and runs no git command.

**What does it not do?** It does not write code, search or index the workspace, or enforce its rules on its own. `check` can fail CI when knowledge falls behind `HEAD`, but nothing can decide whether an entry still says the right thing — that stays the agent's reading. Entries are Markdown; `grep` is the query language.

See [`docs/faq.md`](https://github.com/benxgao/sddio/blob/master/docs/faq.md) for the rest.

## Development

```bash
npm install
npm run build      # regenerates templates/.sddio, then compiles
npm test
npm pack
```

`templates/` is a build artefact, not source. `npm run sync` (run automatically by `build` and `pack`) recreates `templates/.sddio` from this repository's root `.sddio/`, which is the single source of truth. That way the shipped context can't drift from the one this repo dogfoods. The directory is git-ignored. The workspace layout lives in `lib/workspace.ts`.

The prompts printed by `init` live in `lib/prompt.ts`. The copies in this README and in the repository README are asserted against it by `test/prompt.test.mjs`, so they can't drift.

See `TESTING.md` for testing the packed tarball in another local project.
