# Working rules

- This repository is public: publish only project source and public technical documentation, never private operational handoffs or account details.
- Preserve solar electrical units, input assumptions and boundary validation; UI rendering alone does not validate engineering results.
- Do not copy private solar-strings-pro database, billing or access configuration into this project.
- Confirm the intended product and deployment target before porting features between similarly named repositories.

## Change discipline

- Read git status and current remote head first; preserve unrelated work.
- Use a scoped branch and docs/code review appropriate to the task.
- Database changes, real-data corrections, production releases and paid external calls are separate from documentation work.
- Use repository-relative links so this handoff works in a fresh clone.
- Never confuse a successful build, mocked browser test or public HTTP response with authenticated production acceptance.

## Verification for implementation work

Use the checked-in package-lock.json with `npm ci`; package.json defines `npm run build`, `npm run dev` and `npm run lint`. It does not declare an automated test suite, and its lint command requires an ESLint installation/configuration not established here. For engineering changes add focused boundary/value checks and verify the calculator UI; do not claim existing tests passed.

For documentation-only edits: check changed-file scope, Markdown link targets, whitespace and the AGENTS.md line limit. Application checks were not rerun merely to add this handoff.
