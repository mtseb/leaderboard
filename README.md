# MTSEB Leaderboard

A Next.js static site for the Massive Time Series Embedding Benchmark. Its shadcn/ui
components live in components/ui. The app has a benchmark catalog, model and task
details, per-metric rankings, and shareable comparisons. Comparisons use only the
eligible tasks shared by every selected model.

The benchmark lives in [mtseb/mtseb](https://github.com/mtseb/mtseb), and the archived
scores live in [mtseb/results](https://github.com/mtseb/results). The export is hosted
in the [MTSEB Leaderboard Space](https://huggingface.co/spaces/MTSEB/leaderboard).

## Develop and build

Check out the benchmark and results alongside this repository. Use Node.js 22 or newer.

```sh
uv run --project ../mtseb python build.py --results ../results
npm ci
npm run dev
```

Use npm test for score logic tests and npm run build to generate the deployable out/
directory with the static routes, assets and CSVs. The snapshot generator validates
scores against model and dataset revisions and records both source commits.

## Publish

GitHub Actions builds the revisions pinned in sources.env. Push to main or run the
workflow manually. Configure the repository Actions secret HF_TOKEN with a token
scoped to write to the existing MTSEB/leaderboard Space. Pull requests build without
deployment access.

To deploy manually, build the site, install requirements-deploy.txt in a local
environment and run python deploy.py with an authenticated Hugging Face account.
