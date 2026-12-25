import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import {
  containerSize,
  fontFamily,
  fontSize,
  lineHeight,
  space,
} from "../../../core/scales"
import { radius, theme } from "../../../core/tokens"
import { page } from "../../../styles/page.styles"
import { scrollFade, scrollFadeNone } from "../../../styles/scroll-fade.styles"

const styles = {
  stack: css({
    marginInline: "auto",
    display: "flex",
    width: "100%",
    maxWidth: containerSize.xs,
    minWidth: "0",
    flexDirection: "column",
    gap: space[6],
  }),
  example: css({ display: "flex", flexDirection: "column", gap: space[3] }),
  frame: css({
    overflow: "hidden",
    borderRadius: radius["2xl"],
    borderWidth: "1px",
    // Upstream's base layer gives every border `border-border`; the registry's reset cannot.
    borderColor: theme.border,
  }),
  scroller: css({
    height: space[48],
    scrollbarWidth: "none",
    overflowY: "auto",
  }),
  caption: css({
    textAlign: "center",
    fontFamily: fontFamily.mono,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: theme.mutedForeground,
  }),
  list: css({
    display: "flex",
    flexDirection: "column",
    gap: space["1.5"],
    padding: space["1.5"],
  }),
  item: css({
    borderRadius: radius.lg,
    backgroundColor: theme.muted,
    paddingInline: space[3],
    paddingBlock: space["2.5"],
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
  }),
}

const items = Array.from({ length: 8 }, (_, index) => `Item ${index + 1}`)

@Component({
  selector: "scroll-fade-none",
  imports: [SxDirective],
  template: `
    <div [sx]="page.example">
      <div [sx]="styles.stack">
        <div [sx]="styles.example">
          <div [sx]="styles.frame">
            <div [sx]="[scrollFade, styles.scroller]">
              <div [sx]="styles.list">
                @for (item of items; track item) {
                  <div [sx]="styles.item">{{ item }}</div>
                }
              </div>
            </div>
          </div>
          <p [sx]="styles.caption">scrollFade</p>
        </div>
        <div [sx]="styles.example">
          <div [sx]="styles.frame">
            <div [sx]="[scrollFade, styles.scroller, scrollFadeNone]">
              <div [sx]="styles.list">
                @for (item of items; track item) {
                  <div [sx]="styles.item">{{ item }}</div>
                }
              </div>
            </div>
          </div>
          <p [sx]="styles.caption">scrollFade, scrollFadeNone</p>
        </div>
      </div>
    </div>
  `,
})
export default class ScrollFadeNone {
  protected readonly page = page
  protected readonly styles = styles
  protected readonly scrollFade = scrollFade
  protected readonly scrollFadeNone = scrollFadeNone
  protected readonly items = items
}
