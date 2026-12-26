import {
  Component,
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
} from "@angular/core"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { IconPlaceholder } from "../../../icons/angular"
import { injectLabels } from "../../../lib/angular/labels-provider"
import { button } from "../../../styles/button.styles"
import { pagination } from "../../../styles/pagination.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"

type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

/**
 * `"button"` where a page's link is drawn on a `<button>`, one that goes nowhere: never a submit.
 * An `<a>` keeps no `type`.
 */
function buttonType() {
  const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  return element.localName === "button" ? "button" : null
}

@Directive({
  selector: "[kuiPagination]",
  providers: [provideSxPart()],
  host: {
    role: "navigation",
    "[attr.aria-label]": "label() ?? labels().label",
    "data-slot": "pagination",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class Pagination {
  readonly sx = input<SxInput>()
  /** The navigation landmark's name, which a screen reader announces: "pagination". */
  readonly label = input<string | undefined>()
  protected readonly labels = injectLabels("pagination")
  protected readonly part = computed(() => partSx(pagination.root, this.sx()))
}

@Directive({
  selector: "[kuiPaginationContent]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "pagination-content",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class PaginationContent {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(pagination.content, this.sx())
  )
}

/** The dots for pages left out. */
@Component({
  selector: "span[kuiPaginationEllipsis]",
  imports: [IconPlaceholder, SxDirective],
  providers: [provideSxPart()],
  host: {
    "aria-hidden": "true",
    "data-slot": "pagination-ellipsis",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <svg
      iconPlaceholder
      lucide="MoreHorizontalIcon"
      tabler="IconDots"
      hugeicons="MoreHorizontalCircle01Icon"
      phosphor="DotsThreeIcon"
      remixicon="RiMoreLine"
    ></svg>
    <span [sx]="visuallyHidden">{{ label() ?? labels().more }}</span>
  `,
})
class PaginationEllipsis {
  readonly sx = input<SxInput>()
  /** The hidden text for the pages left out: "More pages". */
  readonly label = input<string | undefined>()
  protected readonly labels = injectLabels("pagination")
  protected readonly visuallyHidden = visuallyHidden
  protected readonly part = computed(() =>
    partSx(pagination.ellipsis, this.sx())
  )
}

@Directive({
  selector: "li[kuiPaginationItem]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "pagination-item",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class PaginationItem {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(undefined, this.sx()))
}

/**
 * A page's link, drawn as a Button: `<a kuiPaginationLink href="#" [isActive]="true">2</a>`, or
 * `<button kuiPaginationLink>` for one without an address, which still takes focus. Its text stays
 * bare, as React's, whose Button renders the link and passes its children on.
 */
@Directive({
  selector: "a[kuiPaginationLink], button[kuiPaginationLink]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "pagination-link",
    "[attr.type]": "type",
    "[attr.aria-current]": "isActive() ? 'page' : null",
    "[attr.data-active]": "isActive() ? 'true' : null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class PaginationLink {
  protected readonly type = buttonType()
  readonly isActive = input(false, { transform: booleanAttribute })
  readonly size = input<ButtonVariants["size"]>("icon")
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(
      button({
        variant: this.isActive() ? "outline" : "ghost",
        size: this.size(),
      }),
      this.sx()
    )
  )
}

/** The link to the page before, with its chevron and `text` ("Previous" unless given). */
@Component({
  selector: "a[kuiPaginationPrevious], button[kuiPaginationPrevious]",
  imports: [IconPlaceholder, SxDirective],
  providers: [provideSxPart()],
  host: {
    "data-slot": "pagination-link",
    "[attr.type]": "type",
    "[attr.aria-label]": "label() ?? labels().previousLabel",
    "[attr.aria-current]": "isActive() ? 'page' : null",
    "[attr.data-active]": "isActive() ? 'true' : null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <svg
      iconPlaceholder
      lucide="ChevronLeftIcon"
      tabler="IconChevronLeft"
      hugeicons="ArrowLeft01Icon"
      phosphor="CaretLeftIcon"
      remixicon="RiArrowLeftSLine"
      data-icon="inline-start"
      [sx]="pagination.flip"
    ></svg>
    <span [sx]="pagination.text">{{ text() ?? labels().previous }}</span>
  `,
})
class PaginationPrevious {
  protected readonly type = buttonType()
  /** The words the link shows: "Previous". */
  readonly text = input<string | undefined>()
  /** The link's name, which a screen reader announces: "Go to previous page". */
  readonly label = input<string | undefined>()
  protected readonly labels = injectLabels("pagination")
  readonly isActive = input(false, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  protected readonly pagination = pagination
  protected readonly part = computed(() =>
    partSx(
      [
        button({
          variant: this.isActive() ? "outline" : "ghost",
          size: "default",
        }),
        pagination.previous,
      ],
      this.sx()
    )
  )
}

/** The link to the page after, with `text` ("Next" unless given) and its chevron. */
@Component({
  selector: "a[kuiPaginationNext], button[kuiPaginationNext]",
  imports: [IconPlaceholder, SxDirective],
  providers: [provideSxPart()],
  host: {
    "data-slot": "pagination-link",
    "[attr.type]": "type",
    "[attr.aria-label]": "label() ?? labels().nextLabel",
    "[attr.aria-current]": "isActive() ? 'page' : null",
    "[attr.data-active]": "isActive() ? 'true' : null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <span [sx]="pagination.text">{{ text() ?? labels().next }}</span>
    <svg
      iconPlaceholder
      lucide="ChevronRightIcon"
      tabler="IconChevronRight"
      hugeicons="ArrowRight01Icon"
      phosphor="CaretRightIcon"
      remixicon="RiArrowRightSLine"
      data-icon="inline-end"
      [sx]="pagination.flip"
    ></svg>
  `,
})
class PaginationNext {
  protected readonly type = buttonType()
  /** The words the link shows: "Next". */
  readonly text = input<string | undefined>()
  /** The link's name, which a screen reader announces: "Go to next page". */
  readonly label = input<string | undefined>()
  protected readonly labels = injectLabels("pagination")
  readonly isActive = input(false, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  protected readonly pagination = pagination
  protected readonly part = computed(() =>
    partSx(
      [
        button({
          variant: this.isActive() ? "outline" : "ghost",
          size: "default",
        }),
        pagination.next,
      ],
      this.sx()
    )
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
}
