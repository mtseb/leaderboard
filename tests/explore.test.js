import { test } from "node:test";
import assert from "node:assert/strict";
import { applyChanges, countLabel, matchesEntry, pageSize, visibleCount, withFilters, matchesFilters, optionsFor, readFilters, selectedNames, sortControls, sortedRows, statusFor } from "../lib/explore.js";

test("filter links allow multiple values per field, ignore invalid values and intersect different fields", () => {
  const rows = [
    { type: ["A", "B"], domain: "Office" },
    { type: ["C"], domain: "Office" },
    { type: ["A"], domain: "Home" },
  ];
  const fields = optionsFor(rows, [["type", "Task type"], ["domain", "Domain"]]);
  const query = new URLSearchParams("type=B&type=C&type=bad&domain=Office&type=B");
  const filters = readFilters(query, fields);
  assert.deepEqual(filters, { type: ["B", "C"], domain: ["Office"] });
  assert.deepEqual(rows.filter(row => matchesFilters(row, filters)), rows.slice(0, 2));
});

test("scores with missing values stay last in both directions and ties sort by name", () => {
  const rows = ["D", "C", "B", "A"].map((name, i) => ({ name, score: [null, 0, -0.2, 0][i] }));
  assert.deepEqual(sortedRows(rows, "score", -1).map(row => row.name), ["A", "C", "B", "D"]);
  assert.deepEqual(sortedRows(rows, "score", 1).map(row => row.name), ["B", "A", "C", "D"]);
  assert.equal(rows[0].name, "D");
});

test("model pins preserve order and cap valid unique selections at four", () => {
  const available = ["A", "B", "C", "D", "E"].map(name => ({ name }));
  assert.deepEqual(selectedNames(["Z", "B", "B", "C", "A", "D", "E"], available), ["B", "C", "A", "D"]);
  assert.deepEqual([0, 7, 10].map(count => statusFor(count, 10)), ["Pending", "Partial", "Complete"]);
});

test("sorting round trips through a shared URL and falls back for unavailable metrics", () => {
  const params = new URLSearchParams("sort=removed");
  const update = changes => Object.entries(changes).forEach(([key, value]) => params.set(key, value));
  const read = () => sortControls(params, update, ["name", "score"], "score");
  assert.deepEqual(read().sort, { key: "score", direction: -1 });
  read().onSort("name", 1);
  assert.deepEqual(read().sort, { key: "name", direction: 1 });
});

test("one task has to meet all of the selected benchmark filters", () => {
  const suite = { combinations: [
    { domain: "Health", types: "Classification", channels: "univariate" },
    { domain: "Finance", types: "Clustering", channels: "multivariate" },
  ] };
  assert.equal(matchesEntry(suite, { types: ["Classification"], domain: ["Finance"] }), false);
  assert.equal(matchesEntry(suite, { types: ["Classification", "Clustering"], domain: ["Finance"] }), true);
});

test("filter changes reset the visible page without removing pins or sort order", () => {
  const params = new URLSearchParams("view=table&pin=raw&sort=count");
  assert.equal(visibleCount(params), pageSize);
  applyChanges(params, { limit: pageSize * 2 });
  assert.equal(visibleCount(new URLSearchParams(params.toString())), 48);
  applyChanges(params, { limit: null, domain: ["Health", "Web/IT"] });
  assert.equal(visibleCount(params), pageSize);
  assert.deepEqual(params.getAll("domain"), ["Health", "Web/IT"]);
  assert.equal(params.get("pin"), "raw");
  assert.equal(params.get("sort"), "count");
  assert.equal(params.get("view"), "table");
  assert.equal(visibleCount(new URLSearchParams("limit=-1")), pageSize);
});

test("comparison links carry model selection, task type and repeated facets", () => {
  const href = withFilters("/compare/", {
    models: "raw,catch22", type: ["Regression"], domain: ["Human activity", "Energy"], channels: [],
  });
  const params = new URL(href, "https://example.org").searchParams;
  assert.equal(params.get("models"), "raw,catch22");
  assert.equal(params.get("type"), "Regression");
  assert.deepEqual(params.getAll("domain"), ["Human activity", "Energy"]);
  assert.equal(params.has("channels"), false);
  assert.equal(countLabel(1, "task"), "1 task");
});
