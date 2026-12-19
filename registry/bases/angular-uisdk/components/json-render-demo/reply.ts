/** A reply: its text where it falls, and the screen its patches build where the first one is. */
import { Component, computed, input } from "@angular/core"
import { css } from "@kirana-style/core"
import { space } from "../../../../core/scales"
import { specFromParts } from "../../../../lib/angular/json-render"
import { JsonRender } from "../../ui/json-render"
import { Message, MessageContent } from "../../ui/message"
import type { ChatMessage } from "./screens"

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
        @for (part of message().parts; track $index) {
          @if (part.type === "text") {
            <p>{{ part.text }}</p>
          } @else if ($index === first()) {
            <div kuiJsonRender [spec]="spec()" [loading]="streaming()"></div>
          }
        }
      </div>
    </div>
  `,
})
export class Reply {
  readonly message = input.required<ChatMessage>()
  readonly streaming = input(false)
  protected readonly styles = styles
  protected readonly spec = computed(() => specFromParts(this.message().parts))
  protected readonly first = computed(() =>
    this.message().parts.findIndex((part) => part.type === "data-spec")
  )
}
