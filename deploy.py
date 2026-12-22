"""Publish the MTSEB leaderboard as a Hugging Face Static Space."""

from pathlib import Path

from huggingface_hub import HfApi, get_token

REPO_ID = "MTSEB/leaderboard"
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


def deploy() -> None:
    folder = Path(__file__).resolve().parent / "out"
    if not all((folder / name).is_file() for name in REQUIRED_FILES):
        raise SystemExit("The Static Space files are missing.")
    token = get_token()
    if token is None:
        raise SystemExit("Sign in to Hugging Face on this computer before publishing.")

    api = HfApi(token=token)
    api.whoami()
    space = api.space_info(REPO_ID)
    if space.private:
        raise SystemExit(
            "The leaderboard Space is private. Review its visibility before publishing."
        )

    commit = api.upload_folder(
        repo_id=REPO_ID,
        repo_type="space",
        folder_path=folder,
        commit_message="Deploy MTSEB leaderboard",
        parent_commit=space.sha,
    )
    updated = api.space_info(REPO_ID)
    files = set(api.list_repo_files(REPO_ID, repo_type="space", revision=commit.oid))
    if updated.private or not REQUIRED_FILES <= files:
        raise SystemExit("Could not verify public visibility and the published files.")
    assets = {
        path.relative_to(folder).as_posix()
        for path in (folder / "_next").rglob("*")
        if path.is_file()
    }
    if not assets or not assets <= files:
        raise SystemExit("Could not verify the published Next.js assets.")
    print(f"Verified public Space and commit {commit.oid}")
    print(f"https://huggingface.co/spaces/{REPO_ID}")


if __name__ == "__main__":
    deploy()
