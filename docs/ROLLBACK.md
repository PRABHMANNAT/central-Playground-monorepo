# Recovery

1. Suspend the central publisher by setting the SYNC_ENABLED Actions variable to false. Cancel any running publish job and, for a credential incident, revoke the token. Capture the run summary with source SHA, pre-push target SHA and split SHA. Check each repository separately after a partial run.
2. If a production release is broken, use the **existing** Vercel project â†’ Deployments â†’ known successful deployment â†’ Instant Rollback or promote the previous deployment where available. Use the baseline IDs in DEPLOYMENT.md, or the last good release after that date. Verify alias, response and critical signed-in flows. Treat persistent database migrations as a separate operation with its own backup and approval.
3. Restore code by reverting the relevant central feature commit on a new branch. Check the affected app, merge through review, preview its split, then approve publishing. Git advances normally. For a multi-app commit requiring a single-app rollback, restore only its affected app paths from the last good central tree and review the result. Keep the original import merge commits.
4. For domains, restore the previous alias and redirect from the cutover snapshot. Restore only explicitly changed records at the authoritative provider, preserve mail and verification records, and wait for prior TTLs. Restore approved application origins and provider callbacks to their prior values. Verify the old Vercel URL and HTTPS response.
5. If production writes have never been enabled, disabling the workflow and returning to the original checkouts is sufficient to resume the previous development process. Keep the private central clone for investigation and retain all source repositories, histories and deployment projects.

```powershell
git switch -c revert/affected-app origin/main
git revert <central-feature-commit>
.\scripts\playground.ps1 check affected
.\scripts\playground.ps1 preview all
git push -u origin HEAD
```

With Git restore, preview the old tree with `git diff <last-good-central-sha> HEAD -- apps/meet` before selecting files. Never force-push a rollback.
