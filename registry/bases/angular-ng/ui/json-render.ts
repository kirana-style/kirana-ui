/**
 * json-render's catalog drawn with the project's own components: a model composes an interface
 * from `lib/json-render.ts`'s components (json-render's shadcn/ui catalog, by name and props), and
 * `<div kuiJsonRender [spec]="spec">` renders the spec it streams, on the registry's own renderer
 * (`lib/angular/json-render.ts`), as json-render has no Angular adapter. Its values bind to
 * json-render's state (`{ "$bindState": "/path" }`), its events run json-render's actions, and a
 * field's checks validate it. Nothing a model writes runs as code.
 *
 * Each of the catalog's components is a component of its own here, given its element with
 * `injectElement()` and drawing its children where it puts `<kui-json-render-children />`; its own
 * element only holds what it draws (`display: contents`).
 */
import {
  Component,
  booleanAttribute,
  computed,
  input,
  signal,
} from "@angular/core"
import type { Type } from "@angular/core"
import { defineCatalog } from "@json-render/core"
import type { Spec } from "@json-render/core"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"
import type { z } from "zod"

import { IconPlaceholder } from "../../../icons/angular"
import { injectLabels } from "../../../lib/angular/labels-provider"
import { components, initials, paginationRange } from "../../../lib/json-render"
import {
  JsonRenderChildren,
  JsonRenderer,
  boundProp,
  boundValue,
  fieldChecks,
  injectElement,
  schema,
  stateBinding,
} from "../../../lib/angular/json-render"
import type { JsonRenderHandlers } from "../../../lib/angular/json-render"
import { jsonRender } from "../../../styles/json-render.styles"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./accordion"
import { Alert, AlertDescription, AlertTitle } from "./alert"
import { Avatar, AvatarFallback, AvatarImage } from "./avatar"
import { Badge } from "./badge"
import { Button } from "./button"
import { ButtonGroup } from "./button-group"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "./carousel"
import { Checkbox } from "./checkbox"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./collapsible"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./dialog"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "./drawer"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu"
import { Field, FieldError, FieldLabel } from "./field"
import { Input } from "./input"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "./pagination"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"
import { Progress, ProgressLabel, ProgressValue } from "./progress"
import { RadioGroup, RadioGroupItem } from "./radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select"
import { Separator } from "./separator"
import { Skeleton } from "./skeleton"
import { Slider } from "./slider"
import { Spinner } from "./spinner"
import { Switch } from "./switch"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table"
import { Tabs, TabsList, TabsTrigger } from "./tabs"
import { Textarea } from "./textarea"
import { Toggle } from "./toggle"
import { ToggleGroup, ToggleGroupItem } from "./toggle-group"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"

/** The catalog a model composes from: `catalog.prompt()` is its system prompt. */
export const catalog = defineCatalog(schema, { components, actions: {} })

type Catalog = typeof components

/** A catalog component's props, as the spec gives them (expressions resolved). */
type PropsOf<K extends keyof Catalog> = z.infer<Catalog[K]["props"]>

/** The element a component of the catalog's `K` draws. */
const element = <K extends keyof Catalog>() => injectElement<PropsOf<K>>()

/** Each component's own element holds only what it draws. */
const HOST = { style: "display: contents" }

let nextId = 0
/** An id of its own, for a label's `for` (React's `useId`). */
const uniqueId = () => `kui-json-render-${nextId++}`

const BUTTON_VARIANTS = {
  primary: "default",
  secondary: "secondary",
  danger: "destructive",
} as const

const AVATAR_SIZES = { sm: "sm", md: "default", lg: "lg" } as const

// Layout

@Component({
  selector: "kui-json-render-card",
  imports: [
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    JsonRenderChildren,
  ],
  host: HOST,
  template: `
    @let p = element.props();
    <div kuiCard [sx]="card()">
      @if (p.title || p.description) {
        <div kuiCardHeader>
          @if (p.title) {
            <div kuiCardTitle>{{ p.title }}</div>
          }
          @if (p.description) {
            <div kuiCardDescription>{{ p.description }}</div>
          }
        </div>
      }
      <div kuiCardContent [sx]="content"><kui-json-render-children /></div>
    </div>
  `,
})
class JsonRenderCard {
  protected readonly element = element<"Card">()
  protected readonly content = jsonRender.cardContent
  protected readonly card = computed(() => {
    const props = this.element.props()
    return jsonRender.card({
      maxWidth: props.maxWidth ?? "full",
      centered: props.centered ? "true" : "false",
    })
  })
}

@Component({
  selector: "kui-json-render-stack",
  imports: [JsonRenderChildren, SxDirective],
  host: HOST,
  template: `<div [sx]="stack()"><kui-json-render-children /></div>`,
})
class JsonRenderStack {
  protected readonly element = element<"Stack">()
  protected readonly stack = computed(() => {
    const props = this.element.props()
    const direction = props.direction ?? "vertical"
    return jsonRender.stack({
      direction,
      gap: props.gap ?? "md",
      align: props.align ?? (direction === "vertical" ? "stretch" : "center"),
      justify: props.justify ?? "start",
    })
  })
}

