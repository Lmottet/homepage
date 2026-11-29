# homepage

## Agent skills

### Issue tracker

Issues live in GitHub Issues on Lmottet/homepage (via `gh`). See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.

### Site build and check

`pnpm run check` runs the full gate; where to add Pages, UI Strings, Site check modules and post-build steps: see `docs/agents/site-build.md`.
