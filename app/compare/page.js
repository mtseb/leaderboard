import Compare from "../../components/compare";
import { PageIntro } from "../../components/primitives";
import { models, tasks, types } from "../../lib/data";

export const metadata = { title: "Compare" };
export default function Comparison() {
  return <>
    <PageIntro label="MODEL COMPARISON" title="Compare models">Set models side by side across task types or inspect a specific evaluation.</PageIntro>
    <Compare models={models.map(({ name, family, dimensions, context, scores }) => ({ name, family, dimensions, context, scores }))} tasks={tasks} types={types} />
  </>;
}
