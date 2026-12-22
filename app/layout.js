import { ViewSync } from "@/components/view-state";
import Header from "../components/header";
import { benchmarkCommit, resultsCommit } from "../lib/data";
import "./styles.css";

export const metadata = {
  icons: { icon: { url: "/mtseb.svg", type: "image/svg+xml", sizes: "any" } },
  title: { default: "MTSEB · Time series embeddings", template: "%s · MTSEB" },
  description: "Explore models, tasks and results from the Massive Time Series Embedding Benchmark.",
};

const themeScript = "try{var t=localStorage.getItem('mtseb-theme');if(['light','dark','system'].includes(t))document.documentElement.dataset.theme=t}catch{}";

export default function Layout({ children }) {
  return <html lang="en" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
    <body>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <ViewSync/>
      <main id="main" className="frame">{children}</main>
      <footer className="frame footer">
        <span>Massive Time Series Embedding Benchmark</span>
        <div>
          <a target="_blank" rel="noopener noreferrer" href={"https://github.com/mtseb/mtseb/tree/" + benchmarkCommit}>Protocol ↗</a>
          <a target="_blank" rel="noopener noreferrer" href={"https://github.com/mtseb/results/tree/" + resultsCommit}>Results snapshot ↗</a>
          <a target="_blank" rel="noopener noreferrer" href="https://github.com/mtseb/leaderboard">GitHub ↗</a>
        </div>
      </footer>
    </body>
  </html>;
}
