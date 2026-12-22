import Catalog from "@/components/catalog";
import { PageIntro } from "@/components/primitives";
import { models, modelEntry } from "@/lib/data";

export const metadata = { title: "Models" };
export default function Models() {
  return <>
    <PageIntro title="Models">Explore embedding models by family and evaluation coverage. Open a model to inspect its training data and scores.</PageIntro>
    <Catalog kind="models" entries={models.map(modelEntry)}/>
  </>;
}