@Component({
  selector: "kui-json-render-grid",
  imports: [JsonRenderChildren, SxDirective],
  host: HOST,
  template: `<div [sx]="grid()"><kui-json-render-children /></div>`,
})
class JsonRenderGrid {
  protected readonly element = element<"Grid">()
  protected readonly grid = computed(() => {
    const props = this.element.props()
    const columns = String(
      Math.max(1, Math.min(6, Math.round(props.columns ?? 1)))
    ) as "1" | "2" | "3" | "4" | "5" | "6"
    return jsonRender.grid({ columns, gap: props.gap ?? "md" })
  })
}

@Component({
  selector: "kui-json-render-separator",
  imports: [Separator],
  host: HOST,
  template: `
    <div
      kuiSeparator
      [orientation]="element.props().orientation ?? 'horizontal'"
    ></div>
  `,
})
class JsonRenderSeparator {
  protected readonly element = element<"Separator">()
}

@Component({
  selector: "kui-json-render-tabs",
  imports: [JsonRenderChildren, Tabs, TabsList, TabsTrigger],
  host: HOST,
  template: `
    <div kuiTabs [value]="tab.value()" (valueChange)="choose($event)">
      <div kuiTabsList>
        @for (item of element.props().tabs; track item.value) {
          <button kuiTabsTrigger [value]="item.value">{{ item.label }}</button>
        }
      </div>
      <kui-json-render-children />
    </div>
  `,
})
class JsonRenderTabs {
  protected readonly element = element<"Tabs">()
  protected readonly tab = boundValue(
    () => this.element.props().value ?? this.element.props().defaultValue,
    () => this.element.bindings()?.value,
    this.element.props().tabs[0]?.value ?? ""
  )

  protected choose(next: unknown) {
    this.tab.set(next == null ? "" : String(next))
    this.element.emit("change")
  }
}

// One open at a time unless `multiple`, which the accordion reads from its attribute.
@Component({
  selector: "kui-json-render-accordion",
  imports: [Accordion, AccordionContent, AccordionItem, AccordionTrigger],
  host: HOST,
  template: `
    @if (element.props().type === "multiple") {
      <div kuiAccordion multiple>
        @for (item of element.props().items; track $index) {
          <div kuiAccordionItem [value]="'item-' + $index">
            <h3 kuiAccordionTrigger>{{ item.title }}</h3>
            <div kuiAccordionContent>{{ item.content }}</div>
          </div>
        }
      </div>
    } @else {
      <div kuiAccordion>
        @for (item of element.props().items; track $index) {
          <div kuiAccordionItem [value]="'item-' + $index">
            <h3 kuiAccordionTrigger>{{ item.title }}</h3>
            <div kuiAccordionContent>{{ item.content }}</div>
          </div>
        }
      </div>
    }
  `,
})
class JsonRenderAccordion {
  protected readonly element = element<"Accordion">()
}

@Component({
  selector: "kui-json-render-collapsible",
  imports: [
    Button,
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
    IconPlaceholder,
    JsonRenderChildren,
  ],
  host: HOST,
  template: `
    <div
      kuiCollapsible
      [open]="open()"
      (openChange)="open.set($event === true)"
    >
      <button kuiButton kuiCollapsibleTrigger variant="outline" [sx]="trigger">
        {{ element.props().title }}
        <svg
          iconPlaceholder
          lucide="ChevronsUpDownIcon"
          tabler="IconSelector"
          hugeicons="UnfoldMoreIcon"
          phosphor="CaretUpDownIcon"
          remixicon="RiArrowUpDownLine"
        ></svg>
      </button>
      <div kuiCollapsibleContent [sx]="content">
        <kui-json-render-children />
      </div>
    </div>
  `,
})
class JsonRenderCollapsible {
  protected readonly element = element<"Collapsible">()
  protected readonly open = signal(this.element.props().defaultOpen ?? false)
  protected readonly trigger = jsonRender.collapsibleTrigger
  protected readonly content = jsonRender.collapsibleContent
}

@Component({
  selector: "kui-json-render-dialog",
  imports: [
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    JsonRenderChildren,
    SxDirective,
  ],
  host: HOST,
  template: `
    <ng-container
      kuiDialog
      [open]="open() ?? false"
      (openChange)="setOpen($event === true)"
    >
      <div kuiDialogContent>
        <div kuiDialogHeader>
          <h2 kuiDialogTitle>{{ element.props().title }}</h2>
          @if (element.props().description) {
            <p kuiDialogDescription>{{ element.props().description }}</p>
          }
        </div>
        <div [sx]="body"><kui-json-render-children /></div>
      </div>
    </ng-container>
  `,
})
class JsonRenderDialog {
  protected readonly element = element<"Dialog">()
  protected readonly body = jsonRender.body
  readonly #binding = stateBinding<boolean>(() => this.element.props().openPath)
  protected readonly open = this.#binding[0]
  protected readonly setOpen = this.#binding[1]
}

