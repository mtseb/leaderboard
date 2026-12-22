import Compare from "@/components/compare";
import { PageIntro } from "@/components/primitives";
import { models, modelEntry, tasks, types } from "@/lib/data";

export const metadata = { title: "Compare" };
export default function Comparison() {
  const available = models.map(model => ({ ...modelEntry(model), scores: model.scores })).filter(model => model.count);
  return <>
    <PageIntro title="Compare models">Compare up to four models on shared tasks. Copy the link to share your selection.</PageIntro>
    <Compare models={available} tasks={tasks} types={types}/>
  </>;
}
