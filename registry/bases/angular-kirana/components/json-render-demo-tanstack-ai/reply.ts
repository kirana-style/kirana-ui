/**
 * A reply: its prose, and the screen its patch lines build where the first one is. A line still
 * being written is not prose: it is left out until it parses.
 */
import { Component, computed, input } from "@angular/core"
import { applySpecPatch, splitSpecText } from "@json-render/core"
import type { Spec } from "@json-render/core"
import { css } from "@kirana-style/core"
import type { UIMessage } from "@tanstack/ai-angular"
import { space } from "../../../../core/scales"
import { getMessageText } from "../../../../lib/tanstack-ai"
import { JsonRender } from "../../ui/json-render"
import { Message, MessageContent } from "../../ui/message"

const styles = {
  messageContent: css({
    width: { "*": null, base: "100%" },
    gap: { "*": null, base: space[4] },
  }),
}

@Component({
  selector: "kui-json-render-reply",
  imports: [JsonRender, Message, MessageContent],
  host: { style: "display: contents" },
  template: `
    <div kuiMessage>
      <div kuiMessageContent [sx]="styles.messageContent">
        @for (segment of parsed().segments; track $index) {
          @if (segment.type === "text") {
            @let prose = segment.text.trim();
            @if (prose && !prose.startsWith("{")) {
              <p>{{ prose }}</p>
            }
          } @else if ($index === first()) {
            <div
              kuiJsonRender
              [spec]="parsed().spec"
              [loading]="streaming()"
            ></div>
          }
        }
      </div>
    </div>
  `,
})
export class Reply {
  readonly message = input.required<UIMessage>()
  readonly streaming = input(false)
  protected readonly styles = styles
  protected readonly parsed = computed(() => {
    const segments = splitSpecText(getMessageText(this.message())).segments
    const spec: Spec = { root: "", elements: {} }
    for (const segment of segments) {
      if (segment.type === "patch") applySpecPatch(spec, segment.patch)
    }
    return { segments, spec }
  })
  protected readonly first = computed(() =>
    this.parsed().segments.findIndex((segment) => segment.type === "patch")
  )
}
