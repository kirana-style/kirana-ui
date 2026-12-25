<script setup lang="ts">
import { css } from "@kirana-style/core"
import { ref } from "vue"

import {
  containerSize,
  fontSize,
  lineHeight,
  space,
  spacing,
} from "../../../core/scales"
import { theme } from "../../../core/tokens"
import { cardCtx } from "../../../core/context"
import { page } from "../../../styles/page.styles"
import OpeningPositionScroller from "../components/message-scroller-opening-position/OpeningPositionScroller.vue"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card"
import { MessageScrollerProvider } from "../ui/message-scroller"
import { Tabs, TabsList, TabsTrigger } from "../ui/tabs"

const styles = {
  relativeFlexFlexColGap4: css({
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: space[4],
  }),
  mxAutoH140WFullMaxWSmGap: css({
    marginInline: "auto",
    height: { "*": null, base: spacing(140) },
    width: { "*": null, base: "100%" },
    maxWidth: containerSize.sm,
    gap: { "*": null, base: space[0] },
  }),
  gap1BorderB: css({
    gap: { "*": null, base: space[1] },
    borderBottomWidth: "1px",
    borderBottomColor: theme.border,
    // Upstream's `[.border-b]:pb-(--card-spacing)`.
    paddingBottom: cardCtx.spacing,
  }),
  flex1OverflowHiddenP0: css({
    flex: 1,
    overflow: "hidden",
    padding: { "*": null, base: "0" },
  }),
  flexItemsCenterJustifyCe: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderTopWidth: "1px",
    borderTopColor: theme.border,
    // Upstream's `[.border-t]:pt-(--card-spacing)`.
    paddingTop: cardCtx.spacing,
  }),
  full: css({ width: "100%" }),
  mxAutoMaxWSmPx05TextCent: css({
    marginInline: "auto",
    maxWidth: containerSize.sm,
    paddingInline: { "*": null, base: spacing(0.5) },
    textAlign: "center",
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: theme.mutedForeground,
  }),
}

const positions = [
  { value: "start", label: "start" },
  { value: "end", label: "end" },
  { value: "last-anchor", label: "last-anchor" },
] satisfies Array<{
  value: "start" | "end" | "last-anchor"
  label: string
}>

const positionKey = ref(0)
const position = ref<"start" | "end" | "last-anchor">("last-anchor")

function onPositionChange(value: string | undefined) {
  if (value === "start" || value === "end" || value === "last-anchor") {
    position.value = value
    positionKey.value++
  }
}
</script>

<template>
  <div :sx="page.example">
    <div :sx="styles.relativeFlexFlexColGap4">
      <Card :sx="styles.mxAutoH140WFullMaxWSmGap">
        <CardHeader :sx="styles.gap1BorderB">
          <CardTitle>Opening Position</CardTitle>
          <CardDescription>
            Choose where a saved transcript opens.
          </CardDescription>
        </CardHeader>
        <CardContent :sx="styles.flex1OverflowHiddenP0">
          <MessageScrollerProvider>
            <OpeningPositionScroller
              :position="position"
              :position-key="positionKey"
            />
          </MessageScrollerProvider>
        </CardContent>
        <CardFooter :sx="styles.flexItemsCenterJustifyCe">
          <Tabs
            :model-value="position"
            :sx="styles.full"
            @update:model-value="onPositionChange"
          >
            <TabsList :sx="styles.full">
              <TabsTrigger
                v-for="option in positions"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardFooter>
      </Card>
      <div :sx="styles.mxAutoMaxWSmPx05TextCent">
        Toggle the defaultScrollPosition to see where the transcript starts when
        you open the thread
      </div>
    </div>
  </div>
</template>
