import Catalog from "../../components/catalog";
import { PageIntro } from "../../components/primitives";
import { suites, complete } from "../../lib/data";

export const metadata = { title: "Benchmarks" };
export default function Benchmarks() {
  const entries = suites.map(suite => ({
    id: suite.id, name: suite.title, description: suite.description, taskCount: suite.tasks.length,
    count: complete.length, domains: new Set(suite.tasks.map(task => task.domain)).size,
  }));
  return <>
    <PageIntro label="BENCHMARKS" title="Evaluation suites">Explore the complete MTSEB v1 suite or one task type at a time.</PageIntro>
    <Catalog kind="benchmarks" entries={entries} />
  </>;
}
