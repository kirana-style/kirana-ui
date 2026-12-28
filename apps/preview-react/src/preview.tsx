/**
 * One React item alone on its page, `/preview/react/<base>/<item>`, in the design its URL names
 * (`?preset=`, upstream's axis parameters, `rtl`, `pointer`), on the server, which prerenders it,
 * and in the browser, which hydrates it.
 */
import {
  Suspense,
  createContext,
  lazy,
  startTransition,
  use,
  useEffect,
  useState,
} from "react"
import type { ComponentType, ReactNode } from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { Tooltip } from "@base-ui/react/tooltip"
import { css } from "@kirana-style/core"
import { I18nProvider } from "react-aria-components"

import type { DesignSystem } from "@workspace/registry/core/config"
import { LANGUAGES } from "@workspace/registry/core/language"
import {
  followPageDesign,
  previewDirection,
  readPageDesign,
} from "@workspace/registry/core/preview"
import { LanguageProvider } from "@workspace/registry/lib/language"
import type { PreviewDesign } from "@workspace/registry/core/preview"
import { IconLibraryProvider } from "@workspace/registry/icons/icon-placeholder"

type Previews = Record<string, () => Promise<{ default: ComponentType }>>

/** What a base wraps each of its items in, if anything: ui-sdk's providers. */
type Frame = ComponentType<{ direction: "ltr" | "rtl"; children: ReactNode }>

/**
 * Each base's map of items: small, since each item is its own chunk, loaded only on its own page;
 * and its frame, loaded with it, so no other base's page carries it.
 */
const BASES: Record<
  string,
  () => Promise<{ previews: Previews; Frame?: Frame }>
> = {
  base: () => import("@workspace/registry/bases/react-base/previews"),
  aria: () => import("@workspace/registry/bases/react-aria/previews"),
  uisdk: () => import("@workspace/registry/bases/react-uisdk/previews"),
  kirana: () => import("@workspace/registry/bases/react-kirana/previews"),
}

/**
 * The app's own pages beside the registry's items: the home page's React showcase on the default
 * base, Kirana Primitives, as every framework's preview app has its own (`./showcase.tsx`), and
 * `/create`'s charts preview on each base (`./charts-<base>.tsx`).
 */
const APP_PAGES: Record<string, Previews> = {
  base: { charts: () => import("./charts-base") },
  aria: { charts: () => import("./charts-aria") },
  uisdk: { charts: () => import("./charts-uisdk") },
  kirana: {
    showcase: () => import("./showcase"),
    charts: () => import("./charts-kirana"),
  },
}

/** Every page the app has, as `[base, item]`. */
export async function previewPages(): Promise<[string, string][]> {
  const pages = await Promise.all(
    Object.entries(BASES).map(async ([base, load]) =>
      [
        ...Object.keys((await load()).previews),
        ...Object.keys(APP_PAGES[base] ?? {}),
      ].map((item): [string, string] => [base, item])
    )
  )
  return pages.flat()
}

/**
 * An item's component, or `undefined` for a name its base does not have. An app page is drawn
 * with its base's components, so it renders in the base's frame as the base's items do.
 */
export async function loadItem(
  base: string,
  item: string
): Promise<ComponentType | undefined> {
  const [module, page] = await Promise.all([
    BASES[base]?.(),
    APP_PAGES[base]?.[item]?.(),
  ])
  if (!module) return undefined
  const load = item in module.previews ? module.previews[item] : undefined
  const Own = page?.default ?? (load && (await load()).default)
  if (!Own) return undefined
  const BaseFrame = module.Frame
  if (!BaseFrame) return Own
  return function Framed() {
    return (
      <BaseFrame direction={use(PageDirection)}>
        <Own />
      </BaseFrame>
    )
  }
}

/** The page's direction, which a base's frame hands its own provider. */
const PageDirection = createContext<"ltr" | "rtl">("ltr")

/**
 * The element the page renders into, out of the layout: the item lays out as `<body>`'s child, as
 * upstream's preview page draws it.
 */
export const frame = css({ display: "contents" })

/**
 * Sonner's toaster, as upstream's site mounts it on every page (`top-center`): loaded after the
 * page, since only the items that call `toast()` need it.
 */
