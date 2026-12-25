/**
 * Calendar on ui-sdk's calendar (`uiCalendar`, its grids, days and month steps), drawn as
 * react-day-picker draws React's: the same elements and attributes, so the style module is React's.
 * It takes React's API with `Date`s: `mode`, `[(selected)]`, `defaultMonth`, `[(month)]`,
 * `numberOfMonths`, `captionLayout` (the month and year dropdowns are this file's own markup,
 * moving the month the calendar is given), `disabled` (dates, ranges or a test), `modifiers` with
 * their classes, `showOutsideDays`, `showWeekNumber` (counted here from each week's days),
 * `fixedWeeks`, `locale` (a BCP 47 tag), `weekStartsOn` and `formatters`. A
 * `<ng-template kuiCalendarDay let-date let-outside="outside">` draws a day's content. ui-sdk counts
 * Gregorian ISO dates alone, so `createCalendar` (a Persian calendar) is taken and not used.
 *
 * ui-sdk's root is a component, which cannot be hosted by another: the calendar's element draws
 * nothing (`display: contents`) and ui-sdk's root inside it is the calendar's element, with its
 * slot, attributes and styles.
 */
import { NgTemplateOutlet } from "@angular/common"
import {
  Component,
  Directive,
  ElementRef,
  TemplateRef,
  booleanAttribute,
  computed,
  contentChild,
  effect,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  untracked,
} from "@angular/core"
import {
  Calendar as UiCalendar,
  CalendarDay as UiCalendarDay,
  CalendarGrid as UiCalendarGrid,
  CalendarNext as UiCalendarNext,
  CalendarPrevious as UiCalendarPrevious,
} from "@ui-sdk/angular/calendar"
import type {
  CalendarGridCell,
  CalendarValue,
  CalendarValueChange,
} from "@ui-sdk/angular/calendar"
import { formatDate, weekdayNames } from "@ui-sdk/angular/date"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { IconPlaceholder } from "../../../icons/angular"
import { injectLabels } from "../../../lib/angular/labels-provider"
import {
  holdAttributes,
  KeepSlot,
  keepSlot,
  Unslotted,
} from "../../../lib/angular/uisdk-slot"
import { button, buttonLabel } from "../../../styles/button.styles"
import { calendar } from "../../../styles/calendar.styles"

type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

/** The names a calendar writes for a screen reader, as React DayPicker's `labels`. */
type CalendarLabels = {
  labelNav?: (() => string) | undefined
  labelPrevious?: ((month: Date | undefined) => string) | undefined
  labelNext?: ((month: Date | undefined) => string) | undefined
  labelMonthDropdown?: (() => string) | undefined
  labelYearDropdown?: (() => string) | undefined
  labelWeekNumberHeader?: (() => string) | undefined
  labelWeekNumber?: ((weekNumber: number) => string) | undefined
}
type CalendarMode = "single" | "multiple" | "range"

/** A range of days, as react-day-picker's `DateRange`. */
export type DateRange = { from: Date | undefined; to?: Date | undefined }

/**
 * Which days a matcher names, as react-day-picker's: a date, a list of them, a range (`from`,
 * `to`), days before or after a date, days of the week, or a test.
 */
export type Matcher =
  | boolean
  | Date
  | Date[]
  | DateRange
  | { before: Date }
  | { after: Date }
  | { before: Date; after: Date }
  | { dayOfWeek: number[] }
  | ((date: Date) => boolean)

const dayOf = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

/** Whether `date` is one the matcher, or any of the matchers, names. */
export function matches(date: Date, matcher: Matcher | Matcher[]): boolean {
  if (Array.isArray(matcher) && !(matcher[0] instanceof Date))
    return (matcher as Matcher[]).some((m) => matches(date, m))
  if (Array.isArray(matcher))
    return (matcher as Date[]).some((d) => dayOf(d) === dayOf(date))
  if (typeof matcher === "boolean") return matcher
  if (typeof matcher === "function") return matcher(date)
  if (matcher instanceof Date) return dayOf(matcher) === dayOf(date)
  const t = dayOf(date)
  if ("dayOfWeek" in matcher) return matcher.dayOfWeek.includes(date.getDay())
  if ("from" in matcher) {
    const { from, to } = matcher
    if (!from) return false
    return t >= dayOf(from) && t <= dayOf(to ?? from)
  }
  const before = "before" in matcher ? t < dayOf(matcher.before) : undefined
  const after = "after" in matcher ? t > dayOf(matcher.after) : undefined
  if (before !== undefined && after !== undefined) return before || after
  return !!(before ?? after)
}

