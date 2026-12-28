<script setup lang="ts">
import { LocaleProvider } from "@ark-ui/vue"
import { DirectionProvider } from "@kirana-ui/vue/direction"
import { ConfigProvider } from "reka-ui"
import { css } from "@kirana-style/core"
import { LANGUAGE as ARK_LANGUAGE } from "@workspace/registry/bases/vue-ark/components/language-selector/index.ts"
import { LANGUAGE as KIRANA_LANGUAGE } from "@workspace/registry/bases/vue-kirana/components/language-selector/index.ts"
import { LANGUAGE as REKA_LANGUAGE } from "@workspace/registry/bases/vue-reka/components/language-selector/index.ts"
import { LANGUAGE as UISDK_LANGUAGE } from "@workspace/registry/bases/vue-uisdk/components/language-selector/index.ts"
import { LANGUAGES } from "@workspace/registry/core/language.ts"
import { previewDirection } from "@workspace/registry/core/preview.ts"
import { space } from "@workspace/registry/core/scales.ts"
import {
  computed,
  defineAsyncComponent,
  defineComponent,
  onMounted,
  provide,
  ref,
  shallowRef,
} from "vue"
import type { Component } from "vue"

import { design } from "./design"

type Previews = Record<string, () => Promise<{ default: Component }>>

/**
 * Each base's map of items, loaded by the page that names the base: a map holds a loader per
 * item, hundreds of them, so a frame that carried every base's would load four maps to show one
 * item.
 */
const BASES: Record<string, () => Promise<{ previews: Previews }>> = {
  ark: () => import("@workspace/registry/bases/vue-ark/previews.ts"),
  reka: () => import("@workspace/registry/bases/vue-reka/previews.ts"),
  uisdk: () => import("@workspace/registry/bases/vue-uisdk/previews.ts"),
  kirana: () => import("@workspace/registry/bases/vue-kirana/previews.ts"),
}

/**
 * The app's own pages, the home page's showcase (Kirana Primitives', the default base's) and
 * `/create`'s charts, each loaded on its own page alone: the showcase's cards bring the AI SDK and
 * a dozen components no item page needs.
 */
const Showcase = defineAsyncComponent(() => import("./Showcase.vue"))
const Charts = defineAsyncComponent(() => import("./Charts.vue"))

/**
 * One page per item, as `/preview/vue/<base>/<item>` (Ark UI's, `ark`, Reka UI's, `reka`,
 * ui-sdk's, `uisdk`, or Kirana Primitives', `kirana`), the showcase on Kirana Primitives and
 * `/create`'s charts; anything else lists them.
 */
const [, base = "ark", item] =
  location.pathname.match(
    /\/(ark|reka|uisdk|kirana)\/([a-z0-9-]+?)(?:\.html)?\/?$/
  ) ??
  location.pathname.match(/\/(ark|reka|uisdk|kirana)\/?$/) ??
  []
const isShowcase = item === "showcase" && base === "kirana"
/** The base's map and the page's item from it, once the map has loaded. */
const page = shallowRef<{
  previews: Previews
  current?: Component | undefined
}>()
if (!isShowcase && item !== "charts")
  void (BASES[base] ?? BASES.ark)().then(({ previews }) => {
    const load = item ? previews[item] : undefined
    page.value = {
      previews,
      current: load ? defineAsyncComponent(load) : undefined,
    }
  })
const locale = computed(() => {
  const { language } = design.value.options
  if (language) return LANGUAGES[language].locale
  return previewDirection(design.value.options) === "rtl" ? "ar" : "en-US"
})
const direction = computed(() => previewDirection(design.value.options))
// A right-to-left demo's language, under each base's own key; one that the URL does not name is the
// demo's own.
const language = computed(() => design.value.options.language)
for (const key of [
  ARK_LANGUAGE,
  KIRANA_LANGUAGE,
  REKA_LANGUAGE,
  UISDK_LANGUAGE,
])
  provide(key, language)

/**
 * Sonner's toaster, as upstream's site mounts it on every page (`top-center`): loaded after the
 * page, since only the items that call `toast()` need it.
 */
const SonnerToaster = defineAsyncComponent(() =>
  base === "reka"
    ? import("@workspace/registry/bases/vue-reka/ui/sonner/Toaster.vue")
    : base === "uisdk"
      ? import("@workspace/registry/bases/vue-uisdk/ui/sonner/Toaster.vue")
      : import("@workspace/registry/bases/vue-ark/ui/sonner/Toaster.vue")
)
/** The toast's toaster, the base's own, as React's preview mounts Base UI's beside every item. */
const ToastToaster = defineAsyncComponent(() =>
  base === "reka"
    ? import("@workspace/registry/bases/vue-reka/ui/toast/Toaster.vue")
    : base === "uisdk"
      ? import("@workspace/registry/bases/vue-uisdk/ui/toast/Toaster.vue")
      : base === "kirana"
        ? import("@workspace/registry/bases/vue-kirana/ui/toast/Toaster.vue")
        : import("@workspace/registry/bases/vue-ark/ui/toast/Toaster.vue")
)
/** ui-sdk's parts read the direction they are laid out in, with no provider of their own. */
const Passthrough = defineComponent(
  (_, { slots }) =>
    () =>
      slots.default?.()
)
const provider = computed(() =>
  base === "reka"
    ? {
        is: ConfigProvider,
        props: { dir: direction.value, locale: locale.value },
      }
    : base === "uisdk"
      ? { is: Passthrough, props: {} }
      : base === "kirana"
        ? { is: DirectionProvider, props: { direction: direction.value } }
        : { is: LocaleProvider, props: { locale: locale.value } }
)
const mounted = ref(false)
onMounted(() => (mounted.value = true))

const list = css({
  display: "flex",
  flexDirection: "column",
  gap: space[2],
  padding: space[6],
})
</script>

<template>
  <!-- Each base's own direction and locale: Ark UI's provider, Reka UI's, Kirana Primitives' direction,
       or none (ui-sdk). -->
  <component :is="provider.is" v-bind="provider.props">
    <Showcase v-if="isShowcase" />
    <Charts v-else-if="item === 'charts'" />
    <component :is="page.current" v-else-if="page?.current" />
    <nav v-else-if="page" :sx="list">
      <a
        v-for="(_, name) in page.previews"
        :key="name"
        :href="`/preview/vue/${base}/${name}`"
      >
        {{ name }}
      </a>
      <a v-if="base === 'kirana'" :href="`/preview/vue/${base}/showcase`">
        showcase
      </a>
    </nav>
    <SonnerToaster v-if="mounted && page?.current" position="top-center" />
    <ToastToaster v-if="mounted && page?.current" />
  </component>
</template>
