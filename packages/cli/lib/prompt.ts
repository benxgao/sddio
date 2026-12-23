/**
 * What `init` leaves the user with.
 *
 * The file list is not the useful output — the next action is. `init` cannot
 * perform it (the agent has to read and classify), so it hands over a prompt
 * meant to be pasted verbatim into whatever coding agent is in use.
 *
 * Three outcomes, because the right next step differs:
 * - `first-task` — this run created files, so the workspace is ready for its first coding task.
 * - `reconcile` — only `.sddio/` changed, i.e. an upgrade; knowledge may be stale.
 * - `current` — nothing changed, so there is nothing to ask the agent to do.
 */

const RULE = '─'.repeat(64);

export const FIRST_TASK_PROMPT = [
  'Read `.sddio/context/instructions.md` and follow it.',
  '',
  'This project has just been initialised with sddio. The workspace is intentionally empty.',
  'Do not run a project-wide bootstrap, ask initiation questions, or invent SPEC, ADR,',
  'or DISCUSSION entries before coding.',
  '',
  'Start with the coding task below. While implementing it:',
  '1. Read only the entries that `start` or `brief` names for the files you will touch.',
  '2. Write an artifact only when this task settles durable knowledge that the code cannot',
  '   say. Keep that artifact in the same change as the implementation.',
  '3. If the task settles no such knowledge, leave `sddio_docs/` empty.',
  '',
  'After the task, follow `instructions/reconciliation.md`: update the cursor only when',
  'the same change includes new or changed artifacts. Do not create artifacts merely',
  'because implementation changed.',
  '',
  'Then answer this: <your first task>',
].join('\n');

export const RECONCILE_PROMPT = [
  'Read `.sddio/context/instructions.md` and follow it.',
  '',
  'The sddio context layer in `.sddio/` was just replaced by a package upgrade.',
  'The cursor was kept, so nothing is stale merely because of the upgrade.',
  '',
  'If the new rules change what an existing entry is allowed to say, fix that',
  'entry only. Do not rescan the repository, and do not rewrite entries that are',
  'still accurate.',
  '',
  'Then answer this: <your first task>',
].join('\n');

export type NextStep = 'first-task' | 'reconcile' | 'current';

export function selectNextStep(created: number, overwritten: number): NextStep {
  if (created > 0) {
    return 'first-task';
  }

  return overwritten > 0 ? 'reconcile' : 'current';
}

export function renderNextStep(step: NextStep): string {
  if (step === 'current') {
    return 'Already up to date. Nothing to hand to your agent until the next change.';
  }

  const prompt = step === 'first-task' ? FIRST_TASK_PROMPT : RECONCILE_PROMPT;

  return [RULE, 'Paste this into your coding agent', RULE, '', prompt].join('\n');
}
