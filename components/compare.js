"use client";

import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { Card } from "@/components/ui/card";

import { useEffect, useState } from "react";
import { compareOnSharedTasks, coverage, formatScore, metrics, number } from "../lib/metrics";
import { Empty, ModelLink, Stats, TaskLink } from "./primitives";

const colors = ["var(--series-one)", "var(--series-two)", "var(--series-three)", "var(--series-four)"];

export default function Compare({ models, tasks, types }) {
  const available = models.filter(model => coverage(model) > 0);
  const [selected, setSelected] = useState([]);
  const [domain, setDomain] = useState("");
  const [taskName, setTaskName] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const url = new URL(window.location.href);
    const requested = url.searchParams.get("models")?.split(",") || [];
    setSelected([...new Set(requested)].filter(name => available.some(model => model.name === name)).slice(0, 4));
    const requestedDomain = url.searchParams.get("domain");
    if (tasks.some(task => task.domain === requestedDomain)) setDomain(requestedDomain);
    const requestedTask = url.searchParams.get("task");
    if (tasks.some(task => task.name === requestedTask)) setTaskName(requestedTask);
  // Load the shared view once on mount.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const chosen = selected.map(name => available.find(model => model.name === name)).filter(Boolean);
  const relevant = domain ? tasks.filter(task => task.domain === domain) : tasks;
  const domains = [...new Set(tasks.map(task => task.domain))].sort();
  const comparisons = chosen.length > 0 ? types.map(type => {
    const group = relevant.filter(task => task.type === type);
    return { type, ...compareOnSharedTasks(chosen, group) };
  }) : [];
  const activeTask = relevant.find(task => task.name === taskName);

  function update(next, nextDomain, nextTask) {
    const url = new URL(window.location.href);
    for (const [key, value] of [["models", next.join(",")], ["domain", nextDomain], ["task", nextTask]]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(null, "", url);
    setSelected(next);
    setDomain(nextDomain);
    setTaskName(nextTask);
    setNotice("");
  }
  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNotice("Link copied.");
    } catch {
      setNotice("Copy the address from your browser to share this view.");
    }
  }
  return <>
    <div className="catalog-toolbar">
      <label className="picker">Add model
        <NativeSelect aria-label="Add comparison model" value="" disabled={chosen.length >= 4}
          onChange={event => { if (event.target.value) update([...selected, event.target.value], domain, taskName); }}>
          <option value="">{chosen.length >= 4 ? "Four models selected" : "Choose a model…"}</option>
          {available.filter(model => !selected.includes(model.name)).map(model => <option key={model.name}>{model.name}</option>)}
        </NativeSelect>
      </label>
      <div className="toolbar-controls">
        <Button disabled={!chosen.length} onClick={() => update([], "", "")}>Clear</Button>
        <Button disabled={!chosen.length} onClick={share}>Copy link</Button>
      </div>
    </div>
    {notice && <p role="status" className="fine">{notice}</p>}
    {chosen.length === 0 ? <Empty>Choose up to four models with archived scores to start a comparison.</Empty> : <>
      <div className="compare-cards">{chosen.map((model, index) => <Card className="catalog-card" key={model.name} style={{ "--model-color": colors[index] }}>
        <div className="catalog-tag"><span className="series-label">{model.family}</span>
          <Button variant="ghost" className="quiet" aria-label={"Remove " + model.name} onClick={() => update(selected.filter(name => name !== model.name), domain, taskName)}>×</Button>
        </div>
        <h2><ModelLink name={model.name}/></h2>
        <Stats items={[["Dimensions", number(model.dimensions)], ["Context", number(model.context)], ["Results", coverage(model) + "/" + tasks.length]]}/>
      </Card>)}</div>
      <div className="section-head table-heading">
        <div><div className="eyebrow">SHARED TASKS</div><h2>Results by metric</h2></div>
        <label>Domain <NativeSelect value={domain} onChange={event => update(selected, event.target.value, "")}>
          <option value="">All domains</option>{domains.map(value => <option key={value}>{value}</option>)}
        </NativeSelect></label>
      </div>
      <p className="fine">Each row uses the same tasks for every selected model. Tasks marked seen for any selected model are excluded. Unknown overlap remains eligible.</p>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Shared task comparison">
        <Table className="compare-table">
          <TableHeader><TableRow><TableHead scope="col">Task type</TableHead><TableHead scope="col">Shared</TableHead>
            {chosen.map((model, index) => <TableHead scope="col" key={model.name} style={{ "--model-color": colors[index] }}><span className="series-label">{model.name}</span></TableHead>)}
          </TableRow></TableHeader>
          <TableBody>{comparisons.map(row => {
            const scored = row.scores.flatMap(score => score.value == null ? [] : [score.value]);
            const highest = Math.max(...scored);
            const lowest = Math.min(...scored);
            return <TableRow key={row.type}><TableHead scope="row">{row.type}<small>{metrics[row.type]?.[0]}</small></TableHead>
              <TableCell>{row.count}</TableCell>{row.scores.map((cell, index) => <TableCell key={chosen[index].name} className={cell.value === highest ? "best" : ""}>
                <span>{formatScore(cell.value)}</span>
                {cell.value != null && scored.length > 1 && highest > lowest &&
                  <span className="score-track" aria-hidden="true" style={{ "--position": (100 * (cell.value - lowest) / (highest - lowest)) + "%", "--model-color": colors[index] }} />}
              </TableCell>)}
            </TableRow>;
          })}</TableBody>
        </Table>
      </div>
      <div className="section-head table-heading"><div><div className="eyebrow">INDIVIDUAL TASK</div><h2>Inspect a score</h2></div>
        <NativeSelect aria-label="Select an individual task" value={taskName} onChange={event => update(selected, domain, event.target.value)}>
          <option value="">Select a task…</option>{relevant.map(task => <option key={task.name}>{task.name}</option>)}
        </NativeSelect>
      </div>
      {activeTask && <div className="detail-panel"><TaskLink name={taskName}/>
        <Stats items={chosen.map(model => {
          const row = model.scores[taskName];
          return [model.name, row ? formatScore(row[0]) + " · " + row[1] : "No result"];
        })}/>
      </div>}
    </>}
  </>;
}
