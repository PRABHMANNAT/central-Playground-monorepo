# Consolidation verification

Baseline application tree objects and source SHAs are in ARCHITECTURE.md. The pre-migration production references are in DEPLOYMENT.md. Tests used local fixtures and app lockfiles. Production account, database and provider credentials were excluded from local tests.

## Secret and file review

Gitleaks 8.30.1 scanned the reachable Git history. All 41 flags were reviewed across examples, unit-test fixtures, model integrity hashes, code identifiers and documentation. No live credential was identified in those findings. A historical path check found no tracked local environment, local account JSON, database, key, upload or node_modules file matching the checked patterns. Source owners should continue reviewing personal data and business material, including existing public CRM documents and Meet research assets. The publisher scans newly proposed app history and rejects private/generated paths.

## Application checks

The local host used Node 24.18.0. The hosted projects use their recorded versions. The first Meet suite timed out on artwork validation under parallel load. A second complete run with two workers passed all 143 tests. Meet type checking and production build passed.

Product's pinned pnpm install and Next production build passed. The lint script cannot locate ESLint; the manifest lacks a local ESLint dependency. A separate type check failed. The unmodified source returned the same set of diagnostic locations and messages. Vitest reported four failed FORGE assertions and also treated a standalone Sherlock script as an empty suite, on both the original and proposed trees. The existing Next config ignores TypeScript errors during the build.

CRM's root and nested npm lockfiles installed. Prisma generation passed. With both dependency sets present, root type checking still failed on the source and proposed trees. The ordinary build begins with the same TypeScript project. Cloud migrations and seeding were excluded. Vercel's existing production deployment remains READY.

Landing's clean npm install, lint, production build and type check passed. The first Playwright run passed 156 of 173 tests. A focused retry was started to distinguish reproducible failures from contention. The original landing source was separately deployed on Vercel's Node 22 runtime.
