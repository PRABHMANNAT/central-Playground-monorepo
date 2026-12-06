# Production and release verification

The existing Vercel team is Prabh projects (maninderkor285gmailcoms-projects), on Pro. The three pre-existing projects retain their original Git connections and deployments. The owner separately authorised deploying the landing repository after a repo-ID search returned zero projects. The same lookup successfully found the known Meet project. The new landing project uses the original landing repository and Node 22.x.

| App | Existing Git connection / Vercel project ID | Verified production deployment | Baseline commit | Default URL and HTTP |
| --- | --- | --- | --- | --- |
| Landing | playgrounds-tester-landing-website Â· prj_eZSID1JknxyQ4RAkA2S31TNosXiC | dpl_EFRyequpLkAnUotwQvHivTzM5Bmz Â· READY | 86f65b298d0ac51e3a4e2e8a8f96f41744b4022e | https://playgrounds-tester-landing-website.vercel.app/ Â· 200 |
| Product | market-research Â· prj_Z2ZfkpQwa4SvuR7p3JCVKs2BI3Ng | dpl_8HQYYGDtTVF6PL1WHY1tL3XrSk6B Â· READY | be2faa73826cc9ae4210baf4f1f86ac4b5bbc17a | https://market-research-five-pi.vercel.app/ Â· 307 |
| Meet | playground-meet Â· prj_xkTBWWwDITRgLVddLBRkNnF8GkEb | dpl_BxgWWEveDSBFtEdu1aSMdJS5fFfq Â· READY | acb8365c08d53d2a12b905b5aac4e3c06e37276f | https://playground-meet.vercel.app/ Â· 200 |
| CRM | crmsystem Â· prj_DSRlXitGCCYS4FblYG505SXQv3oR | dpl_2njV6WYxpLQaABhQERC5d6nd2qid Â· READY | e3dcf4abc2b6baa4826d378543b852520cf6e217 | https://crmsystem-seven.vercel.app/ Â· 200 |

## Subsequent deployment observations

The external Meet calendar changes triggered the existing Git integration. Production deployment dpl_7Am7EQMfRw4Wyi6BG523K2WwSjCX was READY at 70b891dd1d651fe5fc8c2e26bb2b944589fb0274. The CRM repository advanced to 67b1214491543b4880cc405c1f35cd67d73b01dc while its deployed SHA stayed at e3dcf4a. The new CRM vercel.json explicitly sets git.deploymentEnabled.main to false. Resolve the intended Oracle/Vercel hosting decision with the owner before expecting a CRM Git deployment or attaching the CRM hostname. Keep the working default URL.

## Deployment procedure

The Git integration consumes each original main branch. Keep the repository root as the existing project expects it. The Next projects build from their individual package manifests. CRM uses the services and daemon definitions in its vercel.json. Keep current project overrides and production/preview configuration. The project inventory exposed runtime versions (landing 22.x, product 26.x, Meet 24.x and CRM 22.x). It did not expose every dashboard build override. No deployment was triggered to test an unchanged project.

After an approved target fast-forward, compare the workflow's split SHA with Vercel â†’ project â†’ Deployments â†’ Production â†’ Source. Verify the production alias points to a READY deployment for that SHA. A successful push is insufficient. If no deployment appears, inspect the commit's GitHub checks, Vercel Git connection, configured production branch, ignored build step and commit author's linked GitHub/Vercel identity and access. Subtree retains the original author; a token authenticates the push. Existing production commits demonstrate that the connections work for those authors. A future sync-generated deployment still requires observation. Preserve protection, avoid a second CLI-triggered deployment, and resolve a missing integration event at its source. [Vercel Git collaboration guidance](https://vercel.com/docs/deployments/troubleshoot-project-collaboration)

## CRM release gate

The current production /v1/projects returned 401 to a signed-out request. Static inspection shows server-side JWT verification, organisation and active-user lookup, session-version checks, internal-only route guards, project permissions, and role checks for document uploads. The alternate workspace mode has a different trust boundary. Legacy UI-only builds use preview account material; the current cloud web build explicitly selects required authentication and excludes the local account file.

Verify the production auth mode and signup policy with the owner. Production configuration validation requires disabled or invite-only signup. Check private file read/download permissions, admin-only actions, token expiry, same-origin refresh cookies and tenant isolation with test users in a separate environment. A single 401 does not establish access control for all routes. Do not attach the CRM hostname until these checks pass. Preserve the existing API container, Postgres, Redis, worker, storage and local Oracle preparation.

## Cost

No new subscription or database is required for Git orchestration. GitHub Actions on the private central repository draws from the account's included allowance and can incur charges if billing permits overages. Leave paid usage disabled or apply the owner's existing budget. The additional landing project uses the existing Pro account. Builds, bandwidth, function usage and the existing CRM worker can incur metered charges. Monitor team Usage and existing billing settings. Hobby is restricted to personal, non-commercial use. No forecast of zero total hosting charges is justified. [Vercel plans](https://vercel.com/docs/plans/hobby) Â· [GitHub Actions billing](https://docs.github.com/en/actions/concepts/billing-and-usage)

## Release evidence

See VERIFICATION.md for the local test runs and the isolated synchronisation rehearsal. Domain activation and end-to-end production account, mail, OAuth and two-person media tests are separate release checks. The new landing deployment needs an approved hosted workspace database, email configuration and cron secret for the corresponding features. Those credentials were not copied from another app.
