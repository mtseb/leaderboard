import Link from "next/link";
import { notFound } from "next/navigation";
import Rankings from "../../../components/rankings";
import { PageIntro } from "../../../components/primitives";
import { complete, suites, types } from "../../../lib/data";

export function generateStaticParams() {
  return suites.map(suite => ({ slug: suite.id }));
}
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const suite = suites.find(item => item.id === slug);
  return { title: suite?.title || "Benchmark" };
}
export default async function Benchmark({ params }) {
  const { slug } = await params;
  const suite = suites.find(item => item.id === slug);
  if (!suite) notFound();
  const activeTypes = types.filter(type => suite.tasks.some(task => task.type === type));
  return <>
    <Link className="back" href="/benchmarks/">← All benchmarks</Link>
    <PageIntro label="MODEL RANKINGS" title={suite.title}>{suite.description} Rankings use complete MTSEB v1 runs.</PageIntro>
    <Rankings models={complete.map(({ name, family, scores }) => ({ name, family, scores }))} tasks={suite.tasks} types={activeTypes} />
  </>;
}
