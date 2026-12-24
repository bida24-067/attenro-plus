# Rules for AI coding sessions

Read ATTENRO-BUILD-PROMPT.md and docs/ before changing code. The build prompt wins any conflict.

- Work one phase at a time and wait for approval.
- School sites look and work like reference/attend. reference/ is read-only.
- School comes from the hostname, never from user input.
- Every endpoint checks session, school and role, with a test showing the wrong user is refused.
- Invented data only. Never touch the existing GIS database.
- No secrets in the repo, no pupil details in logs.
- Ask before schema changes or deploying.
- Say "not tested" when something was not run.

## Agent skills

### Issue tracker

Issues and specs are tracked as local markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context domain doc layout (`GLOSSARY.md` and `docs/adr/` at the repo root). See `docs/agents/domain.md`.

