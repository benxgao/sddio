# Findings

## F1 — The old first-run prompt forced project-wide artifact writing

`init` selected `bootstrap` whenever it created files. The prompt then required up to six `SPEC` entries, at least one `DISCUSSION`, questions for the user, a cursor update and a commit before the first task.

## F2 — The workspace already ships empty seeds

`runInit` creates empty numbered collection files. The unwanted behavior lives in the handoff prompt and the shipped bootstrap instruction, not in workspace seeding.

## F3 — The new rule must be package-owned context

The root `.sddio/` is copied into the npm template during build. Updating the root instructions and prompt source keeps the published package aligned with this repository.
