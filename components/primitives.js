import Link from "next/link";
import { formatScore, number, slug } from "../lib/metrics";

export function PageIntro({ label, title, children, aside }) {
  return <div className="page-intro">
    <div><div className="eyebrow">{label}</div><h1>{title}</h1><p>{children}</p></div>
    {aside}
  </div>;
}

export function ModelLink({ name }) {
  return <Link prefetch={false} href={"/models/" + slug(name) + "/"}>{name}</Link>;
}

export function TaskLink({ name }) {
  return <Link prefetch={false} href={"/tasks/" + slug(name) + "/"}>{name}</Link>;
}

export function Score({ cell }) {
  return <span className="score">{formatScore(cell.value)}{cell.count > 0 && <small title="Eligible tasks">n={number(cell.count)}</small>}</span>;
}

export function Stats({ items }) {
  return <dl className="stats">{items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

export function Empty({ children = "No items match your filters." }) {
  return <div className="empty" role="status">{children}</div>;
}
