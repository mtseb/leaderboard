export const metrics = {
  Classification: ["Accuracy", "Separate classes from frozen embeddings."],
  Clustering: ["V-measure", "Recover groups without training labels."],
  Regression: ["R²", "Predict continuous targets from embeddings."],
  Anomaly: ["VUS-PR", "Identify unusual time windows."],
  Segmentation: ["Covering", "Localize changes in the series."],
  Retrieval: ["nDCG@10", "Retrieve related time series."],
};

export const slug = (value) => value.toLowerCase().replaceAll(/[^a-z0-9.-]+/g, "-");
export const formatScore = (value) => value == null ? "—" : value.toFixed(4);
export const number = (value) => value == null ? "—" : value.toLocaleString("en-US");
export const known = (value) => !value || value.toLowerCase() === "unknown" ? "Unreported" : value;
export const coverage = (model) => Object.keys(model.scores).length;

export function summary(model, tasks) {
  let sum = 0;
  let count = 0;
  let seen = 0;
  let unknown = 0;
  for (const task of tasks) {
    const row = model.scores[task.name];
    if (!row) continue;
    if (row[1] === "seen") {
      seen += 1;
      continue;
    }
    if (row[1] === "unknown") unknown += 1;
    sum += row[0];
    count += 1;
  }
  return { value: count ? sum / count : null, count, seen, unknown };
}

export function compareOnSharedTasks(models, tasks) {
  const common = tasks.filter(({ name }) =>
    models.every(({ scores }) => scores[name] && scores[name][1] !== "seen"));
  return { count: common.length, scores: models.map(model => summary(model, common)) };
}

export function csvFile(rows) {
  return rows.map(row => row.map(value => {
    let field = String(value ?? "");
    if (typeof value === "string" && /^[=+\-@\t\r]/.test(field)) field = "'" + field;
    return '"' + field.replaceAll('"', '""') + '"';
  }).join(",")).join("\r\n");
}
