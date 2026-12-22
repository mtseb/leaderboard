import { statusFor } from "@/lib/explore";
import Results from "@/components/results";
import Link from "next/link";
import { notFound } from "next/navigation";
import { models, tasks, types } from "../../../lib/data";
import { coverage, known, metrics, number, slug, summary } from "../../../lib/metrics";
import { Empty, PageIntro, Score, Stats } from "../../../components/primitives";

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
      aside={done > 0 && <Link className="button primary" href={"/compare/?models=" + encodeURIComponent(model.name)}>Compare model →</Link>}>
      {done} of {tasks.length} archived evaluations · {statusFor(done, tasks.length)}
    </PageIntro>
    <div className="detail-panel">
      <Stats items={[
        ["Embedding dimensions", number(model.dimensions)], ["Context length", number(model.context)],
        ["Parameters", number(model.parameters)], ["License", known(model.license)], ["Released", known(model.release)],
        ["Training disclosure", model.disclosedTraining ? "Disclosed" : "Unreported"],
      ]}/>
      <p>{model.trainingNote}</p>
      <div className="actions">{external && <a target="_blank" rel="noopener noreferrer" href={external}>Model weights ↗</a>}
        <span>Revision <code>{model.revision.slice(0, 12)}</code></span></div>
    </div>
    {done === 0 ? <Empty>No archived scores for this model.</Empty> : <>
      <h2 className="table-heading">Performance by task type</h2>
      <div className="measure-grid">{types.map(type => <div key={type}>
        <span>{type} · {metrics[type]?.[0]}</span><strong><Score cell={summary(model, tasks.filter(task => task.type === type))}/></strong>
      </div>)}</div>
      <h2 className="table-heading">Individual scores</h2>
      <Results rows={tasks.filter(task => model.scores[task.name]).map(task => {
        const [value, overlap, modified] = model.scores[task.name];
        return { name: task.name, group: task.type, value, overlap, modified };
      })}/>
    </>}
  </>;
}
