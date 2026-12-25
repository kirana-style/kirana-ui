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
import { useLabels } from "../../../lib/labels-provider"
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
import { Button, buttonVariants } from "./button"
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
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "./dialog"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "./drawer"
import {
  DropdownMenu,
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
import { Popover, PopoverTrigger } from "./popover"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs"
import { Textarea } from "./textarea"
import { Toggle } from "./toggle"
import { ToggleGroup, ToggleGroupItem } from "./toggle-group"
import { Tooltip, TooltipTrigger } from "./tooltip"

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
          selectedKey={value}
          onSelectionChange={(next) => {
            setValue(String(next))
            emit("change")
          }}
        >
          <TabsList>
            {tabs.map((tab) => (
              <TabsTrigger key={tab.value} id={tab.value}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {/* The children sit in the chosen tab's panel: React Aria counts a collection inside
              Tabs but outside a panel (a Table's header, say) as one of its tabs. */}
          <TabsContent id={value}>{children}</TabsContent>
        </Tabs>
      )
    },
    Accordion: ({ props }) => (
      <Accordion allowsMultipleExpanded={props.type === "multiple"}>
        {(props.items ?? []).map((item, index) => (
          <AccordionItem key={index} id={`item-${index}`}>
            <AccordionTrigger>{item.title}</AccordionTrigger>
            <AccordionContent>{item.content}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    ),
    Collapsible: ({ props, children }) => {
      const [open, setOpen] = React.useState(props.defaultOpen ?? false)
      return (
        <Collapsible isExpanded={open} onExpandedChange={setOpen}>
          <CollapsibleTrigger
            sx={[
              buttonVariants({ variant: "outline" }),
              jsonRender.collapsibleTrigger,
            ]}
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
        <Dialog isOpen={open ?? false} onOpenChange={(next) => setOpen(next)}>
          <DialogHeader>
            <DialogTitle>{props.title}</DialogTitle>
            {props.description && (
              <DialogDescription>{props.description}</DialogDescription>
            )}
          </DialogHeader>
          <div sx={jsonRender.body}>{children}</div>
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
    Carousel: ({ props }) => {
      const labels = useLabels("jsonRender")
      return (
        <Carousel aria-label={labels.carousel}>
          <CarouselContent>
            {(props.items ?? []).map((item, index) => (
              <CarouselItem key={index} sx={jsonRender.carouselItem}>
                <div sx={jsonRender.carouselCard}>
                  {item.title && (
                    <p sx={jsonRender.carouselTitle}>{item.title}</p>
                  )}
                  {item.description && (
                    <p sx={jsonRender.carouselDescription}>
                      {item.description}
                    </p>
                  )}
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      )
    },

    // Data display
    // React Aria's table is a collection: its header holds the columns themselves, every column,
    // row and cell needs an id of its own across the table, and the caption follows it in a
    // figure. It is named by its caption, or by its columns when it has none.
    Table: ({ props }) => {
      const columns = props.columns ?? []
      return (
        <figure>
          <Table aria-label={props.caption ?? columns.join(", ")}>
            <TableHeader>
              {columns.map((column, index) => (
                <TableHead
                  key={`column-${index}`}
                  id={`column-${index}`}
                  isRowHeader={index === 0}
                >
                  {column}
                </TableHead>
              ))}
            </TableHeader>
            <TableBody>
              {(props.rows ?? []).map((row, index) => (
                <TableRow key={`row-${index}`} id={`row-${index}`}>
                  {row.map((cell, column) => (
                    <TableCell key={`cell-${index}-${column}`}>
                      {String(cell)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {props.caption && <TableCaption>{props.caption}</TableCaption>}
        </figure>
      )
    },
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
      <Progress value={props.value} maxValue={props.max ?? 100}>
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
      <TooltipTrigger>
        {/* A focusable trigger takes an interactive role, so its text names it. */}
        <span role="button" tabIndex={0} sx={jsonRender.hint}>
          {props.text}
        </span>
        <Tooltip>{props.content}</Tooltip>
      </TooltipTrigger>
    ),
    Popover: ({ props }) => (
      <PopoverTrigger>
        <Button variant="outline">{props.trigger}</Button>
        <Popover>{props.content}</Popover>
      </PopoverTrigger>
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
            {...(props.placeholder == null
              ? {}
              : { placeholder: props.placeholder })}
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
      const labels = useLabels("jsonRender")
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
          <FieldLabel id={`${id}-label`} htmlFor={id}>
            {props.label}
          </FieldLabel>
          <Select
            name={props.name}
            aria-labelledby={`${id}-label`}
            placeholder={props.placeholder ?? labels.selectPlaceholder}
            selectedKey={value || null}
            isInvalid={field.invalid}
            onSelectionChange={(next) => {
              setValue(next == null ? "" : String(next))
              field.on("change")
              emit("change")
            }}
          >
            <SelectTrigger id={id}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option} id={option}>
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
            isSelected={checked}
            isInvalid={field.invalid}
            onChange={(next) => {
              setChecked(next)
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
            isInvalid={field.invalid}
            onChange={(next) => {
              setValue(next)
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
            isSelected={checked}
            onChange={(next) => {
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
          <Slider
            {...(props.label ? { "aria-labelledby": id } : {})}
            value={value}
            minValue={min}
            maxValue={props.max ?? 100}
            step={props.step ?? 1}
            onChange={(next) => {
              setValue(next)
              emit("change")
            }}
          />
        </Field>
      )
    },

    // Actions
    Button: ({ props, emit }) => (
      <Button
        variant={BUTTON_VARIANTS[props.variant ?? "primary"]}
        isDisabled={props.disabled ?? false}
        onPress={() => emit("press")}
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
        <DropdownMenuTrigger>
          <Button variant="outline">{props.label}</Button>
          <DropdownMenu>
            {(props.items ?? []).map((item) => (
              <DropdownMenuItem
                key={item.value}
                id={item.value}
                onAction={() => {
                  setValue(item.value)
                  emit("select")
                }}
              >
                {item.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenu>
        </DropdownMenuTrigger>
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
          isSelected={pressed}
          onChange={(next) => {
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
          selectionMode={multiple ? "multiple" : "single"}
          // One stays pressed in a single group, as json-render's own does.
          disallowEmptySelection={!multiple}
          selectedKeys={pressed}
          onSelectionChange={(next) => {
            setValue([...next].map(String).join(","))
            emit("change")
          }}
        >
          {items.map((item) => (
            <ToggleGroupItem key={item.value} id={item.value}>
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
              variant={button.value === selected ? "default" : "outline"}
              aria-pressed={button.value === selected}
              onPress={() => {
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
      return (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                isDisabled={page <= 1}
                onPress={() => go(page - 1)}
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
                    isActive={entry === page}
                    onPress={() => go(entry)}
                  >
                    {entry}
                  </PaginationLink>
                </PaginationItem>
              )
            )}
            <PaginationItem>
              <PaginationNext
                isDisabled={page >= total}
                onPress={() => go(page + 1)}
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
