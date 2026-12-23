# Progress

## Baseline

- Started from `e3aa0cf` on `master`, one commit ahead of `origin/master`.
- Release candidate package version: `0.5.0`.
- Existing release workflow publishes a matching `v*` tag through GitHub Actions.

## Phases

- [x] Read project constraints and current release workflow.
- [x] Change prompt and shipped instructions.
- [x] Update tests and repository artifacts.
- [x] Bump version and validate the tarball.
- [ ] Hand release commit/tag steps back to the maintainer.

## Session log

- 2026-12-24: Confirmed the first-run bootstrap prompt is the behavior to replace.
- 2026-12-24: Implemented the first-task handoff, updated the shipped rules and artifacts,
  bumped the release candidate to 0.5.0, and verified the packed tarball.
- 2026-12-24: Publication is waiting for the maintainer's release commit, `v0.5.0` tag and push.
