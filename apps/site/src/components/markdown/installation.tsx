/**
 * `<!-- ::installation name="button" combinations="react/base,vue/ark" -->`: the docs registry's
 * section with this site's commands. The command is `kirana-style ui add`, and for React
 * shadcn/ui's CLI too, from the registry's export; the steps by hand start from `ui init`. With
 * `runtimes` (an AI Elements pattern) a last step installs the reader's chat runtime
 * (`lib/runtime.ts`) for the framework shown.
 */
import type { ComponentProps } from "react"
import { useCombination } from "@kirana-docs/react/components"
import { useDocs } from "@kirana-docs/react/provider"
import { css } from "@kirana-style/core"

import { Installation } from "@/components/docs/installation"
import { switchLook } from "@/design/kit/switch"
import { fontSize, lineHeight, spacing, theme } from "@/design/tokens"
import { RUNTIMES, runtimePackages, useRuntime } from "@/lib/runtime"

import { SiteInstallTabs } from "./install-tabs"

const styles = {
  note: css({
    marginBlockEnd: spacing[3],
    color: theme.mutedForeground,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
  }),
  // The section's own margin follows it.
  last: css({ marginBlockEnd: 0 }),
  // The chat runtime's step, under the component's install.
  runtime: css({ marginBlockStart: spacing[5] }),
}

type Props = ComponentProps<typeof Installation>

/** The registry's items `kirana-style ui init` installs: never a step of their own. */
const PROVIDED = ["kirana", "sx"]

const command: NonNullable<Props["command"]> = (names) => ({
  exec: `kirana-style ui add ${names.join(" ")}`,
})

/** shadcn/ui's CLI installs React, on every base. */
const more: NonNullable<Props["more"]> = ({ names, combination }) =>
  (combination?.id.startsWith("react/") ?? true) ? (
    <ShadcnCommand names={names} />
  ) : null

function ShadcnCommand({ names }: { names: readonly string[] }) {
  const { Link } = useDocs()
  return (
    <>
      <p sx={styles.note}>
        Or with shadcn/ui&apos;s CLI, from the registry&apos;s{" "}
        <Link href="/docs/shadcn">export</Link>:
      </p>
      <SiteInstallTabs
        run={`shadcn@latest add ${names.map((each) => `@kirana/${each}`).join(" ")}`}
        sx={styles.last}
      />
    </>
  )
}

export function SiteInstallation({
  runtimes,
  ...item
}: Pick<Props, "name" | "combinations"> & {
  /** `ai-sdk,tanstack-ai`: the pattern chats, on either runtime. */
  runtimes?: string
}) {
  return (
    <>
      <Installation
        {...item}
        command={command}
        more={more}
        setup={{
          title:
            "Set up Kirana and the design system, if the project has neither:",
          request: {
            dev: "@kirana-style/registry",
            exec: "kirana-style ui init",
          },
        }}
        provided={PROVIDED}
        skipPackage={(each) => each.startsWith("@kirana-style/")}
        pageOf={(each) => `/docs/components/${each}`}
        Install={SiteInstallTabs}
        listSx={switchLook.list}
        tabSx={switchLook.tab}
      />
      {runtimes ? <RuntimeStep combinations={item.combinations} /> : null}
    </>
  )
}

/** The chat runtime's packages, under the component's install. */
function RuntimeStep({ combinations }: { combinations: string | undefined }) {
  const runtime = useRuntime()
  const { current } = useCombination(combinations?.split(","))
  const { packages, note } = runtimePackages(
    runtime,
    current?.id ?? "react/kirana"
  )
  const label = RUNTIMES.find((each) => each.id === runtime)?.label
  return (
    <div sx={styles.runtime}>
      <p sx={styles.note}>
        Then the chat runtime, {runtime === "ai-sdk" ? "the AI SDK" : label}{" "}
        (the switch at the top of the page):
      </p>
      <SiteInstallTabs packages={packages} />
      {note ? <p sx={styles.note}>{note}</p> : null}
    </div>
  )
}
