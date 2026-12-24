<script lang="ts">
  import { css } from "@kirana-style/core"

  import IconPlaceholder from "../../../icons/IconPlaceholder.svelte"

  import { Bubble, BubbleContent } from "../ui/bubble"
  import { Button } from "../ui/button"
  import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
  } from "../ui/card"
  import { Marker, MarkerContent } from "../ui/marker"
  import { Message, MessageContent, MessageHeader } from "../ui/message"
  import {
    MessageScroller,
    MessageScrollerButton,
    MessageScrollerContent,
    MessageScrollerItem,
    MessageScrollerProvider,
    MessageScrollerViewport,
  } from "../ui/message-scroller"
  import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip"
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
    minH0Flex1P0: css({
      minHeight: "0",
      flex: "1 1 0%",
      paddingInline: { "*": null, base: "0" },
      paddingBlock: { "*": null, base: "0" },
    }),
    pCardSpacing: css({
      paddingInline: { "*": null, base: cardCtx.spacing },
      paddingBlock: { "*": null, base: cardCtx.spacing },
    }),
    flexFlexColItemsCenterGa: css({
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: { "*": null, base: space[2] },
      borderTopWidth: "1px",
      borderTopColor: theme.border,
      // Upstream's `[.border-t]:pt-(--card-spacing)`.
      paddingTop: cardCtx.spacing,
    }),
    full: css({ width: "100%" }),
    textXsTextMutedForegroun: css({
      fontSize: fontSize.xs,
      lineHeight: lineHeight.xs,
      color: theme.mutedForeground,
    }),
    mxAutoMaxWSmPx05TextCent: css({
      marginInline: "auto",
      maxWidth: containerSize.sm,
      paddingInline: spacing(0.5),
      textAlign: "center",
      fontSize: fontSize.xs,
      lineHeight: lineHeight.xs,
      textWrap: "balance",
      color: theme.mutedForeground,
    }),
  }

  const currentUser = "Grace"

  const initialItems = [
    {
      id: "group-1",
      type: "message",
      sender: "Grace",
      role: "participant",
      text: "@mary, the astrophage line keeps matching Venus energy output. Can you check my math?",
    },
    {
      id: "group-2",
      type: "message",
      sender: "Mary (Agent)",
      role: "assistant",
      text: "Yes. Confirmed. The curve points to a microorganism harvesting stellar energy and breeding near carbon dioxide. If @rocky agrees, this is the clue we need.",
    },
    {
      id: "group-3",
      type: "message",
      sender: "Grace",
      role: "participant",
      text: "ping @rocky",
      scrollAnchor: true,
    },
  ] satisfies GroupChatItem[]

  const rockyMarker = {
    id: "group-4",
    type: "event",
    text: "Rocky has joined the chat",
    scrollAnchor: true,
  } satisfies GroupChatItem

  const rockyMessage = {
    id: "group-5",
    type: "message",
    sender: "Rocky",
    role: "participant",
    text: "Amaze. Astrophage eats light, makes heat, goes to carbon dioxide. Rocky has fuel model. Grace is smart.",
  } satisfies GroupChatItem

  type GroupChatItem =
    | {
        id: string
        type: "event"
        text: string
        scrollAnchor?: boolean | undefined
      }
    | {
        id: string
        type: "message"
        sender: string
        role: "assistant" | "participant"
        text: string
        scrollAnchor?: boolean | undefined
      }

  let demoKey = $state(0)
  let rockyTurn = $state<"idle" | "marker" | "message">("idle")
  const items: GroupChatItem[] = $derived(
    rockyTurn === "message"
      ? [...initialItems, rockyMarker, rockyMessage]
      : rockyTurn === "marker"
        ? [...initialItems, rockyMarker]
        : initialItems
  )
  const buttonLabel = $derived(
    rockyTurn === "idle" ? "Add Rocky" : "Send Message as Rocky"
  )
  const isComplete = $derived(rockyTurn === "message")
