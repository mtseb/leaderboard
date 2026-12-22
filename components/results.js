"use client";

import { TableCell, TableHead, TableRow } from "./ui/table";
import { formatScore } from "../lib/metrics";
import { sortControls, sortedRows } from "../lib/explore";
import { ModelLink, TaskLink, Tag, Empty } from "./primitives";
import { DataTable, SortHeader } from "./data-table";
import { SearchToolbar } from "./controls";
import { useViewParams } from "./view-state";

export default function Results({ rows, byModel = false, metric = "Score" }) {
  const [params, update] = useViewParams();
  const query = params.get("q") || "";
  const label = byModel ? "Model" : "Task";
  const Link = byModel ? ModelLink : TaskLink;
  const columns = [["name", label], ["value", metric], ["group", byModel ? "Family" : "Task type"], ["overlap", "Overlap"]];
  const { sort, onSort } = sortControls(params, update, columns.map(([key]) => key), byModel ? "value" : "name", byModel ? -1 : 1);
  const matches = rows.filter(row => [row.name, row.group].some(value => value.toLowerCase().includes(query.trim().toLowerCase())));
  return <>
    <SearchToolbar label={"Search " + label.toLowerCase() + "s"} query={query} onQuery={q => update({ q })} count={matches.length + " / " + rows.length}/>
    {!matches.length ? <Empty/> : <DataTable resetKey={params.toString()} className="results-table" label={label + " scores"} headings={<>
      {columns.map(([key, title]) => <SortHeader key={key} field={key} sort={sort} initial={key === "value" ? -1 : 1}
        onSort={onSort}>{title}</SortHeader>)}
      <TableHead scope="col">Provenance</TableHead>
    </>}>
      {sortedRows(matches, sort.key, sort.direction).map(row => <TableRow key={row.name}>
        <TableHead scope="row"><Link name={row.name}/></TableHead>
        <TableCell>{formatScore(row.value)}</TableCell><TableCell>{row.group}</TableCell>
        <TableCell><Tag tone={row.overlap}>{row.overlap}</Tag></TableCell>
        <TableCell>{row.modified ? "Modified code" : "Recorded commit"}</TableCell>
      </TableRow>)}
    </DataTable>}
  </>;
}
