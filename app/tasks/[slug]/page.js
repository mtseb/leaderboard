import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import Link from "next/link";
import { notFound } from "next/navigation";
import { tasks, taskModels } from "../../../lib/data";
import { formatScore, metrics, number, slug } from "../../../lib/metrics";
import { Empty, ModelLink, PageIntro, Stats } from "../../../components/primitives";

export function generateStaticParams() {
  return tasks.map(task => ({ slug: slug(task.name) }));
}
export async function generateMetadata({ params }) {
  const route = await params;
  return { title: tasks.find(task => slug(task.name) === route.slug)?.name || "Task" };
}
export default async function Task({ params }) {
  const route = await params;
  const task = tasks.find(entry => slug(entry.name) === route.slug);
  if (!task) notFound();
  const rows = taskModels(task);
  const source = task.licenseSource?.startsWith("https://") ? task.licenseSource : null;
  return <>
    <Link className="back" href="/tasks/">← All tasks</Link>
    <PageIntro label={task.type} title={task.name}>{task.description}</PageIntro>
    <div className="detail-panel">
      <Stats items={[
        ["Domain", task.domain], ["Signal", task.signal], ["Channels", task.channels],
        ["Length", number(task.length)], ["Archive", task.archive], ["Main metric", metrics[task.type]?.[0] || "Score"],
      ]}/>
      <p>Dataset <strong>{task.dataset}</strong> · License {task.license} {source && <a href={source}>Source ↗</a>}</p>
    </div>
    <h2 className="table-heading">Model results <small>{rows.length}</small></h2>
    <p className="fine">All archived scores for this task are shown with their training overlap labels.</p>
    {rows.length ? <div className="table-wrap" tabIndex={0} role="region" aria-label="Task scores"><Table>
      <TableHeader><TableRow><TableHead scope="col">Model</TableHead><TableHead scope="col">Family</TableHead><TableHead scope="col" aria-sort="descending">{metrics[task.type]?.[0] || "Score"}</TableHead><TableHead scope="col">Overlap</TableHead><TableHead scope="col">Provenance</TableHead></TableRow></TableHeader>
      <TableBody>{rows.map(row => <TableRow key={row.name}><TableHead scope="row"><ModelLink name={row.name}/></TableHead><TableCell>{row.family}</TableCell>
        <TableCell>{formatScore(row.value)}</TableCell><TableCell><span className={"status " + row.overlap}>{row.overlap}</span></TableCell><TableCell>{row.modified ? "Modified code" : "Recorded commit"}</TableCell></TableRow>)}</TableBody>
    </Table></div> : <Empty>No archived scores for this task.</Empty>}
  </>;
}
