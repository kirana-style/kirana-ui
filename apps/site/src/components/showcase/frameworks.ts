/**
 * The frameworks the showcase switches between, each with the combination its grid is drawn on,
 * the framework's default base, Kirana Primitives (`react/kirana` …), and its mark. Each is its
 * preview app's showcase page, `/preview/<framework>/<base>/showcase`; choosing one saves that
 * combination as the docs' shared choice.
 */
import type { SvglIcon } from "@workspace/docs-ui/brand-icon.tsx"
import angularLogo from "@workspace/docs-ui/brands/angular.svg?url"
import reactDark from "@workspace/docs-ui/brands/react_dark.svg?url"
import reactLight from "@workspace/docs-ui/brands/react_light.svg?url"
import solidLogo from "@workspace/docs-ui/brands/solidjs.svg?url"
import svelteLogo from "@workspace/docs-ui/brands/svelte.svg?url"
import vueLogo from "@workspace/docs-ui/brands/vue.svg?url"

export type ShowcaseFramework = {
  id: string
  label: string
  /** The combination its showcase page is drawn on, as the docs name them. */
  combination: string
  icon: SvglIcon
  /** Upstream's whole home, its rails beside the grid: framed across the band, as React's. */
  full?: true
}

export const SHOWCASE_FRAMEWORKS: readonly ShowcaseFramework[] = [
  {
    id: "react",
    label: "React",
    combination: "react/kirana",
    full: true,
    icon: {
      title: "React",
      url: "https://react.dev",
      route: { light: reactLight, dark: reactDark },
    },
  },
  {
    id: "vue",
    label: "Vue",
    combination: "vue/kirana",
    full: true,
    icon: { title: "Vue", url: "https://vuejs.org", route: vueLogo },
  },
  {
    id: "svelte",
    label: "Svelte",
    combination: "svelte/kirana",
    full: true,
    icon: { title: "Svelte", url: "https://svelte.dev", route: svelteLogo },
  },
  {
    id: "solid",
    label: "Solid",
    combination: "solid/kirana",
    full: true,
    icon: { title: "Solid", url: "https://www.solidjs.com", route: solidLogo },
  },
  {
    id: "angular",
    label: "Angular",
    combination: "angular/kirana",
    full: true,
    icon: { title: "Angular", url: "https://angular.dev", route: angularLogo },
  },
]
