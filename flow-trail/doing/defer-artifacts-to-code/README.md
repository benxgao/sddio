# Defer artifacts to the coding stage

Move `SPEC`, `ADR` and `DISCUSSION` creation out of project initialization and into the coding task that makes the requirement, decision or open question durable.

## Goal

A fresh `init` creates the empty workspace and hands the first coding task to the agent. It must not ask the agent to infer a project history, invent an open question, or fill artifacts before implementation begins.

## Decisions

- Keep the workspace seeds empty on first init.
- Replace the bootstrap handoff with a first-task handoff.
- Write artifacts only when the implementation settles knowledge the code cannot carry.
- Release this behavior as a minor 0.x version because the first-run workflow changes.

## Verification

- Prompt tests prove the first-task handoff does not request bootstrap artifacts.
- CLI tests prove the fresh init output still hands the user a usable prompt.
- The packed tarball is inspected before release.
