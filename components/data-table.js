import { useLayoutEffect, useRef } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Table, TableHeader, TableBody, TableRow, TableHead } from "./ui/table";
import { Button } from "./ui/button";

export function DataTable({ label, className, children, headings, resetKey }) {
  const container = useRef(null);
  useLayoutEffect(() => {
    // Keep the selected metric in view while returning to the top ranked row.
    container.current.scrollTop = 0;
  }, [resetKey]);
  return <div ref={container} className="table-wrap" tabIndex={0} role="region" aria-label={label}>
    <Table className={className}>
      <TableHeader><TableRow>{headings}</TableRow></TableHeader>
      <TableBody>{children}</TableBody>
    </Table>
  </div>;
}

export function SortHeader({ field, sort, onSort, children, initial = -1 }) {
  const active = field === sort.key;
  const Icon = !active ? ArrowUpDown : sort.direction === 1 ? ArrowUp : ArrowDown;
  return <TableHead scope="col" aria-sort={active ? sort.direction === 1 ? "ascending" : "descending" : undefined}>
    <Button variant="ghost" className="sort" onClick={() => onSort(field, active ? -sort.direction : initial)}>
      <span>{children}</span><Icon aria-hidden="true"/>
    </Button>
  </TableHead>;
}
