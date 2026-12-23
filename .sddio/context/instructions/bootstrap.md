# First coding task

This file describes the first coding task in a new workspace. Do not run this as a project-wide
initialisation pass. Do not invent a `SPEC`, `ADR` or `DISCUSSION` merely because the workspace
is empty.

## When to use

Read this while implementing the first requested task when no usable `SPEC` exists. The task,
not the initialisation conversation, is the point at which project knowledge can become durable.

## Process

1. Run the commit check described in `instructions/reconciliation.md`.
2. Implement the requested task; inspect only the code, tests and configuration that the task
   touches.
3. Write a `SPEC` only for a confirmed requirement that a command could falsify.
4. Write an `ADR` only for an important decision made during implementation, including the option
   that lost.
5. Write a `DISCUSSION` only when an unresolved question affects the implementation or future work.
6. If the task creates no durable knowledge that code cannot carry, leave `sddio_docs/` empty.
7. Keep any artifact in the same change as the implementation that made it necessary.
8. After the task, update `reconcileCursor.lastProcessedCommit` only when that change includes
   artifacts.

## Entry limits

- Do not scan the whole repository to create a baseline.
- Do not ask project-init questions before the first coding task.
- Do not create an artifact for a file list, module shape, obvious local change or temporary detail.
- Do not create a `DISCUSSION` just to make the workspace look complete.
- Follow the artifact-specific instructions and schema when an entry is actually needed.
