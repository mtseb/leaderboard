import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { complete, evaluations, models, suites, tasks, types } from "../lib/data";
import { number, metrics, summary } from "../lib/metrics";
import { ModelLink, Score } from "../components/primitives";

export default function Home() {
  const featured = suites.slice(1).map(suite => {
    const ranked = complete.map(model => ({ model, cell: summary(model, suite.tasks) }))
      .filter(entry => entry.cell.value !== null)
      .sort((left, right) => right.cell.value - left.cell.value);
    return { ...suite, top: ranked[0] };
  });
  const domains = new Set(tasks.map(task => task.domain)).size;
  return <>
    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow"><span className="dot"/> MTSEB / V1</div>
        <h1>Time series<br/>embeddings<span>.</span></h1>
        <p>A benchmark for what a time series model can represent. Follow the results from model to task, and compare scores on shared evaluations.</p>
        <div className="actions">
          <Button asChild className="button primary"><Link href="/benchmarks/v1/">Explore the leaderboard <span>↗</span></Link></Button>
          <Button asChild variant="outline" className="button quiet"><Link href="/compare/">Compare models <span>→</span></Link></Button>
        </div>
      </div>
      <aside className="hero-data" aria-label="Benchmark snapshot">
        <div className="hero-window"><span>SERIES LENGTHS</span><span>52 TASKS SHOWN</span></div>
        <div className="signal-bars" aria-hidden="true">
          {tasks.filter((_, index) => index % 3 === 0).slice(0, 52).map(task =>
            <i key={task.name} style={{ "--height": (Math.log2(task.length + 1) * 4) + "%" }} />
          )}
        </div>
        <div className="hero-stats">
          <div><strong>{complete.length}</strong><span>complete models</span></div>
          <div><strong>{number(tasks.length)}</strong><span>evaluation tasks</span></div>
          <div><strong>{number(evaluations)}</strong><span>recorded scores</span></div>
        </div>
      </aside>
    </section>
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
