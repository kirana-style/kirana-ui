<script lang="ts">
  import { css } from "@kirana-style/core"
  import { space } from "@workspace/registry/core/scales.ts"

  import { LANGUAGE as ARK_LANGUAGE } from "@workspace/registry/bases/svelte-ark/components/language-selector/index.ts"
  import { LANGUAGE as BITS_LANGUAGE } from "@workspace/registry/bases/svelte-bits/components/language-selector/index.ts"
  import { LANGUAGE as KIRANA_LANGUAGE } from "@workspace/registry/bases/svelte-kirana/components/language-selector/index.ts"
  import { LANGUAGE as UISDK_LANGUAGE } from "@workspace/registry/bases/svelte-uisdk/components/language-selector/index.ts"
  import type { LanguageContext } from "@workspace/registry/bases/svelte-ark/components/language-selector/index.ts"
  import { ICON_LIBRARY } from "@workspace/registry/icons/svelte.ts"
  import type { IconLibraryContext } from "@workspace/registry/icons/svelte.ts"
  import { setContext } from "svelte"
  import type { Component } from "svelte"

  import { design } from "./design.svelte"

  type Previews = Record<string, () => Promise<{ default: Component }>>

  /**
   * Each base's map of items, loaded by the page that names the base: a map holds a loader per
   * item, hundreds of them, so a frame that carried every base's would load four maps to show one
   * item.
   */
  const BASES: Record<string, () => Promise<{ previews: Previews }>> = {
    ark: () => import("@workspace/registry/bases/svelte-ark/previews.ts"),
    bits: () => import("@workspace/registry/bases/svelte-bits/previews.ts"),
    uisdk: () => import("@workspace/registry/bases/svelte-uisdk/previews.ts"),
    kirana: () => import("@workspace/registry/bases/svelte-kirana/previews.ts"),
  }

  setContext<IconLibraryContext>(
    ICON_LIBRARY,
    () => design.current.system.iconLibrary
  )
  // A right-to-left demo's language, from `?lang=` and the docs page's selector, under each base's
  // own key.
  for (const key of [
    ARK_LANGUAGE,
    BITS_LANGUAGE,
    KIRANA_LANGUAGE,
    UISDK_LANGUAGE,
  ])
    setContext<LanguageContext>(key, () => design.current.options.language)

  /**
   * One page per item, as `/preview/svelte/<base>/<item>` (Ark UI's, Bits UI's, ui-sdk's or Kirana
   * Primitives'), the showcase on Kirana Primitives and `/create`'s charts; anything else lists
   * them.
   */
  const route = location.pathname.match(
    /\/(ark|bits|uisdk|kirana)\/([a-z0-9-]+?)(?:\.html)?\/?$/
  )
  const base =
    route?.[1] ??
    location.pathname.match(/\/(ark|bits|uisdk|kirana)\/?$/)?.[1] ??
    "ark"
  const item = route?.[2]
  const isShowcase = item === "showcase" && base === "kirana"
  // The base's map, then the page's item from it, loaded only on its own page.
  const previews =
    isShowcase || item === "charts"
      ? undefined
      : (BASES[base] ?? BASES.ark)().then((module) => module.previews)

  const list = css({
    display: "flex",
    flexDirection: "column",
    gap: space[2],
    padding: space[6],
  })
</script>

<!-- The app's own pages, the home page's showcase (Kirana Primitives', the default base's) and
     `/create`'s charts, each loaded on its own page alone: the showcase's cards bring the AI SDK
     and a dozen components no item page needs. -->
{#if isShowcase}
  {#await import("./Showcase.svelte") then showcase}
    <showcase.default />
  {/await}
{:else if item === "charts"}
  {#await import("./Charts.svelte") then charts}
    <charts.default />
  {/await}
{:else if previews}
  {#await previews then map}
    {const load = $derived(item ? map[item] : undefined)}
    {#if load}
      {#await load() then module}
        <module.default />
      {/await}
      <!-- Sonner's toaster, as upstream's site mounts it on every page (`top-center`): loaded after
           the page, since only the items that call `toast()` need it. -->
      {#await
        base === "bits"
          ? import("@workspace/registry/bases/svelte-bits/ui/sonner/Toaster.svelte")
          : base === "uisdk"
            ? import("@workspace/registry/bases/svelte-uisdk/ui/sonner/Toaster.svelte")
            : import("@workspace/registry/bases/svelte-ark/ui/sonner/Toaster.svelte") then toaster
      }
        <toaster.default position="top-center" />
      {/await}
      <!-- The toast's toaster (Ark UI's or ui-sdk's), as React's preview mounts Base UI's beside every
           item. Bits UI has no toast. -->
      {#if base === "ark"}
        {#await
          import("@workspace/registry/bases/svelte-ark/ui/toast/Toaster.svelte") then toaster
        }
          <toaster.default />
        {/await}
      {:else if base === "uisdk"}
        {#await
          import("@workspace/registry/bases/svelte-uisdk/ui/toast/Toaster.svelte") then toaster
        }
          <toaster.default />
        {/await}
      {:else if base === "kirana"}
        {#await
          import("@workspace/registry/bases/svelte-kirana/ui/toast/Toaster.svelte") then toaster
        }
          <toaster.default />
        {/await}
      {/if}
    {:else}
      <nav sx={list}>
        {#each Object.keys(map) as name (name)}
          <a href={`/preview/svelte/${base}/${name}`}>{name}</a>
        {/each}
        {#if base === "kirana"}
          <a href={`/preview/svelte/${base}/showcase`}>showcase</a>
        {/if}
      </nav>
    {/if}
  {/await}
{/if}