@Component({
  selector: "kui-json-render-drawer",
  imports: [
    Drawer,
    DrawerContent,
    DrawerDescription,
    DrawerHeader,
    DrawerTitle,
    JsonRenderChildren,
    SxDirective,
  ],
  host: HOST,
  template: `
    <ng-container
      kuiDrawer
      [open]="open() ?? false"
      (openChange)="setOpen($event === true)"
    >
      <div kuiDrawerContent>
        <div kuiDrawerHeader>
          <h2 kuiDrawerTitle>{{ element.props().title }}</h2>
          @if (element.props().description) {
            <p kuiDrawerDescription>{{ element.props().description }}</p>
          }
        </div>
        <div [sx]="body"><kui-json-render-children /></div>
      </div>
    </ng-container>
  `,
})
class JsonRenderDrawer {
  protected readonly element = element<"Drawer">()
  protected readonly body = jsonRender.drawerBody
  readonly #binding = stateBinding<boolean>(() => this.element.props().openPath)
  protected readonly open = this.#binding[0]
  protected readonly setOpen = this.#binding[1]
}

@Component({
  selector: "kui-json-render-carousel",
  imports: [
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
    SxDirective,
  ],
  host: HOST,
  template: `
    <div kuiCarousel [attr.aria-label]="labels().carousel">
      <div kuiCarouselContent>
        @for (slide of element.props().items; track $index) {
          <div kuiCarouselItem [sx]="styles.carouselItem">
            <div [sx]="styles.carouselCard">
              @if (slide.title) {
                <p [sx]="styles.carouselTitle">{{ slide.title }}</p>
              }
              @if (slide.description) {
                <p [sx]="styles.carouselDescription">
                  {{ slide.description }}
                </p>
              }
            </div>
          </div>
        }
      </div>
      <button kuiCarouselPrevious></button>
      <button kuiCarouselNext></button>
    </div>
  `,
})
class JsonRenderCarousel {
  protected readonly labels = injectLabels("jsonRender")
  protected readonly element = element<"Carousel">()
  protected readonly styles = jsonRender
}

// Data display

@Component({
  selector: "kui-json-render-table",
  imports: [
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  ],
  host: HOST,
  template: `
    @let p = element.props();
    <div kuiTable>
      @if (p.caption) {
        <caption kuiTableCaption>
          {{ p.caption }}
        </caption>
      }
      <thead kuiTableHeader>
        <tr kuiTableRow>
          @for (column of p.columns; track $index) {
            <th kuiTableHead>{{ column }}</th>
          }
        </tr>
      </thead>
      <tbody kuiTableBody>
        @for (row of p.rows; track $index) {
          <tr kuiTableRow>
            @for (cell of row; track $index) {
              <td kuiTableCell>{{ cell }}</td>
            }
          </tr>
        }
      </tbody>
    </div>
  `,
})
class JsonRenderTable {
  protected readonly element = element<"Table">()
}

// Each level written out: Kirana styles an element its compiler can see.
@Component({
  selector: "kui-json-render-heading",
  imports: [SxDirective],
  host: HOST,
  template: `
    @switch (level()) {
      @case ("h1") {
        <h1 [sx]="heading()">{{ element.props().text }}</h1>
      }
      @case ("h3") {
        <h3 [sx]="heading()">{{ element.props().text }}</h3>
      }
      @case ("h4") {
        <h4 [sx]="heading()">{{ element.props().text }}</h4>
      }
      @default {
        <h2 [sx]="heading()">{{ element.props().text }}</h2>
      }
    }
  `,
})
class JsonRenderHeading {
  protected readonly element = element<"Heading">()
  protected readonly level = computed(() => this.element.props().level ?? "h2")
  protected readonly heading = computed(() =>
    jsonRender.heading({ level: this.level() })
  )
}

@Component({
  selector: "kui-json-render-text",
  imports: [SxDirective],
  host: HOST,
  template: `
    @if (variant() === "code") {
      <code [sx]="text()">{{ element.props().text }}</code>
    } @else {
      <p [sx]="text()">{{ element.props().text }}</p>
    }
  `,
})
class JsonRenderText {
  protected readonly element = element<"Text">()
  protected readonly variant = computed(
    () => this.element.props().variant ?? "body"
  )
  protected readonly text = computed(() =>
    jsonRender.text({ variant: this.variant() })
  )
}

@Component({
  selector: "kui-json-render-image",
  imports: [SxDirective],
  host: HOST,
  template: `
    @let p = element.props();
    @if (p.src) {
      <img
        [src]="p.src"
        [alt]="p.alt"
        [attr.width]="p.width ?? null"
        [attr.height]="p.height ?? null"
        [sx]="styles.image"
      />
    } @else {
      <div
        role="img"
        [attr.aria-label]="p.alt"
        [sx]="styles.imagePlaceholder"
        [style.width.px]="p.width ?? 80"
        [style.height.px]="p.height ?? 60"
      >
        {{ p.alt }}
      </div>
    }
  `,
})
class JsonRenderImage {
  protected readonly element = element<"Image">()
  protected readonly styles = jsonRender
}

