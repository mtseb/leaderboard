import Catalog from "../../components/catalog";
import { PageIntro } from "../../components/primitives";
import { tasks, taskModels } from "../../lib/data";
import { slug } from "../../lib/metrics";

export const metadata = { title: "Tasks" };
export default function Tasks() {
  const entries = tasks.map(task => ({ ...task, id: slug(task.name), count: taskModels(task).length }));
  return <>
    <PageIntro label="TASK CATALOG" title="Evaluation tasks">Find a task by domain, signal, channel count or sequence length. Open a result table to inspect model scores and training overlap.</PageIntro>
    <Catalog kind="tasks" entries={entries} />
  </>;
}
