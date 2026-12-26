/**
 * json-render's catalog drawn with the project's own components: a model composes an interface
 * from `lib/json-render.ts`'s components (json-render's shadcn/ui catalog, by name and props), and
 * `JsonRender` renders the spec it streams. Its values bind to json-render's state
 * (`{ "$bindState": "/path" }`), its events run json-render's actions, and a field's checks
 * validate it. Nothing a model writes runs as code.
 *
 * json-render's Solid package is Solid 1's: on Solid 2 the renderer is the registry's own
 * (`lib/solid2/json-render.tsx`), with the same API.
 */
import { defineCatalog } from "@json-render/core"
import type { Spec } from "@json-render/core"
import { props as styleProps } from "@kirana-style/core"
import {
  For,
  Match,
  Show,
  Switch as Choose,
  createMemo,
  createSignal,
  createUniqueId,
  omit,
  untrack,
} from "solid-js"

import {
  JSONUIProvider,
  Renderer,
  defineRegistry,
  schema,
  useBoundProp,
  useFieldValidation,
  useStateBinding,
} from "../../../lib/solid2/json-render"
import type { JSONUIProviderProps } from "../../../lib/solid2/json-render"
import { components, initials, paginationRange } from "../../../lib/json-render"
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
import { IconPlaceholder } from "./icon-placeholder"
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
import { useLabels } from "../../../lib/solid2/labels-provider"

/** The catalog a model composes from: `catalog.prompt()` is its system prompt. */
export const catalog = defineCatalog(schema, { components, actions: {} })

type Check = {
  type: string
  message: string
  args?: Record<string, unknown> | undefined
}

/**
 * A value bound to json-render's state when the spec binds it (`binding`), else the component's
 * own, starting at `initial`. The binding is read once, as json-render's own hooks take it. A memo:
 * json-render resolves an element's props afresh on every change of the state, and what reads the
 * value runs again only when it changes.
 */
function useValue<T extends string | number | boolean>(
  value: () => T | null | undefined,
  binding: () => string | undefined,
  initial: () => T
): [() => T, (next: T) => void] {
  const path = untrack(binding)
  const [, setBound] = useBoundProp<T>(undefined, path)
  const [own, setOwn] = createSignal({
    value: untrack(() => value() ?? initial()),
  })
  return [
    createMemo(() => (path ? (value() ?? initial()) : own().value)),
    (next) => (path ? setBound(next) : setOwn({ value: next })),
  ]
}

/**
 * A field's checks, run when `validateOn` says (`fallback` when it does not), on a bound value
 * alone: json-render validates the state at its path. Read once, as json-render's hook takes them.
 */
function useChecks(
  ctx: {
    props: {
      checks: Check[] | null
      validateOn: "change" | "blur" | "submit" | null
    }
    bindings?: Record<string, string> | undefined
  },
  prop: string,
  fallback: "change" | "blur"
) {
  const { binding, checks, when } = untrack(() => ({
    binding: ctx.bindings?.[prop],
    checks: ctx.props.checks,
    when: ctx.props.validateOn ?? fallback,
  }))
  const active = Boolean(binding && checks?.length)
  const { errors, validate } = useFieldValidation(
    binding ?? "",
    active
      ? {
          checks: (checks ?? []).map(({ args, ...check }) =>
            args === undefined ? check : { ...check, args }
          ),
          validateOn: when,
        }
      : undefined
  )
  return {
    error: () => errors()[0],
    invalid: () => errors().length > 0,
    on: (moment: "change" | "blur") => {
      if (active && when === moment) validate()
    },
  }
}

// Functions, not elements: each alert draws an icon of its own.
const ALERT_ICONS = {
  info: () => (
    <IconPlaceholder
      lucide="InfoIcon"
      tabler="IconInfoCircle"
      hugeicons="AlertCircleIcon"
      phosphor="InfoIcon"
      remixicon="RiInformationLine"
    />
  ),
  success: () => (
    <IconPlaceholder
      lucide="CheckCircle2Icon"
      tabler="IconCircleCheckFilled"
      hugeicons="CheckmarkCircle02Icon"
      phosphor="CheckCircleIcon"
      remixicon="RiCheckboxCircleLine"
    />
  ),
  warning: () => (
    <IconPlaceholder
      lucide="AlertTriangleIcon"
      tabler="IconAlertTriangle"
      hugeicons="AlertCircleIcon"
      phosphor="WarningIcon"
      remixicon="RiErrorWarningLine"
    />
  ),
  error: () => (
    <IconPlaceholder
      lucide="CircleAlertIcon"
      tabler="IconExclamationCircle"
      hugeicons="AlertCircleIcon"
      phosphor="WarningCircleIcon"
      remixicon="RiErrorWarningLine"
    />
  ),
}

