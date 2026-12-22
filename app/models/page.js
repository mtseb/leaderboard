import Catalog from "../../components/catalog";
import { PageIntro } from "../../components/primitives";
import { models, tasks } from "../../lib/data";
import { coverage, slug } from "../../lib/metrics";

export const metadata = { title: "Models" };
export default function Models() {
  const entries = models.map(model => {
    const count = coverage(model);
    return { id: slug(model.name), name: model.name, family: model.family, context: model.context,
      dimensions: model.dimensions, count, status: count === tasks.length ? "Complete" : count ? "Partial" : "Pending" };
  });
  return <>
    <PageIntro label="MODEL CATALOG" title="Embedding models">Browse model families, dimensions and evaluation coverage. Open a model to see its individual results.</PageIntro>
    <Catalog kind="models" entries={entries} />
  </>;
}
