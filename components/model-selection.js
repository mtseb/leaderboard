"use client";

import Link from "next/link";
import { Button } from "./ui/button";
import { RemovableChip } from "./controls";
import { selectedNames, withFilters } from "../lib/explore";

export function modelSelection(models, params, update) {
  const names = selectedNames(params.getAll("pin"), models);
  function toggle(name) {
    update({ pin: names.includes(name) ? names.filter(item => item !== name) : [...names, name].slice(0, 4) });
  }
  return { names, toggle };
}

export function PinModel({ selection, name, showLabel = false }) {
  const checked = selection.names.includes(name);
  return <label className="pin">
    <input type="checkbox" aria-label={"Compare " + name} checked={checked}
      disabled={!checked && selection.names.length >= 4} onChange={() => selection.toggle(name)}/>
    {showLabel && "Compare"}
  </label>;
}

export function CompareLink({ selection, filters = {} }) {
  if (!selection.names.length) return null;
  return <Button asChild><Link href={withFilters("/compare/", { models: selection.names.join(","), ...filters })}>
    Compare {selection.names.length} →
  </Link></Button>;
}

export function PinnedModels({ selection }) {
  if (!selection.names.length) return null;
  return <div className="actions active-filters pinned-models">
    <span className="count" role="status">{selection.names.length} / 4 selected</span>
    {selection.names.map(name => <RemovableChip key={name} onRemove={() => selection.toggle(name)}>{name}</RemovableChip>)}
  </div>;
}
