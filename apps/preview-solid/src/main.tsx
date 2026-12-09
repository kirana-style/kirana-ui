import "@fontsource-variable/inter"
import "@fontsource-variable/geist"
import "@kirana-style/core/stylesheet.css"
import "@workspace/registry/styles/reset.css"
// Code Block's typeset demo draws in the `typeset` layer, as React's preview loads it.
import "@workspace/registry/styles/typeset.css"
import { css, props } from "@kirana-style/core"
import { LanguageContext } from "@workspace/registry/bases/solid-ark/components/language-selector.tsx"
import { previews as arkPreviews } from "@workspace/registry/bases/solid-ark/previews.ts"
import { axes } from "@workspace/registry/core/axes.ts"
import { root } from "@workspace/registry/core/root.ts"
import { space } from "@workspace/registry/core/scales.ts"
import { IconLibraryContext } from "@workspace/registry/bases/solid-ark/ui/icon-placeholder.tsx"
import { page } from "@workspace/registry/styles/page.styles.ts"
import { For, lazy, Show } from "solid-js"
import { render } from "solid-js/web"

import { design, followDesign } from "./design"

// The design system lives on `<html>`: its tokens (`root`), the anchor the styles read the visual
// style through, the colour scheme, and the attributes the design names.
document.documentElement.className =
  props(root, axes.anchor, page.document).class ?? ""
document.body.className = props(page.body).class ?? ""
// The design: its families loaded when it names them (the page links Inter and Geist only), and
// followed as the framing page changes it.
followDesign()

const list = css({
  display: "flex",
  flexDirection: "column",
  gap: space[2],
  padding: space[6],
})

/**
 * One page per item, as `/preview/solid/ark/<item>`, the showcase and `/create`'s charts; anything
 * else lists them. Solid's other bases are on Solid 2, in an app of their own
 * (`apps/preview-solid2`).
 */
const item = location.pathname.match(/\/ark\/([a-z0-9-]+?)(?:\.html)?\/?$/)?.[1]
const previews = arkPreviews
// Loaded only on its own page, as the Svelte preview's.
const load = item ? previews[item] : undefined
const Current = load ? lazy(load) : undefined
/**
 * The app's own pages, the home page's showcase and `/create`'s charts, each loaded on its own page
 * alone: the showcase's cards bring the AI SDK and a dozen components no item page needs.
 */
const Showcase = lazy(() =>
  import("./showcase").then((module) => ({ default: module.Showcase }))
)
const Charts = lazy(() =>
  import("./charts").then((module) => ({ default: module.Charts }))
)
// Sonner's toaster, as upstream's site mounts it on every page (`top-center`): loaded after the
// page, since only the items that call `toast()` need it.
const Toaster = lazy(() =>
  import("@workspace/registry/bases/solid-ark/ui/sonner.tsx").then(
    (module) => ({ default: module.Toaster })
  )
)
// The toast's toaster, as React's preview mounts Base UI's beside every item.
const ToastToaster = lazy(() =>
  import("@workspace/registry/bases/solid-ark/ui/toast.tsx").then((module) => ({
    default: module.Toaster,
  }))
)

render(
  () => (
    <IconLibraryContext.Provider value={() => design().system.iconLibrary}>
      {/* A right-to-left demo's language, from `?lang=` and the docs page's selector. */}
      <LanguageContext.Provider value={() => design().options.language}>
        <Show when={item !== "showcase"} fallback={<Showcase />}>
          {item === "charts" ? (
            <Charts />
          ) : Current ? (
            <>
              <Current />
              <Toaster position="top-center" />
              <ToastToaster />
            </>
          ) : (
            <nav sx={list}>
              <For each={[...Object.keys(previews), "showcase"]}>
                {(name) => <a href={`/preview/solid/ark/${name}`}>{name}</a>}
              </For>
            </nav>
          )}
        </Show>
      </LanguageContext.Provider>
    </IconLibraryContext.Provider>
  ),
  document.getElementById("app")!
)
