"use client";

import { TableCell, TableHead, TableRow } from "./ui/table";
import { formatScore } from "../lib/metrics";
import { sortControls, sortedRows } from "../lib/explore";
import { ModelLink, TaskLink, Tag, Empty } from "./primitives";
import { DataTable, SortHeader } from "./data-table";
import { SearchToolbar, useViewParams } from "./controls";

export default function Results({ rows, byModel = false, metric = "Score" }) {
  const [params, update] = useViewParams();
  const query = params.get("q") || "";
  const label = byModel ? "Model" : "Task";
  const Link = byModel ? ModelLink : TaskLink;
  const columns = [["name", label], ["group", byModel ? "Family" : "Task type"], ["value", metric], ["overlap", "Overlap"]];
  const { sort, onSort } = sortControls(params, update, columns.map(([key]) => key), byModel ? "value" : "name", byModel ? -1 : 1);
  const matches = rows.filter(row => [row.name, row.group].some(value => value.toLowerCase().includes(query.trim().toLowerCase())));
  return <>
    <SearchToolbar label={"Search " + label.toLowerCase() + "s"} query={query} onQuery={q => update({ q })} count={matches.length + " / " + rows.length}/>
    {!matches.length ? <Empty/> : <DataTable label={label + " scores"} headings={<>
      {columns.map(([key, title]) => <SortHeader key={key} field={key} sort={sort} initial={key === "value" ? -1 : 1}
        onSort={onSort}>{title}</SortHeader>)}
      <TableHead scope="col">Provenance</TableHead>
    </>}>
      {sortedRows(matches, sort.key, sort.direction).map(row => <TableRow key={row.name}>
        <TableHead scope="row"><Link name={row.name}/></TableHead>
        <TableCell>{row.group}</TableCell><TableCell>{formatScore(row.value)}</TableCell>
        <TableCell><Tag tone={row.overlap}>{row.overlap}</Tag></TableCell>
        <TableCell>{row.modified ? "Modified code" : "Recorded commit"}</TableCell>
      </TableRow>)}
    </DataTable>}
  </>;
}
