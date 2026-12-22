import Catalog from "@/components/catalog";
import { PageIntro } from "@/components/primitives";
import { suites, complete } from "@/lib/data";
import { metrics } from "@/lib/metrics";

export const metadata = { title: "Benchmarks" };
export default function Benchmarks() {
  const entries = suites.map(suite => {
    const values = key => [...new Set(suite.tasks.map(task => task[key]))];
    const types = values("type");
    return {
      id: suite.id, name: suite.title, description: metrics[suite.title]?.[1] || suite.description,
      taskCount: suite.tasks.length, count: complete.length, domains: values("domain").length,
      type: types.length === 1 ? types[0] : null, types, typeCount: types.length,
      combinations: suite.tasks.map(({ type, domain, channels }) => ({ types: type, domain, channels })),
      domain: values("domain"), channels: values("channels"),
    };
  });
  return <>
    <PageIntro title="All benchmarks">Open MTSEB v1 for the full rankings or explore a single task type. Rankings include models with a complete run.</PageIntro>
    <Catalog kind="benchmarks" entries={entries}/>
  </>;
}
