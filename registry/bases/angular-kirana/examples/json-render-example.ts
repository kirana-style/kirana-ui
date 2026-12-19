/** json-render's catalog drawn with the registry's components: each screen in its frame. */
import { Component } from "@angular/core"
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

@Component({
  selector: "json-render-example",
  imports: [Example, ExampleWrapper, JsonRender],
  template: `
    <div kuiExampleWrapper>
      <div kuiExample title="Layout and text" data-showcase>
        <div kuiJsonRender [spec]="LAYOUT"></div>
      </div>
      <div kuiExample title="Feedback" data-showcase>
        <div kuiJsonRender [spec]="FEEDBACK"></div>
      </div>
      <div kuiExample title="Overlays" data-showcase>
        <div kuiJsonRender [spec]="OVERLAYS"></div>
      </div>
      <div kuiExample title="Form" data-showcase>
        <div kuiJsonRender [spec]="FORM"></div>
      </div>
      <div kuiExample title="Actions" data-showcase>
        <div kuiJsonRender [spec]="ACTIONS"></div>
      </div>
      <div kuiExample title="Data" data-showcase>
        <div kuiJsonRender [spec]="DATA"></div>
      </div>
    </div>
  `,
})
export default class JsonRenderExample {
  protected readonly LAYOUT = LAYOUT
  protected readonly FEEDBACK = FEEDBACK
  protected readonly OVERLAYS = OVERLAYS
  protected readonly FORM = FORM
  protected readonly ACTIONS = ACTIONS
  protected readonly DATA = DATA
}
