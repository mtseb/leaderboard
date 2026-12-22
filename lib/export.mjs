import { copyFile } from "node:fs/promises";

await Promise.all(["README.md", "overview.csv", "coverage.csv"].map(
  name => copyFile(new URL("../dist/" + name, import.meta.url), new URL("../out/" + name, import.meta.url))
));
