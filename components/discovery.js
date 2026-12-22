"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Shuffle } from "lucide-react";
import { Card } from "./ui/card";
import { IconButton } from "./controls";
import { SectionHead } from "./primitives";

export default function Discovery({ title, subtitle, href, groups, tone }) {
  const [start, setStart] = useState(0);
  const ordered = groups.slice(start).concat(groups.slice(0, start));
  return <Card className="discovery" data-tone={tone}>
    <SectionHead title={title} count={groups.length}>
      <Link href={href}>Show all <ArrowRight size={14}/></Link>
    </SectionHead>
    <div className="discovery-sub">
      <p>{subtitle}</p>
      {groups.length > 2 && <IconButton label={"Show other " + title.toLowerCase()} icon={Shuffle}
        onClick={() => setStart((start + 2) % groups.length)}/>}
    </div>
    <div className="samples">{ordered.slice(0, 2).map(group =>
      <Link key={group.title} href={group.href}>
        <h3>{group.title}</h3><p>{group.text}</p><strong>{group.summary}</strong>
      </Link>)}</div>
    <div className="eyebrow">Also in {title}</div>
    <div className="actions">{ordered.slice(2).map(group => <Link className="chip" href={group.href} key={group.title}>{group.title}</Link>)}</div>
  </Card>;
}
