import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import Link from "next/link";
import { notFound } from "next/navigation";
import { models, tasks, types } from "../../../lib/data";
import { coverage, formatScore, known, metrics, number, slug, summary } from "../../../lib/metrics";
import { Empty, PageIntro, Score, Stats, TaskLink } from "../../../components/primitives";

export function generateStaticParams() {
  return models.map(model => ({ slug: slug(model.name) }));
}
export async function generateMetadata({ params }) {
  const route = await params;
  return { title: models.find(model => slug(model.name) === route.slug)?.name || "Model" };
}
export default async function Model({ params }) {
  const route = await params;
  const model = models.find(entry => slug(entry.name) === route.slug);
  if (!model) notFound();
  const done = coverage(model);
  const external = model.hub ? "https://huggingface.co/" + model.hub : null;
  return <>
    <Link className="back" href="/models/">← All models</Link>
    <PageIntro label={model.family} title={model.name}
      aside={<Link className="button primary" href={"/compare/?models=" + encodeURIComponent(model.name)}>Compare model →</Link>}>
      {done} of {tasks.length} archived evaluations · {done === tasks.length ? "Complete" : done ? "Partial" : "Pending"}
    </PageIntro>
    <div className="detail-panel">
      <Stats items={[
        ["Embedding dimensions", number(model.dimensions)], ["Context length", number(model.context)],
        ["Parameters", number(model.parameters)], ["License", known(model.license)], ["Released", known(model.release)],
        ["Training disclosure", model.disclosedTraining ? "Disclosed" : "Unreported"],
      ]}/>
      <p>{model.trainingNote}</p>
      <div className="actions">{external && <a href={external}>Model weights ↗</a>}
        <span>Revision <code>{model.revision.slice(0, 12)}</code></span></div>
    </div>
    {done === 0 ? <Empty>No archived scores for this model.</Empty> : <>
      <h2 className="table-heading">Performance by task type</h2>
      <div className="measure-grid">{types.map(type => <div key={type}>
        <span>{type} · {metrics[type]?.[0]}</span><strong><Score cell={summary(model, tasks.filter(task => task.type === type))}/></strong>
      </div>)}</div>
      <h2 className="table-heading">Individual scores</h2>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Individual task scores">
        <Table><TableHeader><TableRow><TableHead scope="col">Task</TableHead><TableHead scope="col">Type</TableHead><TableHead scope="col">Score</TableHead><TableHead scope="col">Overlap</TableHead><TableHead scope="col">Provenance</TableHead></TableRow></TableHeader>
          <TableBody>{tasks.filter(task => model.scores[task.name]).map(task => {
            const [value, overlap, modified] = model.scores[task.name];
            return <TableRow key={task.name}><TableHead scope="row"><TaskLink name={task.name}/></TableHead>
              <TableCell>{task.type}</TableCell><TableCell>{formatScore(value)}</TableCell><TableCell><span className={"status " + overlap}>{overlap}</span></TableCell><TableCell>{modified ? "Modified code" : "Recorded commit"}</TableCell></TableRow>;
          })}</TableBody>
        </Table>
      </div>
    </>}
  </>;
}
