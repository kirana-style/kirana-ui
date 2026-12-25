<!-- What a part draws for what it is given: a page's links with an `href` and without, and, where
     the base has it here, a slider given one number. `ui` holds one base's parts. -->
<script lang="ts">
  // The parts of one base, by their export names.
  // oxlint-disable-next-line typescript/no-explicit-any
  let { ui }: { ui: Record<string, any> } = $props()
</script>

<ui.Pagination>
  <ui.PaginationContent>
    <ui.PaginationItem>
      <ui.PaginationPrevious />
    </ui.PaginationItem>
    <ui.PaginationItem>
      <ui.PaginationLink isActive>1</ui.PaginationLink>
    </ui.PaginationItem>
    <ui.PaginationItem>
      <ui.PaginationLink href="#two">2</ui.PaginationLink>
    </ui.PaginationItem>
    <ui.PaginationItem>
      <ui.PaginationLink>3</ui.PaginationLink>
    </ui.PaginationItem>
    <ui.PaginationItem>
      <ui.PaginationNext />
    </ui.PaginationItem>
  </ui.PaginationContent>
</ui.Pagination>

<div data-testid="one-number">
  <ui.Slider defaultValue={50} />
</div>
<div data-testid="a-list">
  <ui.Slider defaultValue={[25, 50]} />
</div>
