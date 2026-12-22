"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { NativeSelect } from "@/components/ui/native-select";

const routes = [["/", "Overview"], ["/benchmarks/", "Benchmarks"], ["/models/", "Models"], ["/tasks/", "Tasks"], ["/compare/", "Compare"]];

export function Mark() {
  return <span className="mark" aria-hidden="true"><i/><i/><i/><i/><i/></span>;
}

export default function Header() {
  const pathname = usePathname();
  const [theme, setTheme] = useState("system");
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme || "system");
  }, []);
  function change(value) {
    setTheme(value);
    document.documentElement.dataset.theme = value;
    try { localStorage.setItem("mtseb-theme", value); } catch {}
  }
  return <header className="site-header">
    <div className="frame header-inner">
      <Link className="brand" href="/" aria-label="MTSEB overview"><Mark/><span>MTSEB<span className="brand-note">BENCHMARK</span></span></Link>
      <nav aria-label="Main navigation">{routes.map(([href, title]) => {
        const active = href === "/" ? pathname === href : pathname.startsWith(href);
        return <Link key={href} href={href} prefetch={false} aria-current={active ? "page" : undefined}>{title}</Link>;
      })}</nav>
      <div className="utilities">
        <a href="https://github.com/mtseb/mtseb/tree/main/docs">Docs ↗</a>
        <NativeSelect aria-label="Theme" value={theme} onChange={event => change(event.target.value)}>
          <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
        </NativeSelect>
      </div>
    </div>
  </header>;
}
