"""Publish the MTSEB leaderboard as a Hugging Face Static Space."""

from pathlib import Path

from huggingface_hub import HfApi, get_token

REPO_ID = "MTSEB/leaderboard"
SPACE_FILES = ["README.md", "index.html"]


def deploy() -> None:
    folder = Path(__file__).resolve().parent / "dist"
    if not all((folder / name).is_file() for name in SPACE_FILES):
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
        allow_patterns=SPACE_FILES,
        commit_message="Deploy MTSEB leaderboard",
        parent_commit=space.sha,
    )
    updated = api.space_info(REPO_ID)
    files = set(api.list_repo_files(REPO_ID, repo_type="space", revision=commit.oid))
    if updated.private or not set(SPACE_FILES) <= files:
        raise SystemExit("Could not verify public visibility and the published files.")
    print(f"Verified public Space and commit {commit.oid}")
    print(f"https://huggingface.co/spaces/{REPO_ID}")


if __name__ == "__main__":
    deploy()
