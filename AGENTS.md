# Puppy Panic

## Scope

- Before editing, verify the repository, branch, HEAD and any supplied references. Note existing changes and preserve them. Resolve mismatches before proceeding.
- Respect scope and no-touch boundaries. Read-only audits end with findings. Never commit, push or deploy without user approval.
- Find the relevant code and documentation with `rg`. Read focused sections and reuse current findings. Recheck when the source changes or evidence conflicts.

## Codex and Gemini Helium

- Codex handles routine tasks directly and owns implementation, verification and reporting.
- Use T3 Code’s `delegate_task` for Gemini Helium when requested, required by task-specific instructions, or when a separate investigation or review saves meaningful work. Share findings with file and line references. Codex verifies material findings.
- When collaborating, assign distinct tasks. Have Gemini independently challenge questionable workarounds. Otherwise reserve independent checks of the same issue for high-risk work or explicit requests. If Gemini is unavailable, report it and continue independent work. Dev recording reviews still require both reviewers under `work/preview/AGENTS.md`.

## Changes

- Identify risks and invariants before changing state, networking, privacy or releases. Fix the cause and check related behavior. Avoid unrelated refactors, duplicate code and unnecessary dependencies. Get approval for permanent external tooling.
- Preserve gameplay, hidden information, bots, synchronization, saved rooms and visual identity unless the task changes them. Use original or licensed artwork.
- Protect secrets and personal data. Redact logs and remove sensitive AutoFill details from fixtures by cropping or irreversible blurring. Never bypass telemetry safeguards, hide failures, silently mock behavior, weaken tests, hand-edit generated builds or lockfiles, or rewrite history.

## Code comments

- Explain non-obvious decisions beside the code they affect. Preserve the reasoning behind card interactions, hidden information, multiplayer timing and saved-room compatibility.
- Check existing claims against the implementation and tests before relying on them. Correct stale explanations and remove speculation or comments that repeat the code. Preserve license notices, tool directives and useful API documentation.
- Before copying a workaround, reproduce the failure and check whether the root cause still applies. If the workaround is necessary, document the constraint and when it can be removed.

## Verification

For code changes, run applicable checks from [Development](docs/development.md#checks). Reuse passing results while their inputs and environment remain valid. Rerun affected checks after fixes.

- **Instructions or documentation only** — Verify references and examples. Game builds and simulations are unnecessary unless behavior changes.
- **UI and artwork** — Check affected desktop and mobile Safari layouts, contrast, safe areas, HUD, scrolling, animations, overlays, prompts, card interactions and special backs.
- **Rules and server** — Test affected card and expansion combinations, bots, hidden information, multiplayer sync, persistence and recovery. Rebuild the Worker before testing changed Worker code.
- **Cross-cutting changes and releases** — Run the full suite and verify affected flows above.

Cover every bug fix with a regression test that fails before the fix and passes afterward. If automation is impractical, document a repeatable manual test and the expected result.

At each stage, review requirements, status, diff and `git diff --check` against the starting state. Remove temporary artifacts and fix regressions. If a required check or deployment fails, report the issue and resolve it before advancing. Get approval before proceeding past an unresolved blocker.

## Release and reporting

For approved releases, commit only intended changes with a descriptive message, push to `main` and verify each affected deployment and the live behavior. Avoid redundant deployments.

Report changed paths, verification evidence, relevant failures or skipped checks and remaining limitations concisely. Distinguish local, dev and live results. Include the commit SHA and deployment status for releases.
