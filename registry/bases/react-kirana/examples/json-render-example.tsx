/** json-render's catalog drawn with the registry's components: each screen in its frame. */
import { Example, ExampleWrapper } from "../components/example"
import {
  ACTIONS,
  DATA,
  FEEDBACK,
  FORM,
  LAYOUT,
  OVERLAYS,
} from "../components/json-render-example/screens"
import { JsonRender } from "../ui/json-render"

export default function JsonRenderExample() {
  return (
    <ExampleWrapper>
      <Example title="Layout and text" data-showcase>
        <JsonRender spec={LAYOUT} />
      </Example>
      <Example title="Feedback" data-showcase>
        <JsonRender spec={FEEDBACK} />
      </Example>
      <Example title="Overlays" data-showcase>
        <JsonRender spec={OVERLAYS} />
      </Example>
      <Example title="Form" data-showcase>
        <JsonRender spec={FORM} />
      </Example>
      <Example title="Actions" data-showcase>
        <JsonRender spec={ACTIONS} />
      </Example>
      <Example title="Data" data-showcase>
        <JsonRender spec={DATA} />
      </Example>
    </ExampleWrapper>
  )
}
