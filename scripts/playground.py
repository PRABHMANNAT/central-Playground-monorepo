"""Operate the four subtrees from the central checkout. Python 3.9+ and Git."""
import argparse
import datetime
import json
import os
from pathlib import Path
import re
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
REPOS = {
    "landing": "Playgrounds-tester-landing-website",
    "product": "playground-market-intelligence-product",
    "meet": "playground-meet",
    "crm": "Playground-CRM-SYSTEM",
}
NODES = {"landing": "22", "product": "26", "meet": "24", "crm": "22"}
CENTRAL = "PRABHMANNAT/central-Playground-monorepo"


def git(*args):
    return subprocess.check_output(["git", *args], text=True).strip()


def remote(app):
    return f"https://github.com/PRABHMANNAT/{REPOS[app]}.git"


def tip(app):
    git("fetch", "-q", "--no-tags", remote(app), "refs/heads/main")
    return git("rev-parse", "FETCH_HEAD")


def ancestor(old, new):
    code = subprocess.run(["git", "merge-base", "--is-ancestor", old, new]).returncode
    if code > 1:
        raise RuntimeError("Unable to verify ancestry")
    return code == 0


def mapping(app, source):
    target = tip(app)
    prefix = f"apps/{app}"
    split = git("subtree", "split", "-q", "--prefix", prefix, source)
    tree = git("rev-parse", f"{source}:{prefix}")
    if tree != git("rev-parse", split + "^{tree}"):
        raise RuntimeError(f"{app} extracted tree mismatch")
    if not ancestor(target, split):
        state = "diverged"
    elif tree == git("rev-parse", target + "^{tree}"):
        state = "unchanged"
    else:
        state = "pending"
    return dict(app=app, source=source, target=target, split=split, state=state,
                node=NODES[app])


def affected(base):
    files = set()
    for args in [("diff", "--name-only", "--no-renames", "-z", base),
                 ("ls-files", "--others", "--exclude-standard", "-z")]:
        files.update(git(*args).split("\0"))
    return [a for a in REPOS if any(p.startswith(f"apps/{a}/") for p in files)]


def inspect_outgoing(mapping):
    revisions = f"{mapping['target']}..{mapping['split']}"
    names = git("log", "-m", "--format=", "--name-only", "--no-renames", "--diff-filter=AMT",
                "-z", revisions)
    private_path = re.compile(r"(?:^|/)(?:node_modules|\.vercel|\.next|uploads|private-uploads|"
                              r"__pycache__|test-results|playwright-report)(?:/|$)|"
                              r"\.(?:db|sqlite3?|pem|key)$|(?:^|/)local-accounts\.json$", re.I)
    for name in names.split("\0"):
        name = name.lstrip("\n")
        leaf = name.rsplit("/", 1)[-1].lower()
        if private_path.search(name) or (leaf == ".env" or
                (leaf.startswith(".env.") and not leaf.endswith(".example"))):
            raise RuntimeError("Outgoing history contains a private or generated file. Review locally.")
    return revisions


def app_command(app, args):
    cwd = ROOT / "apps" / app
    program = shutil.which(args[0])
    if not program:
        raise RuntimeError(f"Missing {args[0]}")
    subprocess.run([program, *args[1:]], cwd=cwd, check=True)


