import Link from "next/link";

export default function MissingPage() {
  return <div className="page-intro"><div><div className="eyebrow">404</div><h1>Page not found</h1><p>Browse the current benchmark and model catalog.</p><Link className="button primary" href="/">Go to overview →</Link></div></div>;
}
