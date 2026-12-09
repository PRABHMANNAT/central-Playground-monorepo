# Consolidation verification

Baseline application tree objects and source SHAs are in ARCHITECTURE.md. The pre-migration production references are in DEPLOYMENT.md. Tests used local fixtures and app lockfiles. Production account, database and provider credentials were excluded from local tests.

## Secret and file review

Gitleaks 8.30.1 scanned the reachable Git history. All 41 flags were reviewed across examples, unit-test fixtures, model integrity hashes, code identifiers and documentation. No live credential was identified in those findings. A historical path check found no tracked local environment, local account JSON, database, key, upload or node_modules file matching the checked patterns. Source owners should continue reviewing personal data and business material, including existing public CRM documents and Meet research assets. The publisher scans newly proposed app history and rejects private/generated paths.

## Application checks

The local host used Node 24.18.0. The hosted projects use their recorded versions. The first Meet suite timed out on artwork validation under parallel load. A second complete run with two workers passed all 143 tests. Meet type checking and production build passed.

Product's pinned pnpm install and Next production build passed. The lint script cannot locate ESLint; the manifest lacks a local ESLint dependency. A separate type check failed. The unmodified source returned the same set of diagnostic locations and messages. Vitest reported four failed FORGE assertions and also treated a standalone Sherlock script as an empty suite, on both the original and proposed trees. The existing Next config ignores TypeScript errors during the build.

CRM's root and nested npm lockfiles installed. Prisma generation passed. With both dependency sets present, root type checking still failed on the source and proposed trees. The ordinary build fails in the same TypeScript project. Both source and proposed tree produced the same 46 distinct TypeScript diagnostics (84 lines). The proposed CRM web build passed. Four backend assertions reproduced on the original tree: document MIME handling and three retrieval/traceability expectations. Two additional tests timed out in the concurrent run. Cloud migrations and seeding were excluded. Vercel's existing production deployment remains READY.

Landing's clean npm install, lint, production build and type check passed. The dev-server Playwright run passed 156 of 173 tests; a single-worker retry continued to encounter incorrect local route responses. With the built application bound to its own loopback port and an isolated local data directory, **all 173 tests passed**. The central validation command now uses this setup. A hosted landing-only dry run also passed its history scan, Node 22 installation, lint, type check, build and browser tests. Publishing was skipped. [Landing-only Actions run](https://github.com/PRABHMANNAT/central-Playground-monorepo/actions/runs/47710048680)

## Synchronisation and external changes

Full-history Git subtree extraction reproduced the exact four original commits in ARCHITECTURE.md. The integration rehearsal ran against four disposable bare remotes with Git's network transport disabled. It passed initial no-op, Meet-only, CRM-only, multi-commit merge, dry run, partial success and retry, no duplicate updates, concurrent non-fast-forward rejection, divergent target detection and import onto an isolated review branch. Both workflow files passed actionlint.

The first all-app GitHub dry run skipped landing and product and correctly failed the newly divergent Meet and CRM checks. No publish job ran. [All-app Actions run](https://github.com/PRABHMANNAT/central-Playground-monorepo/actions/runs/47709735523)

- Central main contains the validated landing URL changes. They have not been published to the original landing repository. Its deployment serves the original source SHA. The hosted plan mapped central app commit 5c638dde4e880b90349d2ab220e5fa83704f27ee to pending landing split db3189d03717f203eb04992de9df763743b74e14.
- [Draft PR 1](https://github.com/PRABHMANNAT/central-Playground-monorepo/pull/1) contains the proposed product and CRM link changes. The legacy URL remains the fallback. A local test with alternate URLs passed for the landing and product helpers. The original product and CRM validation failures remain open.
- [Draft PR 2](https://github.com/PRABHMANNAT/central-Playground-monorepo/pull/2) imports externally authored Meet and CRM commits into isolated central history. The app tree objects match external Meet 70b891dd1d651fe5fc8c2e26bb2b944589fb0274 and CRM 67b1214491543b4880cc405c1f35cd67d73b01dc. Meet type checking, 143 unit tests and build passed before the final CSS-only commit. The follow-up CSS build also passed. On the external CRM tree, 1,027 tests passed, four failed and seven were skipped. Type checking and the root build still failed. The final CRM change expressly turns off main-branch Git deployments to Vercel. Review both PRs before merging and rerun the comparison with the then-current targets.

Additional redacted Gitleaks scans of the central controls, three apps’ domain-link changes and external review imports returned zero new findings. The initial push and subsequent pushes targeted the private central repository only. The deployment checks established HTTP reachability and a signed-out rejection on the CRM projects API. Production OAuth, mail, workspace data and RTC sessions require authorised test accounts and provider configuration.

A final selected-product dry run on private main succeeded and skipped the application job because the target already matched. [Selected-product no-op run](https://github.com/PRABHMANNAT/central-Playground-monorepo/actions/runs/47710639103)

## Cross-chat sign-in integration, 9 December 2026

The illustrated sign-in was on a separate worktree and preview port 5192. Canonical localhost 5188 and production lacked commits d1506e7 and 943a15e. Both were merged without overwriting the newer homepage. Both worktrees were clean before integration; no additional independent landing changes were found on the remaining local branches. The older Meet-import merge has no landing tree delta. Separate domain-link and upstream-app review branches remain pending their own reviews.

The combined landing tree passed lint, type checking, production build and all 189 isolated production-browser tests. Desktop 1050px and mobile 390px sign-in screenshots were reviewed on canonical localhost. The product Google route passed all nine isolated OAuth tests and its production build. Broader pre-existing product lint, type and Forge failures remain as documented above and in the sign-in design notes; they were not changed or bypassed. A live Google consent flow was not completed.

The canonical handoff rule in AGENTS.md now requires checking the serving checkout, integrating requested worktree commits and verifying the live source before reporting publication.