def landing_browser_tests():
    cwd = ROOT / "apps/landing"
    with tempfile.TemporaryDirectory() as fixture, socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
        sock.close()
        url = f"http://127.0.0.1:{port}"
        # Empty explicit overrides also prevent Next from loading these from .env.local.
        template = (cwd / ".env.example").read_text(encoding="utf-8")
        overrides = dict.fromkeys(re.findall(r"^([A-Z][A-Z0-9_]+)=", template, re.M), "")
        env = dict(os.environ, **overrides)
        env.update(CI="true", WORKSPACE_DATA_DIR=fixture, PLAYWRIGHT_BASE_URL=url,
                   VERCEL="", AWS_LAMBDA_FUNCTION_NAME="", NEXT_TELEMETRY_DISABLED="1")
        server = subprocess.Popen(["node", "node_modules/next/dist/bin/next", "start",
                                   "--hostname", "127.0.0.1", "--port", str(port)], cwd=cwd, env=env)
        try:
            for _ in range(60):
                if server.poll() is not None:
                    raise RuntimeError("Local landing server exited during startup")
                try:
                    with urllib.request.urlopen(url + "/product", timeout=2):
                        break
                except OSError:
                    time.sleep(1)
            else:
                raise RuntimeError("Local landing server did not become ready")
            subprocess.run(["node", "node_modules/@playwright/test/cli.js", "test", "--workers=2"],
                           cwd=cwd, env=env, check=True)
        finally:
            server.terminate()
            try:
                server.wait(timeout=10)
            except subprocess.TimeoutExpired:
                server.kill()
                server.wait()


def validate(app):
    manager = ["corepack", "pnpm"] if app == "product" else ["npm"]
    commands = {
        "landing": [["ci"], ["run", "lint"], ["run", "build"], ["run", "typecheck"],
                    ["exec", "--", "playwright", "install",
                     *(["--with-deps"] if os.environ.get("GITHUB_ACTIONS") == "true" else []),
                     "chromium", "webkit"]],
        "product": [["install", "--frozen-lockfile"], ["run", "lint"], ["exec", "tsc", "--noEmit"],
                    ["exec", "vitest", "run"], ["run", "build"]],
        "meet": [["ci"], ["run", "typecheck"], ["test"], ["run", "build"]],
        "crm": [["ci"], ["--prefix", "apps/beta-web", "ci"], ["run", "prisma:generate"],
                ["run", "typecheck"], ["test"], ["run", "build"]],
    }
    for args in commands[app]:
        app_command(app, manager + args)
    if app == "landing":
        landing_browser_tests()


def summary(message):
    print(message, flush=True)
    path = os.environ.get("GITHUB_STEP_SUMMARY")
    if path:
        with open(path, "a", encoding="utf-8") as out:
            print(message, file=out)


def push_split(app, split, env):
    subprocess.run(["git", "-c", "credential.helper=", "-c", "push.followTags=false", "push",
                    remote(app), f"{split}:refs/heads/main"], env=env, check=True)


def publish(app, source):
    if not (os.environ.get("GITHUB_ACTIONS") == "true" and
            os.environ.get("GITHUB_REPOSITORY") == CENTRAL and
            os.environ.get("GITHUB_REF") == "refs/heads/main" and
            os.environ.get("PUBLISH_AUTHORIZED") == "true" and os.environ.get("SYNC_TOKEN")):
        raise RuntimeError("Production writes require the enabled central main workflow")
    latest = subprocess.check_output(["gh", "api", f"repos/{CENTRAL}/git/ref/heads/main",
                                      "--jq", ".object.sha"], text=True).strip()
    if latest != source:
        raise RuntimeError("Central main moved. Retry from its new tip.")
    m = mapping(app, source)
    if m["state"] == "unchanged":
        summary(f"{app} already matches {m['target']}")
        return
    if m["state"] != "pending":
        raise RuntimeError(f"{app} has external commits. Import and review them first.")
    # Only Git's HTTPS credential prompt receives the secret. No persistent helper.
    env = dict(os.environ, GIT_TERMINAL_PROMPT="0", GIT_ASKPASS=str(ROOT / "scripts" / "askpass.sh"))
    push_split(app, m["split"], env)
    summary(f"{app} central {source} → {m['target']} → {m['split']}")


