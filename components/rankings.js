"use client";

import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { Input } from "@/components/ui/input";

import Link from "next/link";
import { useState } from "react";
import { csvFile, metrics, number, summary } from "../lib/metrics";
import { Empty, ModelLink, Score } from "./primitives";

const axes = [["domain", "Domain"], ["signal", "Signal"], ["channels", "Channels"], ["lengthBin", "Length"]];

export default function Rankings({ models, tasks, types }) {
  const [filters, setFilters] = useState({});
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState({ key: types[0], direction: -1 });
  const [selected, setSelected] = useState([]);
  const filteredTasks = tasks.filter(task => axes.every(([axis]) => !filters[axis] || task[axis] === filters[axis]));
  const activeTypes = types.filter(type => filteredTasks.some(task => task.type === type));
  const sortKey = sort.key !== "Model" && !activeTypes.includes(sort.key) ? activeTypes[0] : sort.key;
  const rows = models.filter(model => model.name.toLowerCase().includes(query.trim().toLowerCase())).map(model => ({
    model,
    scores: Object.fromEntries(activeTypes.map(type => [type, summary(model, filteredTasks.filter(task => task.type === type))])),
  }));
  rows.sort((left, right) => {
    if (sortKey === "Model") return sort.direction * left.model.name.localeCompare(right.model.name);
    const a = left.scores[sortKey]?.value, b = right.scores[sortKey]?.value;
    if (a === b) return left.model.name.localeCompare(right.model.name);
    if (a == null) return 1;
    if (b == null) return -1;
    return (a - b) * sort.direction;
  });
  const best = Object.fromEntries(activeTypes.map(type => [type, Math.max(...rows.map(row => row.scores[type].value ?? -Infinity))]));
  function toggle(name) {
    setSelected(current => current.includes(name) ? current.filter(item => item !== name) : current.length < 4 ? [...current, name] : current);
  }
  function download() {
    const header = ["Model", "Family", ...activeTypes.flatMap(type => [type, type + " eligible tasks"])];
    const body = rows.map(({ model, scores }) => [model.name, model.family, ...activeTypes.flatMap(type => [scores[type].value, scores[type].count])]);
    const url = URL.createObjectURL(new Blob([csvFile([header, ...body])], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "mtseb-rankings.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <>
    <div className="catalog-toolbar">
      <Input type="search" aria-label="Search model rankings" placeholder="Search model rankings…" value={query} onChange={event => setQuery(event.target.value)} />
      <div className="toolbar-controls">
        {selected.length > 0 && <Link className="button primary" href={"/compare/?models=" + encodeURIComponent(selected.join(","))}>Compare {selected.length} →</Link>}
        <Button onClick={download} disabled={!rows.length || !activeTypes.length}>Export CSV</Button>
      </div>
    </div>
    <div className="filter-bar">{axes.map(([axis, label]) => <label key={axis}>{label}
      <NativeSelect value={filters[axis] || ""} onChange={event => setFilters({ ...filters, [axis]: event.target.value })}>
        <option value="">All</option>{[...new Set(tasks.map(task => task[axis]))].sort().map(value => <option key={value}>{value}</option>)}
      </NativeSelect></label>)}
      <Button variant="ghost" className="quiet" onClick={() => { setQuery(""); setFilters({}); setSelected([]); setSort({ key: types[0], direction: -1 }); }}>Reset</Button>
    </div>
    <p className="count" role="status">{number(rows.length)} complete models · {number(filteredTasks.length)} tasks</p>
    {rows.length === 0 || !activeTypes.length ? <Empty /> : <div className="table-wrap" tabIndex={0} role="region" aria-label="Model rankings">
      <Table className="rank-table"><TableHeader><TableRow>
        {["Model", ...activeTypes].map(key => <TableHead key={key} scope="col" aria-sort={sortKey === key ? sort.direction === 1 ? "ascending" : "descending" : undefined}>
          <Button className="sort" onClick={() => setSort({ key, direction: sortKey === key ? -sort.direction : key === "Model" ? 1 : -1 })}>
            {key}{key !== "Model" && <small>{metrics[key]?.[0]}</small>}{sortKey === key && <span aria-hidden="true"> {sort.direction === 1 ? "↑" : "↓"}</span>}
          </Button>
        </TableHead>)}
      </TableRow></TableHeader><TableBody>
        {rows.map(({ model, scores }) => <TableRow key={model.name}>
          <TableHead scope="row"><label><input type="checkbox" aria-label={"Compare " + model.name}
            checked={selected.includes(model.name)} disabled={selected.length >= 4 && !selected.includes(model.name)} onChange={() => toggle(model.name)}/></label>
            <div><ModelLink name={model.name}/><small>{model.family}</small></div>
          </TableHead>
          {activeTypes.map(type => <TableCell key={type} className={scores[type].value === best[type] ? "best" : ""}><Score cell={scores[type]} /></TableCell>)}
        </TableRow>)}
      </TableBody></Table>
    </div>}
    <p className="fine">Rankings are per metric. Seen tasks are excluded. Unknown training overlap is included, and eligible task counts can differ by model.</p>
  </>;
}
