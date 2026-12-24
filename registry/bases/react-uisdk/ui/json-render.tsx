"use client"

/**
 * json-render's catalog drawn with the project's own components: a model composes an interface
 * from `lib/json-render.ts`'s components (json-render's shadcn/ui catalog, by name and props), and
 * `JsonRender` renders the spec it streams. Its values bind to json-render's state
 * (`{ "$bindState": "/path" }`), its events run json-render's actions, and a field's checks
 * validate it. Nothing a model writes runs as code.
 */
import { defineCatalog } from "@json-render/core"
import type { Spec } from "@json-render/core"
import {
  JSONUIProvider,
  Renderer,
  defineRegistry,
  useBoundProp,
  useFieldValidation,
  useStateBinding,
} from "@json-render/react"
import type { JSONUIProviderProps } from "@json-render/react"
import { schema } from "@json-render/react/schema"
import * as React from "react"

import { IconPlaceholder } from "../../../icons/icon-placeholder"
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

type Check = {
  type: string
  message: string
  args?: Record<string, unknown> | undefined
}

/**
 * A value bound to json-render's state when the spec binds it (`bindings[prop]`), else the
 * component's own, starting at `initial`.
 */
function useValue<T>(
  value: T | null | undefined,
  binding: string | undefined,
  initial: T
): [T, (next: T) => void] {
  const [bound, setBound] = useBoundProp<T>(value ?? undefined, binding)
  const [own, setOwn] = React.useState<T>(value ?? initial)
  return binding ? [bound ?? initial, setBound] : [own, setOwn]
}

/**
 * A field's checks, run when `validateOn` says (`fallback` when it does not), on a bound value
 * alone: json-render validates the state at its path.
 */
function useChecks(
  binding: string | undefined,
  checks: Check[] | null,
  validateOn: "change" | "blur" | "submit" | null,
  fallback: "change" | "blur"
) {
  const when = validateOn ?? fallback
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
    errors,
    invalid: errors.length > 0,
    on: (moment: "change" | "blur") => {
      if (active && when === moment) validate()
    },
  }
}

