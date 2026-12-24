<script lang="ts">
  import { css } from "@kirana-style/core"

  import OpeningPositionScroller from "../components/message-scroller-opening-position/OpeningPositionScroller.svelte"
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

  const messages = [
    {
      id: "open-1",
      role: "user",
      text: "This is the first message the user sent in the conversation.",
    },
    {
      id: "open-2",
      role: "assistant",
      text: "Workspace creation rose 8%, but first invite completion only rose 2%.",
    },
    {
      id: "open-3",
      role: "user",
      text: "This is the last message the user sent in the conversation.",
    },
    {
      id: "open-4",
      role: "assistant",
      text: "Start with the invite step. Teams are creating workspaces but waiting to add collaborators.\n\nRecommended follow-up:\n\n1. Compare invite drop-off by account size.\n2. Check whether users who skip invites still return within 24 hours.\n3. Review the empty-state copy on the first project screen.\n4. Segment activation by template, since template users may not need invites right away.\n\nIf that pattern holds, the next experiment should make collaboration useful earlier instead of prompting for invites harder.",
    },
  ] satisfies Array<{
    id: string
    role: "user" | "assistant"
    text: string
  }>

  const positions = [
    { value: "start", label: "start" },
    { value: "end", label: "end" },
    { value: "last-anchor", label: "last-anchor" },
  ] satisfies Array<{
    value: "start" | "end" | "last-anchor"
    label: string
  }>

  let positionKey = $state(0)
  let position = $state<"start" | "end" | "last-anchor">("last-anchor")
</script>

<div sx={page.example}>
  <div sx={styles.relativeFlexFlexColGap4}>
    <Card sx={styles.mxAutoH140WFullMaxWSmGap}>
      <CardHeader sx={styles.gap1BorderB}>
        <CardTitle>Opening Position</CardTitle>
        <CardDescription>
          Choose where a saved transcript opens.
        </CardDescription>
      </CardHeader>
      <CardContent sx={styles.flex1OverflowHiddenP0}>
        <MessageScrollerProvider>
          <OpeningPositionScroller {messages} {position} {positionKey} />
        </MessageScrollerProvider>
      </CardContent>
      <CardFooter sx={styles.flexItemsCenterJustifyCe}>
        <Tabs
          value={position}
          onValueChange={(details: { value: string }) => {
            const value = details.value
            if (
              value === "start" ||
              value === "end" ||
              value === "last-anchor"
            ) {
              position = value
              positionKey += 1
            }
          }}
          sx={styles.full}
        >
          <TabsList sx={styles.full}>
            {#each positions as option (option.value)}
              <TabsTrigger value={option.value}>
                {option.label}
              </TabsTrigger>
            {/each}
          </TabsList>
        </Tabs>
      </CardFooter>
    </Card>
    <div sx={styles.mxAutoMaxWSmPx05TextCent}>
      Toggle the defaultScrollPosition to see where the transcript starts when
      you open the thread
    </div>
  </div>
</div>