def main():
    os.chdir(ROOT)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices="status changed pull run check preview sync import mappings plan publish scan".split())
    parser.add_argument("app", nargs="?", default="all", choices=[*REPOS, "all", "affected"])
    parser.add_argument("--base", default="origin/main")
    parser.add_argument("--scanner", default="gitleaks")
    args = parser.parse_args()
    cmd, selected = args.command, args.app
    apps = list(REPOS) if selected == "all" else affected(args.base) if selected == "affected" else [selected]
    source = git("rev-parse", "HEAD")
    if cmd == "pull":
        if git("branch", "--show-current") != "main" or git("status", "--porcelain"):
            raise RuntimeError("Pull requires a clean central main checkout")
        git("pull", "--ff-only", "origin", "main")
    elif cmd == "changed":
        print(" ".join(affected(args.base)) or "No affected apps")
    elif cmd == "check":
        for app in apps:
            validate(app)
    elif cmd in ("run", "import", "sync", "publish", "scan"):
        if selected not in REPOS:
            parser.error(f"{cmd} requires one application")
        if cmd == "scan":
            m = mapping(selected, source)
            if m["state"] != "pending":
                raise RuntimeError("Target moved. Re-run planning.")
            revisions = inspect_outgoing(m)
            subprocess.run([args.scanner, "git", ".", "--redact=100", "--no-banner",
                            "--log-opts", f"--diff-merges=first-parent {revisions}"], check=True)
        elif cmd == "run":
            app_command(selected, (["corepack", "pnpm"] if selected == "product" else ["npm"]) + ["run", "dev"])
        elif cmd == "import":
            if git("status", "--porcelain"):
                raise RuntimeError("Commit or stash local edits first")
            git("fetch", "-q", "origin", "main")
            base = git("rev-parse", "FETCH_HEAD")
            m = mapping(selected, base)
            if ancestor(m["target"], m["split"]):
                print("No external commits")
                return
            print(git("log", "--oneline", f"{m['split']}..{m['target']}"))
            stamp = datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%d%H%M%S")
            git("switch", "-c", f"import/{selected}-{stamp}", base)
            # Rejoin the synthetic parent before merging commits based on a past split.
            git("subtree", "split", "--rejoin", "--prefix", f"apps/{selected}")
            git("subtree", "merge", "--prefix", f"apps/{selected}", m["target"])
            print("Review the app diff, test, then open a central pull request.")
        elif cmd == "sync":
            subprocess.run(["gh", "workflow", "run", "sync.yml", "-R", CENTRAL, "--ref", "main",
                            "-f", f"app={selected}", "-f", "dry_run=false"], check=True)
        else:
            publish(selected, source)
    else:
        if cmd == "status":
            print(git("status", "--short", "--branch"))
            print(git("log", "-1", "--format=%h %s"))
        work = []
        for app in apps:
            try:
                m = mapping(app, source)
            except (RuntimeError, subprocess.CalledProcessError):
                m = dict(app=app, source=source, target="unknown", split="unknown", state="error", node=NODES[app])
            summary("{app} | {state} | central {source} | target {target} | split {split}".format(**m))
            if cmd == "status":
                url = f"https://api.github.com/repos/PRABHMANNAT/{REPOS[app]}/commits/{m['target']}/status"
                try:
                    with urllib.request.urlopen(url, timeout=7) as response:
                        checks = json.load(response)["statuses"]
                    print("Deployment:", ", ".join(f"{s['context']} {s['state']}" for s in checks
                                                     if "vercel" in s['context'].lower()) or "no GitHub Vercel status")
                except (OSError, KeyError, ValueError):
                    print("Deployment status unavailable")
            if m["state"] != "unchanged":
                work.append(m)
        if cmd == "plan":
            with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as out:
                print("matrix=" + json.dumps({"include": work}), file=out)
                print("pending=" + ("true" if work else "false"), file=out)
        elif any(m["state"] in ("diverged", "error") for m in work):
            raise RuntimeError("One or more mappings require attention")


if __name__ == "__main__":
    try:
        main()
    except (RuntimeError, subprocess.CalledProcessError, OSError) as exc:
        sys.exit(str(exc))
