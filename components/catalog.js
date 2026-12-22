"use client";

import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

import { useState } from "react";
import Link from "next/link";
import { metrics, number, slug } from "../lib/metrics";
import { Empty, Stats } from "./primitives";

const pageSize = 24;
const fields = {
  benchmarks: [],
  models: [["family", "Family"], ["status", "Coverage"]],
  tasks: [["type", "Task type"], ["domain", "Domain"], ["signal", "Signal"], ["channels", "Channels"], ["lengthBin", "Length"]],
};

function fieldOptions(entries, key) {
  return [...new Set(entries.map(entry => entry[key]).filter(Boolean))].sort();
}

function CatalogCard({ kind, entry }) {
  const stats = kind === "models"
    ? [["Evaluations", entry.count], ["Dimensions", number(entry.dimensions)], ["Context", number(entry.context)]]
    : kind === "tasks"
      ? [["Models", entry.count], ["Length", number(entry.length)], ["Metric", metrics[entry.type]?.[0]]]
      : [["Tasks", entry.taskCount], ["Models", entry.count], ["Domains", entry.domains]];
  const chip = kind === "models" ? entry.family : kind === "tasks" ? entry.type : "MTSEB v1";
  return <Card className="catalog-card">
    <div className="catalog-tag"><Badge variant="secondary" className="pill">{chip}</Badge>{kind === "models" && <span className={"status " + entry.status.toLowerCase()}>{entry.status}</span>}</div>
    <Link className="card-link" prefetch={false} href={"/" + kind + "/" + entry.id + "/"}><h2>{entry.name}</h2><span aria-hidden="true">↗</span></Link>
    {entry.description && <p>{entry.description}</p>}
    <Stats items={stats} />
    {kind === "tasks" && <div className="tags"><span>{entry.domain}</span><span>{entry.signal}</span><span>{entry.channels}</span></div>}
    {kind === "models" && <Link className="text-link" href={"/compare/?models=" + encodeURIComponent(entry.name)}>Add to comparison →</Link>}
  </Card>;
}

export default function Catalog({ kind, entries }) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState("coverage");
  const [mode, setMode] = useState("cards");
  const [visible, setVisible] = useState(pageSize);
  const controls = fields[kind];
  const search = query.trim().toLowerCase();
  const matches = entries.filter(entry => (!search || [entry.name, entry.family, entry.dataset, entry.description]
    .some(value => value?.toLowerCase().includes(search))) &&
    controls.every(([key]) => !filters[key] || entry[key] === filters[key]));
  if (sort === "coverage") matches.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  else matches.sort((a, b) => a.name.localeCompare(b.name));
  const page = matches.slice(0, visible);

  return <>
    <div className="catalog-toolbar">
      <Input type="search" aria-label={"Search " + kind} placeholder={"Search " + kind + "…"} value={query}
        onChange={event => { setQuery(event.target.value); setVisible(pageSize); }} />
      <div className="toolbar-controls">
        <label>Sort <NativeSelect value={sort} onChange={event => { setSort(event.target.value); setVisible(pageSize); }}>
          <option value="coverage">{kind === "models" ? "Evaluations" : "Model count"}</option><option value="name">Name</option>
        </NativeSelect></label>
        <div className="segmented" aria-label="Layout">
          <Button type="button" aria-pressed={mode === "cards"} onClick={() => setMode("cards")}>Cards</Button>
          <Button type="button" aria-pressed={mode === "table"} onClick={() => setMode("table")}>Table</Button>
        </div>
      </div>
    </div>
    {controls.length > 0 && <div className="filter-bar">
      {controls.map(([key, label]) => <label key={key}>{label}
        <NativeSelect value={filters[key] || ""} onChange={event => { setFilters({ ...filters, [key]: event.target.value }); setVisible(pageSize); }}>
          <option value="">All</option>{fieldOptions(entries, key).map(value => <option key={value}>{value}</option>)}
        </NativeSelect>
      </label>)}
      {(search || Object.values(filters).some(Boolean)) && <Button type="button" className="quiet" onClick={() => { setFilters({}); setQuery(""); setVisible(pageSize); }}>Clear filters</Button>}
    </div>}
    <p className="count" role="status">Showing {page.length} of {matches.length} {kind}</p>
    {page.length === 0 ? <Empty /> : mode === "cards"
      ? <div className="catalog-grid">{page.map(entry => <CatalogCard key={entry.id} {...{ kind, entry }} />)}</div>
      : <div className="table-wrap" tabIndex={0} role="region" aria-label={kind}>
        <Table><TableHeader><TableRow><TableHead scope="col">Name</TableHead><TableHead scope="col">{kind === "models" ? "Family" : "Task type"}</TableHead><TableHead scope="col">{kind === "models" ? "Evaluations" : "Models"}</TableHead><TableHead scope="col">Detail</TableHead></TableRow></TableHeader>
          <TableBody>{page.map(entry => <TableRow key={entry.id}>
            <TableHead scope="row"><Link prefetch={false} href={"/" + kind + "/" + slug(entry.id) + "/"}>{entry.name}</Link></TableHead>
            <TableCell>{entry.family || entry.type || "Time series"}</TableCell><TableCell>{entry.count}</TableCell><TableCell>{entry.status || entry.domain || (entry.taskCount + " tasks")}</TableCell>
          </TableRow>)}</TableBody>
        </Table>
      </div>}
    {visible < matches.length && <Button className="more" onClick={() => setVisible(visible + pageSize)}>Show more {kind}</Button>}
  </>;
}
