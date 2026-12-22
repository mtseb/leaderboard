export const taskFields = [
  ["domain", "Domain"], ["signal", "Signal"], ["channels", "Channels"],
  ["lengthBin", "Length"], ["archive", "Archive"],
];

export const statusFor = (count, total) => count === total ? "Complete" : count ? "Partial" : "Pending";

export function matchesFilters(entry, filters) {
  return Object.entries(filters).every(([key, values]) =>
    !values.length || values.some(value => Array.isArray(entry[key]) ? entry[key].includes(value) : entry[key] === value));
}

export function optionsFor(entries, fields) {
  return fields.map(([key, label]) => ({
    key, label, options: [...new Set(entries.flatMap(entry => entry[key]).filter(Boolean))].sort(),
  }));
}

export function readFilters(params, fields) {
  return Object.fromEntries(fields.map(({ key, options }) =>
    [key, options.filter(option => params.getAll(key).includes(option))]));
}

export function sortControls(params, update, fields, defaultKey, defaultDirection = -1) {
  const direction = params.get("dir");
  const requested = params.get("sort");
  const sort = {
    key: fields.includes(requested) ? requested : defaultKey,
    direction: direction === "asc" ? 1 : direction === "desc" ? -1 : defaultDirection,
  };
  function onSort(key, nextDirection) {
    update({ sort: key, dir: nextDirection === 1 ? "asc" : "desc" });
  }
  return { sort, onSort };
}

export function sortedRows(rows, key, direction) {
  return [...rows].sort((a, b) => {
    const x = a[key], y = b[key];
    if (x === y) return a.name.localeCompare(b.name);
    if (x == null) return 1;
    if (y == null) return -1;
    return direction * (typeof x === "number" ? x - y : x.localeCompare(y));
  });
}

export function selectedNames(names, available) {
  return [...new Set(names)].filter(name => available.some(model => model.name === name)).slice(0, 4);
}

export function applyChanges(params, changes) {
  for (const [key, value] of Object.entries(changes)) {
    params.delete(key);
    for (const item of [value].flat()) {
      if (item != null && item !== "") params.append(key, item);
    }
  }
  return params;
}

export function withFilters(path, filters) {
  const query = applyChanges(new URLSearchParams(), filters).toString();
  return query ? path + "?" + query : path;
}

export function matchesEntry(entry, filters) {
  // A suite may include both Finance and Classification without any Finance classification task.
  return (entry.combinations || [entry]).some(item => matchesFilters(item, filters));
}

export const pageSize = 24;

export function visibleCount(params) {
  const count = Number(params.get("limit"));
  return Number.isSafeInteger(count) && count >= pageSize ? count : pageSize;
}

export function countLabel(count, noun) {
  return count + " " + noun + (count === 1 ? "" : "s");
}
