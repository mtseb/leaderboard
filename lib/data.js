import snapshot from "../generated/benchmark.json";
import { statusFor } from "./explore.js";
import { coverage, slug } from "./metrics.js";

export const { models, tasks, types, benchmarkCommit, resultsCommit } = snapshot;
export function modelEntry({ name, family, dimensions, context, scores, openWeights, disclosedTraining }) {
  const count = coverage({ scores });
  return { id: slug(name), name, family, dimensions, context, openWeights, count,
    status: statusFor(count, tasks.length), training: disclosedTraining ? "Disclosed" : "Unreported" };
}
export const suites = [
  { id: "v1", title: "MTSEB v1", description: "The complete evaluation suite across all active task types.", tasks },
  ...types.map(type => ({
    id: slug(type), title: type, description: "The " + type.toLowerCase() + " subset of MTSEB v1.",
    tasks: tasks.filter(task => task.type === type),
  })),
];
export const complete = models.filter(model => coverage(model) === tasks.length);
export const evaluations = models.reduce((total, model) => total + coverage(model), 0);
export function taskModels(task) {
  return models.flatMap(model => {
    const row = model.scores[task.name];
    return row ? [{ name: model.name, family: model.family, value: row[0], overlap: row[1], modified: !!row[2] }] : [];
  }).sort((left, right) => right.value - left.value || left.name.localeCompare(right.name));
}
