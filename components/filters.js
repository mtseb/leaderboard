"use client";

import { Dialog } from "radix-ui";
import { ListFilter, X } from "lucide-react";
import { Button } from "./ui/button";
import { RemovableChip } from "./controls";
import { countLabel, optionsFor, readFilters } from "../lib/explore";

export function useFilters(entries, fields, params, update) {
  const facets = optionsFor(entries, fields);
  const filters = readFilters(params, facets);
  const active = Object.entries(filters).flatMap(([key, values]) => values.map(value => [key, value]));
  function toggle(key, value) {
    const list = filters[key];
    update({ [key]: list.includes(value) ? list.filter(item => item !== value) : [...list, value] });
  }
  function clear() {
    update(Object.fromEntries(fields.map(([key]) => [key, null])));
  }
  return { facets, filters, active, toggle, clear };
}

export function FilterPanel({ state, count, noun = "result" }) {
  const { facets, filters, active, toggle, clear } = state;
  return <Dialog.Root>
    <Dialog.Trigger asChild>
      <Button className="filter-trigger" variant="outline"><ListFilter/> Filters {active.length || ""}</Button>
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="scrim"/>
      <Dialog.Content className="filter-panel" aria-describedby={undefined}>
        <div className="section-head">
          <Dialog.Title>Filters</Dialog.Title>
          <Dialog.Close asChild><Button size="icon-sm" variant="ghost" aria-label="Close filters"><X/></Button></Dialog.Close>
        </div>
        <div className="facet-list">{facets.map(({ key, label, options }) =>
          <fieldset key={key}><legend>{label}</legend>
            {options.map(value => <label key={value}>
              <input type="checkbox" checked={filters[key].includes(value)} onChange={() => toggle(key, value)}/>{value}
            </label>)}
          </fieldset>)}</div>
        <div className="section-head">
          <Button variant="ghost" onClick={clear} disabled={!active.length}>Clear filters</Button>
          <Dialog.Close asChild><Button>Show {countLabel(count, noun)}</Button></Dialog.Close>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}

export function ActiveFilters({ state }) {
  const { active, toggle, clear } = state;
  if (!active.length) return null;
  return <div className="actions active-filters">
    {active.map(([key, value]) => <RemovableChip key={key + value} onRemove={() => toggle(key, value)}>{value}</RemovableChip>)}
    <Button variant="ghost" onClick={clear}>Clear filters</Button>
  </div>;
}
