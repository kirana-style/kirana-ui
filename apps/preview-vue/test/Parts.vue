<!-- What a part draws for what it is given: a page's links with an `href` and without, and a
     slider given one number or a list. `ui` holds one base's parts. -->
<script setup lang="ts">
// oxlint-disable-next-line typescript/no-explicit-any
defineProps<{ ui: Record<string, any> }>()
</script>

<template>
  <component :is="ui.Pagination">
    <component :is="ui.PaginationContent">
      <component :is="ui.PaginationItem">
        <component :is="ui.PaginationPrevious" />
      </component>
      <component :is="ui.PaginationItem">
        <component :is="ui.PaginationLink" is-active>1</component>
      </component>
      <component :is="ui.PaginationItem">
        <component :is="ui.PaginationLink" href="#two">2</component>
      </component>
      <component :is="ui.PaginationItem">
        <component :is="ui.PaginationLink">3</component>
      </component>
      <component :is="ui.PaginationItem">
        <component :is="ui.PaginationNext" />
      </component>
    </component>
  </component>
  <div data-testid="one-number">
    <component :is="ui.Slider" :default-value="50" />
  </div>
  <div data-testid="a-list">
    <component :is="ui.Slider" :default-value="[25, 50]" />
  </div>
</template>
