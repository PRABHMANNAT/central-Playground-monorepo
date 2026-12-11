# One-way repository synchronisation

The owner-approved public source is PRABHMANNAT/central-Playground-monorepo on main. Repository visibility does not gate publishing; the exact central repository, main branch, explicit release authorization, scoped secret and successful validation remain required. Each apps/<name> prefix maps to the original repository listed in AGENTS.md. Imports retain original commits as parents. An initial split reproduces the original app tip. Later splits can have different SHAs from the central commit. Authors and commit messages travel with app changes.

## Preview and publish

```powershell
.\scripts\playground.ps1 preview all
.\scripts\playground.ps1 mappings
python scripts/test_sync.py
gh workflow run sync.yml --ref main -f app=meet -f dry_run=true
gh run list --workflow sync.yml
gh run view RUN_ID
.\scripts\playground.ps1 sync meet
```

The optional sync/dispatch commands require GitHub CLI signed into an account with central Actions write permission. Use `gh auth login --web` or the central repository’s Actions → Synchronise Playground applications → Run workflow UI. Git fetch and push can continue using the existing Git Credential Manager session. The central main branch was unprotected at inventory; maintainers can push directly. Review central write access and the available branch rules before granting standing publication authority.

The local preview compares committed HEAD to fresh destination main refs. Use `changed` for working edits. A manual workflow reads central main. Each run compares the actual target and split, verifies the tree, rejects divergent ancestry and skips identical trees. It scans outgoing history and runs the app checks before a separate clean job obtains the write credential. Each app reports its own result. Concurrency serialises runs. GitHub can replace a queued run with a newer one, so every automatic run compares all four targets. A failed target can be retried through dispatch. A normal push rejects a race against an external write. Changed app commits trigger the destination repository's Git integration.

## Configure an expiring token

1. In GitHub Settings → Developer settings → Personal access tokens → Fine-grained tokens, choose Generate new token. Select PRABHMANNAT as resource owner. Choose Only select repositories and select exactly the four original names in AGENTS.md.
2. Set a short expiration (for example 30 days). Set Contents to Read and write. Metadata read is implicit. Add Workflows Read and write only for an approved release that changes an app's .github/workflows files. Leave administration, secrets, deployments and all organisation permissions unset. The account must already have permission for an ordinary fast-forward push. A protected branch that requires a pull request will reject this direct workflow. Preserve that rule and complete the target's required review.
3. Open the **central** repository → Settings → Secrets and variables → Actions → Secrets → New repository secret. Name it PLAYGROUND_SYNC_TOKEN. Paste the token there. Never put it in chat, a remote URL, .env, a command argument or a workflow file.
4. In Actions, dispatch a dry run on main for the selected app. Review the mapping, validation result and redacted scan. Review access to central main and changes to scripts and workflows. Production activation requires the owner's separate approval. After approval set the central Actions **variable** SYNC_ENABLED to true. With that variable unset, automatic writes stay disabled. A maintainer can approve a one-time release for one app by dispatching dry_run=false on main. Both paths require the scoped secret and passing validation. Set SYNC_ENABLED to false to suspend all writes.
5. Rotate before expiry by creating a replacement with the same repositories and permissions, replacing the secret, verifying the next approved run, and revoking the old token. To suspend immediately, set SYNC_ENABLED to false, cancel active runs and revoke the token. No central access is needed on the cross-repo token.

## Review an external contribution

```powershell
.\scripts\playground.ps1 import crm
git status
git diff origin/main...HEAD -- apps/crm
.\scripts\playground.ps1 check crm
git push -u origin HEAD
```

The import command requires a clean checkout, fetches both mains, logs the external commits, creates a new branch from central main, rejoins split ancestry, and merges the external tree there. Resolve conflicts inside the affected subtree and commit the resolution. Use `git merge --abort` to abandon a conflicted merge. Review and merge the central pull request with a **merge commit** to preserve the imported ancestry. A squash or rebase can drop the parent used by the next split. Never resolve divergence by overwriting the remote.

## Cost and privacy

Public original repositories expose their own history to anyone. Review source, assets, log fixtures, workflow files and every outbound commit before merging centrally. GitHub runs validation only for pending trees. No pull-request event receives the publishing secret. Keep untrusted collaborators away from central main and administrative workflow edits. The existing public CRM and Meet research materials merit a separate owner review.