const ALERT_ICONS = {
  info: (
    <IconPlaceholder
      lucide="InfoIcon"
      tabler="IconInfoCircle"
      hugeicons="AlertCircleIcon"
      phosphor="InfoIcon"
      remixicon="RiInformationLine"
    />
  ),
  success: (
    <IconPlaceholder
      lucide="CheckCircle2Icon"
      tabler="IconCircleCheckFilled"
      hugeicons="CheckmarkCircle02Icon"
      phosphor="CheckCircleIcon"
      remixicon="RiCheckboxCircleLine"
    />
  ),
  warning: (
    <IconPlaceholder
      lucide="AlertTriangleIcon"
      tabler="IconAlertTriangle"
      hugeicons="AlertCircleIcon"
      phosphor="WarningIcon"
      remixicon="RiErrorWarningLine"
    />
  ),
  error: (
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

/** Each of the catalog's components, drawn with the project's own. */
export const { registry } = defineRegistry(catalog, {
  components: {
    // Layout
    Card: ({ props, children }) => (
      <Card
        sx={jsonRender.card({
          maxWidth: props.maxWidth ?? "full",
          centered: props.centered ? "true" : "false",
        })}
      >
        {(props.title || props.description) && (
          <CardHeader>
            {props.title && <CardTitle>{props.title}</CardTitle>}
            {props.description && (
              <CardDescription>{props.description}</CardDescription>
            )}
          </CardHeader>
        )}
        <CardContent sx={jsonRender.cardContent}>{children}</CardContent>
      </Card>
    ),
    Stack: ({ props, children }) => {
      const direction = props.direction ?? "vertical"
      return (
        <div
          sx={jsonRender.stack({
            direction,
            gap: props.gap ?? "md",
            align:
              props.align ?? (direction === "vertical" ? "stretch" : "center"),
            justify: props.justify ?? "start",
          })}
        >
          {children}
        </div>
      )
    },
    Grid: ({ props, children }) => {
      const columns = String(
        Math.max(1, Math.min(6, Math.round(props.columns ?? 1)))
      ) as "1" | "2" | "3" | "4" | "5" | "6"
      return (
        <div sx={jsonRender.grid({ columns, gap: props.gap ?? "md" })}>
          {children}
        </div>
      )
    },
    Separator: ({ props }) => (
      <Separator orientation={props.orientation ?? "horizontal"} />
    ),
    Tabs: ({ props, bindings, emit, children }) => {
      const tabs = props.tabs ?? []
      const [value, setValue] = useValue(
        props.value ?? props.defaultValue,
        bindings?.value,
        tabs[0]?.value ?? ""
      )
      return (
        <Tabs
          value={value}
          onValueChange={(next) => {
            setValue(String(next))
            emit("change")
          }}
        >
          <TabsList>
            {tabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {children}
        </Tabs>
      )
    },
    Accordion: ({ props }) => (
      <Accordion multiple={props.type === "multiple"}>
        {(props.items ?? []).map((item, index) => (
          <AccordionItem key={index} value={`item-${index}`}>
            <AccordionTrigger>{item.title}</AccordionTrigger>
            <AccordionContent>{item.content}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    ),
    Collapsible: ({ props, children }) => {
      const [open, setOpen] = React.useState(props.defaultOpen ?? false)
      return (
        <Collapsible open={open} onOpenChange={setOpen}>
          <CollapsibleTrigger
            render={
              <Button
                type="button"
                variant="outline"
                sx={jsonRender.collapsibleTrigger}
              />
            }
          >
            {props.title}
            <IconPlaceholder
              lucide="ChevronsUpDownIcon"
              tabler="IconSelector"
              hugeicons="UnfoldMoreIcon"
              phosphor="CaretUpDownIcon"
              remixicon="RiArrowUpDownLine"
            />
          </CollapsibleTrigger>
          <CollapsibleContent sx={jsonRender.collapsibleContent}>
            {children}
          </CollapsibleContent>
        </Collapsible>
      )
    },
    Dialog: ({ props, children }) => {
      const [open, setOpen] = useStateBinding<boolean>(props.openPath)
      return (
        <Dialog open={open ?? false} onOpenChange={(next) => setOpen(next)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{props.title}</DialogTitle>
              {props.description && (
                <DialogDescription>{props.description}</DialogDescription>
              )}
            </DialogHeader>
            <div sx={jsonRender.body}>{children}</div>
          </DialogContent>
        </Dialog>
      )
    },
    Drawer: ({ props, children }) => {
      const [open, setOpen] = useStateBinding<boolean>(props.openPath)
      return (
        <Drawer open={open ?? false} onOpenChange={(next) => setOpen(next)}>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>{props.title}</DrawerTitle>
              {props.description && (
                <DrawerDescription>{props.description}</DrawerDescription>
              )}
            </DrawerHeader>
            <div sx={jsonRender.drawerBody}>{children}</div>
          </DrawerContent>
        </Drawer>
      )
    },
    Carousel: ({ props }) => (
      <Carousel>
        <CarouselContent>
          {(props.items ?? []).map((item, index) => (
            <CarouselItem key={index} sx={jsonRender.carouselItem}>
              <div sx={jsonRender.carouselCard}>
                {item.title && (
                  <p sx={jsonRender.carouselTitle}>{item.title}</p>
                )}
                {item.description && (
                  <p sx={jsonRender.carouselDescription}>{item.description}</p>
                )}
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    ),

    // Data display
    Table: ({ props }) => (
      <Table>
        {props.caption && <TableCaption>{props.caption}</TableCaption>}
        <TableHeader>
          <TableRow>
            {(props.columns ?? []).map((column, index) => (
              <TableHead key={index}>{column}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {(props.rows ?? []).map((row, index) => (
            <TableRow key={index}>
              {row.map((cell, column) => (
                <TableCell key={column}>{String(cell)}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    ),
    Heading: ({ props }) => {
      const level = props.level ?? "h2"
      const sx = jsonRender.heading({ level })
      // Each level written out: `sx` applies to an element the compiler can see.
      switch (level) {
        case "h1":
          return <h1 sx={sx}>{props.text}</h1>
        case "h3":
          return <h3 sx={sx}>{props.text}</h3>
        case "h4":
          return <h4 sx={sx}>{props.text}</h4>
        default:
          return <h2 sx={sx}>{props.text}</h2>
      }
    },
    Text: ({ props }) => {
      const variant = props.variant ?? "body"
      return variant === "code" ? (
        <code sx={jsonRender.text({ variant })}>{props.text}</code>
      ) : (
        <p sx={jsonRender.text({ variant })}>{props.text}</p>
      )
    },
    Image: ({ props }) =>
      props.src ? (
        <img
          src={props.src}
          alt={props.alt}
          width={props.width ?? undefined}
          height={props.height ?? undefined}
          sx={jsonRender.image}
        />
      ) : (
        <div
          role="img"
          aria-label={props.alt}
          sx={jsonRender.imagePlaceholder}
          style={{ width: props.width ?? 80, height: props.height ?? 60 }}
        >
          {props.alt}
        </div>
      ),
    Avatar: ({ props }) => (
      <Avatar size={AVATAR_SIZES[props.size ?? "md"]}>
        {props.src && <AvatarImage src={props.src} alt={props.name} />}
        <AvatarFallback>{initials(props.name)}</AvatarFallback>
      </Avatar>
    ),
    Badge: ({ props }) => (
      <Badge variant={props.variant ?? "default"}>{props.text}</Badge>
    ),
    Alert: ({ props }) => {
      const type = props.type ?? "info"
      return (
        <Alert variant={type === "error" ? "destructive" : "default"}>
          {ALERT_ICONS[type]}
          <AlertTitle>{props.title}</AlertTitle>
          {props.message && (
            <AlertDescription>{props.message}</AlertDescription>
          )}
        </Alert>
      )
    },
    Progress: ({ props }) => (
      <Progress value={props.value} max={props.max ?? 100}>
        {props.label && <ProgressLabel>{props.label}</ProgressLabel>}
        {props.label && <ProgressValue />}
      </Progress>
    ),
    Skeleton: ({ props }) => (
      <Skeleton
        sx={props.rounded ? jsonRender.round : undefined}
        style={{
          width: props.width ?? "100%",
          height: props.height ?? "1.25rem",
        }}
      />
    ),
    Spinner: ({ props }) => (
      <div sx={jsonRender.inline}>
        <Spinner sx={jsonRender.spinner({ size: props.size ?? "md" })} />
        {props.label && <span sx={jsonRender.muted}>{props.label}</span>}
      </div>
    ),
    Tooltip: ({ props }) => (
      <Tooltip>
        {/* A focusable trigger takes an interactive role, so its text names it. */}
        <TooltipTrigger
          render={<span role="button" tabIndex={0} sx={jsonRender.hint} />}
        >
          {props.text}
        </TooltipTrigger>
        <TooltipContent>{props.content}</TooltipContent>
      </Tooltip>
    ),
    Popover: ({ props }) => (
      <Popover>
        <PopoverTrigger render={<Button type="button" variant="outline" />}>
          {props.trigger}
        </PopoverTrigger>
        <PopoverContent>{props.content}</PopoverContent>
      </Popover>
    ),

    // Form inputs
    Input: ({ props, bindings, emit }) => {
      const id = React.useId()
      const [value, setValue] = useValue(props.value, bindings?.value, "")
      const field = useChecks(
        bindings?.value,
        props.checks,
        props.validateOn,
        "blur"
      )
      return (
        <Field data-invalid={field.invalid || undefined}>
          <FieldLabel htmlFor={id}>{props.label}</FieldLabel>
          <Input
            id={id}
            name={props.name}
            type={props.type ?? "text"}
            placeholder={props.placeholder ?? undefined}
            value={value}
            aria-invalid={field.invalid || undefined}
            onChange={(event) => {
              setValue(event.target.value)
              field.on("change")
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") emit("submit")
            }}
            onFocus={() => emit("focus")}
            onBlur={() => {
              field.on("blur")
              emit("blur")
            }}
          />
          {field.invalid && <FieldError>{field.errors[0]}</FieldError>}
        </Field>
      )
    },
    Textarea: ({ props, bindings }) => {
      const id = React.useId()
      const [value, setValue] = useValue(props.value, bindings?.value, "")
      const field = useChecks(
        bindings?.value,
        props.checks,
        props.validateOn,
        "blur"
      )
      return (
        <Field data-invalid={field.invalid || undefined}>
          <FieldLabel htmlFor={id}>{props.label}</FieldLabel>
          <Textarea
            id={id}
            name={props.name}
            rows={props.rows ?? 3}
            placeholder={props.placeholder ?? undefined}
            value={value}
            aria-invalid={field.invalid || undefined}
            onChange={(event) => {
              setValue(event.target.value)
              field.on("change")
            }}
            onBlur={() => field.on("blur")}
          />
          {field.invalid && <FieldError>{field.errors[0]}</FieldError>}
        </Field>
      )
    },
    Select: ({ props, bindings, emit }) => {
      const id = React.useId()
      const options = (props.options ?? []).map(String)
      const [value, setValue] = useValue(props.value, bindings?.value, "")
      const field = useChecks(
        bindings?.value,
        props.checks,
        props.validateOn,
        "change"
      )
      return (
        <Field data-invalid={field.invalid || undefined}>
          <FieldLabel htmlFor={id}>{props.label}</FieldLabel>
          <Select
            name={props.name}
            items={options.map((option) => ({ label: option, value: option }))}
            value={value || null}
            onValueChange={(next) => {
              setValue(next == null ? "" : String(next))
              field.on("change")
              emit("change")
            }}
          >
            <SelectTrigger id={id} aria-invalid={field.invalid || undefined}>
              <SelectValue placeholder={props.placeholder ?? "Select…"} />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {field.invalid && <FieldError>{field.errors[0]}</FieldError>}
        </Field>
      )
    },
    Checkbox: ({ props, bindings, emit }) => {
      const id = React.useId()
      const [checked, setChecked] = useValue(
        props.checked,
        bindings?.checked,
        false
      )
      const field = useChecks(
        bindings?.checked,
        props.checks,
        props.validateOn,
        "change"
      )
      return (
        <Field
          orientation="horizontal"
          data-invalid={field.invalid || undefined}
        >
          <Checkbox
            id={id}
            name={props.name}
            checked={checked}
            aria-invalid={field.invalid || undefined}
            onCheckedChange={(next) => {
              setChecked(next === true)
              field.on("change")
              emit("change")
            }}
          />
          <FieldLabel htmlFor={id}>{props.label}</FieldLabel>
          {field.invalid && <FieldError>{field.errors[0]}</FieldError>}
        </Field>
      )
    },
    Radio: ({ props, bindings, emit }) => {
      const id = React.useId()
      const options = (props.options ?? []).map(String)
      const [value, setValue] = useValue(
        props.value,
        bindings?.value,
        options[0] ?? ""
      )
      const field = useChecks(
        bindings?.value,
        props.checks,
        props.validateOn,
        "change"
      )
      return (
        <Field data-invalid={field.invalid || undefined}>
          <FieldLabel id={id}>{props.label}</FieldLabel>
          <RadioGroup
            name={props.name}
            aria-labelledby={id}
            value={value}
            onValueChange={(next) => {
              setValue(String(next))
              field.on("change")
              emit("change")
            }}
          >
            {options.map((option, index) => (
              <Field key={option} orientation="horizontal">
                <RadioGroupItem value={option} id={`${id}-${index}`} />
                <FieldLabel htmlFor={`${id}-${index}`}>{option}</FieldLabel>
              </Field>
            ))}
          </RadioGroup>
          {field.invalid && <FieldError>{field.errors[0]}</FieldError>}
        </Field>
      )
    },
    Switch: ({ props, bindings, emit }) => {
      const id = React.useId()
      const [checked, setChecked] = useValue(
        props.checked,
        bindings?.checked,
        false
      )
      const field = useChecks(
        bindings?.checked,
        props.checks,
        props.validateOn,
        "change"
      )
      return (
        <Field
          orientation="horizontal"
          data-invalid={field.invalid || undefined}
        >
          <FieldLabel htmlFor={id}>{props.label}</FieldLabel>
          <Switch
            id={id}
            name={props.name}
            checked={checked}
            aria-invalid={field.invalid || undefined}
            onCheckedChange={(next) => {
              setChecked(next)
              field.on("change")
              emit("change")
            }}
          />
          {field.invalid && <FieldError>{field.errors[0]}</FieldError>}
        </Field>
      )
    },
    Slider: ({ props, bindings, emit }) => {
      const id = React.useId()
      const min = props.min ?? 0
      const [value, setValue] = useValue(props.value, bindings?.value, min)
      return (
        <Field>
          {props.label && (
            <div sx={jsonRender.row}>
              <FieldLabel id={id}>{props.label}</FieldLabel>
              <span sx={jsonRender.muted}>{value}</span>
            </div>
          )}
          {/* A list of one: the slider draws a thumb per value, and takes a lone number as a range. */}
          <Slider
            aria-labelledby={props.label ? id : undefined}
            value={[value]}
            min={min}
            max={props.max ?? 100}
            step={props.step ?? 1}
            onValueChange={(next) => {
              setValue(Array.isArray(next) ? (next[0] ?? min) : next)
              emit("change")
            }}
          />
        </Field>
      )
    },

    // Actions
    Button: ({ props, emit }) => (
      <Button
        type="button"
        variant={BUTTON_VARIANTS[props.variant ?? "primary"]}
        disabled={props.disabled ?? false}
        onClick={() => emit("press")}
      >
        {props.label}
      </Button>
    ),
    Link: ({ props, on }) => (
      <a
        href={props.href}
        sx={jsonRender.link}
        onClick={(event) => {
          const press = on("press")
          if (press.shouldPreventDefault) event.preventDefault()
          press.emit()
        }}
      >
        {props.label}
      </a>
    ),
    DropdownMenu: ({ props, bindings, emit }) => {
      const [, setValue] = useBoundProp<string>(
        props.value ?? undefined,
        bindings?.value
      )
      return (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button type="button" variant="outline" />}
          >
            {props.label}
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {(props.items ?? []).map((item) => (
              <DropdownMenuItem
                key={item.value}
                onClick={() => {
                  setValue(item.value)
                  emit("select")
                }}
              >
                {item.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
    Toggle: ({ props, bindings, emit }) => {
      const [pressed, setPressed] = useValue(
        props.pressed,
        bindings?.pressed,
        false
      )
      return (
        <Toggle
          variant={props.variant ?? "default"}
          pressed={pressed}
          onPressedChange={(next) => {
            setPressed(next)
            emit("change")
          }}
        >
          {props.label}
        </Toggle>
      )
    },
    ToggleGroup: ({ props, bindings, emit }) => {
      const items = props.items ?? []
      const multiple = props.type === "multiple"
      const [value, setValue] = useValue(
        props.value,
        bindings?.value,
        multiple ? "" : (items[0]?.value ?? "")
      )
      const pressed = value.split(",").filter(Boolean)
      return (
        <ToggleGroup
          multiple={multiple}
          value={pressed}
          onValueChange={(next) => {
            // One stays pressed in a single group, as json-render's own does.
            if (!multiple && next.length === 0) return
            setValue(next.map(String).join(","))
            emit("change")
          }}
        >
          {items.map((item) => (
            <ToggleGroupItem key={item.value} value={item.value}>
              {item.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )
    },
    ButtonGroup: ({ props, bindings, emit }) => {
      const buttons = props.buttons ?? []
      const [selected, setSelected] = useValue(
        props.selected,
        bindings?.selected,
        buttons[0]?.value ?? ""
      )
      return (
        <ButtonGroup>
          {buttons.map((button) => (
            <Button
              key={button.value}
              type="button"
              variant={button.value === selected ? "default" : "outline"}
              aria-pressed={button.value === selected}
              onClick={() => {
                setSelected(button.value)
                emit("change")
              }}
            >
              {button.label}
            </Button>
          ))}
        </ButtonGroup>
      )
    },
    Pagination: ({ props, bindings, emit }) => {
      const [page, setPage] = useValue(props.page, bindings?.page, 1)
      const total = Math.max(1, props.totalPages ?? 1)
      const go = (next: number) => {
        if (next < 1 || next > total || next === page) return
        setPage(next)
        emit("change")
      }
      // ui-sdk's pagination links are links: each has `href="#"`, so it takes focus, and its
      // press stays on the page.
      return (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                aria-disabled={page <= 1 || undefined}
                onClick={(event) => {
                  event.preventDefault()
                  go(page - 1)
                }}
              />
            </PaginationItem>
            {paginationRange(page, total).map((entry, index) =>
              entry === "ellipsis" ? (
                <PaginationItem key={`ellipsis-${index}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={entry}>
                  <PaginationLink
                    href="#"
                    isActive={entry === page}
                    onClick={(event) => {
                      event.preventDefault()
                      go(entry)
                    }}
                  >
                    {entry}
                  </PaginationLink>
                </PaginationItem>
              )
            )}
            <PaginationItem>
              <PaginationNext
                href="#"
                aria-disabled={page >= total || undefined}
                onClick={(event) => {
                  event.preventDefault()
                  go(page + 1)
                }}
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
function JsonRender({
  spec,
  loading,
  ...provider
}: Omit<JSONUIProviderProps, "registry" | "children"> & {
  spec: Spec | null
  loading?: boolean | undefined
}) {
  return (
    <JSONUIProvider
      registry={registry}
      {...(spec?.state === undefined ? {} : { initialState: spec.state })}
      {...provider}
    >
      <div data-slot="json-render" sx={jsonRender.surface}>
        <Renderer
          spec={spec}
          registry={registry}
          {...(loading === undefined ? {} : { loading })}
        />
      </div>
    </JSONUIProvider>
  )
}

export { JsonRender }