</script>

{#snippet groupChatMessage(item: Extract<GroupChatItem, { type: "message" }>)}
  {const isCurrentUser = $derived(item.sender === currentUser)}
  <MessageScrollerItem messageId={item.id} scrollAnchor={item.scrollAnchor}>
    <Message align={isCurrentUser ? "end" : "start"}>
      <MessageContent>
        {#if !isCurrentUser}
          <MessageHeader>{item.sender}</MessageHeader>
        {/if}
        <Bubble
          variant={
            isCurrentUser
              ? "muted"
              : item.role === "assistant"
                ? "ghost"
                : "tinted"
          }
        >
          <BubbleContent>{item.text}</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  </MessageScrollerItem>
{/snippet}

{#snippet groupChatMarker(
  item: Extract<GroupChatItem, { type: "event" }>,
  scrollAnchor = false
)}
  <MessageScrollerItem {scrollAnchor}>
    <Marker variant="separator">
      <MarkerContent>{item.text}</MarkerContent>
    </Marker>
  </MessageScrollerItem>
{/snippet}

<div sx={page.example}>
  <MessageScrollerProvider>
    <div sx={styles.relativeFlexFlexColGap4}>
      <Card sx={styles.mxAutoH140WFullMaxWSmGap}>
        <CardHeader sx={styles.gap1BorderB}>
          <CardTitle>Group Chat</CardTitle>
          <CardDescription>
            A group chat with several participants and an assistant. The Marker
            is marked as a turn.
          </CardDescription>
          <CardAction>
            <Tooltip>
              <TooltipTrigger>
                {#snippet asChild(props)}
                  <Button
                    {...props()}
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Reset conversation"
                    disabled={rockyTurn === "idle"}
                    onclick={() => {
                      rockyTurn = "idle"
                      demoKey += 1
                    }}
                  >
                    <IconPlaceholder
                      lucide="RotateCwIcon"
                      tabler="IconRotateClockwise2"
                      hugeicons="Rotate01Icon"
                      phosphor="ArrowClockwiseIcon"
                      remixicon="RiRefreshLine"
                    />
                  </Button>
                {/snippet}
              </TooltipTrigger>
              <TooltipContent>
                <p>Reset</p>
              </TooltipContent>
            </Tooltip>
          </CardAction>
        </CardHeader>
        <CardContent sx={styles.minH0Flex1P0}>
          <MessageScrollerProvider>
            {#key demoKey}
              <MessageScroller>
                <MessageScrollerViewport>
                  <MessageScrollerContent sx={styles.pCardSpacing}>
                    {#each items as item (item.id)}
                      {#if item.type === "message"}
                        {@render groupChatMessage(item)}
                      {:else}
                        {@render groupChatMarker(item, item.scrollAnchor)}
                      {/if}
                    {/each}
                  </MessageScrollerContent>
                </MessageScrollerViewport>
                <MessageScrollerButton />
              </MessageScroller>
            {/key}
          </MessageScrollerProvider>
        </CardContent>
        <CardFooter sx={styles.flexFlexColItemsCenterGa}>
          <Button
            type="button"
            disabled={isComplete}
            onclick={() => {
              rockyTurn = rockyTurn === "idle" ? "marker" : "message"
            }}
            sx={styles.full}
            variant="secondary"
          >
            {buttonLabel}
          </Button>
          <p sx={styles.textXsTextMutedForegroun}>
            {rockyTurn === "idle"
              ? "This will create a marker and make it the anchor"
              : "Now send Rocky's reply into the conversation"}
          </p>
        </CardFooter>
      </Card>
      <div sx={styles.mxAutoMaxWSmPx05TextCent}>
        When a user joins, a marker is created. scrollAnchor on the marker marks
        it as the next turn
      </div>
    </div>
  </MessageScrollerProvider>
</div>
