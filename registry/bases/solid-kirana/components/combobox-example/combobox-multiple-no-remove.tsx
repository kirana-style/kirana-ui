import { For, omit } from "solid-js"
import { Example } from "../../components/example"
import { example } from "../../../../styles/example.styles"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "../../ui/combobox"
import type { JSX } from "@solidjs/web"
import type { Sx } from "@kirana-style/core"

export function ComboboxMultipleNoRemove(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  const frameworks = [
    "Next.js",
    "SvelteKit",
    "Nuxt.js",
    "Remix",
    "Astro",
  ] as const

  return (
    <Example
      title="Combobox Multiple (No Remove)"
      {...rest}
      class={local.class}
      sx={[local.sx]}
    >
      <Combobox
        multiple
        autoHighlight
        items={frameworks}
        defaultValue={[frameworks[0], frameworks[1]]}
      >
        <ComboboxChips sx={example.row}>
          <ComboboxValue>
            {(values) => (
              <>
                <For each={values}>
                  {(value) => (
                    <ComboboxChip value={value} showRemove={false}>
                      {value}
                    </ComboboxChip>
                  )}
                </For>
                <ComboboxChipsInput />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent>
          <ComboboxEmpty>No items found.</ComboboxEmpty>
          <ComboboxList>
            {({ item }) => <ComboboxItem value={item}>{item}</ComboboxItem>}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Example>
  )
}
