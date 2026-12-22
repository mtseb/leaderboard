import { test } from "node:test";
import assert from "node:assert/strict";
import { matchesFilters, optionsFor, readFilters, selectedNames, sortControls, sortedRows, statusFor } from "../lib/explore.js";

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
