# Playground development workspace

Open this folder in Codex. Each application has its own lockfile and original GitHub repository. Landing, product and Meet use their Vercel Git connections. The current original CRM main suspends Vercel Git deployments while its Oracle configuration is under review. The private central repository owns reviewed changes.

| Folder | Application | Target hostname |
| --- | --- | --- |
| apps/landing | Public landing site, intake and founder workspace | tryplayground.net |
| apps/product | Customer market intelligence | app.tryplayground.net |
| apps/meet | Scheduling, meetings and real-time media | meet.tryplayground.net |
| apps/crm | Internal team CRM | crm.tryplayground.net |

## Working on an application

Use Git for Windows, Python 3.9+ and the app's Node version. Use the package manager declared in the app. Install dependencies inside the selected app on the first run. For the product use Corepack with its pinned pnpm. In PowerShell:

```powershell
.\scripts\playground.ps1 status
.\scripts\playground.ps1 pull
git switch -c feature/meeting-links
cd apps/meet
npm ci
cd ../..
.\scripts\playground.ps1 run meet
# After editing, in a separate terminal:
.\scripts\playground.ps1 changed --base origin/main
.\scripts\playground.ps1 check affected --base origin/main
git add -- apps/meet
git commit -m "meet: update meeting links"
git push -u origin HEAD
```

Open a central pull request and review the application diff and checks. The shell equivalent starts with `sh scripts/playground.sh`. Individual repositories use the root of each subtree.

- [Baseline, dependencies and local working copies](docs/ARCHITECTURE.md)
- [Synchronisation, credentials and external contributions](docs/REPOSITORY-SYNC.md)
- [Custom domains and GoDaddy](docs/DOMAIN-SETUP.md)
- [Environment variable inventory](docs/ENVIRONMENT.md)
- [Hosting and validation](docs/DEPLOYMENT.md)
- [Recovery](docs/ROLLBACK.md)

Central commands and documentation live in `scripts/`, `.github/workflows/` and `docs/`. Read [AGENTS.md](AGENTS.md) first.
