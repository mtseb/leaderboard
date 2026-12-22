import { EntityCard, Stats, Tag } from "./primitives";
import { number, slug } from "../lib/metrics";

export default function ModelCard({ model, color, action }) {
  return <EntityCard title={model.name} href={"/models/" + slug(model.name) + "/"} color={color} tone="Model"
    badge={<Tag tone={model.status}>{model.status}</Tag>}
    footer={<>
      <Tag tone="Model">{model.family}</Tag>
      {model.openWeights && <Tag tone="Complete">Open weights</Tag>}
      {action}
    </>}>
    <Stats items={[
      ["Embed dim", number(model.dimensions)], ["Context", number(model.context)],
      ["Evaluations", model.count], ["Training data", model.training],
    ]}/>
  </EntityCard>;
}
