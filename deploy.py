"""Publish a complete MTSEB static export in a single Git commit."""

import os
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from huggingface_hub import HfApi, get_token

REPO_ID = "MTSEB/leaderboard"
REMOTE = f"https://huggingface.co/spaces/{REPO_ID}"
REQUIRED_FILES = {
    "README.md",
    "index.html",
    "benchmarks/index.html",
    "models/index.html",
    "tasks/index.html",
    "compare/index.html",
    "coverage.csv",
    "overview.csv",
}


def run_git(folder, environment, *arguments):
    return subprocess.check_output(
        ["git", "-C", str(folder), *arguments], env=environment, text=True
    ).strip()


def publish(build, token, username):
    with TemporaryDirectory(prefix="mtseb-publish-") as directory:
        root = Path(directory)
        askpass = root / "askpass"
        askpass.write_text(
            '#!/bin/sh\ncase "$1" in\n'
            "  *Username*) printf '%s\\n' \"$MTSEB_HF_USER\" ;;\n"
            "  *Password*) printf '%s\\n' \"$MTSEB_HF_SECRET\" ;;\n"
            "  *) exit 1 ;;\nesac\n",
            encoding="utf-8",
        )
        askpass.chmod(0o700)
        environment = {
            **os.environ,
            "LC_ALL": "C",
            "GIT_ASKPASS": str(askpass),
            "GIT_TERMINAL_PROMPT": "0",
            "GIT_LFS_SKIP_SMUDGE": "1",
            "MTSEB_HF_USER": username,
            "MTSEB_HF_SECRET": token,
        }
        run_git(
            root,
            environment,
            "-c",
            "credential.helper=",
            "clone",
            "--depth=1",
            "--branch",
            "main",
            REMOTE,
            "space",
        )
        checkout = root / "space"
        shutil.copytree(build, checkout, dirs_exist_ok=True)
        run_git(checkout, environment, "add", "--all")
        if run_git(checkout, environment, "status", "--porcelain"):
            run_git(
                checkout,
                environment,
                "-c",
                "user.name=MTSEB",
                "-c",
                "user.email=deploy@mtseb.invalid",
                "commit",
                "-m",
                "Deploy MTSEB leaderboard",
            )
            run_git(
                checkout,
                environment,
                "-c",
                "credential.helper=",
                "push",
                "origin",
                "HEAD:main",
            )
        return run_git(checkout, environment, "rev-parse", "HEAD")


def deploy():
    folder = Path(__file__).resolve().parent / "out"
    assets = {
        path.relative_to(folder).as_posix()
        for path in folder.rglob("*")
        if path.is_file()
    }
    if not REQUIRED_FILES <= assets or not (folder / "_next/static").is_dir():
        raise SystemExit("Run npm run build before publishing.")
    if any(path.startswith(".git") for path in assets):
        raise SystemExit("Unexpected Git metadata in the static export.")
    token = get_token()
    if token is None:
        raise SystemExit("Sign in to Hugging Face before publishing.")
    api = HfApi(token=token)
    if api.space_info(REPO_ID).private:
        raise SystemExit(
            "The leaderboard Space is private. Review visibility before publishing."
        )
    commit = publish(folder, token, api.whoami()["name"])
    updated = api.space_info(REPO_ID, revision=commit)
    files = set(api.list_repo_files(REPO_ID, repo_type="space", revision=commit))
    if updated.private or not assets <= files:
        raise SystemExit("Could not verify the published static export.")
    print(f"Verified public Space and commit {commit}\n{REMOTE}")


if __name__ == "__main__":
    deploy()
