"""Generate the Static Space and CSV tables from an MTSEB results checkout."""

import argparse
import csv
import json
import math
import subprocess
from pathlib import Path

import mtseb

ROOT = Path(__file__).resolve().parent


def write_csv(path, header, rows):
    with path.open("w", encoding="utf-8", newline="") as stream:
        writer = csv.writer(stream)
        writer.writerow(header)
        writer.writerows(rows)


def read_scores(results, model, tasks):
    folder = results / model.name / model.revision
    scores = {}
    counts = dict.fromkeys(("unseen", "unknown", "seen"), 0)
    modified = 0
    for task in tasks:
        path = folder / f"{task.name}.json"
        if not path.is_file():
            continue
        result = mtseb.read_result(path)
        expected = {
            "model_name": model.name,
            "model_revision": model.revision,
            "task_name": task.name,
            "task_type": task.type.value,
            "dataset_name": task.dataset.name,
            "dataset_revision": task.dataset.revision,
            "leakage": task.leakage(model).value,
        }
        if any(getattr(result, field) != value for field, value in expected.items()):
            raise ValueError(f"Result metadata does not match the benchmark: {path}")
        if not math.isfinite(result.main_score):
            raise ValueError(f"Result score is not finite: {path}")
        scores[task.name] = [
            result.main_score,
            result.leakage,
            int(result.is_code_modified),
        ]
        counts[result.leakage] += 1
        modified += result.is_code_modified
    return scores, counts, modified


def average(scores, tasks):
    values = [scores[task.name][0] for task in tasks if scores[task.name][1] != "seen"]
    return (sum(values) / len(values) if values else "", len(values))


def revision(folder):
    return subprocess.check_output(
        ["git", "-C", str(folder), "rev-parse", "HEAD"], text=True
    ).strip()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--results", type=Path, default=ROOT.parent / "results")
    parser.add_argument("--output", type=Path, default=ROOT / "dist")
    args = parser.parse_args()
    results_commit = revision(args.results)
    benchmark_commit = revision(Path(mtseb.__file__).resolve().parents[1])
    tasks = mtseb.get_benchmark("MTSEB(v1)").tasks
    by_type = {
        category.value: [task for task in tasks if task.type == category]
        for category in mtseb.TaskType
        if any(task.type == category for task in tasks)
    }
    coverage, overview, models = [], [], []
    for model in mtseb.read_all_models():
        scores, counts, modified = read_scores(args.results, model, tasks)
        coverage.append(
            [
                model.name,
                model.family,
                model.embed_dim,
                len(scores),
                len(tasks) - len(scores),
                *counts.values(),
                modified,
            ]
        )
        models.append(
            {
                "name": model.name,
                "family": model.family,
                "dimensions": model.embed_dim,
                "context": model.context_length,
                "parameters": model.n_parameters,
                "license": model.license,
                "release": model.release_date,
                "univariate": model.is_univariate,
                "reference": model.reference,
                "hub": model.hf_id,
                "revision": model.revision,
                "openWeights": model.open_weights,
                "disclosedTraining": model.is_training_disclosed,
                "trainingNote": model.training_note,
                "scores": scores,
                "counts": {**counts, "modified": modified},
            }
        )
        if len(scores) == len(tasks):
            means = [
                value for group in by_type.values() for value in average(scores, group)
            ]
            overview.append([model.name, *means])
    if not overview:
        raise ValueError(f"No complete runs found in {args.results}")

    payload = {
        "models": models,
        "tasks": [
            {
                "name": t.name,
                "type": t.type,
                "dataset": t.dataset.name,
                "description": t.dataset.description,
                "domain": t.dataset.domain,
                "signal": t.dataset.signal,
                "channels": t.dataset.channels,
                "lengthBin": t.dataset.length_bin,
                "length": t.dataset.length,
                "archive": t.dataset.archive,
                "license": t.dataset.license,
                "licenseSource": t.dataset.license_source,
                "revision": t.dataset.revision,
            }
            for t in tasks
        ],
        "types": list(by_type),
        "benchmarkCommit": benchmark_commit,
        "resultsCommit": results_commit,
    }
    generated = ROOT / "generated"
    generated.mkdir(exist_ok=True)
    (generated / "benchmark.json").write_text(
        json.dumps(payload, separators=(",", ":"), allow_nan=False), encoding="utf-8"
    )
    output = args.output
    output.mkdir(parents=True, exist_ok=True)
    card = (ROOT / "space/README.md").read_text(encoding="utf-8")
    card = card.replace("BENCHMARK_COMMIT", benchmark_commit).replace(
        "RESULTS_COMMIT", results_commit
    )
    (output / "README.md").write_text(card, encoding="utf-8")
    write_csv(
        output / "coverage.csv",
        [
            "Model",
            "Family",
            "Dimensions",
            "Completed",
            "Missing",
            "Unseen",
            "Unknown",
            "Seen",
            "Modified",
        ],
        coverage,
    )
    write_csv(
        output / "overview.csv",
        [
            "Model",
            *(column for category in by_type for column in (category, f"{category} n")),
        ],
        overview,
    )
    print(
        f"{len(overview)} complete models, {len(tasks)} tasks, {sum(r[3] for r in coverage)} scores"
    )


if __name__ == "__main__":
    main()
