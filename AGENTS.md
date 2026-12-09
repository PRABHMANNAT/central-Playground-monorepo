# Working on Playground

Start every task by identifying the affected apps and reading their nested AGENTS.md, README, package scripts and deployment configuration. Inspect git status first. Preserve user edits and independent app lockfiles. Install only the dependencies required for the task.

| App | Source repository under PRABHMANNAT | Runtime and purpose | Intended production host |
| --- | --- | --- | --- |
| apps/landing | Playgrounds-tester-landing-website | Next 16, React, npm, Node 22, PostgreSQL. Marketing, intake and founder onboarding | tryplayground.net |
| apps/product | playground-market-intelligence-product | Next 16, React, pnpm 10.28.2, Supabase. Customer research and founder product | app.tryplayground.net |
| apps/meet | playground-meet | Next 16, Node 24, npm, PostgreSQL and LiveKit. Scheduling and calls | meet.tryplayground.net |
| apps/crm | Playground-CRM-SYSTEM | Fastify, Prisma, PostgreSQL, Redis/BullMQ, Vite and npm. Internal CRM, API and worker | crm.tryplayground.net |

Use the PowerShell driver in scripts/playground.ps1 or scripts/playground.sh on POSIX. Start with `status` and `changed --base origin/main`. Run `run APP` after installing app dependencies and `check APP` for validation. Use `check affected --base origin/main` on a topic branch. For suspected integrations test both ends with isolated fixtures. Include lint, type checks, tests and the production build as appropriate. Report baseline failures with reproducing commands. See docs/DEPLOYMENT.md for verified results.

Parallel chats may use separate Git worktrees. Before reporting that a change is visible locally or deployed, identify the checkout serving the requested port and compare its commit with the implementation branch. Port 5188 is the landing app in this canonical checkout. A preview on another port or a push to a feature branch does not update it. When integration and publication are requested, review and merge the intended app commits into the canonical checkout, preserve concurrent edits, validate the combined tree, publish central main and its app subtree, and verify the production source SHA and live page. Never claim unpublished worktree changes are live. Include any remaining unmerged app work in the handoff.

Scope related changes by app. Split distinct app changes into separate commits. Use concise public-safe messages such as “meet: preserve the booking timezone”. Subtree commits retain messages and authors, including messages from commits touching multiple apps. Keep private account details, CRM data and central operational notes outside every published app tree. Review all outgoing commits as well as the tip diff. Keep app-level AGENTS.md and app-level CI in the extracted roots.

Commit and push through the private central repository. Approved main changes flow one way via Git subtree to the four original main branches. Existing Git integrations deploy eligible changed repositories. The original CRM main currently disables Vercel Git deployment during Oracle preparation. Read its vercel.json and the latest reviewed import before promising a CRM release. Use `preview APP` and `mappings` to compare commit trees and ancestry. Use `status` for GitHub deployment checks and the existing project dashboard for the active production deployment. Review docs/REPOSITORY-SYNC.md if a target has outside changes. Never force, bypass protection, promote a failed check, or push the same change independently to both sides.

Keep credentials in the owning provider or ignored app-local files. Preserve separate development, preview and production data and host-only cookies. CRM authorisation belongs on the server. Preserve persistent services, migrations, integration keys, storage, RTC signalling and workers. Domain setup and changes to production environments require the owner's cutover approval. Domain and visibility decisions are recorded in docs/DOMAIN-SETUP.md and docs/ARCHITECTURE.md.
