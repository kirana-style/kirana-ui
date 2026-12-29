/**
 * `<!-- ::components-matrix -->`: the docs registry's matrix of where each component is, with this
 * site's switch and each headless library's logo where it has one.
 */
import type { ComponentProps } from "react"
import type { Matrix, MatrixColumn } from "@kirana-docs/react/matrix"

import { ComponentsMatrix } from "@/components/docs/components-matrix"
import { BaseLogo, hasBaseLogo } from "@/design/base-logos"
import { switchLook } from "@/design/kit/switch"
import type { Base } from "@workspace/registry/core/config"

function mark({ id }: MatrixColumn) {
  const name = id.split("/")[1] as Base
  return hasBaseLogo(name) ? <BaseLogo base={name} /> : null
}

/** What the pages call a base: a headless library. */
const words = {
  summary: ({ rows, frameworks, bases, everywhere, exclusive }: Matrix) =>
    `${rows.length} components in ${frameworks.length} frameworks, on ${bases} headless libraries: ${everywhere} are on every one of them, and ${exclusive} on Kirana Primitives only.`,
  caption: (framework: string | undefined) =>
    framework
      ? `Each component, and the headless libraries it is on with ${framework}`
      : "Each component, and how many of each framework's headless libraries it is on",
  bases: (count: number) => `${count} libraries`,
  show: (framework: string) => `${framework}: show its libraries by name`,
  empty: "Every component is on each of these libraries.",
  legendNo: "Not on that library",
  legendMarks:
    "A mark is one of the framework's headless libraries, faint where the component is not on it. A framework's name shows its libraries by name.",
}

export function SiteMatrix(
  props: Pick<ComponentProps<typeof ComponentsMatrix>, "section">
) {
  return (
    <ComponentsMatrix
      {...props}
      // The page's own HTML holds no link for each of a thousand ticks: the prerender would
      // follow them all.
      links="hydrated"
      mark={mark}
      words={words}
      listSx={switchLook.list}
      tabSx={switchLook.tab}
    />
  )
}
