"use client";

import Link from "next/link";
import { AudioLines } from "lucide-react";
import { Button } from "./ui/button";
import { TableCell, TableHead, TableRow } from "./ui/table";
import { metrics, number } from "../lib/metrics";
import { countLabel, matchesEntry, pageSize, visibleCount, withFilters, sortControls, sortedRows, taskFields } from "../lib/explore";
import { BreakableName, Empty, EntityCard, Tag, Stats } from "./primitives";
import { DataTable, SortHeader } from "./data-table";
import { LayoutToggle, SearchToolbar, SortControls } from "./controls";
import { useViewParams } from "./view-state";
import { ActiveFilters, FilterPanel, useFilters } from "./filters";
import { CompareLink, PinModel, PinnedModels, modelSelection } from "./model-selection";
import ModelCard from "./model-card";

const configs = {
  benchmarks: {
    fields: [["types", "Task type"], ["domain", "Domain"], ["channels", "Channels"]],
    columns: [["name", "Name"], ["taskCount", "Tasks"], ["count", "Models"], ["domains", "Domains"], ["typeCount", "Task types"]],
  },
  models: {
    fields: [["status", "Coverage"], ["family", "Family"], ["training", "Training data"]],
    columns: [["name", "Name"], ["count", "Evaluations"], ["dimensions", "Dimensions"], ["context", "Context"], ["family", "Family"], ["status", "Coverage"]],
  },
  tasks: {
    fields: [["type", "Task type"], ...taskFields],
    columns: [["name", "Name"], ["count", "Models"], ["length", "Length"], ["type", "Task type"], ["domain", "Domain"], ["channels", "Channels"]],
  },
};

function entryLink(kind, entry, filters) {
  const path = "/" + kind + "/" + entry.id + "/";
  if (kind !== "benchmarks") return path;
  const { types, ...rest } = filters;
  return withFilters(path, { ...rest, type: types });
}

function CatalogCard({ kind, entry, selection, filters }) {
  const href = entryLink(kind, entry, filters);
  if (kind === "models") return <ModelCard model={entry} action={entry.count > 0 &&
    <PinModel name={entry.name} selection={selection} showLabel/>}/>;
  const isTask = kind === "tasks";
  return <EntityCard title={entry.name} href={href} tone={entry.type} description={entry.description}
    footer={<>
      <Tag tone="Signal"><AudioLines/>{isTask ? entry.channels : "Time series"}</Tag>
      {isTask && <Tag>{entry.domain}</Tag>}
      <Tag tone={entry.type}>{entry.type || "MTSEB v1"}</Tag>
    </>}>
    <Stats items={isTask ? [
      ["Models", entry.count], ["Main metric", metrics[entry.type]?.[0]],
      ["Length", number(entry.length)], ["Signal", entry.signal],
    ] : [
      ["Models", entry.count], ["Tasks", entry.taskCount], ["Domains", entry.domains], ["Task types", entry.typeCount],
    ]}/>
  </EntityCard>;
}

function CatalogTable({ kind, columns, sort, onSort, page, selection, filters }) {
  return <DataTable label={kind} headings={columns.map(([key, label]) =>
    <SortHeader key={key} field={key} sort={sort} onSort={onSort} initial={typeof page[0][key] === "string" ? 1 : -1}>{label}</SortHeader>)}>
    {page.map(entry => <TableRow key={entry.id}>
      <TableHead scope="row">{selection && entry.count > 0 && <PinModel name={entry.name} selection={selection}/>}<Link prefetch={false} href={entryLink(kind, entry, filters)}><BreakableName name={entry.name}/></Link></TableHead>
      {columns.slice(1).map(([key]) => <TableCell key={key}>{number(entry[key])}</TableCell>)}
    </TableRow>)}
  </DataTable>;
}

export default function Catalog({ kind, entries }) {
  const [params, update] = useViewParams();
  const visible = visibleCount(params);
  const { fields, columns } = configs[kind];
  function change(values) {
    update({ ...values, limit: null });
  }
  const state = useFilters(entries, fields, params, change);
  const selection = kind === "models" ? modelSelection(entries.filter(entry => entry.count), params, update) : null;
  const query = params.get("q") || "";
  const mode = params.get("view") === "table" ? "table" : "cards";
  const { sort, onSort } = sortControls(params, change, columns.map(([key]) => key), columns[1][0]);
  const search = query.trim().toLowerCase();
  const matches = entries.filter(entry => (!search || [entry.name, entry.family, entry.dataset, entry.description, entry.type, entry.domain, entry.signal]
    .some(value => typeof value === "string" && value.toLowerCase().includes(search))) && matchesEntry(entry, state.filters));
  const page = sortedRows(matches, sort.key, sort.direction).slice(0, visible);
  return <>
    <SearchToolbar label={"Search " + kind} query={query} onQuery={q => change({ q })} count={page.length + " of " + countLabel(matches.length, kind.slice(0, -1))}>
      {selection && <CompareLink selection={selection}/>}
      <SortControls options={columns} sort={sort} onChange={onSort}/>
      <LayoutToggle value={mode} onChange={view => update({ view })}/>
      <FilterPanel state={state} count={matches.length}/>
    </SearchToolbar>
    <ActiveFilters state={state}/>
    {selection && <PinnedModels selection={selection}/>}
    {!page.length ? <Empty>No {kind} match. Try a different search or remove a filter.</Empty> : mode === "cards"
      ? <div className="catalog-grid">{page.map(entry => <CatalogCard key={entry.id} kind={kind} entry={entry} filters={state.filters} selection={selection}/>)}</div>
      : <CatalogTable filters={state.filters} {...{ kind, columns, sort, onSort, page, selection }}/>}
    {visible < matches.length && <Button variant="outline" className="more" onClick={() => update({ limit: visible + pageSize })}>Show more {kind} ({page.length} of {matches.length})</Button>}
  </>;
}
