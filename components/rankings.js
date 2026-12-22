"use client";

import { Download } from "lucide-react";
import { CompareLink, PinModel, PinnedModels, modelSelection } from "./model-selection";
import { TableRow, TableHead, TableCell } from "./ui/table";
import { Button } from "./ui/button";
import { csvFile, metrics, summary } from "../lib/metrics";
import { countLabel, matchesFilters, sortControls, sortedRows, taskFields } from "../lib/explore";
import { Empty, ModelLink, Score } from "./primitives";
import { SearchToolbar } from "./controls";
import { useViewParams } from "./view-state";
import { DataTable, SortHeader } from "./data-table";
import { ActiveFilters, FilterPanel, useFilters } from "./filters";

function download(rows, types) {
  const header = ["Model", "Family", ...types.flatMap(type => [type, type + " eligible tasks"])];
  const body = rows.map(({ name, family, scores }) => [name, family, ...types.flatMap(type => [scores[type].value, scores[type].count])]);
  const url = URL.createObjectURL(new Blob([csvFile([header, ...body])], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "mtseb-rankings.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Rankings({ models, tasks, types }) {
  const [params, update] = useViewParams();
  const state = useFilters(tasks, [["type", "Task type"], ...taskFields], params, update);
  const query = params.get("q") || "";
  const selection = modelSelection(models, params, update);
  const filtered = tasks.filter(task => matchesFilters(task, state.filters));
  const active = types.filter(type => filtered.some(task => task.type === type));
  const { sort, onSort } = sortControls(params, update, ["name", ...active], active[0]);
  const tableView = new URLSearchParams(params);
  tableView.delete("pin");
  const matches = models.filter(model => (model.name + " " + model.family).toLowerCase().includes(query.trim().toLowerCase()));
  const rows = sortedRows(matches.map(model => {
    const scores = Object.fromEntries(active.map(type => [type, summary(model, filtered.filter(task => task.type === type))]));
    return { name: model.name, family: model.family, scores, sortValue: sort.key === "name" ? model.name : scores[sort.key]?.value };
  }), "sortValue", sort.direction);
  const best = Object.fromEntries(active.map(type => [type, Math.max(...rows.map(row => row.scores[type].value ?? -Infinity))]));
  return <>
    <SearchToolbar label="Search model rankings" query={query} onQuery={q => update({ q })}
      count={countLabel(rows.length, "model") + " · " + countLabel(filtered.length, "task")}>
      <CompareLink selection={selection} filters={{ ...state.filters, type: types.length === 1 ? types : state.filters.type }}/>
      <Button variant="outline" onClick={() => download(rows, active)} disabled={!rows.length || !active.length}><Download/>Export CSV</Button>
      <FilterPanel state={state} count={filtered.length} noun="task"/>
    </SearchToolbar>
    <ActiveFilters state={state}/>
    <PinnedModels selection={selection}/>
    {!rows.length || !active.length ? <Empty>{!active.length ? "No tasks match these filters." : "No models match your search."}</Empty> : <DataTable resetKey={tableView.toString()} label="Model rankings" className="rank-table" headings={
      ["name", ...active].map(key => <SortHeader key={key} field={key} sort={sort} initial={key === "name" ? 1 : -1}
        onSort={onSort}>
        {key === "name" ? "Model" : <>{key}<small>{metrics[key]?.[0]}</small></>}
      </SortHeader>)}>
      {rows.map(({ name, family, scores }) => <TableRow key={name}>
        <TableHead scope="row">
          <PinModel name={name} selection={selection}/>
          <div><ModelLink name={name}/><small>{family}</small></div>
        </TableHead>
        {active.map(type => <TableCell key={type} className={scores[type].value === best[type] ? "best" : ""}><Score cell={scores[type]}/></TableCell>)}
      </TableRow>)}
    </DataTable>}
    <p className="fine">Rankings are per metric. Seen tasks are excluded. Unknown overlap is included. Each n shows the eligible task count for that model.</p>
  </>;
}
