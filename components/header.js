"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Sun, Moon, Monitor, BookOpen, GitBranch } from "lucide-react";
import { CopyLink, Segmented } from "./controls";

const routes = [["/", "Home"], ["/benchmarks/", "Benchmarks"], ["/models/", "Models"], ["/tasks/", "Tasks"], ["/compare/", "Compare"]];

function ThemeToggle() {
  const [theme, setTheme] = useState("system");
  useEffect(() => setTheme(document.documentElement.dataset.theme || "system"), []);
  function change(value) {
    setTheme(value);
    document.documentElement.dataset.theme = value;
    try { localStorage.setItem("mtseb-theme", value); } catch {}
  }
  return <Segmented label="Theme" value={theme} onChange={change}
    options={[["light", "Light", Sun], ["system", "System", Monitor], ["dark", "Dark", Moon]]}/>;
}

export default function Header() {
  const pathname = usePathname();
  return <header className="site-header">
    <Link className="brand" href="/" aria-label="MTSEB overview">
      <img src="/mtseb.svg" alt="" width="26" height="26" /> MTSEB
    </Link>
    <nav aria-label="Main navigation">{routes.map(([href, title]) => {
      const active = href === "/" ? pathname === href : (pathname + "/").startsWith(href);
      return <Link key={href} href={href} prefetch={false} aria-current={active ? "page" : undefined}>{title}</Link>;
    })}</nav>
    <div className="utilities">
      <ThemeToggle/>
      <CopyLink/>
      <a href="https://github.com/mtseb/mtseb" aria-label="MTSEB on GitHub"><GitBranch size={16}/><span>MTSEB</span></a>
      <a href="https://github.com/mtseb/mtseb/tree/main/docs" aria-label="Documentation"><BookOpen size={16}/><span>Documentation</span></a>
    </div>
  </header>;
}