const pad = (n: number, width = 2) => String(n).padStart(width, "0")

/** A local `Date` as ui-sdk's ISO date, `YYYY-MM-DD`. */
const toIso = (date: Date) =>
  `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

/** An ISO date, or an ISO month (its first day), as a local `Date`. */
function fromIso(iso: string) {
  const [y, m, d = 1] = iso.split("-").map(Number)
  return new Date(y!, m! - 1, d)
}

/**
 * The week of the year a row's first day is in, as date-fns' `getWeek` counts it: weeks start on
 * the row's first weekday, and week 1 holds the year's `firstWeekContainsDate`.
 */
function weekNumber(date: Date, firstWeekContainsDate = 1) {
  const weekStartsOn = date.getDay()
  const startOfWeek = (d: Date) => {
    const diff = (d.getDay() - weekStartsOn + 7) % 7
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() - diff)
  }
  const startOfWeekYear = (year: number) =>
    startOfWeek(new Date(year, 0, firstWeekContainsDate))
  const year = date.getFullYear()
  const start =
    date >= startOfWeekYear(year + 1)
      ? startOfWeekYear(year + 1)
      : date >= startOfWeekYear(year)
        ? startOfWeekYear(year)
        : startOfWeekYear(year - 1)
  return Math.round((dayOf(date) - start.getTime()) / 604_800_000) + 1
}

/** The sr-only caption beside the dropdowns, as react-day-picker writes it inline. */
const HIDDEN =
  "border: 0px; clip: rect(0px, 0px, 0px, 0px); height: 1px; margin: -1px; overflow: hidden; padding: 0px; position: absolute; width: 1px; white-space: nowrap; overflow-wrap: normal;"

/**
 * What ui-sdk's day writes that day-picker's button does not, or writes otherwise: the gridcell's
 * role and selection (day-picker's cell has them), `aria-current`, its own `data-selected` and
 * `data-disabled` (the cell's), and a range's ends and middle, which day-picker writes `"true"` or
 * `"false"` where ui-sdk writes them present or not.
 */
const HELD = new Set([
  "role",
  "aria-selected",
  "aria-current",
  "data-selected",
  "data-disabled",
  "data-range-start",
  "data-range-end",
  "data-range-middle",
])

/** A range's marks on a day, as day-picker's button writes them; `null` outside a range. */
type RangeMarks = { start: boolean; end: boolean; middle: boolean } | null

/**
 * A day's button, day-picker's, on ui-sdk's day: its focus, keys, label and press are ui-sdk's.
 * ui-sdk leaves a day of the month around without a tab index, which a button takes as a tab stop:
 * it is `-1`, as day-picker's.
 */
@Directive({
  selector: "button[kuiCalendarDayButton]",
  hostDirectives: [{ directive: UiCalendarDay, inputs: ["value"] }],
})
class CalendarDayButton {
  readonly range = input<RangeMarks>(null)
  readonly #day = inject(UiCalendarDay, { self: true })

  constructor() {
    keepSlot("button")
    const outside = () => untracked(this.#day.state)?.outside ?? false
    const write = holdAttributes(
      (name) => HELD.has(name) || (name === "tabindex" && outside())
    )
    effect(() => {
      const range = this.range()
      const mark = (on: boolean | undefined) =>
        on === undefined ? null : String(on)
      write("data-range-start", mark(range?.start))
      write("data-range-end", mark(range?.end))
      write("data-range-middle", mark(range?.middle))
    })
    effect(() => {
      if (this.#day.state()?.outside) write("tabindex", "-1")
    })
  }
}

/** A day's content: `<ng-template kuiCalendarDay let-date let-outside="outside">`. */
@Directive({ selector: "ng-template[kuiCalendarDay]" })
class CalendarDayTemplate {}

/** A day as the template draws it: the grid's cell, with day-picker's modifiers. */
type Day = {
  date: string
  label: string
  value: Date
  outside: boolean
  /** A copy of a day another month shown has, which ui-sdk leaves out. */
  copy: boolean
  today: boolean
  disabled: boolean
  empty: boolean
  selected: boolean
  range: RangeMarks
  classes: string
}

@Component({
  selector: "[kuiCalendar]",
  imports: [
    CalendarDayButton,
    Unslotted,
    IconPlaceholder,
    KeepSlot,
    NgTemplateOutlet,
    SxDirective,
    UiCalendar,
    UiCalendarGrid,
    UiCalendarNext,
    UiCalendarPrevious,
  ],
  providers: [provideSxPart()],
  host: { style: "display: contents" },
  template: `
    <div
      uiCalendar
      kuiSlot="calendar"
      [mode]="mode()"
      [value]="value()"
      (beforeValueChange)="beforeChange($event)"
      (valueChange)="changed($event)"
      (anchorChange)="anchored($event)"
      [month]="shownIso()"
      (monthChange)="show(fromIso($event))"
      [months]="numberOfMonths()"
      [pageBy]="pagedNavigation() ? 'page' : 'month'"
      [locale]="locale() ?? 'en-US'"
      [weekStartsOn]="weekStartsOn()"
      [fixedWeeks]="fixedWeeks()"
      [showOutsideDays]="showOutsideDays()"
      [deselectable]="!required()"
      [disabled]="disabled() === true"
      [unavailable]="unavailable()"
      [min]="minIso()"
      [max]="maxIso()"
      [attr.lang]="locale() ?? 'en-US'"
      [attr.data-multiple-months]="numberOfMonths() > 1 ? 'true' : null"
      [attr.data-week-numbers]="showWeekNumber() ? 'true' : null"
      [attr.dir]="dir() ?? null"
      [class]="part().class"
      [style]="part().style"
    >
      <div [sx]="styles.months">
        <nav [attr.aria-label]="names().nav" [sx]="styles.nav">
          <button
            uiCalendarPrevious
            kuiUnslotted
            type="button"
            [attr.aria-label]="names().previous"
            [sx]="navButton()"
          >
            <svg
              iconPlaceholder
              lucide="ChevronLeftIcon"
              tabler="IconChevronLeft"
              hugeicons="ArrowLeftIcon"
              phosphor="CaretLeftIcon"
              remixicon="RiArrowLeftSLine"
              [sx]="styles.chevron"
            ></svg>
          </button>
          <button
            uiCalendarNext
            kuiUnslotted
            type="button"
            [attr.aria-label]="names().next"
            [sx]="navButton()"
          >
            <svg
              iconPlaceholder
              lucide="ChevronRightIcon"
              tabler="IconChevronRight"
              hugeicons="ArrowRightIcon"
              phosphor="CaretRightIcon"
              remixicon="RiArrowRightSLine"
              [sx]="styles.chevron"
            ></svg>
          </button>
        </nav>
        @for (offset of offsets(); track offset) {
          @let month = monthAt(offset);
          <div [sx]="styles.month">
            <div [sx]="styles.monthCaption">
              @if (captionLayout() !== "label" && offset === 0) {
                <div [sx]="styles.dropdowns">
                  @if (captionLayout() !== "dropdown-years") {
                    <span data-disabled="false" [sx]="styles.dropdownRoot">
                      <select
                        [attr.aria-label]="names().monthDropdown"
                        [sx]="styles.dropdown"
                        (change)="goToMonth(+$any($event.target).value)"
                      >
                        @for (name of monthNames(); track $index) {
                          <option
                            [value]="$index"
                            [selected]="$index === month.getMonth()"
                          >
                            {{ name }}
                          </option>
                        }
                      </select>
                      <span aria-hidden="true" [sx]="styles.captionLabel"
                        >{{ monthNames()[month.getMonth()]
                        }}<svg
                          iconPlaceholder
                          lucide="ChevronDownIcon"
                          tabler="IconChevronDown"
                          hugeicons="ArrowDownIcon"
                          phosphor="CaretDownIcon"
                          remixicon="RiArrowDownSLine"
                          [sx]="styles.chevronDown"
                        ></svg
                      ></span>
                    </span>
                  }
                  @if (captionLayout() !== "dropdown-months") {
                    <span data-disabled="false" [sx]="styles.dropdownRoot">
                      <select
                        [attr.aria-label]="names().yearDropdown"
                        [sx]="styles.dropdown"
                        (change)="goToYear(+$any($event.target).value)"
                      >
                        @for (year of years; track year) {
                          <option
                            [value]="year"
                            [selected]="year === month.getFullYear()"
                          >
                            {{ year }}
                          </option>
                        }
                      </select>
                      <span aria-hidden="true" [sx]="styles.captionLabel"
                        >{{ month.getFullYear()
                        }}<svg
                          iconPlaceholder
                          lucide="ChevronDownIcon"
                          tabler="IconChevronDown"
                          hugeicons="ArrowDownIcon"
                          phosphor="CaretDownIcon"
                          remixicon="RiArrowDownSLine"
                          [sx]="styles.chevronDown"
                        ></svg
                      ></span>
                    </span>
                  }
                  <span
                    role="status"
                    aria-live="polite"
                    [attr.style]="hiddenStyle"
                    >{{ caption(month) }}</span
                  >
                </div>
              } @else {
                <span role="status" aria-live="polite" [sx]="styles.caption">{{
                  caption(month)
                }}</span>
              }
            </div>
            <!-- ui-sdk's grid, drawn as day-picker's table. ui-sdk leaves out the days of the
              months around that another month shown has (and a fixed week's there), which
              day-picker shows: each is drawn as an outside day unless outside days are off. -->
            <table
              uiCalendarGrid
              kuiUnslotted
              #grid="uiCalendarGrid"
              [offset]="offset"
              [attr.aria-multiselectable]="
                mode() === 'single' ? 'false' : 'true'
              "
              [attr.aria-label]="caption(month)"
              [sx]="styles.monthGrid"
            >
              <thead aria-hidden="true">
                <tr [sx]="styles.weekdays">
                  @if (showWeekNumber()) {
                    <th
                      [attr.aria-label]="names().weekNumberHeader"
                      scope="col"
                      [sx]="styles.weekNumberHeader"
                    ></th>
                  }
                  @for (
                    weekday of grid.state().weekdays;
                    track weekday;
                    let index = $index
                  ) {
                    <th
                      [attr.aria-label]="weekdayLongNames()[weekday]"
                      scope="col"
                      [sx]="styles.weekday"
                    >
                      {{
                        weekdayName(
                          grid.state().weeks[0]![index]!.date,
                          weekday
                        )
                      }}
                    </th>
                  }
                </tr>
              </thead>
              <tbody>
                @for (week of grid.state().weeks; track week[0]!.date) {
                  <tr [sx]="styles.week">
                    @if (showWeekNumber()) {
                      <td
                        [attr.aria-label]="weekName(weekOf(week))"
                        role="rowheader"
                        [sx]="styles.weekNumber"
                      >
                        <div [sx]="styles.weekNumberCell">
                          {{ pad(weekOf(week)) }}
                        </div>
                      </td>
                    }
                    @for (cell of week; track cell.date) {
                      @let day = dayOf(cell);
                      <td
                        role="gridcell"
                        [attr.aria-selected]="day.selected ? 'true' : null"
                        [attr.data-day]="day.date"
                        [attr.data-month]="
                          day.outside ? day.date.slice(0, 7) : null
                        "
                        [attr.data-selected]="day.selected ? 'true' : null"
                        [attr.data-today]="day.today ? 'true' : null"
                        [attr.data-outside]="day.outside ? 'true' : null"
                        [attr.data-disabled]="day.disabled ? 'true' : null"
                        [attr.data-hidden]="day.empty ? 'true' : null"
                        [attr.data-focused]="
                          focused() === day.date ? 'true' : null
                        "
                        [class]="day.classes"
                      >
                        @if (day.empty) {
                          <!-- An empty cell, as day-picker's. -->
                        } @else if (day.copy) {
                          <!-- A copy of a day another month shown has: its press goes to that
                            day, ui-sdk's. -->
                          <button
                            type="button"
                            data-slot="button"
                            tabindex="-1"
                            [attr.aria-label]="dayLabel(day.date)"
                            [attr.data-day]="
                              day.value.toLocaleDateString(locale())
                            "
                            [attr.data-selected-single]="
                              day.selected && mode() !== 'range' ? 'true' : null
                            "
                            [attr.data-range-start]="
                              day.range ? String(day.range.start) : null
                            "
                            [attr.data-range-end]="
                              day.range ? String(day.range.end) : null
                            "
                            [attr.data-range-middle]="
                              day.range ? String(day.range.middle) : null
                            "
                            [class]="dayButton()"
                            (click)="pressCopy(day.date)"
                          >
                            <ng-container
                              [ngTemplateOutlet]="dayContent"
                              [ngTemplateOutletContext]="{ $implicit: day }"
                            />
                          </button>
                        } @else {
                          <button
                            kuiCalendarDayButton
                            [value]="day.date"
                            [range]="day.range"
                            type="button"
                            [attr.data-day]="
                              day.value.toLocaleDateString(locale())
                            "
                            [attr.data-selected-single]="
                              day.selected && mode() !== 'range' ? 'true' : null
                            "
                            [class]="dayButton()"
                            (focus)="focused.set(day.date)"
                            (blur)="focused() === day.date && focused.set(null)"
                          >
                            <ng-container
                              [ngTemplateOutlet]="dayContent"
                              [ngTemplateOutletContext]="{ $implicit: day }"
                            />
                          </button>
                        }
                      </td>
                    }
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>
    <ng-template #dayContent let-day>
      @if (dayTemplate(); as template) {
        <ng-container
          [ngTemplateOutlet]="template"
          [ngTemplateOutletContext]="{
            $implicit: day.value,
            date: day.value,
            outside: day.outside,
            value: day.date,
          }"
        />
      } @else {
        <span data-slot="button-label" [class]="buttonLabel">{{
          day.label
        }}</span>
      }
    </ng-template>
  `,
})
class Calendar {
  readonly mode = input<CalendarMode>("single")
  /** The selection: a date, a list of dates, or a range (`from`, `to`), by `mode`. */
  readonly selected = model<Date | Date[] | DateRange | undefined>(undefined)
  /**
   * A chosen day pressed again stays chosen, and with `mode: "multiple"` the last day stays;
   * without it, a second press takes the day away, as react-day-picker's.
   */
  readonly required = input(false, { transform: booleanAttribute })
  /** The month shown first, while `month` is not given. */
  readonly defaultMonth = input<Date>()
  readonly month = model<Date | undefined>(undefined)
  readonly numberOfMonths = input(1, { transform: numberAttribute })
  /** With several months: Previous and Next turn them all. */
  readonly pagedNavigation = input(false, { transform: booleanAttribute })
  readonly captionLayout = input<
    "label" | "dropdown" | "dropdown-months" | "dropdown-years"
  >("label")
  readonly disabled = input<Matcher | Matcher[]>()
  /** Named days, and the classes they take (`modifiersClassNames`). */
  readonly modifiers = input<Record<string, Matcher | Matcher[]>>()
  readonly modifiersClassNames = input<Record<string, string>>()
  readonly showOutsideDays = input(true, { transform: booleanAttribute })
  readonly showWeekNumber = input(false, { transform: booleanAttribute })
  /** Always six weeks, so the height holds from month to month. */
  readonly fixedWeeks = input(false, { transform: booleanAttribute })
  readonly buttonVariant = input<ButtonVariants["variant"]>("ghost")
  /** A BCP 47 tag. */
  readonly locale = input<string>()
  /** The week's first day, 0 for Sunday; the locale's when not given. */
  readonly weekStartsOn = input<0 | 1 | 2 | 3 | 4 | 5 | 6>()
  /**
   * React DayPicker's add-on calendars (`@internationalized/date`'s `createCalendar`): taken for
   * the API's sake and unused, as ui-sdk counts Gregorian dates alone.
   */
  readonly createCalendar = input<(identifier: never) => unknown>()
  readonly dir = input<"ltr" | "rtl">()
  /** React DayPicker's formatters: the month dropdown's names and the weekdays'. */
  readonly formatters = input<{
    formatMonthDropdown?: ((date: Date) => string) | undefined
    formatWeekdayName?: ((date: Date) => string) | undefined
  }>()
  readonly sx = input<SxInput>()
  /**
   * The names a screen reader announces, as React DayPicker's `labels`: each one given here wins
   * over the labels provider's `calendar` strings.
   */
  readonly labels = input<CalendarLabels | undefined>()
  protected readonly words = injectLabels("calendar")
  /** The names the calendar writes, from `labels`, else the labels provider's. */
  protected readonly names = computed(() => {
    const labels = this.labels()
    const words = this.words()
    return {
      nav: labels?.labelNav?.() ?? words.navigation,
      previous:
        labels?.labelPrevious?.(this.#stepped(-1)) ?? words.previousMonth,
      next: labels?.labelNext?.(this.#stepped(1)) ?? words.nextMonth,
      monthDropdown: labels?.labelMonthDropdown?.() ?? words.monthDropdown,
      yearDropdown: labels?.labelYearDropdown?.() ?? words.yearDropdown,
      weekNumberHeader:
        labels?.labelWeekNumberHeader?.() ?? words.weekNumberHeader,
    }
  })

  protected readonly styles = calendar
  protected readonly hiddenStyle = HIDDEN
  protected readonly String = String
  protected readonly pad = pad
  protected readonly fromIso = fromIso
  protected readonly buttonLabel = partSx(buttonLabel, undefined).class
  protected readonly dayTemplate = contentChild(CalendarDayTemplate, {
    read: TemplateRef,
  })
  protected readonly focused = signal<string | null>(null)
  /** The month shown while `month` is not given, moved by the arrows, keys and dropdowns. */
  readonly #shown = signal<Date | undefined>(undefined)
  readonly #element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement

  protected readonly part = computed(() => partSx(calendar.root, this.sx()))

  /** The month Previous or Next goes to, as React DayPicker hands its labels. */
  #stepped(direction: 1 | -1) {
    const shown = this.#shownMonth()
    const by = this.pagedNavigation() ? this.numberOfMonths() : 1
    return new Date(shown.getFullYear(), shown.getMonth() + direction * by, 1)
  }

  /** A week number's name: "Week 12". */
  protected weekName(week: number) {
    return (
      this.labels()?.labelWeekNumber?.(week) ?? this.words().weekNumber(week)
    )
  }
  protected readonly navButton = computed(
    () =>
      [button({ variant: this.buttonVariant() }), calendar.navButton] as SxInput
  )
  protected readonly dayButton = computed(
    () =>
      partSx(
        [
          button({ variant: "ghost", size: "icon" }),
          calendar.dayButton,
          this.showWeekNumber()
            ? calendar.dayButtonSecond
            : calendar.dayButtonFirst,
        ],
        undefined
      ).class
  )

  /**
   * The month shown first, read once, as day-picker's `defaultMonth`: a page that gives the
   * selection's first day keeps its months as a range's first pick moves that day.
   */
  readonly #initial = computed(() => untracked(this.defaultMonth) ?? new Date())
  readonly #shownMonth = computed(
    () => this.month() ?? this.#shown() ?? this.#initial()
  )
  /** The first month shown, as ui-sdk's month (`2026-10`), which the calendar is always given. */
  protected readonly shownIso = computed(() =>
    toIso(this.#shownMonth()).slice(0, 7)
  )
  protected readonly offsets = computed(() =>
    Array.from({ length: Math.max(1, this.numberOfMonths()) }, (_, i) => i)
  )

  /** The selection as ui-sdk's value: an ISO date, a list of them, or `[start, end]`. */
  protected readonly value = computed((): CalendarValue => {
    const selected = this.selected()
    const mode = this.mode()
    if (mode === "multiple") return ((selected as Date[]) ?? []).map(toIso)
    if (mode === "range") {
      const range = selected as DateRange | undefined
      return range?.from && range.to
        ? [toIso(range.from), toIso(range.to)]
        : null
    }
    return selected ? toIso(selected as Date) : null
  })

  /** `disabled`'s matchers as ui-sdk's test of an ISO date; `true` disables the whole calendar. */
  protected readonly unavailable = computed(() => {
    const disabled = this.disabled()
    return disabled === undefined || typeof disabled === "boolean"
      ? undefined
      : (iso: string) => matches(fromIso(iso), disabled)
  })

  /** The dropdowns' years, the hundred before this one, as react-day-picker's. */
  readonly #thisYear = new Date().getFullYear()
  protected readonly years = Array.from(
    { length: 101 },
    (_, i) => this.#thisYear - 100 + i
  )
  readonly #first = computed(() =>
    this.captionLayout() !== "label"
      ? new Date(this.#thisYear - 100, 0, 1)
      : undefined
  )
  readonly #lastDay = computed(() =>
    this.captionLayout() !== "label"
      ? new Date(this.#thisYear, 11, 31)
      : undefined
  )
  /** The dropdowns' first and last days, which stop Previous, Next and the keys. */
  protected readonly minIso = computed(() => {
    const first = this.#first()
    return first ? toIso(first) : undefined
  })
  protected readonly maxIso = computed(() => {
    const last = this.#lastDay()
    return last ? toIso(last) : undefined
  })

  protected readonly monthNames = computed(() => {
    const format = this.formatters()?.formatMonthDropdown
    return Array.from({ length: 12 }, (_, m) => {
      const date = new Date(2000, m, 1)
      return format
        ? format(date)
        : date.toLocaleString(this.locale(), { month: "short" })
    })
  })

  /**
   * The weekdays' headings, each indexed by its weekday: two letters, as date-fns' `cccccc` in
   * English, unless that names two weekdays alike (Arabic's article), where ui-sdk gives the short
   * names, as wide as the long ones in Arabic: there, the narrow names, as day-picker's.
   */
  readonly #weekdayNames = computed(() => {
    const locale = this.locale() ?? "en-US"
    const two = weekdayNames(locale, "two-letter")
    return two.every((name) => name.length <= 2)
      ? two
      : weekdayNames(locale, "narrow")
  })
  protected readonly weekdayLongNames = computed(() =>
    weekdayNames(this.locale() ?? "en-US", "long")
  )

  protected weekdayName(iso: string, weekday: number) {
    return (
      this.formatters()?.formatWeekdayName?.(fromIso(iso)) ??
      this.#weekdayNames()[weekday]
    )
  }

  protected show(month: Date) {
    this.#shown.set(month)
    if (this.month() !== undefined) this.month.set(month)
  }

  /** The month `offset` after the first shown. */
  protected monthAt(offset: number) {
    const first = this.#shownMonth()
    return new Date(first.getFullYear(), first.getMonth() + offset, 1)
  }

  protected goToMonth(index: number) {
    this.show(new Date(this.monthAt(0).getFullYear(), index, 1))
  }

  protected goToYear(year: number) {
    this.show(new Date(year, this.monthAt(0).getMonth(), 1))
  }

  protected weekOf(week: readonly CalendarGridCell[]) {
    return weekNumber(fromIso(week[0]!.date))
  }

  readonly #intl = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(`${this.locale() ?? "en-US"}-u-ca-gregory`, options)

  /**
   * The month and its year, in that order, as day-picker's caption (date-fns' `LLLL y`): Intl
   * writes some locales' year first, so each is formatted alone.
   */
  protected caption(date: Date) {
    return `${this.#intl({ month: "long" }).format(date)} ${this.#intl({ year: "numeric" }).format(date)}`
  }

  /** A copy's name, as ui-sdk names its days. */
  protected dayLabel(iso: string) {
    return formatDate(iso, this.locale() ?? "en-US")
  }

  /** Multiple days, `required`: the last stays chosen. */
  protected beforeChange(change: CalendarValueChange<CalendarValue>) {
    if (
      this.required() &&
      this.mode() === "multiple" &&
      Array.isArray(change.value) &&
      !change.value.length
    )
      change.cancel()
  }

  protected changed(value: CalendarValue) {
    const mode = this.mode()
    if (mode === "multiple")
      this.selected.set(((value as string[] | null) ?? []).map(fromIso))
    else if (mode === "range") {
      const range = value as string[] | null
      this.selected.set(
        range
          ? { from: fromIso(range[0]!), to: fromIso(range[1]!) }
          : { from: undefined, to: undefined }
      )
    } else this.selected.set(value ? fromIso(value as string) : undefined)
  }

  /** A range's first pick, which day-picker reports at once (`from` alone); ui-sdk at the second. */
  protected anchored(anchor: string | null) {
    if (this.mode() === "range" && anchor)
      this.selected.set({ from: fromIso(anchor), to: undefined })
  }

  /** A copy's press, given to ui-sdk's day of the same date in the month that has it. */
  protected pressCopy(iso: string) {
    this.#element
      .querySelector<HTMLElement>(
        `button[kuicalendardaybutton][data-value="${iso}"]`
      )
      ?.click()
  }

  /** Whether the selection holds `date`, and is a range that starts or ends there. */
  #chosen(date: Date) {
    const t = dayOf(date)
    const selected = this.selected()
    if (this.mode() === "range") {
      const range = selected as DateRange | undefined
      if (!range?.from) return null
      const start = dayOf(range.from)
      const end = dayOf(range.to ?? range.from)
      return t >= start && t <= end
        ? { start: t === start, end: t === end }
        : null
    }
    const days = ([] as (Date | undefined)[]).concat(selected as Date)
    return days.some((d) => d && dayOf(d) === t)
      ? { start: false, end: false }
      : null
  }

  readonly #today = toIso(new Date())

  /** A cell of ui-sdk's grid, with day-picker's modifiers and classes. */
  protected dayOf(cell: CalendarGridCell): Day {
    const value = fromIso(cell.date)
    const first = this.#first()
    const last = this.#lastDay()
    const beyond =
      (first !== undefined && value < first) ||
      (last !== undefined && value > last)
    const empty = (cell.outside && !this.showOutsideDays()) || beyond
    const disabled =
      this.disabled() !== undefined && matches(value, this.disabled()!)
    const chosen = this.#chosen(value)
    const range = this.mode() === "range"
    const rangeStart = range && !!chosen?.start
    const rangeEnd = range && !!chosen?.end
    const rangeMiddle = range && !!chosen && !rangeStart && !rangeEnd
    const today = cell.date === this.#today
    const own = Object.entries(this.modifiers() ?? {})
      .filter(([, matcher]) => matches(value, matcher))
      .map(([name]) => this.modifiersClassNames()?.[name])
      .filter(Boolean)
    const cls = (handle: SxInput) => partSx(handle, undefined).class
    return {
      date: cell.date,
      label: String(value.getDate()),
      value,
      outside: cell.outside,
      copy: cell.hidden,
      today,
      disabled,
      empty,
      selected: !!chosen,
      range: range
        ? { start: rangeStart, end: rangeEnd, middle: rangeMiddle }
        : null,
      // Each modifier's class beside the day's, as react-day-picker joins them.
      classes: [
        cls(calendar.day),
        rangeStart && cls(calendar.rangeStart),
        rangeMiddle && cls(calendar.rangeMiddle),
        rangeEnd && cls(calendar.rangeEnd),
        today && cls(calendar.today),
        cell.outside && cls(calendar.outside),
        disabled && cls(calendar.disabled),
        empty && cls(calendar.hidden),
        ...own,
      ]
        .filter(Boolean)
        .join(" "),
    }
  }
}

export { Calendar, CalendarDayTemplate }
