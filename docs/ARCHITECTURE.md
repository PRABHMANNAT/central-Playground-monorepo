# Ecosystem baseline Â· 7 December 2026

The owner selected the supplied central-Playground-monorepo repository and approved making that empty repository private. The differently named playground-platform already contained an unrelated public history. The sources below were public, default branch main. The central workspace was empty before import. Git subtree added original histories without squashing. A tree hash identifies file bytes, paths and executable modes.

| Prefix | Original main / rollback Git reference | Original tree | Commits | GitHub size (KiB) |
| --- | --- | --- | ---: | ---: |
| landing | 86f65b298d0ac51e3a4e2e8a8f96f41744b4022e | 8e8ec13860658dc2a8debb80aa2dc9677cb454d0 | 4 | 3420 |
| product | be2faa73826cc9ae4210baf4f1f86ac4b5bbc17a | dbdd21fe35dfb35c67da8e69189b07db02b3fbac | 16 | 8333 |
| meet | acb8365c08d53d2a12b905b5aac4e3c06e37276f | b661b03edb8892b1d286f522a1a875e8caa67c03 | 413 | 61895 |
| crm | e3dcf4abc2b6baa4826d378543b852520cf6e217 | 0ce95e63ca9ac5178dede5cee570f1baba8e683f | 308 | 40271 |

## Runtime boundaries

- **Landing** uses Next 16.3.8, npm, Node 22.x, PostgreSQL for hosted workspaces and Gmail for intake. Vercel cron handles scheduled checks. The original root contains vercel.json, robots/sitemap routes and AGENTS.md. Its sign-in and join flows already use FOUNDER_PRODUCT_ORIGIN when configured. Keep the local account option development-only.
- **Product** uses Next 16.0.10, pnpm 10.28.2, Supabase auth/storage/database integration and research/LLM providers configured per environment. The app contains its own Supabase resources, research job endpoints and callback at /auth/callback. Its Next config skips type errors during build, so a separate type check matters. Dynamic Meet links and the Sherlock meeting-host allowlist serve different purposes.
- **Meet** uses Next 16.4.5, npm, PGlite locally, PostgreSQL in production, LiveKit for WebRTC and its WebSocket signalling service. Its Compose, Docker and Caddy configuration support self-hosting. The root retains vercel.json, CI and AGENTS.md. Changing the web hostname does not move media, recording storage or TURN services. Keep the existing signed identity exchange, issuer, audience, expiry, host-scoped sessions and invitation logic.
- **CRM** uses Fastify, Prisma, PostgreSQL, Redis/BullMQ, a Vite web app and a worker. Current vercel.json declares an API container, static web service and persistent worker daemon in sin1. The existing deployment includes further integrations and object storage. The Oracle preparation exists in the separate local CRM working copy under deploy/oracle, outside the original main tree. A subsequent external CRM commit includes Oracle ARM64 preparation. It is preserved in draft PR 2. The separate local checkout was left intact. The CRM cloud build runs migrations and seeding. Local validation uses the ordinary build and never invokes build:cloud against hosted data.

## Local copies found under Downloads

Counts include tracked edits and untracked entries. Ahead/behind counts were relative to the copy's stored upstream. No original working copy was updated. User work in these folders requires separate review before porting.

| Working copy | State at inventory |
| --- | --- |
| Playgrounds-tester-landing-website | main, 17 entries |
| Market-research-PLAYGROUND-DEMOSTRATION-517 | main behind 3, 61 entries |
| playground meet | main, 4 entries |
| playground crm | main behind 1, 27 entries including untracked deploy/oracle |
| Playground-CRM-reference | main, clean |
| playground-dashboard-release | detached, 6 entries |
| playgroundmarketting-main/playgroundmarketting-main | main, clean |

## Assets, permissions and risk

Largest current blobs include the landing brand PNG (2.18 MB), product logo (0.98 MB), Meet's versioned speech model (41.12 MB) and CRM's design DOCX (14.10 MB). These belong to the source trees. Public originals already include Meet investor research, product photos and CRM design/fixture material. Review their intended distribution before adding personal or business data. Keep generated builds, ignored local databases, uploads and node_modules outside the import. Historical scan and verification results are in DEPLOYMENT.md.

The local GitHub account had admin and push permissions on all five repositories. The GitHub connector reported read-only access when the central repository was public. Keep collaborator access, branch protection, app-specific Actions workflows and repository visibility under the owners' control.
