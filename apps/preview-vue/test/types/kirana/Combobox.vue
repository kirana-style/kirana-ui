<!-- Type checks, never mounted: the combobox on Kirana Primitives takes its items' type, which
     `vue-tsc` reads with `tsconfig.vue-kirana.json` before the build. The value and the highlight
     come back as an item, or a list of them with `multiple`; the element under each
     `@vue-expect-error` must not type-check. -->
<script setup lang="ts">
import { ref } from "vue"

import { Combobox } from "@workspace/registry/bases/vue-kirana/ui/combobox/index.ts"

const frameworks = ["Next.js", "SvelteKit", "Nuxt.js"]
const fixed = ["Next.js", "SvelteKit", "Nuxt.js"] as const
const timezones = [
  { value: "Americas", items: ["(GMT-5) New York", "(GMT-8) Los Angeles"] },
  { value: "Europe", items: ["(GMT+0) London", "(GMT+1) Paris"] },
]

const one = ref<string | null>(null)
const many = ref<string[]>([])
const highlighted = ref<string | null>(null)

const takesItem = (value: string | null) => value
const takesItems = (value: string[]) => value
const takesNumber = (value: number) => value
</script>

<template>
  <Combobox v-model="one" :items="frameworks" @update:model-value="takesItem" />
  <Combobox v-model="one" :items="fixed" default-value="Next.js" />
  <Combobox v-model="one" :items="timezones" />
  <Combobox
    v-model="many"
    multiple
    :items="frameworks"
    :default-value="[frameworks[0]!]"
    @update:model-value="takesItems"
  />
  <Combobox
    v-model:highlighted-value="highlighted"
    :items="frameworks"
    default-highlighted-value="SvelteKit"
    :item-to-string-label="(item) => item.toUpperCase()"
    :item-to-string-value="(item) => item.toLowerCase()"
    @highlighted-value-change="takesItem"
  />
  <!-- @vue-expect-error the value is an item, a string -->
  <Combobox :items="frameworks" @update:model-value="takesNumber" />
  <!-- @vue-expect-error without `multiple`, one item -->
  <Combobox :items="frameworks" @update:model-value="takesItems" />
  <!-- @vue-expect-error with `multiple`, a list -->
  <Combobox multiple :items="frameworks" @update:model-value="takesItem" />
  <!-- @vue-expect-error the highlight is an item too -->
  <Combobox :items="frameworks" @highlighted-value-change="takesNumber" />
  <!-- @vue-expect-error an item is named from a string -->
  <Combobox
    :items="frameworks"
    :item-to-string-label="(item: number) => `${item}`"
  />
</template>
