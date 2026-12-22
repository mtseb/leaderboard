"use client";

import { Suspense, useEffect, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { applyChanges } from "../lib/explore";

const changed = "mtseb:view-change";
const notify = () => { window.dispatchEvent(new Event(changed)); };
const read = () => window.location.search;
const initial = () => "";

function subscribe(listener) {
  window.addEventListener("popstate", listener);
  window.addEventListener(changed, listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener(changed, listener);
  };
}

// Next can navigate to a new query without remounting the current page.
// Keep the Suspense boundary here so the entire catalog still exports to HTML.
function QueryListener() {
  const params = useSearchParams();
  useEffect(notify, [params]);
  return null;
}

export function ViewSync() {
  return <Suspense fallback={null}><QueryListener/></Suspense>;
}

function update(changes) {
  const url = new URL(location.href);
  applyChanges(url.searchParams, changes);
  if (url.href === location.href) return;
  window.history.replaceState(null, "", url);
  notify();
}

export function useViewParams() {
  const search = useSyncExternalStore(subscribe, read, initial);
  return [new URLSearchParams(search), update];
}
