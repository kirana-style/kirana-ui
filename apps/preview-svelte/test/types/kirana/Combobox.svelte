<!-- Type checks, never mounted: the combobox on Kirana Primitives takes its items' type, which
     `svelte-check` reads with `tsconfig.svelte-kirana.json` before the build. The value and the
     highlight come back as an item, or a list of them with `multiple`; the line under each
     `@ts-expect-error` must not type-check. -->
<script lang="ts">
  import { Combobox } from "@workspace/registry/bases/svelte-kirana/ui/combobox/index.ts"

  const frameworks = ["Next.js", "SvelteKit", "Nuxt.js"]
  const fixed = ["Next.js", "SvelteKit", "Nuxt.js"] as const
  const timezones = [
    { value: "Americas", items: ["(GMT-5) New York", "(GMT-8) Los Angeles"] },
    { value: "Europe", items: ["(GMT+0) London", "(GMT+1) Paris"] },
  ]

  let one = $state<string | null>(null)
  let many = $state<string[]>([])
  let highlighted = $state<string | null>(null)

  const takesNumber = (value: number) => value
  const takesItem = (value: string | null) => value
  const takesItems = (value: string[]) => value
</script>

<Combobox
  items={frameworks}
  value={one}
  onValueChange={(details) => (one = details.value)}
/>
<Combobox
  items={fixed}
  value={one}
  defaultValue="Next.js"
  onValueChange={(details) => (one = details.value)}
/>
<Combobox
  items={timezones}
  value={one}
  onValueChange={(details) => (one = details.value)}
/>
<Combobox
  multiple
  items={frameworks}
  value={many}
  defaultValue={[frameworks[0]!]}
  onValueChange={(details) => (many = details.value)}
/>
<Combobox
  items={frameworks}
  highlightedValue={highlighted}
  defaultHighlightedValue="SvelteKit"
  onHighlightedValueChange={(value) => (highlighted = value)}
  itemToStringLabel={(item) => item.toUpperCase()}
  itemToStringValue={(item) => item.toLowerCase()}
/>
<Combobox
  items={frameworks}
  onValueChange={(details) => {
    // @ts-expect-error the value is an item, a string
    takesNumber(details.value)
  }}
/>
<Combobox
  items={frameworks}
  onValueChange={(details) => {
    // @ts-expect-error without `multiple`, one item
    takesItems(details.value)
  }}
/>
<Combobox
  multiple
  items={frameworks}
  onValueChange={(details) => {
    // @ts-expect-error with `multiple`, a list
    takesItem(details.value)
  }}
/>
<Combobox
  items={frameworks}
  onHighlightedValueChange={(value) => {
    // @ts-expect-error the highlight is an item too
    takesNumber(value)
  }}
/>
<Combobox
  items={frameworks}
  itemToStringLabel={(item) => {
    // @ts-expect-error an item is named from a string
    return `${takesNumber(item)}`
  }}
/>
