import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { complete, evaluations, models, suites, tasks, types } from "../lib/data";
import { number, metrics, summary } from "../lib/metrics";
import { ModelLink, PageIntro, Score, Stats } from "../components/primitives";

export default function Home() {
  const featured = suites.slice(1).map(suite => {
    const ranked = complete.map(model => ({ model, cell: summary(model, suite.tasks) }))
      .filter(entry => entry.cell.value !== null)
      .sort((left, right) => right.cell.value - left.cell.value);
    return { ...suite, top: ranked[0] };
  });
  const domains = new Set(tasks.map(task => task.domain)).size;
  return <>
    <PageIntro label="MTSEB V1" title="Benchmark overview" aside={
      <Button asChild><Link href="/benchmarks/v1/">Open rankings ↗</Link></Button>
    }>
      Explore time series embedding results by model, task type and dataset.
    </PageIntro>
    <div className="detail-panel overview-stats">
      <Stats items={[
        ["Complete models", number(complete.length)], ["Evaluation tasks", number(tasks.length)],
        ["Recorded scores", number(evaluations)], ["Dataset domains", number(domains)],
      ]} />
    </div>
    <section className="section">
      <div className="section-head"><div><div className="eyebrow">PERFORMANCE</div><h2>Explore by task type</h2></div><Link href="/benchmarks/">All benchmarks →</Link></div>
      <div className="feature-grid">{featured.map(({ id, title, tasks: group, top }) =>
        <Card className="feature" key={id}>
          <div className="feature-top"><Badge variant="secondary" className="pill">{group.length} tasks</Badge></div>
          <Link className="feature-link" href={"/benchmarks/" + id + "/"}><h3>{title}</h3><span>↗</span></Link>
          <p>{metrics[title]?.[1]}</p>
          <div className="feature-score">
            <div><small>LEADING FULL RUN</small>{top ? <ModelLink name={top.model.name}/> : "—"}</div>
            {top && <div><small>{metrics[title]?.[0]}</small><Score cell={top.cell}/></div>}
          </div>
        </Card>
      )}</div>
    </section>
    <section className="section explore-links">
      <Link href="/models/"><span className="eyebrow">MODEL CATALOG</span><h2>{models.length} registered models <span>↗</span></h2><p>Inspect architectures, embedding dimensions and result coverage.</p></Link>
      <Link href="/tasks/"><span className="eyebrow">TASK CATALOG</span><h2>{tasks.length} tasks · {domains} domains <span>↗</span></h2><p>Explore {types.length} task types by domain, signal, channel count and length.</p></Link>
    </section>
  </>;
}
