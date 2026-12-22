# MTSEB Leaderboard

Browse time series embedding results by task type, domain, signal, channel count and series
length. Compare models using the task counts next to their scores. The coverage view includes
partial and missing runs. The score views require complete runs and exclude tasks marked seen.

The benchmark lives in [mtseb/mtseb](https://github.com/mtseb/mtseb). The archived scores live
in [mtseb/results](https://github.com/mtseb/results). The frontend is hosted in the
[MTSEB Leaderboard Space](https://huggingface.co/spaces/MTSEB/leaderboard).

## Build

With the benchmark and results checked out alongside this repository, use the benchmark's uv
environment to generate the site.

```sh
uv run --project ../mtseb python build.py --results ../results
```

Open dist/index.html in a browser. The build also writes overview and coverage CSVs.

## Publish

GitHub Actions builds the revisions pinned in [sources.env](sources.env).
Push to main or run the workflow manually to deploy. Configure the repository Actions
secret HF_TOKEN with a Hugging Face token scoped to write to the existing MTSEB/leaderboard
Space. Pull requests build the site without deployment access.

For a manual deployment from this checkout, install requirements-deploy.txt in a local
environment and run python deploy.py with an authenticated Hugging Face account.
