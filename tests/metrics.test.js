import { test } from "node:test";
import assert from "node:assert/strict";
import { compareOnSharedTasks, csvFile, summary } from "../lib/metrics.js";

const tasks = [{ name: "x" }, { name: "y" }, { name: "z" }, { name: "missing" }];
const first = { scores: { x: [-0.5, "unknown"], y: [1, "seen"], z: [0.75, "unseen"] } };
const second = { scores: { x: [0.6, "unseen"], y: [0.6, "unseen"], missing: [0.5, "unseen"] } };

test("rankings preserve negative scores and exclude seen and missing tasks", () => {
  assert.deepEqual(summary(first, tasks), { value: 0.125, count: 2, seen: 1, unknown: 1 });
  assert.equal(summary(first, [{ name: "y" }]).value, null);
});

test("comparison uses the intersection of eligible tasks", () => {
  assert.deepEqual(compareOnSharedTasks([first, second], tasks), {
    count: 1,
    scores: [
      { value: -0.5, count: 1, seen: 0, unknown: 1 },
      { value: 0.6, count: 1, seen: 0, unknown: 0 },
    ],
  });
});

test("CSV preserves numeric negatives and avoids formula cells", () => {
  assert.equal(csvFile([[null, -0.3, "=1+2", 'a"b']]), '""\u002c"-0.3"\u002c"\'=1+2"\u002c"a""b"');
});

test("the pinned catalog has link-safe distinct route slugs", async () => {
  const { readFile } = await import("node:fs/promises");
  const { slug } = await import("../lib/metrics.js");
  const snapshot = JSON.parse(await readFile(new URL("../generated/benchmark.json", import.meta.url), "utf8"));
  for (const collection of [snapshot.models, snapshot.tasks]) {
    const routes = collection.map(entry => slug(entry.name));
    assert.equal(routes.length, new Set(routes).size);
    assert(routes.every(route => /^[a-z0-9][a-z0-9.-]*$/.test(route)));
  }
});