@Component({
  selector: "kui-json-render-avatar",
  imports: [Avatar, AvatarFallback, AvatarImage],
  host: HOST,
  template: `
    @let p = element.props();
    <span kuiAvatar [size]="sizes[p.size ?? 'md']">
      @if (p.src) {
        <img kuiAvatarImage [src]="p.src" [alt]="p.name" />
      }
      <span kuiAvatarFallback>{{ initials(p.name) }}</span>
    </span>
  `,
})
class JsonRenderAvatar {
  protected readonly element = element<"Avatar">()
  protected readonly sizes = AVATAR_SIZES
  protected readonly initials = initials
}

@Component({
  selector: "kui-json-render-badge",
  imports: [Badge],
  host: HOST,
  template: `
    <span kuiBadge [variant]="element.props().variant ?? 'default'">
      {{ element.props().text }}
    </span>
  `,
})
class JsonRenderBadge {
  protected readonly element = element<"Badge">()
}

@Component({
  selector: "kui-json-render-alert",
  imports: [Alert, AlertDescription, AlertTitle, IconPlaceholder],
  host: HOST,
  template: `
    @let p = element.props();
    <div kuiAlert [variant]="type() === 'error' ? 'destructive' : 'default'">
      @switch (type()) {
        @case ("success") {
          <svg
            iconPlaceholder
            lucide="CheckCircle2Icon"
            tabler="IconCircleCheckFilled"
            hugeicons="CheckmarkCircle02Icon"
            phosphor="CheckCircleIcon"
            remixicon="RiCheckboxCircleLine"
          ></svg>
        }
        @case ("warning") {
          <svg
            iconPlaceholder
            lucide="AlertTriangleIcon"
            tabler="IconAlertTriangle"
            hugeicons="AlertCircleIcon"
            phosphor="WarningIcon"
            remixicon="RiErrorWarningLine"
          ></svg>
        }
        @case ("error") {
          <svg
            iconPlaceholder
            lucide="CircleAlertIcon"
            tabler="IconExclamationCircle"
            hugeicons="AlertCircleIcon"
            phosphor="WarningCircleIcon"
            remixicon="RiErrorWarningLine"
          ></svg>
        }
        @default {
          <svg
            iconPlaceholder
            lucide="InfoIcon"
            tabler="IconInfoCircle"
            hugeicons="AlertCircleIcon"
            phosphor="InfoIcon"
            remixicon="RiInformationLine"
          ></svg>
        }
      }
      <div kuiAlertTitle>{{ p.title }}</div>
      @if (p.message) {
        <div kuiAlertDescription>{{ p.message }}</div>
      }
    </div>
  `,
})
class JsonRenderAlert {
  protected readonly element = element<"Alert">()
  protected readonly type = computed(() => this.element.props().type ?? "info")
}

@Component({
  selector: "kui-json-render-progress",
  imports: [Progress, ProgressLabel, ProgressValue],
  host: HOST,
  template: `
    @let p = element.props();
    <div kuiProgress [value]="p.value" [max]="p.max ?? 100">
      @if (p.label) {
        <span kuiProgressLabel>{{ p.label }}</span>
        <span kuiProgressValue></span>
      }
    </div>
  `,
})
class JsonRenderProgress {
  protected readonly element = element<"Progress">()
}

@Component({
  selector: "kui-json-render-skeleton",
  imports: [Skeleton],
  host: HOST,
  template: `
    @let p = element.props();
    <div
      kuiSkeleton
      [sx]="p.rounded ? round : undefined"
      [style.width]="p.width ?? '100%'"
      [style.height]="p.height ?? '1.25rem'"
    ></div>
  `,
})
class JsonRenderSkeleton {
  protected readonly element = element<"Skeleton">()
  protected readonly round = jsonRender.round
}

@Component({
  selector: "kui-json-render-spinner",
  imports: [Spinner, SxDirective],
  host: HOST,
  template: `
    <div [sx]="styles.inline">
      <svg kuiSpinner [sx]="spinner()"></svg>
      @if (element.props().label) {
        <span [sx]="styles.muted">{{ element.props().label }}</span>
      }
    </div>
  `,
})
class JsonRenderSpinner {
  protected readonly element = element<"Spinner">()
  protected readonly styles = jsonRender
  protected readonly spinner = computed(() =>
    jsonRender.spinner({ size: this.element.props().size ?? "md" })
  )
}

// A focusable trigger takes an interactive role, so its text names it.
@Component({
  selector: "kui-json-render-tooltip",
  imports: [Tooltip, TooltipContent, TooltipTrigger],
  host: HOST,
  template: `
    <ng-container kuiTooltip>
      <span kuiTooltipTrigger role="button" tabindex="0" [sx]="hint">
        {{ element.props().text }}
      </span>
      <div kuiTooltipContent>{{ element.props().content }}</div>
    </ng-container>
  `,
})
class JsonRenderTooltip {
  protected readonly element = element<"Tooltip">()
  protected readonly hint = jsonRender.hint
}

