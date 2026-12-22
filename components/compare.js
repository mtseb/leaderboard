"use client";

import { TableCell, TableHead, TableRow } from "./ui/table";
import { Button } from "./ui/button";
import { compareOnSharedTasks, formatScore, metrics } from "../lib/metrics";
import { matchesFilters, selectedNames, taskFields } from "../lib/explore";
import { Empty, SectionHead, Stats, TaskLink } from "./primitives";
import { RemovableChip, SelectField } from "./controls";
import { ActiveFilters, useFilters } from "./filters";
import { useViewParams } from "./view-state";
import ModelCard from "./model-card";
import { DataTable } from "./data-table";

const colors = ["var(--blue)", "var(--pink)", "var(--accent)", "var(--amber)"];
const examples = ["chronos-t5-base", "timestral-28m", "timesfm-2.5"];

function MetricPlot({ models, tasks, types }) {
  if (!tasks.length) return <Empty>No tasks match these filters. Remove a filter to see scores.</Empty>;
  return <DataTable label="Shared task comparison" className="comparison" headings={<>
    <TableHead scope="col">Task type</TableHead><TableHead scope="col">Shared</TableHead>
    <TableHead scope="col">Mean score by model</TableHead>
    {models.map((model, i) => <TableHead scope="col" key={model.name} style={{ "--tone": colors[i] }}><i className="dot"/>{model.name}</TableHead>)}
  </>}>
    {types.filter(type => tasks.some(task => task.type === type)).map(type => {
      const { count, scores } = compareOnSharedTasks(models, tasks.filter(task => task.type === type));
      const values = scores.map(score => score.value).filter(value => value != null);
      const high = Math.max(...values), low = Math.min(0, ...values);
      const max = Math.max(1, high);
      return <TableRow key={type}>
        <TableHead scope="row">{type}<small>{metrics[type][0]}</small></TableHead>
        <TableCell className="shared-count">{count}<span> shared</span></TableCell>
        <TableCell className="plot-cell">{count ? <div className="plot" aria-hidden="true">
          {scores.map((cell, i) => <div key={models[i].name}>
            <i className="dot" style={{ "--tone": colors[i], left: (cell.value - low) * 100 / (max - low) + "%" }}/>
          </div>)}
          <small>{low.toFixed(2)} – {max.toFixed(2)}</small>
        </div> : "No shared tasks"}</TableCell>
        {scores.map((cell, i) => <TableCell key={models[i].name} className={models.length > 1 && high > Math.min(...values) && cell.value === high ? "best" : ""}>
          <span className="compact-name" style={{ "--tone": colors[i] }}><i className="dot"/>{models[i].name}</span>
          {formatScore(cell.value)}
        </TableCell>)}
      </TableRow>;
    })}
  </DataTable>;
}

export default function Compare({ models, tasks, types }) {
  const [params, update] = useViewParams();
  const selected = selectedNames(params.has("models") ? params.get("models").split(",") : examples, models);
  const chosen = selected.map(name => models.find(model => model.name === name));
  const domains = [...new Set(tasks.map(task => task.domain))].sort();
  const state = useFilters(tasks, [["type", "Task type"], ...taskFields], params, changes => update({ ...changes, task: null }));
  const { domain, ...otherFilters } = state.filters;
  const relevant = tasks.filter(task => matchesFilters(task, state.filters));
  function reset() {
    const cleared = Object.fromEntries(Object.keys(otherFilters).map(key => [key, null]));
    update({ ...cleared, models: "none", domain: null, task: null });
  }
  const active = relevant.find(task => task.name === params.get("task"));
  function select(names) {
    // An explicitly empty selection must stay empty when the URL is reopened.
    update({ models: names.join(",") || "none" });
  }
  return <>
    <div className="actions selection">
      {chosen.map((model, i) => <RemovableChip key={model.name} color={colors[i]}
        onRemove={() => select(selected.filter(name => name !== model.name))}>{model.name}</RemovableChip>)}
      {selected.length < 4 && <SelectField label="Add comparison model" value="" placeholder="+ Add model"
        options={models.map(model => model.name).filter(name => !selected.includes(name))}
        onChange={name => { if (name) select([...selected, name]); }}/>}
      <span className="count">{selected.length} / 4</span>
      <Button variant="ghost" disabled={!selected.length} onClick={reset}>Clear</Button>
    </div>
    {!chosen.length ? <Empty>Choose a model with archived scores to start comparing.</Empty> :
      <div className="compare-layout">
        <div>
          <div className="compare-cards">{chosen.map((model, i) =>
            <ModelCard model={model} key={model.name} color={colors[i]}/>)}</div>
          <section id="metrics">
            <SectionHead title="Across benchmarks">
              <SelectField label="Domain" value={domain.length > 1 ? "multi" : domain[0] || ""}
                options={domain.length > 1 ? [["multi", domain.length + " domains"], ...domains] : domains} placeholder="All domains"
                onChange={domain => update({ domain, task: null })}/>
            </SectionHead>
            <ActiveFilters state={state}/>
            <p className="fine">Each mean uses the same tasks for all selected models. Seen tasks are excluded. Unknown training overlap is included.</p>
            <MetricPlot models={chosen} tasks={relevant} types={types}/>
          </section>
          <section id="tasks">
            <SectionHead title="Individual tasks">
              <SelectField label="Select an individual task" value={active?.name || ""} options={relevant.map(task => task.name)}
                disabled={!relevant.length} placeholder="Select a task…" onChange={task => update({ task })}/>
            </SectionHead>
            {active && <div className="detail-panel task-inspection">
              <TaskLink name={active.name}/>
              <Stats items={chosen.map(model => {
                const row = model.scores[active.name];
                return [model.name, row ? formatScore(row[0]) + " · " + row[1] : "No result"];
              })}/>
            </div>}
          </section>
        </div>
        <aside className="contents-list">
          <div className="eyebrow">On this page</div>
          <a href="#metrics">Across benchmarks</a><a href="#tasks">Individual tasks</a>
        </aside>
      </div>}
  </>;
}
