"use client";

import { useEffect, useState } from "react";
import { ArrowDownWideNarrow, ArrowUpNarrowWide, Check, LayoutGrid, Link2, Search, Table2, X } from "lucide-react";
import { Button } from "./ui/button";
import { NativeSelect } from "./ui/native-select";
import { Input } from "./ui/input";

// Static exports start with the same markup on server and client.
export function useViewParams() {
  const [params, setParams] = useState(() => new URLSearchParams());
  useEffect(() => {
    const load = () => setParams(new URLSearchParams(location.search));
    load();
    window.addEventListener("popstate", load);
    return () => window.removeEventListener("popstate", load);
  }, []);
  function update(changes) {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries(changes)) {
      url.searchParams.delete(key);
      for (const item of [value].flat()) {
        if (item != null && item !== "") url.searchParams.append(key, item);
      }
    }
    window.history.replaceState(null, "", url);
    setParams(url.searchParams);
  }
  return [params, update];
}

export function IconButton({ label, icon: Icon, ...props }) {
  return <Button type="button" variant="ghost" size="icon-sm" aria-label={label} title={label} {...props}>
    <Icon aria-hidden="true"/>
  </Button>;
}

export function Segmented({ label, options, value, onChange }) {
  return <div className="segmented" role="group" aria-label={label}>
    {options.map(([id, title, icon]) =>
      <IconButton key={id} label={title} icon={icon} aria-pressed={id === value} onClick={() => onChange(id)} />)}
  </div>;
}

export function LayoutToggle(props) {
  return <Segmented label="Layout" options={[["cards", "Cards", LayoutGrid], ["table", "Table", Table2]]} {...props}/>;
}

export function CopyLink() {
  const [state, setState] = useState("");
  useEffect(() => {
    if (state !== "Copied") return;
    const timer = setTimeout(() => setState(""), 2500);
    return () => clearTimeout(timer);
  }, [state]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href);
      setState("Copied");
    } catch {
      setState(location.href);
    }
  }
  return <div className="share">
    {state && state !== "Copied" && <Input aria-label="Link to this view" value={state} readOnly autoFocus onBlur={() => setState("")} onFocus={e => e.target.select()}/>}
    <Button title="Copy link" variant="outline" onClick={copy}>{state === "Copied" ? <Check/> : <Link2/>}<span aria-live="polite">{state === "Copied" ? state : "Copy link"}</span></Button>
  </div>;
}

export function SelectField({ label, options, value, onChange, placeholder, ...props }) {
  return <NativeSelect aria-label={label} value={value} onChange={event => onChange(event.target.value)} {...props}>
    {placeholder && <option value="">{placeholder}</option>}
    {options.map(item => {
      const [id, text] = Array.isArray(item) ? item : [item, item];
      return <option key={id} value={id}>{text}</option>;
    })}
  </NativeSelect>;
}

export function SortControls({ options, sort, onChange }) {
  return <div className="actions">
    <span className="sort-label">Sort by</span>
    <SelectField label="Sort by" options={options} value={sort.key}
      onChange={key => onChange(key, key === "name" ? 1 : -1)}/>
    <IconButton icon={sort.direction === 1 ? ArrowUpNarrowWide : ArrowDownWideNarrow}
      label={sort.direction === 1 ? "Sort descending" : "Sort ascending"}
      onClick={() => onChange(sort.key, -sort.direction)}/>
  </div>;
}

export function SearchToolbar({ label, query, onQuery, count, children }) {
  return <div className="catalog-toolbar">
    <div className="search-box">
      <Search size={16} aria-hidden="true"/>
      <Input type="search" aria-label={label} placeholder={label + "…"} value={query}
        onChange={event => onQuery(event.target.value)}/>
    </div>
    <div className="toolbar-controls">{children}<span className="count" role="status">{count}</span></div>
  </div>;
}

export function RemovableChip({ children, onRemove, color }) {
  return <button className="chip" style={{ "--tone": color }} onClick={onRemove} aria-label={"Remove " + children}>
    {color && <i className="dot"/>}{children}<X size={13} aria-hidden="true"/>
  </button>;
}