@Component({
  selector: "kui-json-render-popover",
  imports: [Button, Popover, PopoverContent, PopoverTrigger],
  host: HOST,
  template: `
    <ng-container kuiPopover>
      <button kuiButton kuiPopoverTrigger variant="outline">
        {{ element.props().trigger }}
      </button>
      <div kuiPopoverContent>{{ element.props().content }}</div>
    </ng-container>
  `,
})
class JsonRenderPopover {
  protected readonly element = element<"Popover">()
}

// Form inputs

@Component({
  selector: "kui-json-render-input",
  imports: [Field, FieldError, FieldLabel, Input],
  host: HOST,
  template: `
    @let p = element.props();
    <div kuiField [attr.data-invalid]="field.error() ? 'true' : null">
      <label kuiFieldLabel [attr.for]="id">{{ p.label }}</label>
      <input
        kuiInput
        [id]="id"
        [name]="p.name"
        [type]="p.type ?? 'text'"
        [attr.placeholder]="p.placeholder ?? null"
        [value]="text.value()"
        [attr.aria-invalid]="field.error() ? 'true' : null"
        (input)="change($event)"
        (keydown.enter)="element.emit('submit')"
        (focus)="element.emit('focus')"
        (blur)="blur()"
      />
      @if (field.error(); as error) {
        <div kuiFieldError>{{ error }}</div>
      }
    </div>
  `,
})
class JsonRenderInput {
  protected readonly element = element<"Input">()
  protected readonly id = uniqueId()
  protected readonly text = boundValue(
    () => this.element.props().value,
    () => this.element.bindings()?.value,
    ""
  )
  protected readonly field = fieldChecks(
    () => this.element.bindings()?.value,
    () => this.element.props().checks,
    () => this.element.props().validateOn,
    "blur"
  )

  protected change(event: Event) {
    this.text.set((event.target as HTMLInputElement).value)
    this.field.on("change")
  }

  protected blur() {
    this.field.on("blur")
    this.element.emit("blur")
  }
}

@Component({
  selector: "kui-json-render-textarea",
  imports: [Field, FieldError, FieldLabel, Textarea],
  host: HOST,
  template: `
    @let p = element.props();
    <div kuiField [attr.data-invalid]="field.error() ? 'true' : null">
      <label kuiFieldLabel [attr.for]="id">{{ p.label }}</label>
      <textarea
        kuiTextarea
        [id]="id"
        [name]="p.name"
        [rows]="p.rows ?? 3"
        [attr.placeholder]="p.placeholder ?? null"
        [value]="text.value()"
        [attr.aria-invalid]="field.error() ? 'true' : null"
        (input)="change($event)"
        (blur)="field.on('blur')"
      ></textarea>
      @if (field.error(); as error) {
        <div kuiFieldError>{{ error }}</div>
      }
    </div>
  `,
})
class JsonRenderTextarea {
  protected readonly element = element<"Textarea">()
  protected readonly id = uniqueId()
  protected readonly text = boundValue(
    () => this.element.props().value,
    () => this.element.bindings()?.value,
    ""
  )
  protected readonly field = fieldChecks(
    () => this.element.bindings()?.value,
    () => this.element.props().checks,
    () => this.element.props().validateOn,
    "blur"
  )

  protected change(event: Event) {
    this.text.set((event.target as HTMLTextAreaElement).value)
    this.field.on("change")
  }
}

@Component({
  selector: "kui-json-render-select",
  imports: [
    Field,
    FieldError,
    FieldLabel,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  ],
  host: HOST,
  template: `
    @let p = element.props();
    <div kuiField [attr.data-invalid]="field.error() ? 'true' : null">
      <label kuiFieldLabel [attr.for]="id">{{ p.label }}</label>
      <ng-container
        kuiSelect
        [items]="items()"
        [value]="choice.value() || null"
        (valueChange)="choose($event)"
      >
        <button
          kuiSelectTrigger
          [id]="id"
          [attr.aria-invalid]="field.error() ? 'true' : null"
        >
          <span
            kuiSelectValue
            [placeholder]="p.placeholder ?? labels().selectPlaceholder"
          ></span>
        </button>
        <div kuiSelectContent>
          @for (option of options(); track option) {
            <div kuiSelectItem [value]="option">{{ option }}</div>
          }
        </div>
      </ng-container>
      @if (field.error(); as error) {
        <div kuiFieldError>{{ error }}</div>
      }
    </div>
  `,
})
class JsonRenderSelect {
  protected readonly labels = injectLabels("jsonRender")
  protected readonly element = element<"Select">()
  protected readonly id = uniqueId()
  protected readonly options = computed(() =>
    this.element.props().options.map(String)
  )
  protected readonly items = computed(() =>
    this.options().map((option) => ({ label: option, value: option }))
  )
  protected readonly choice = boundValue(
    () => this.element.props().value,
    () => this.element.bindings()?.value,
    ""
  )
  protected readonly field = fieldChecks(
    () => this.element.bindings()?.value,
    () => this.element.props().checks,
    () => this.element.props().validateOn,
    "change"
  )

