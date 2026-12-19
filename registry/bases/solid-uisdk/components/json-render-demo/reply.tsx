/** A reply: its text where it falls, and the screen its patches build where the first one is. */
import { For, Match, Switch } from "solid-js"
import { css } from "@kirana-style/core"

import { space } from "../../../../core/scales"
import { useJsonRenderMessage } from "../../../../lib/solid2/json-render"
import { JsonRender } from "../../ui/json-render"
import { Message, MessageContent } from "../../ui/message"
import type { ChatMessage } from "./screens"

const styles = {
  messageContent: css({
    width: { "*": null, base: "100%" },
    gap: { "*": null, base: space[4] },
  }),
}

export function Reply(props: { message: ChatMessage; streaming: boolean }) {
  const reply = useJsonRenderMessage(() => props.message.parts)
  const first = () =>
    props.message.parts.findIndex((part) => part.type === "data-spec")
  return (
    <Message>
      <MessageContent sx={styles.messageContent}>
        <For each={props.message.parts}>
          {(part, index) => (
            <Switch>
              <Match when={part.type === "text" && part}>
                {(text) => <p>{text().text}</p>}
              </Match>
              <Match when={index() === first()}>
                <JsonRender spec={reply.spec} loading={props.streaming} />
              </Match>
            </Switch>
          )}
        </For>
      </MessageContent>
    </Message>
  )
}
