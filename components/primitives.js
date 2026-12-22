import { Fragment } from "react";
import Link from "next/link";
import { Badge } from "./ui/badge";
import { Card } from "./ui/card";
import { formatScore, number, slug } from "../lib/metrics";

export function BreakableName({ name }) {
  return name.split(/(?<=[a-z0-9_])(?=[A-Z])/).map((part, i) =>
    <Fragment key={i}>{i > 0 && <wbr/>}{part}</Fragment>);
}

export function PageIntro({ label, title, children, aside }) {
  return <div className="page-intro">
    <div>{label && <div className="eyebrow">{label}</div>}<h1><BreakableName name={title}/></h1>{children && <p>{children}</p>}</div>
    {aside}
  </div>;
}

export function SectionHead({ title, count, children }) {
  return <div className="section-head"><h2>{title} {count != null && <small>{count}</small>}</h2>{children}</div>;
}

export function ModelLink({ name }) {
  return <Link prefetch={false} href={"/models/" + slug(name) + "/"}><BreakableName name={name}/></Link>;
}

export function TaskLink({ name }) {
  return <Link prefetch={false} href={"/tasks/" + slug(name) + "/"}><BreakableName name={name}/></Link>;
}

export function Score({ cell }) {
  return <span className="score">{formatScore(cell.value)}{cell.count > 0 && <small title="Eligible tasks">n={number(cell.count)}</small>}</span>;
}

export function Stats({ items }) {
  return <dl className="stats">{items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

export function Tag({ children, tone }) {
  return <Badge variant="outline" className="tag" data-tone={tone}>{children}</Badge>;
}

export function EntityCard({ title, href, tone, color, badge, description, children, footer }) {
  return <Card className="entity" data-tone={tone} style={{ "--tone": color }}>
    <div className="entity-heading">
      <h3><Link className="card-link" href={href} prefetch={false}><BreakableName name={title}/></Link></h3>{badge}
    </div>
    {description && <p>{description}</p>}
    {children}
    {footer && <div className="entity-footer">{footer}</div>}
  </Card>;
}

export function Empty({ children = "No items match your filters." }) {
  return <div className="empty" role="status">{children}</div>;
}
