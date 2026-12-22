import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { complete, evaluations, models, suites, tasks } from "@/lib/data";
import { formatScore, metrics, number, summary } from "@/lib/metrics";
import { EntityCard, ModelLink, PageIntro, Tag } from "@/components/primitives";
import { countLabel } from "@/lib/explore";
import Discovery from "@/components/discovery";

function Featured({ suite }) {
  const leaders = complete.map(model => ({ name: model.name, ...summary(model, suite.tasks) }))
    .filter(row => row.value != null)
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name)).slice(0, 4);
  return <EntityCard title={suite.title} href={"/benchmarks/" + suite.id + "/"} tone={suite.title}
    badge={<Tag tone={suite.title}>v1</Tag>} description={complete.length + " models · " + suite.tasks.length + " tasks"}>
    <div className="leader-row eyebrow"><span>Top models</span><span>{metrics[suite.title][0]}</span></div>
    {leaders.map(row => <div className="leader-row" key={row.name}>
      <ModelLink name={row.name}/><span title={row.count + " eligible tasks"}>{formatScore(row.value)}</span>
    </div>)}
  </EntityCard>;
}

function domainGroups() {
  return [...new Set(tasks.map(task => task.domain))].map(title => {
    const group = tasks.filter(task => task.domain === title);
    return { title, href: "/tasks/?domain=" + encodeURIComponent(title),
      text: [...new Set(group.map(task => task.signal))].join(" · "),
      summary: countLabel(group.length, "task") + " · " + countLabel(new Set(group.map(task => task.dataset)).size, "dataset"),
      count: group.length };
  }).sort((a, b) => b.count - a.count);
}

export default function Home() {
  const categories = suites.slice(1);
  const groups = categories.slice(3).concat(categories.slice(0, 3)).map(suite => ({
    title: suite.title, href: "/benchmarks/" + suite.id + "/", text: metrics[suite.title][1],
    summary: suite.tasks.length + " tasks · " + metrics[suite.title][0],
  }));
  return <>
    <PageIntro title="Benchmark Overview" aside={<Link href="/benchmarks/">See all benchmarks <ArrowRight size={15}/></Link>}/>
    <div className="section-head featured-title">
      <Tag tone="Complete">Featured</Tag>
      <Link href="/benchmarks/v1/">MTSEB v1 rankings <ArrowRight size={14}/></Link>
    </div>
    <div className="feature-grid">{categories.slice(0, 3).map(suite => <Featured key={suite.id} suite={suite}/>)}</div>
    <div className="explore-grid">
      <Discovery title="Task types" subtitle="Rankings by evaluation metric" href="/benchmarks/" groups={groups} tone="Signal"/>
      <Discovery title="Domains" subtitle="Time series grouped by application" href="/tasks/" groups={domainGroups()} tone="Clustering"/>
    </div>
    <div className="overview-links">
      <Link href="/models/">{models.length} registered models <ArrowRight size={14}/></Link>
      <Link href="/tasks/">{tasks.length} tasks <ArrowRight size={14}/></Link>
      <Link href="/benchmarks/v1/">{number(evaluations)} archived scores <ArrowRight size={14}/></Link>
    </div>
  </>;
}
