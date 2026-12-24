<script lang="ts">
  import { Button } from "../ui/button"
  import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
  } from "../ui/sheet"
  import { css } from "@kirana-style/core"
  import { leading, space } from "../../../core/scales"
  import { page } from "../../../styles/page.styles"

  const styles = {
    div: css({
      display: "flex",
      flexWrap: "wrap",
      gap: space[2],
    }),
    button: css({
      textTransform: { "*": null, base: "capitalize" },
    }),
    sheetContent: css({
      maxHeight: {
        '[data-side="bottom"]': "50vh",
        '[data-side="top"]': "50vh",
      },
    }),
    div2: css({
      scrollbarWidth: "none",
      overflowY: "auto",
      paddingInline: space[4],
    }),
    p: css({
      marginBottom: space[2],
      lineHeight: leading.relaxed,
    }),
  }

  const SHEET_SIDES = ["top", "right", "bottom", "left"] as const
</script>

<div sx={page.example}>
  <div sx={styles.div}>
    {#each SHEET_SIDES as side (side)}
      <Sheet>
        <SheetTrigger>
          {#snippet asChild(props)}
            <Button
              {...props()}
              class={props().class}
              style={props().style}
              variant="outline"
              sx={styles.button}
            >
              {side}
            </Button>
          {/snippet}
        </SheetTrigger>
        <SheetContent {side} sx={styles.sheetContent}>
          <SheetHeader>
            <SheetTitle>Edit profile</SheetTitle>
            <SheetDescription>
              Make changes to your profile here. Click save when you're done.
            </SheetDescription>
          </SheetHeader>
          <div sx={styles.div2}>
            {#each Array.from({ length: 10 }) as _, index (index)}
              <p sx={styles.p}>
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
                eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut
                enim ad minim veniam, quis nostrud exercitation ullamco laboris
                nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor
                in reprehenderit in voluptate velit esse cillum dolore eu fugiat
                nulla pariatur. Excepteur sint occaecat cupidatat non proident,
                sunt in culpa qui officia deserunt mollit anim id est laborum.
              </p>
            {/each}
          </div>
          <SheetFooter>
            <Button type="submit">Save changes</Button>
            <SheetClose>
              {#snippet asChild(props)}
                <Button {...props()} variant="outline">Cancel</Button>
              {/snippet}
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    {/each}
  </div>
</div>
