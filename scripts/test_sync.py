"""Integration rehearsal with four disposable remotes. Git transport is file-only."""
import json
import os
from pathlib import Path
import subprocess
import tempfile
from unittest.mock import patch

import playground as platform


def rehearse(root):
    git = platform.git
    repo = root / "central"
    repo.mkdir()
    os.chdir(repo)
    git("init", "-q", "-b", "main")
    git("commit", "--allow-empty", "-qm", "Create workspace")
    remotes = {}
    for app in platform.REPOS:
        bare = root / f"{app}.git"
        work = root / app
        git("init", "-q", "--bare", "-b", "main", str(bare))
        git("clone", "-q", str(bare), str(work))
        (work / "README").write_text(app)
        git("-C", str(work), "add", "README")
        git("-C", str(work), "commit", "-qm", "Initial application")
        git("-C", str(work), "push", "-q", "origin", "main")
        git("subtree", "add", "--prefix", f"apps/{app}", str(bare), "main")
        remotes[app] = str(bare)
    git("clone", "--bare", str(repo), str(root / "central.git"))
    git("remote", "add", "origin", str(root / "central.git"))

    def run(expected, write=True):
        source = git("rev-parse", "HEAD")
        with patch("sys.argv", ["driver", "plan"]):
            platform.main()
        output = Path(os.environ["GITHUB_OUTPUT"]).read_text().splitlines()
        plans = json.loads(output[-2].split("=", 1)[1])["include"]
        assert {m["app"]: m["state"] for m in plans} == expected, plans
        before = {a: platform.tip(a) for a in remotes}
        for m in plans:
            if write and m["state"] == "pending":
                assert m["source"] == source
                platform.push_split(m["app"], m["split"], os.environ)
        for app, dest in remotes.items():
            after = platform.tip(app)
            if write and expected.get(app) == "pending":
                assert git("rev-parse", after+"^{tree}") == git("rev-parse", f"HEAD:apps/{app}")
                assert platform.ancestor(before[app], after)
                assert git("ls-tree", "--name-only", after) == "README"
            else:
                assert before[app] == after

    def edit(*apps):
        for app in apps:
            with open(f"apps/{app}/README", "a") as out:
                out.write(" edit")
        git("commit", "-qam", "Update selected applications")

    with patch.object(platform, "ROOT", repo), patch.object(platform, "remote", remotes.__getitem__):
        run({})
        edit("meet")
        run({"meet": "pending"}, write=False)
        run({"meet": "pending"})
        run({})
        edit("crm")
        run({"crm": "pending"})
        git("switch", "-qc", "feature")
        edit("meet")
        edit("landing")
        git("switch", "-q", "main")
        git("merge", "--no-ff", "-qm", "Merge two applications", "feature")
        run({"meet": "pending", "landing": "pending"})
        edit("crm", "product")
        # Simulate a partial run where one destination was already updated.
        m = platform.mapping("crm", "HEAD")
        platform.push_split("crm", m["split"], os.environ)
        run({"product": "pending"})
        run({})
        edit("product")
        stale = platform.mapping("product", "HEAD")
        work = root / "product"
        git("-C", str(work), "pull", "--ff-only")
        (work / "external").write_text("outside change")
        git("-C", str(work), "add", "external")
        git("-C", str(work), "commit", "-qm", "External contribution")
        git("-C", str(work), "push")
        try:
            platform.push_split("product", stale["split"], os.environ)
        except subprocess.CalledProcessError:
            pass
        else:
            raise AssertionError("Concurrent target update was overwritten")
        run({"product": "diverged"})
        git("push", "origin", "main")
        with patch("sys.argv", ["driver", "import", "product"]):
            platform.main()
        assert git("branch", "--show-current").startswith("import/product-")
        assert Path("apps/product/external").is_file()
        assert platform.mapping("product", "HEAD")["state"] == "pending"
        print("PASS: baseline, selection, dry run, merge, retry, race, divergence and reviewed import")


if __name__ == "__main__":
    previous = Path.cwd()
    with tempfile.TemporaryDirectory() as temp:
        root = Path(temp)
        with patch.dict(os.environ, GIT_ALLOW_PROTOCOL="file", GIT_CONFIG_NOSYSTEM="1",
                        GIT_CONFIG_GLOBAL=os.devnull, GITHUB_OUTPUT=str(root / "output"),
                        GIT_AUTHOR_NAME="Rehearsal", GIT_COMMITTER_NAME="Rehearsal",
                        GIT_AUTHOR_EMAIL="rehearsal@example.invalid", GIT_COMMITTER_EMAIL="rehearsal@example.invalid"):
            try:
                rehearse(root)
            finally:
                os.chdir(previous)
