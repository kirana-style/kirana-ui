/**
 * A reply: its prose, and the screen its patch lines build where the first one is. A line still
 * being written is not prose: it is left out until it parses.
 */
import { applySpecPatch, splitSpecText } from "@json-render/core"
import type { Spec, SpecSegment } from "@json-render/core"
import type { UIMessage } from "@tanstack/ai-client"
import { For, Match, Switch, createMemo } from "solid-js"
import { css } from "@kirana-style/core"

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

/** A text segment's prose, or none for a patch or a line still being written. */
function prose(segment: SpecSegment) {
  if (segment.type !== "text") return undefined
  const text = segment.text.trim()
  return text && !text.startsWith("{") ? text : undefined
}

export function Reply(props: { message: UIMessage; streaming: boolean }) {
  const text = createMemo(() => getMessageText(props.message))
  const parsed = createMemo(() => {
    const segments = splitSpecText(text()).segments
    const spec: Spec = { root: "", elements: {} }
    for (const segment of segments) {
      if (segment.type === "patch") applySpecPatch(spec, segment.patch)
    }
    return { segments, spec }
  })
  const first = () =>
    parsed().segments.findIndex((segment) => segment.type === "patch")
  return (
    <Message>
      <MessageContent sx={styles.messageContent}>
        {/* By place: the segments are parsed afresh as the reply streams. */}
        <For each={parsed().segments} keyed={false}>
          {(segment, index) => (
            <Switch>
              <Match when={prose(segment())}>{(line) => <p>{line()}</p>}</Match>
              <Match when={index === first()}>
                <JsonRender spec={parsed().spec} loading={props.streaming} />
              </Match>
            </Switch>
          )}
        </For>
      </MessageContent>
    </Message>
  )
}