  protected choose(next: unknown) {
    this.choice.set(next == null ? "" : String(next))
    this.field.on("change")
    this.element.emit("change")
  }
}

@Component({
  selector: "kui-json-render-checkbox",
  imports: [Checkbox, Field, FieldError, FieldLabel],
  host: HOST,
  template: `
    @let p = element.props();
    <div
      kuiField
      orientation="horizontal"
      [attr.data-invalid]="field.error() ? 'true' : null"
    >
      <span
        kuiCheckbox
        [id]="id"
        [name]="p.name"
        [checked]="state.value()"
        [aria-invalid]="field.error() ? true : undefined"
        (checkedChange)="change($event)"
      ></span>
      <label kuiFieldLabel [attr.for]="id">{{ p.label }}</label>
      @if (field.error(); as error) {
        <div kuiFieldError>{{ error }}</div>
      }
    </div>
  `,
})
class JsonRenderCheckbox {
  protected readonly element = element<"Checkbox">()
  protected readonly id = uniqueId()
  protected readonly state = boundValue(
    () => this.element.props().checked,
    () => this.element.bindings()?.checked,
    false
  )
  protected readonly field = fieldChecks(
    () => this.element.bindings()?.checked,
    () => this.element.props().checks,
    () => this.element.props().validateOn,
    "change"
  )

  protected change(next: unknown) {
    this.state.set(next === true)
    this.field.on("change")
    this.element.emit("change")
  }
}

// The group takes no `name`: its items' hidden radios are drawn without one.
@Component({
  selector: "kui-json-render-radio",
  imports: [Field, FieldError, FieldLabel, RadioGroup, RadioGroupItem],
  host: HOST,
  template: `
    <div kuiField [attr.data-invalid]="field.error() ? 'true' : null">
      <label kuiFieldLabel [id]="id">{{ element.props().label }}</label>
      <div
        kuiRadioGroup
        [attr.aria-labelledby]="id"
        [value]="choice.value()"
        (valueChange)="choose($event)"
      >
        @for (option of options(); track option; let index = $index) {
          <div kuiField orientation="horizontal">
            <span
              kuiRadioGroupItem
              [value]="option"
              [id]="id + '-' + index"
            ></span>
            <label kuiFieldLabel [attr.for]="id + '-' + index">
              {{ option }}
            </label>
          </div>
        }
      </div>
      @if (field.error(); as error) {
        <div kuiFieldError>{{ error }}</div>
      }
    </div>
  `,
})
class JsonRenderRadio {
  protected readonly element = element<"Radio">()
  protected readonly id = uniqueId()
  protected readonly options = computed(() =>
    this.element.props().options.map(String)
  )
  protected readonly choice = boundValue(
    () => this.element.props().value,
    () => this.element.bindings()?.value,
    this.options()[0] ?? ""
  )
  protected readonly field = fieldChecks(
    () => this.element.bindings()?.value,
    () => this.element.props().checks,
    () => this.element.props().validateOn,
    "change"
  )

  protected choose(next: unknown) {
    this.choice.set(next == null ? "" : String(next))
    this.field.on("change")
    this.element.emit("change")
  }
}

@Component({
  selector: "kui-json-render-switch",
  imports: [Field, FieldError, FieldLabel, Switch],
  host: HOST,
  template: `
    @let p = element.props();
    <div
      kuiField
      orientation="horizontal"
      [attr.data-invalid]="field.error() ? 'true' : null"
    >
      <label kuiFieldLabel [attr.for]="id">{{ p.label }}</label>
      <span
        kuiSwitch
        [id]="id"
        [name]="p.name"
        [checked]="state.value()"
        [aria-invalid]="field.error() ? true : undefined"
        (checkedChange)="change($event)"
      ></span>
      @if (field.error(); as error) {
        <div kuiFieldError>{{ error }}</div>
      }
    </div>
  `,
})
class JsonRenderSwitch {
  protected readonly element = element<"Switch">()
  protected readonly id = uniqueId()
  protected readonly state = boundValue(
    () => this.element.props().checked,
    () => this.element.bindings()?.checked,
    false
  )
  protected readonly field = fieldChecks(
    () => this.element.bindings()?.checked,
    () => this.element.props().checks,
    () => this.element.props().validateOn,
    "change"
  )

  protected change(next: unknown) {
    this.state.set(next === true)
    this.field.on("change")
    this.element.emit("change")
  }
}

@Component({
  selector: "kui-json-render-slider",
  imports: [Field, FieldLabel, Slider, SxDirective],
  host: HOST,
  template: `
    @let p = element.props();
    <div kuiField>
      @if (p.label) {
        <div [sx]="styles.row">
          <label kuiFieldLabel [id]="id">{{ p.label }}</label>
          <span [sx]="styles.muted">{{ amount.value() }}</span>
        </div>
      }
      <div
        kuiSlider
        [attr.aria-labelledby]="p.label ? id : null"
        [value]="amount.value()"
        [min]="min()"
        [max]="p.max ?? 100"
        [step]="p.step ?? 1"
        (valueChange)="slide($event)"
      ></div>
    </div>
  `,
})
class JsonRenderSlider {
  protected readonly element = element<"Slider">()
  protected readonly styles = jsonRender
  protected readonly id = uniqueId()
  protected readonly min = computed(() => this.element.props().min ?? 0)
  protected readonly amount = boundValue(
    () => this.element.props().value,
    () => this.element.bindings()?.value,
    this.min()
  )

