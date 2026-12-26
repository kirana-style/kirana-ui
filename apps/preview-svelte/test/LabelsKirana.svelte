<!-- A carousel of two slides, a message scroller of one message and a rating on Kirana
     Primitives' base, inside a labels provider when `labels` is given. The icon library's
     context is the preview page's (`Host.svelte`). -->
<script lang="ts">
  import { setContext } from "svelte"

  import {
    Carousel,
    CarouselContent,
    CarouselItem,
  } from "@workspace/registry/bases/svelte-kirana/ui/carousel/index.ts"
  import {
    MessageScroller,
    MessageScrollerContent,
    MessageScrollerItem,
    MessageScrollerProvider,
    MessageScrollerViewport,
  } from "@workspace/registry/bases/svelte-kirana/ui/message-scroller/index.ts"
  import { Rating } from "@workspace/registry/bases/svelte-kirana/ui/rating/index.ts"
  import type { LabelOverrides } from "@workspace/registry/lib/labels.ts"
  import { LabelsProvider } from "@workspace/registry/lib/svelte/labels-provider.ts"
  import { ICON_LIBRARY } from "@workspace/registry/icons/svelte.ts"
  import type { IconLibraryContext } from "@workspace/registry/icons/svelte.ts"

  import { design } from "../src/design.svelte"

  let { labels }: { labels?: LabelOverrides | undefined } = $props()

  setContext<IconLibraryContext>(
    ICON_LIBRARY,
    () => design.current.system.iconLibrary
  )
</script>

{#snippet parts()}
  <Carousel aria-label="Photos">
    <CarouselContent>
      <CarouselItem aria-label="1 of 2">One</CarouselItem>
      <CarouselItem aria-label="2 of 2">Two</CarouselItem>
    </CarouselContent>
  </Carousel>
  <MessageScrollerProvider>
    <MessageScroller>
      <MessageScrollerViewport>
        <MessageScrollerContent>
          <MessageScrollerItem messageId="hello">Hello</MessageScrollerItem>
        </MessageScrollerContent>
      </MessageScrollerViewport>
    </MessageScroller>
  </MessageScrollerProvider>
  <Rating aria-label="Your stay" />
{/snippet}

{#if labels}
  <LabelsProvider {labels}>
    {@render parts()}
  </LabelsProvider>
{:else}
  {@render parts()}
{/if}