const SonnerToaster = lazy(() =>
  import("@workspace/registry/bases/react-base/ui/sonner").then((module) => ({
    default: module.Toaster,
  }))
)

/** ui-sdk's, which is over its modals. */
const UisdkSonner = lazy(() =>
  import("@workspace/registry/bases/react-uisdk/ui/sonner").then((module) => ({
    default: module.Toaster,
  }))
)

/** Base UI's toaster, which upstream's preview page mounts beside every Base UI item. */
const BaseToaster = lazy(() =>
  import("@workspace/registry/bases/react-base/ui/toast").then((module) => ({
    default: module.Toaster,
  }))
)

/** ui-sdk's, which its base's items' `toast.add` show, as Base UI's toaster beside Base UI's. */
const UisdkToaster = lazy(() =>
  import("@workspace/registry/bases/react-uisdk/ui/toast").then((module) => ({
    default: module.Toaster,
  }))
)

/** Kirana Primitives', which its base's items' `toast.add` show, as ui-sdk's beside ui-sdk's. */
const KiranaToaster = lazy(() =>
  import("@workspace/registry/bases/react-kirana/ui/toast").then((module) => ({
    default: module.Toaster,
  }))
)

/** Inter and Geist, which the page links. */
const LINKED = new Set<string>(["inter", "geist", "inherit"])

/** The design's families, the loader fetched only when a design names one the page does not link. */
function loadDesignFonts(system: Pick<DesignSystem, "font" | "fontHeading">) {
  if (LINKED.has(system.font) && LINKED.has(system.fontHeading)) return
  void import("@workspace/fonts").then((fonts) => fonts.loadDesignFonts(system))
}

/** A right-to-left demo's family (Noto Sans Arabic or Hebrew), as upstream's previews read them. */
function loadLanguageFont(language: string | undefined) {
  if (!language || language === "en") return
  void import("@workspace/fonts").then((fonts) =>
    fonts.loadLanguageFont(language)
  )
}

/**
 * The page's design. The first render is the prerendered page's, the default, so it hydrates; then
 * the URL's or the saved one, which the inline script has already written on `<html>`, and every
 * design a framing page sends (`followPageDesign`). Only what `<html>` does not carry reads it: the
 * direction and the icon library.
 */
function usePreviewDesign(): [PreviewDesign, boolean] {
  const [design, setDesign] = useState(() => readPageDesign("", ""))
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => {
    const first = followPageDesign((next) => {
      setDesign(next)
      loadDesignFonts(next.system)
      loadLanguageFont(next.options.language)
    })
    loadDesignFonts(first.system)
    loadLanguageFont(first.options.language)
    startTransition(() => {
      setDesign(first)
      setHydrated(true)
    })
  }, [])
  return [design, hydrated]
}

export function Preview({ base, Item }: { base: string; Item: ComponentType }) {
  const [design, hydrated] = usePreviewDesign()
  const { language } = design.options
  const dir = previewDirection(design.options)
  const locale = language
    ? LANGUAGES[language].locale
    : dir === "rtl"
      ? "ar"
      : "en-US"
  return (
    <DirectionProvider direction={dir}>
      <I18nProvider locale={locale}>
        <IconLibraryProvider library={design.system.iconLibrary}>
          {/* A right-to-left demo's language; one that the URL does not name is the demo's own. */}
          <LanguageProvider language={language}>
            {/* Upstream's site wraps every page in `TooltipProvider delay={0}`, so a Base UI tooltip
                opens at once where it would wait its own 600ms. */}
            <Tooltip.Provider delay={0}>
              {/* ui-sdk's tooltips take the same delay from its base's frame (`loadItem`). */}
              <PageDirection value={dir}>
                <Item />
              </PageDirection>
            </Tooltip.Provider>
          </LanguageProvider>
          {hydrated && (
            <Suspense>
              {base === "uisdk" ? (
                <UisdkSonner position="top-center" />
              ) : (
                <SonnerToaster position="top-center" />
              )}
              {base === "base" && <BaseToaster />}
              {base === "uisdk" && <UisdkToaster />}
              {base === "kirana" && <KiranaToaster />}
            </Suspense>
          )}
        </IconLibraryProvider>
      </I18nProvider>
    </DirectionProvider>
  )
}