  protected slide(next: readonly number[]) {
    const value = next[0] ?? this.min()
    if (value === this.amount.value()) return
    this.amount.set(value)
    this.element.emit("change")
  }
}

// Actions

@Component({
  selector: "kui-json-render-button",
  imports: [Button],
  host: HOST,
  template: `
    @let p = element.props();
    <button
      kuiButton
      [variant]="variants[p.variant ?? 'primary']"
      [disabled]="p.disabled ?? false"
      (click)="element.emit('press')"
    >
      {{ p.label }}
    </button>
  `,
})
class JsonRenderButton {
  protected readonly element = element<"Button">()
  protected readonly variants = BUTTON_VARIANTS
}

// A press the spec binds with `preventDefault` stays on the page (a `setState`, say).
@Component({
  selector: "kui-json-render-link",
  imports: [SxDirective],
  host: HOST,
  template: `
    <a [href]="element.props().href" [sx]="link" (click)="press($event)">
      {{ element.props().label }}
    </a>
  `,
})
class JsonRenderLink {
  protected readonly element = element<"Link">()
  protected readonly link = jsonRender.link

  protected press(event: MouseEvent) {
    const handle = this.element.on("press")
    if (handle.shouldPreventDefault) event.preventDefault()
    handle.emit()
  }
}

@Component({
  selector: "kui-json-render-dropdown-menu",
  imports: [
    Button,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
  ],
  host: HOST,
  template: `
    <ng-container kuiDropdownMenu>
      <button kuiButton kuiDropdownMenuTrigger variant="outline">
        {{ element.props().label }}
      </button>
      <div kuiDropdownMenuContent>
        @for (item of element.props().items; track item.value) {
          <div kuiDropdownMenuItem (click)="choose(item.value)">
            {{ item.label }}
          </div>
        }
      </div>
    </ng-container>
  `,
})
class JsonRenderDropdownMenu {
  protected readonly element = element<"DropdownMenu">()
  readonly #set = boundProp<string>(() => this.element.bindings()?.value)

  protected choose(value: string) {
    this.#set(value)
    this.element.emit("select")
  }
}

@Component({
  selector: "kui-json-render-toggle",
  imports: [Toggle],
  host: HOST,
  template: `
    <button
      kuiToggle
      [variant]="element.props().variant ?? 'default'"
      [pressed]="state.value()"
      (pressedChange)="change($event)"
    >
      {{ element.props().label }}
    </button>
  `,
})
class JsonRenderToggle {
  protected readonly element = element<"Toggle">()
  protected readonly state = boundValue(
    () => this.element.props().pressed,
    () => this.element.bindings()?.pressed,
    false
  )

  protected change(next: unknown) {
    this.state.set(next === true)
    this.element.emit("change")
  }
}

// Several pressed with `multiple`, which the group reads from its attribute.
@Component({
  selector: "kui-json-render-toggle-group",
  imports: [ToggleGroup, ToggleGroupItem],
  host: HOST,
  template: `
    @if (multiple()) {
      <div
        kuiToggleGroup
        multiple
        [value]="pressed()"
        (valueChange)="change($event)"
      >
        @for (item of element.props().items; track item.value) {
          <button kuiToggleGroupItem [value]="item.value">
            {{ item.label }}
          </button>
        }
      </div>
    } @else {
      <div kuiToggleGroup [value]="pressed()" (valueChange)="change($event)">
        @for (item of element.props().items; track item.value) {
          <button kuiToggleGroupItem [value]="item.value">
            {{ item.label }}
          </button>
        }
      </div>
    }
  `,
})
class JsonRenderToggleGroup {
  protected readonly element = element<"ToggleGroup">()
  protected readonly multiple = computed(
    () => this.element.props().type === "multiple"
  )
  protected readonly state = boundValue(
    () => this.element.props().value,
    () => this.element.bindings()?.value,
    this.multiple() ? "" : (this.element.props().items[0]?.value ?? "")
  )
  // A press refused below leaves the value as it was, which Angular would not give the group
  // again: each refusal asks for a new list, so the group presses its item again.
  readonly #refused = signal(0)
  protected readonly pressed = computed(() => {
    this.#refused()
    return this.state.value().split(",").filter(Boolean)
  })

  protected change(next: readonly unknown[] | null | undefined) {
    const values = (next ?? []).map(String)
    // One stays pressed in a single group, as json-render's own does.
    if (!this.multiple() && values.length === 0) {
      this.#refused.update((count) => count + 1)
      return
    }
    this.state.set(values.join(","))
    this.element.emit("change")
  }
}

