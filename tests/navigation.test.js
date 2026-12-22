import { test } from "node:test";
import assert from "node:assert/strict";
import { activeSection } from "../lib/navigation.js";

test("the Space entry and the prerendered home page agree before navigation", () => {
  assert.equal(activeSection("/index.html"), activeSection("/"));
  assert.equal(activeSection("/index.html"), "/");
});

test("each page selects only its top-level navigation section", () => {
  const routes = ["/", "/benchmarks/", "/models/", "/tasks/", "/compare/"];
  for (const [path, expected] of [
    ["/index.html", "/"],
    ["/tasks/", "/tasks/"],
    ["/tasks/adiacclassification/", "/tasks/"],
    ["/models/raw/index.html", "/models/"],
    ["/benchmarks/v1/", "/benchmarks/"],
    ["/compare", "/compare/"],
    ["/", "/"],
  ]) {
    assert.deepEqual(routes.filter(href => activeSection(path) === href), [expected]);
  }
});
