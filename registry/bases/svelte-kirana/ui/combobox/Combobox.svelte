<script
  lang="ts"
  generics="Value, Multiple extends boolean | undefined = false"
>
  import type { Snippet } from "svelte"
  import { Combobox } from "@kirana-ui/svelte/combobox"
  import type { RootProps } from "@kirana-ui/svelte/combobox"
  import { untrack } from "svelte"

  import { setCombobox } from "./context"

  /** What is chosen: one item (`null` for none), or a list of them in a `multiple` combobox. */
  type Chosen = Multiple extends true ? Value[] : Value | null

  /**
   * Kirana Primitives' combobox, with Base UI's items-driven API as Svelte's Ark UI parts take it: `items`
   * go to the list's snippet (Kirana Primitives filters the items by their text), and their labels to
   * Kirana Primitives' `items`, so the input shows a chosen item before the list opens (with none, as
   * when a virtualizer draws the rows, the list's children are drawn as written); `multiple` makes
   * `value` and `defaultValue` lists. The values are the items themselves, typed by them: `value`,
   * the highlight and the callbacks take an item (`Value`), or a list of them with `multiple`.
   */
  let {
    items,
    defaultValue,
    value: controlled,
    onValueChange,
    multiple,
    autoHighlight = false,
    disabled = false,
    itemToStringLabel,
    itemToStringValue: _itemToStringValue,
    highlightedValue,
    defaultHighlightedValue,
    onHighlightedValueChange,
    children,
    ...rest
  }: {
    /** The items, or groups of them (`{ value, items }`): the value is an item's either way. */
    items?:
      | readonly (Value | { value: unknown; items: readonly Value[] })[]
      | undefined
    defaultValue?: Chosen | undefined
    /** One item (`null` for none), or a list in a `multiple` combobox, with `onValueChange`. */
    value?: Chosen | undefined
    onValueChange?: ((details: { value: Chosen }) => void) | undefined
    multiple?: Multiple | undefined
    autoHighlight?: boolean | undefined
    disabled?: boolean | undefined
    itemToStringLabel?: ((item: Value) => string) | undefined
    /** Base UI's object values' keys: Kirana Primitives compares values itself, so taken only. */
    itemToStringValue?: ((item: Value) => string) | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } & Pick<
    // The highlight, Kirana Primitives' own, passed on: the item Enter chooses.
    RootProps<Value>,
    "highlightedValue" | "defaultHighlightedValue" | "onHighlightedValueChange"
  > = $props()

  const isGroup = (item: unknown): item is { items: unknown[] } =>
    typeof item === "object" &&
    item !== null &&
    Array.isArray((item as { items?: unknown }).items)
  // An item's name, for the parts too, which hold the items as `unknown`: a part cannot know `Value`.
  const label = (item: unknown) =>
    itemToStringLabel?.(item as Value) ??
    (typeof item === "object" && item !== null && "label" in item
      ? String((item as { label: unknown }).label)
      : String(item))
  const leaves = $derived(
    ((items ?? []) as readonly unknown[]).flatMap((item) =>
      isGroup(item) ? item.items : [item]
    )
  )
  const labels = $derived(
    leaves.map((item) => ({ value: item, label: label(item) }))
  )
  const list = (v: unknown) =>
    v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]

  // What `ComboboxValue` hands its snippet: the caller's while controlled, else the last chosen.
  // Raw, so an object item stays the item itself, which the root compares its values with, and not
  // a proxy of it.
  let own = $state.raw<unknown[]>(untrack(() => list(defaultValue)))
  const selected = $derived(controlled === undefined ? own : list(controlled))
  // Kirana Primitives' root holds the items as `unknown`; they are the caller's own, so `Value`.
  const report = (next: unknown) => {
    own = list(next)
    onValueChange?.({ value: next as Chosen })
  }

  setCombobox({
    get items() {
      return (items ?? []) as readonly unknown[]
    },
    get listed() {
      return items !== undefined
    },
    get selected() {
      return selected
    },
    label,
  })
</script>

<!--
  The highlight is bound to what the caller gives, and what the root writes back is left: given as a
  plain prop, the root keeps what it told as if a caller held it, and a list that is held loses an
  arrow pressed before the next row is drawn. The caller hears `onHighlightedValueChange`.
-->
{#if multiple}
  <Combobox.Root
    multiple
    items={labels}
    value={selected}
    onValueChange={(next: unknown[]) => report(next)}
    {autoHighlight}
    {disabled}
    bind:highlightedValue={() => highlightedValue, () => {}}
    {defaultHighlightedValue}
    onHighlightedValueChange={
      onHighlightedValueChange as RootProps["onHighlightedValueChange"]
    }
    {...rest}
  >
    {@render children?.()}
  </Combobox.Root>
{:else}
  <Combobox.Root
    items={labels}
    value={selected[0] ?? null}
    onValueChange={(next: unknown) => report(next)}
    {autoHighlight}
    {disabled}
    bind:highlightedValue={() => highlightedValue, () => {}}
    {defaultHighlightedValue}
    onHighlightedValueChange={
      onHighlightedValueChange as RootProps["onHighlightedValueChange"]
    }
    {...rest}
  >
    {@render children?.()}
  </Combobox.Root>
{/if}