@Component({
  selector: "kui-json-render-button-group",
  imports: [Button, ButtonGroup],
  host: HOST,
  template: `
    <div kuiButtonGroup>
      @for (button of element.props().buttons; track button.value) {
        <button
          kuiButton
          [variant]="button.value === selected.value() ? 'default' : 'outline'"
          [attr.aria-pressed]="button.value === selected.value()"
          (click)="choose(button.value)"
        >
          {{ button.label }}
        </button>
      }
    </div>
  `,
})
class JsonRenderButtonGroup {
  protected readonly element = element<"ButtonGroup">()
  protected readonly selected = boundValue(
    () => this.element.props().selected,
    () => this.element.bindings()?.selected,
    this.element.props().buttons[0]?.value ?? ""
  )

  protected choose(value: string) {
    this.selected.set(value)
    this.element.emit("change")
  }
}

// Angular's pagination links are links: each has `href="#"`, so it takes focus, and its press
// stays on the page.
@Component({
  selector: "kui-json-render-pagination",
  imports: [
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
  ],
  host: HOST,
  template: `
    @let current = page.value();
    <nav kuiPagination>
      <ul kuiPaginationContent>
        <li kuiPaginationItem>
          <button
            kuiPaginationPrevious
            [attr.aria-disabled]="current <= 1 ? 'true' : null"
            (click)="go(current - 1)"
          ></button>
        </li>
        @for (entry of pages(); track $index) {
          <li kuiPaginationItem>
            @if (entry === "ellipsis") {
              <span kuiPaginationEllipsis></span>
            } @else {
              <button
                kuiPaginationLink
                [isActive]="entry === current"
                (click)="go(entry)"
              >
                {{ entry }}
              </button>
            }
          </li>
        }
        <li kuiPaginationItem>
          <button
            kuiPaginationNext
            [attr.aria-disabled]="current >= total() ? 'true' : null"
            (click)="go(current + 1)"
          ></button>
        </li>
      </ul>
    </nav>
  `,
})
class JsonRenderPagination {
  protected readonly element = element<"Pagination">()
  protected readonly page = boundValue(
    () => this.element.props().page,
    () => this.element.bindings()?.page,
    1
  )
  protected readonly total = computed(() =>
    Math.max(1, this.element.props().totalPages ?? 1)
  )
  protected readonly pages = computed(() =>
    paginationRange(this.page.value(), this.total())
  )

  protected go(next: number) {
    if (next < 1 || next > this.total() || next === this.page.value()) return
    this.page.set(next)
    this.element.emit("change")
  }
}

/** Each of the catalog's components, drawn with the project's own. */
export const registry = {
  Card: JsonRenderCard,
  Stack: JsonRenderStack,
  Grid: JsonRenderGrid,
  Separator: JsonRenderSeparator,
  Tabs: JsonRenderTabs,
  Accordion: JsonRenderAccordion,
  Collapsible: JsonRenderCollapsible,
  Dialog: JsonRenderDialog,
  Drawer: JsonRenderDrawer,
  Carousel: JsonRenderCarousel,
  Table: JsonRenderTable,
  Heading: JsonRenderHeading,
  Text: JsonRenderText,
  Image: JsonRenderImage,
  Avatar: JsonRenderAvatar,
  Badge: JsonRenderBadge,
  Alert: JsonRenderAlert,
  Progress: JsonRenderProgress,
  Skeleton: JsonRenderSkeleton,
  Spinner: JsonRenderSpinner,
  Tooltip: JsonRenderTooltip,
  Popover: JsonRenderPopover,
  Input: JsonRenderInput,
  Textarea: JsonRenderTextarea,
  Select: JsonRenderSelect,
  Checkbox: JsonRenderCheckbox,
  Radio: JsonRenderRadio,
  Switch: JsonRenderSwitch,
  Slider: JsonRenderSlider,
  Button: JsonRenderButton,
  Link: JsonRenderLink,
  DropdownMenu: JsonRenderDropdownMenu,
  Toggle: JsonRenderToggle,
  ToggleGroup: JsonRenderToggleGroup,
  ButtonGroup: JsonRenderButtonGroup,
  Pagination: JsonRenderPagination,
} satisfies Record<keyof Catalog, Type<unknown>>

/**
 * A spec rendered with the catalog's components: `<div kuiJsonRender [spec]="spec">`. Its state
 * starts as the spec's own (`state`), and `handlers` answer the actions an app adds. While
 * `loading`, the elements still to arrive are left out.
 */
@Component({
  selector: "[kuiJsonRender]",
  imports: [JsonRenderer],
  providers: [provideSxPart()],
  host: {
    "data-slot": "json-render",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <kui-json-renderer
      [spec]="spec()"
      [registry]="registry"
      [loading]="loading()"
      [handlers]="handlers()"
    />
  `,
})
class JsonRender {
  readonly spec = input<Spec | null>(null)
  readonly loading = input(false, { transform: booleanAttribute })
  readonly handlers = input<JsonRenderHandlers>()
  readonly sx = input<SxInput>()
  protected readonly registry = registry
  protected readonly part = computed(() =>
    partSx(jsonRender.surface, this.sx())
  )
}

export { JsonRender }