const BUTTON_VARIANTS = {
  primary: "default",
  secondary: "secondary",
  danger: "destructive",
} as const

const AVATAR_SIZES = { sm: "sm", md: "default", lg: "lg" } as const

// A list the spec gives is drawn by place (`keyed={false}`): json-render resolves an element's
// props afresh on every change of the state, each list a new array of new objects, and a list
// keyed by its items would draw every row again.

/** Each of the catalog's components, drawn with the project's own. */
export const { registry } = defineRegistry(catalog, {
  components: {
    // Layout
    Card: (ctx) => (
      <Card
        sx={jsonRender.card({
          maxWidth: ctx.props.maxWidth ?? "full",
          centered: ctx.props.centered ? "true" : "false",
        })}
      >
        <Show when={ctx.props.title || ctx.props.description}>
          <CardHeader>
            <Show when={ctx.props.title}>
              <CardTitle>{ctx.props.title}</CardTitle>
            </Show>
            <Show when={ctx.props.description}>
              <CardDescription>{ctx.props.description}</CardDescription>
            </Show>
          </CardHeader>
        </Show>
        <CardContent sx={jsonRender.cardContent}>{ctx.children}</CardContent>
      </Card>
    ),
    Stack: (ctx) => {
      const direction = () => ctx.props.direction ?? "vertical"
      return (
        <div
          sx={jsonRender.stack({
            direction: direction(),
            gap: ctx.props.gap ?? "md",
            align:
              ctx.props.align ??
              (direction() === "vertical" ? "stretch" : "center"),
            justify: ctx.props.justify ?? "start",
          })}
        >
          {ctx.children}
        </div>
      )
    },
    Grid: (ctx) => {
      const columns = () =>
        String(Math.max(1, Math.min(6, Math.round(ctx.props.columns ?? 1)))) as
          | "1"
          | "2"
          | "3"
          | "4"
          | "5"
          | "6"
      return (
        <div
          sx={jsonRender.grid({
            columns: columns(),
            gap: ctx.props.gap ?? "md",
          })}
        >
          {ctx.children}
        </div>
      )
    },
    Separator: (ctx) => (
      <Separator orientation={ctx.props.orientation ?? "horizontal"} />
    ),
    Tabs: (ctx) => {
      const tabs = () => ctx.props.tabs ?? []
      const [value, setValue] = useValue(
        () => ctx.props.value ?? ctx.props.defaultValue,
        () => ctx.bindings?.value,
        () => tabs()[0]?.value ?? ""
      )
      return (
        <Tabs
          value={value()}
          onValueChange={(details: { value: string }) => {
            setValue(details.value)
            ctx.emit("change")
          }}
        >
          <TabsList>
            <For each={tabs()} keyed={false}>
              {(tab) => (
                <TabsTrigger value={tab().value}>{tab().label}</TabsTrigger>
              )}
            </For>
          </TabsList>
          {ctx.children}
        </Tabs>
      )
    },
    Accordion: (ctx) => (
      <Accordion multiple={ctx.props.type === "multiple"}>
        <For each={ctx.props.items ?? []} keyed={false}>
          {(item, index) => (
            <AccordionItem value={`item-${index}`}>
              <AccordionTrigger>{item().title}</AccordionTrigger>
              <AccordionContent>{item().content}</AccordionContent>
            </AccordionItem>
          )}
        </For>
      </Accordion>
    ),
    Collapsible: (ctx) => (
      <Collapsible defaultOpen={ctx.props.defaultOpen ?? false}>
        <CollapsibleTrigger
          asChild={(props) => (
            <Button
              {...props()}
              type="button"
              variant="outline"
              sx={jsonRender.collapsibleTrigger}
            >
              {ctx.props.title}
              <IconPlaceholder
                lucide="ChevronsUpDownIcon"
                tabler="IconSelector"
                hugeicons="UnfoldMoreIcon"
                phosphor="CaretUpDownIcon"
                remixicon="RiArrowUpDownLine"
              />
            </Button>
          )}
        />
        <CollapsibleContent sx={jsonRender.collapsibleContent}>
          {ctx.children}
        </CollapsibleContent>
      </Collapsible>
    ),
    Dialog: (ctx) => {
      const [open, setOpen] = useStateBinding<boolean>(
        untrack(() => ctx.props.openPath)
      )
      return (
        <Dialog
          open={open() ?? false}
          onOpenChange={(details: { open?: boolean | undefined }) =>
            setOpen(details.open ?? false)
          }
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{ctx.props.title}</DialogTitle>
              <Show when={ctx.props.description}>
                <DialogDescription>{ctx.props.description}</DialogDescription>
              </Show>
            </DialogHeader>
            <div sx={jsonRender.body}>{ctx.children}</div>
          </DialogContent>
        </Dialog>
      )
    },
    Drawer: (ctx) => {
      const [open, setOpen] = useStateBinding<boolean>(
        untrack(() => ctx.props.openPath)
      )
      return (
        <Drawer
          open={open() ?? false}
          onOpenChange={(details: { open?: boolean | undefined }) =>
            setOpen(details.open ?? false)
          }
        >
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>{ctx.props.title}</DrawerTitle>
              <Show when={ctx.props.description}>
                <DrawerDescription>{ctx.props.description}</DrawerDescription>
              </Show>
            </DrawerHeader>
            <div sx={jsonRender.drawerBody}>{ctx.children}</div>
          </DrawerContent>
        </Drawer>
      )
    },
    Carousel: (ctx) => {
      const labels = useLabels("jsonRender")
      return (
        <Carousel aria-label={labels().carousel}>
          <CarouselContent>
            <For each={ctx.props.items ?? []} keyed={false}>
              {(item) => (
                <CarouselItem sx={jsonRender.carouselItem}>
                  <div sx={jsonRender.carouselCard}>
                    <Show when={item().title}>
                      <p sx={jsonRender.carouselTitle}>{item().title}</p>
                    </Show>
                    <Show when={item().description}>
                      <p sx={jsonRender.carouselDescription}>
                        {item().description}
                      </p>
                    </Show>
                  </div>
                </CarouselItem>
              )}
            </For>
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      )
    },

    // Data display
    Table: (ctx) => (
      <Table>
        <Show when={ctx.props.caption}>
          <TableCaption>{ctx.props.caption}</TableCaption>
        </Show>
        <TableHeader>
          <TableRow>
            <For each={ctx.props.columns ?? []} keyed={false}>
              {(column) => <TableHead>{column()}</TableHead>}
            </For>
          </TableRow>
        </TableHeader>
        <TableBody>
          <For each={ctx.props.rows ?? []} keyed={false}>
            {(row) => (
              <TableRow>
                <For each={row()} keyed={false}>
                  {(cell) => <TableCell>{String(cell())}</TableCell>}
                </For>
              </TableRow>
            )}
          </For>
        </TableBody>
      </Table>
    ),
    Heading: (ctx) => {
      const level = () => ctx.props.level ?? "h2"
      // Each level written out: `sx` applies to an element the compiler can see.
      return (
        <Choose
          fallback={
            <h2 sx={jsonRender.heading({ level: "h2" })}>{ctx.props.text}</h2>
          }
        >
          <Match when={level() === "h1"}>
            <h1 sx={jsonRender.heading({ level: "h1" })}>{ctx.props.text}</h1>
          </Match>
          <Match when={level() === "h3"}>
            <h3 sx={jsonRender.heading({ level: "h3" })}>{ctx.props.text}</h3>
          </Match>
          <Match when={level() === "h4"}>
            <h4 sx={jsonRender.heading({ level: "h4" })}>{ctx.props.text}</h4>
          </Match>
        </Choose>
      )
    },
    Text: (ctx) => {
      const variant = () => ctx.props.variant ?? "body"
      return (
        <Show
          when={variant() === "code"}
          fallback={
            <p sx={jsonRender.text({ variant: variant() })}>{ctx.props.text}</p>
          }
        >
          <code sx={jsonRender.text({ variant: "code" })}>
            {ctx.props.text}
          </code>
        </Show>
      )
    },
    Image: (ctx) => (
      <Show
        when={ctx.props.src}
        fallback={
          <div
            role="img"
            aria-label={ctx.props.alt}
            sx={jsonRender.imagePlaceholder}
            style={{
              width: `${ctx.props.width ?? 80}px`,
              height: `${ctx.props.height ?? 60}px`,
            }}
          >
            {ctx.props.alt}
          </div>
        }
      >
        {(src) => (
          <img
            src={src()}
            alt={ctx.props.alt}
            width={ctx.props.width ?? undefined}
            height={ctx.props.height ?? undefined}
            sx={jsonRender.image}
          />
        )}
      </Show>
    ),
    Avatar: (ctx) => (
      <Avatar size={AVATAR_SIZES[ctx.props.size ?? "md"]}>
        <Show when={ctx.props.src}>
          {(src) => <AvatarImage src={src()} alt={ctx.props.name} />}
        </Show>
        <AvatarFallback>{initials(ctx.props.name)}</AvatarFallback>
      </Avatar>
    ),
    Badge: (ctx) => (
      <Badge variant={ctx.props.variant ?? "default"}>{ctx.props.text}</Badge>
    ),
    Alert: (ctx) => {
      const type = () => ctx.props.type ?? "info"
      return (
        <Alert variant={type() === "error" ? "destructive" : "default"}>
          {/* Keyed: drawn again when the type changes, not on every change of the state. */}
          <Show when={type()} keyed>
            {(icon) => ALERT_ICONS[icon]()}
          </Show>
          <AlertTitle>{ctx.props.title}</AlertTitle>
          <Show when={ctx.props.message}>
            <AlertDescription>{ctx.props.message}</AlertDescription>
          </Show>
        </Alert>
      )
    },
    Progress: (ctx) => (
      <Progress value={ctx.props.value} max={ctx.props.max ?? 100}>
        <Show when={ctx.props.label}>
          <ProgressLabel>{ctx.props.label}</ProgressLabel>
          <ProgressValue />
        </Show>
      </Progress>
    ),
    Skeleton: (ctx) => (
      <Skeleton
        sx={ctx.props.rounded ? jsonRender.round : undefined}
        style={{
          width: ctx.props.width ?? "100%",
          height: ctx.props.height ?? "1.25rem",
        }}
      />
    ),
    Spinner: (ctx) => (
      <div sx={jsonRender.inline}>
        <Spinner sx={jsonRender.spinner({ size: ctx.props.size ?? "md" })} />
        <Show when={ctx.props.label}>
          <span sx={jsonRender.muted}>{ctx.props.label}</span>
        </Show>
      </div>
    ),
    Tooltip: (ctx) => (
      <Tooltip>
        {/* A focusable trigger takes an interactive role, so its text names it. */}
        <TooltipTrigger
          asChild={(props) => (
            <span
              {...props()}
              role="button"
              tabindex={0}
              {...styleProps(props().class, jsonRender.hint)}
            >
              {ctx.props.text}
            </span>
          )}
        />
        <TooltipContent>{ctx.props.content}</TooltipContent>
      </Tooltip>
    ),
    Popover: (ctx) => (
      <Popover>
        <PopoverTrigger
          asChild={(props) => (
            <Button {...props()} type="button" variant="outline">
              {ctx.props.trigger}
            </Button>
          )}
        />
        <PopoverContent>{ctx.props.content}</PopoverContent>
      </Popover>
    ),

    // Form inputs
    Input: (ctx) => {
      const id = createUniqueId()
      const [value, setValue] = useValue(
        () => ctx.props.value,
        () => ctx.bindings?.value,
        () => ""
      )
      const field = useChecks(ctx, "value", "blur")
      return (
        <Field data-invalid={field.invalid() || undefined}>
          <FieldLabel for={id}>{ctx.props.label}</FieldLabel>
          <Input
            id={id}
            name={ctx.props.name}
            type={ctx.props.type ?? "text"}
            placeholder={ctx.props.placeholder ?? undefined}
            value={value()}
            aria-invalid={field.invalid() ? "true" : undefined}
            onInput={(event) => {
              setValue(event.currentTarget.value)
              field.on("change")
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") ctx.emit("submit")
            }}
            onFocus={() => ctx.emit("focus")}
            onBlur={() => {
              field.on("blur")
              ctx.emit("blur")
            }}
          />
          <Show when={field.error()}>
            {(error) => <FieldError>{error()}</FieldError>}
          </Show>
        </Field>
      )
    },
    Textarea: (ctx) => {
      const id = createUniqueId()
      const [value, setValue] = useValue(
        () => ctx.props.value,
        () => ctx.bindings?.value,
        () => ""
      )
      const field = useChecks(ctx, "value", "blur")
      return (
        <Field data-invalid={field.invalid() || undefined}>
          <FieldLabel for={id}>{ctx.props.label}</FieldLabel>
          <Textarea
            id={id}
            name={ctx.props.name}
            rows={ctx.props.rows ?? 3}
            placeholder={ctx.props.placeholder ?? undefined}
            value={value()}
            aria-invalid={field.invalid() ? "true" : undefined}
            onInput={(event) => {
              setValue(event.currentTarget.value)
              field.on("change")
            }}
            onBlur={() => field.on("blur")}
          />
          <Show when={field.error()}>
            {(error) => <FieldError>{error()}</FieldError>}
          </Show>
        </Field>
      )
    },
    Select: (ctx) => {
      const labels = useLabels("jsonRender")
      const id = createUniqueId()
      const options = () => (ctx.props.options ?? []).map(String)
      const [value, setValue] = useValue(
        () => ctx.props.value,
        () => ctx.bindings?.value,
        () => ""
      )
      const field = useChecks(ctx, "value", "change")
      return (
        <Field data-invalid={field.invalid() || undefined}>
          <FieldLabel for={id}>{ctx.props.label}</FieldLabel>
          <Select
            name={ctx.props.name}
            items={options().map((option) => ({
              label: option,
              value: option,
            }))}
            value={value() || null}
            onValueChange={(details: { value?: string | null | undefined }) => {
              setValue(details.value ?? "")
              field.on("change")
              ctx.emit("change")
            }}
          >
            <SelectTrigger
              id={id}
              aria-invalid={field.invalid() ? "true" : undefined}
            >
              <SelectValue
                placeholder={
                  ctx.props.placeholder ?? labels().selectPlaceholder
                }
              />
            </SelectTrigger>
            <SelectContent>
              <For each={options()} keyed={false}>
                {(option) => (
                  <SelectItem value={option()}>{option()}</SelectItem>
                )}
              </For>
            </SelectContent>
          </Select>
          <Show when={field.error()}>
            {(error) => <FieldError>{error()}</FieldError>}
          </Show>
        </Field>
      )
    },
    Checkbox: (ctx) => {
      const id = createUniqueId()
      const [checked, setChecked] = useValue(
        () => ctx.props.checked,
        () => ctx.bindings?.checked,
        () => false
      )
      const field = useChecks(ctx, "checked", "change")
      return (
        <Field
          orientation="horizontal"
          data-invalid={field.invalid() || undefined}
        >
          <Checkbox
            id={id}
            name={ctx.props.name}
            checked={checked()}
            aria-invalid={field.invalid() ? "true" : undefined}
            onCheckedChange={(details: {
              checked: boolean | "indeterminate"
            }) => {
              setChecked(details.checked === true)
              field.on("change")
              ctx.emit("change")
            }}
          />
          <FieldLabel for={id}>{ctx.props.label}</FieldLabel>
          <Show when={field.error()}>
            {(error) => <FieldError>{error()}</FieldError>}
          </Show>
        </Field>
      )
    },
    Radio: (ctx) => {
      const id = createUniqueId()
      const options = () => (ctx.props.options ?? []).map(String)
      const [value, setValue] = useValue(
        () => ctx.props.value,
        () => ctx.bindings?.value,
        () => options()[0] ?? ""
      )
      const field = useChecks(ctx, "value", "change")
      return (
        <Field data-invalid={field.invalid() || undefined}>
          <FieldLabel id={id}>{ctx.props.label}</FieldLabel>
          <RadioGroup
            name={ctx.props.name}
            aria-labelledby={id}
            value={value()}
            onValueChange={(details: { value?: string | null | undefined }) => {
              setValue(details.value ?? "")
              field.on("change")
              ctx.emit("change")
            }}
          >
            <For each={options()} keyed={false}>
              {(option, index) => (
                <Field orientation="horizontal">
                  <RadioGroupItem value={option()} id={`${id}-${index}`} />
                  <FieldLabel for={`${id}-${index}`}>{option()}</FieldLabel>
                </Field>
              )}
            </For>
          </RadioGroup>
          <Show when={field.error()}>
            {(error) => <FieldError>{error()}</FieldError>}
          </Show>
        </Field>
      )
    },
    Switch: (ctx) => {
      const id = createUniqueId()
      const [checked, setChecked] = useValue(
        () => ctx.props.checked,
        () => ctx.bindings?.checked,
        () => false
      )
      const field = useChecks(ctx, "checked", "change")
      return (
        <Field
          orientation="horizontal"
          data-invalid={field.invalid() || undefined}
        >
          <FieldLabel for={id}>{ctx.props.label}</FieldLabel>
          <Switch
            id={id}
            name={ctx.props.name}
            checked={checked()}
            aria-invalid={field.invalid() ? "true" : undefined}
            onCheckedChange={(details: { checked: boolean }) => {
              setChecked(details.checked)
              field.on("change")
              ctx.emit("change")
            }}
          />
          <Show when={field.error()}>
            {(error) => <FieldError>{error()}</FieldError>}
          </Show>
        </Field>
      )
    },
    Slider: (ctx) => {
      const id = createUniqueId()
      const min = () => ctx.props.min ?? 0
      const [value, setValue] = useValue(
        () => ctx.props.value,
        () => ctx.bindings?.value,
        min
      )
      return (
        <Field>
          <Show when={ctx.props.label}>
            <div sx={jsonRender.row}>
              <FieldLabel id={id}>{ctx.props.label}</FieldLabel>
              <span sx={jsonRender.muted}>{value()}</span>
            </div>
          </Show>
          <Slider
            aria-labelledby={ctx.props.label ? id : undefined}
            value={value()}
            min={min()}
            max={ctx.props.max ?? 100}
            step={ctx.props.step ?? 1}
            onValueChange={(details: { value: number | number[] }) => {
              setValue(
                Array.isArray(details.value)
                  ? (details.value[0] ?? min())
                  : details.value
              )
              ctx.emit("change")
            }}
          />
        </Field>
      )
    },

    // Actions
    Button: (ctx) => (
      <Button
        type="button"
        variant={BUTTON_VARIANTS[ctx.props.variant ?? "primary"]}
        disabled={ctx.props.disabled ?? false}
        onClick={() => ctx.emit("press")}
      >
        {ctx.props.label}
      </Button>
    ),
    Link: (ctx) => (
      <a
        href={ctx.props.href}
        sx={jsonRender.link}
        onClick={(event) => {
          const press = ctx.on("press")
          if (press.shouldPreventDefault) event.preventDefault()
          press.emit()
        }}
      >
        {ctx.props.label}
      </a>
    ),
    DropdownMenu: (ctx) => {
      const [, setValue] = useBoundProp<string>(
        undefined,
        untrack(() => ctx.bindings?.value)
      )
      return (
        <DropdownMenu>
          <DropdownMenuTrigger
            asChild={(props) => (
              <Button {...props()} type="button" variant="outline">
                {ctx.props.label}
              </Button>
            )}
          />
          <DropdownMenuContent>
            <For each={ctx.props.items ?? []} keyed={false}>
              {(item) => (
                <DropdownMenuItem
                  onClick={() => {
                    setValue(item().value)
                    ctx.emit("select")
                  }}
                >
                  {item().label}
                </DropdownMenuItem>
              )}
            </For>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
    Toggle: (ctx) => {
      const [pressed, setPressed] = useValue(
        () => ctx.props.pressed,
        () => ctx.bindings?.pressed,
        () => false
      )
      return (
        <Toggle
          variant={ctx.props.variant ?? "default"}
          pressed={pressed()}
          onPressedChange={(next: boolean) => {
            setPressed(next)
            ctx.emit("change")
          }}
        >
          {ctx.props.label}
        </Toggle>
      )
    },
    ToggleGroup: (ctx) => {
      const items = () => ctx.props.items ?? []
      const multiple = () => ctx.props.type === "multiple"
      const [value, setValue] = useValue(
        () => ctx.props.value,
        () => ctx.bindings?.value,
        () => (multiple() ? "" : (items()[0]?.value ?? ""))
      )
      return (
        <ToggleGroup
          multiple={multiple()}
          value={value().split(",").filter(Boolean)}
          onValueChange={(details: { value: string[] }) => {
            // One stays pressed in a single group, as json-render's own does.
            if (!multiple() && details.value.length === 0) return
            setValue(details.value.join(","))
            ctx.emit("change")
          }}
        >
          <For each={items()} keyed={false}>
            {(item) => (
              <ToggleGroupItem value={item().value}>
                {item().label}
              </ToggleGroupItem>
            )}
          </For>
        </ToggleGroup>
      )
    },
    ButtonGroup: (ctx) => {
      const buttons = () => ctx.props.buttons ?? []
      const [selected, setSelected] = useValue(
        () => ctx.props.selected,
        () => ctx.bindings?.selected,
        () => buttons()[0]?.value ?? ""
      )
      return (
        <ButtonGroup>
          <For each={buttons()} keyed={false}>
            {(button) => (
              <Button
                type="button"
                variant={button().value === selected() ? "default" : "outline"}
                aria-pressed={button().value === selected() ? "true" : "false"}
                onClick={() => {
                  setSelected(button().value)
                  ctx.emit("change")
                }}
              >
                {button().label}
              </Button>
            )}
          </For>
        </ButtonGroup>
      )
    },
    // Solid's pagination links are links: each has `href="#"`, so it takes focus, and its press
    // stays on the page.
    Pagination: (ctx) => {
      const [page, setPage] = useValue(
        () => ctx.props.page,
        () => ctx.bindings?.page,
        () => 1
      )
      const total = createMemo(() => Math.max(1, ctx.props.totalPages ?? 1))
      const entries = createMemo(() =>
        paginationRange(page(), total()).map((entry, index) =>
          entry === "ellipsis" ? `ellipsis-${index}` : entry
        )
      )
      const go = (next: number) => {
        if (next < 1 || next > total() || next === page()) return
        setPage(next)
        ctx.emit("change")
      }
      return (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                aria-disabled={page() <= 1 || undefined}
                onClick={() => go(page() - 1)}
              />
            </PaginationItem>
            {/* Keyed as React's: a page by its number, a gap by its place. */}
            <For each={entries()}>
              {(entry) => (
                <PaginationItem>
                  {typeof entry === "number" ? (
                    <PaginationLink
                      isActive={entry === page()}
                      onClick={() => go(entry)}
                    >
                      {entry}
                    </PaginationLink>
                  ) : (
                    <PaginationEllipsis />
                  )}
                </PaginationItem>
              )}
            </For>
            <PaginationItem>
              <PaginationNext
                aria-disabled={page() >= total() || undefined}
                onClick={() => go(page() + 1)}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )
    },
  },
})

/**
 * A spec rendered with the catalog's components: its state starts as the spec's own (`state`), and
 * `handlers` answer the actions an app adds. While `loading`, the elements still to arrive are
 * left out.
 */
function JsonRender(
  props: Omit<JSONUIProviderProps, "registry" | "children"> & {
    spec: Spec | null
    loading?: boolean | undefined
  }
) {
  const provider = omit(props, "spec", "loading")
  return (
    <JSONUIProvider
      registry={registry}
      initialState={props.spec?.state ?? undefined}
      {...provider}
    >
      <div data-slot="json-render" sx={jsonRender.surface}>
        <Renderer
          spec={props.spec}
          registry={registry}
          loading={props.loading}
        />
      </div>
    </JSONUIProvider>
  )
}

export { JsonRender }
