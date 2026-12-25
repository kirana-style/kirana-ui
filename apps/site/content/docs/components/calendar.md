---
title: Calendar
description: A calendar component that allows users to select a date or a range of dates.
section: components
variants:
  [
    react/kirana,
    react/base,
    react/aria,
    react/uisdk,
    vue/kirana,
    vue/ark,
    vue/reka,
    vue/uisdk,
    svelte/kirana,
    svelte/ark,
    svelte/bits,
    svelte/uisdk,
    solid/kirana,
    solid/ark,
    solid/uisdk,
    angular/kirana,
    angular/ng,
    angular/uisdk,
  ]
keywords:
  [
    calendar,
    date,
    range,
    day picker,
    component,
    base,
    aria,
    ark,
    vue,
    svelte,
    solid,
  ]
---

# Calendar

<!-- ::preview item="calendar-demo" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Installation

<!-- ::installation name="calendar" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

<!-- ::start:only react/kirana,react/base,react/uisdk -->

```tsx
import { Calendar } from "@/components/ui/calendar"
```

```tsx
const [date, setDate] = React.useState<Date | undefined>(() => new Date())

return <Calendar mode="single" selected={date} onSelect={setDate} />
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<script setup lang="ts">
import { ref } from "vue"

import { Calendar } from "@/components/ui/calendar"

const date = ref<Date | undefined>(new Date())
</script>

<template>
  <Calendar mode="single" v-model:selected="date" />
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<script lang="ts">
  import { Calendar } from "@/components/ui/calendar"

  let date = $state<Date | undefined>(new Date())
</script>

<Calendar
  mode="single"
  selected={date}
  onSelectedChange={(details) => (date = details.selected)}
/>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
import { createSignal } from "solid-js"
import { Calendar } from "@/components/ui/calendar"

export function Example() {
  const [date, setDate] = createSignal<Date | undefined>(new Date())

  return (
    <Calendar
      mode="single"
      selected={date()}
      onSelectedChange={(details) => setDate(details.selected)}
    />
  )
}
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
import { Component, signal } from "@angular/core"
import { Calendar } from "@/components/ui/calendar"

@Component({
  selector: "app-example",
  imports: [Calendar],
  template: ` <div kuiCalendar mode="single" [(selected)]="date"></div> `,
})
export class Example {
  protected readonly date = signal<Date | undefined>(new Date())
}
```

<!-- ::end:only -->

<!-- ::start:only react/kirana,react/base,react/uisdk -->

See the [React DayPicker](https://react-day-picker.js.org) documentation for more information.

## About

The `Calendar` component is built on top of [React DayPicker](https://react-day-picker.js.org).

## Date Picker

You can use the `<Calendar>` component to build a date picker. See the
[Date Picker](/docs/components/date-picker) page for more information.

## Persian / Hijri / Jalali Calendar

To use the Persian calendar, install React DayPicker's Persian add-on, `@daypicker/persian`, then edit `components/ui/calendar.tsx` and import `DayPicker` from it. (React DayPicker 9, which shadcn/ui uses, has it at `react-day-picker/persian`.)

```diff
- import { DayPicker } from "react-day-picker"
+ import { DayPicker } from "@daypicker/persian"
```

<!-- ::preview item="calendar-hijri" height="400" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/uisdk,svelte/kirana,svelte/uisdk,solid/kirana,solid/uisdk" -->

## Selected Date (With TimeZone)

The Calendar component accepts a `timeZone` prop to ensure dates are displayed and selected in the user's local timezone.

```tsx
export function CalendarWithTimezone() {
  const [date, setDate] = React.useState<Date | undefined>(undefined)
  const [timeZone, setTimeZone] = React.useState<string | undefined>(undefined)

  React.useEffect(() => {
    setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone)
  }, [])

  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={setDate}
      timeZone={timeZone}
    />
  )
}
```

**Note:** If you notice a selected date offset (for example, selecting the 20th highlights the 19th), make sure the `timeZone` prop is set to the user's local timezone.

**Why client-side?** The timezone is detected using `Intl.DateTimeFormat().resolvedOptions().timeZone` inside a `useEffect` to ensure compatibility with server-side rendering. Detecting the timezone during render would cause hydration mismatches, as the server and client may be in different timezones.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

```tsx
import { getLocalTimeZone, today } from "@internationalized/date"
import type { CalendarDate } from "@internationalized/date"

import { Calendar } from "@/components/ui/calendar"
```

```tsx
const [date, setDate] = React.useState<CalendarDate | null>(() =>
  today(getLocalTimeZone())
)

return <Calendar value={date} onChange={setDate} />
```

See the [React Aria](https://react-aria.adobe.com/Calendar) documentation for more information.

## Date Picker

You can use the `<Calendar>` component to build a date picker. See the
[Date Picker](/docs/components/date-picker) page for more information.

## International Calendars

To use international calendar systems such as Persian, Islamic, or Buddhist, use React Aria's `I18nProvider` to set the locale.

<!-- ::preview item="calendar-hijri" height="400" combinations="react/kirana,react/aria,react/uisdk,vue/kirana,vue/uisdk,svelte/kirana,svelte/uisdk,solid/kirana,solid/uisdk" -->

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

## International Calendars

The calendar draws any calendar system of `@internationalized/date`. Pass its `createCalendar` and a locale whose calendar it is, such as `fa-IR` for the Persian (Jalali) calendar, with the locale's direction. The weekdays' names come from `formatters.formatWeekdayName`, as React DayPicker's do. On UI SDK the calendar counts Gregorian dates alone: it takes `createCalendar` and leaves it unused, so the grid stays Gregorian under the locale's names.

```vue
<script setup lang="ts">
import { createCalendar } from "@internationalized/date"

const weekday = new Intl.DateTimeFormat("fa-IR", { weekday: "narrow" })
const formatters = { formatWeekdayName: (day: Date) => weekday.format(day) }
</script>

<template>
  <DirectionProvider locale="fa-IR">
    <Calendar
      v-model:selected="date"
      mode="single"
      locale="fa-IR"
      dir="rtl"
      :create-calendar="createCalendar"
      :formatters="formatters"
    />
  </DirectionProvider>
</template>
```

<!-- ::preview item="calendar-hijri" height="400" combinations="react/kirana,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk" -->

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

## International Calendars

The calendar draws any calendar system of `@internationalized/date`. Pass its `createCalendar` and a locale whose calendar it is, such as `fa-IR` for the Persian (Jalali) calendar, with the locale's direction. The weekdays' names come from `formatters.formatWeekdayName`, as React DayPicker's do. On UI SDK the calendar counts Gregorian dates alone: it takes `createCalendar` and leaves it unused, so the grid stays Gregorian under the locale's names.

```svelte
<script lang="ts">
  import { createCalendar } from "@internationalized/date"

  const weekday = new Intl.DateTimeFormat("fa-IR", { weekday: "narrow" })
  const formatters = { formatWeekdayName: (day: Date) => weekday.format(day) }
</script>

<DirectionProvider locale="fa-IR">
  <Calendar
    mode="single"
    selected={date}
    onSelectedChange={(details) => (date = details.selected)}
    locale="fa-IR"
    dir="rtl"
    {createCalendar}
    {formatters}
  />
</DirectionProvider>
```

<!-- ::preview item="calendar-hijri" height="400" combinations="react/kirana,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk" -->

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark -->

## International Calendars

The calendar draws any calendar system of `@internationalized/date`. Pass its `createCalendar` and a locale whose calendar it is, such as `fa-IR` for the Persian (Jalali) calendar, with the locale's direction. The weekdays' names come from `formatters.formatWeekdayName`, as React DayPicker's do.

```tsx
import { createSignal } from "solid-js"
import { createCalendar } from "@internationalized/date"

const weekday = new Intl.DateTimeFormat("fa-IR", { weekday: "narrow" })
const formatters = { formatWeekdayName: (day: Date) => weekday.format(day) }

export function Example() {
  const [date, setDate] = createSignal<Date | undefined>(new Date())

  return (
    <DirectionProvider locale="fa-IR">
      <Calendar
        mode="single"
        selected={date()}
        onSelectedChange={(details) => setDate(details.selected)}
        locale="fa-IR"
        dir="rtl"
        createCalendar={createCalendar}
        formatters={formatters}
      />
    </DirectionProvider>
  )
}
```

<!-- ::preview item="calendar-hijri" height="400" combinations="react/kirana,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk" -->

<!-- ::end:only -->

<!-- ::start:only solid/uisdk -->

## International Calendars

UI SDK's calendar counts Gregorian dates alone: it takes `createCalendar` for the API's sake and leaves it unused, so the Persian calendar is not drawn. A locale and its direction still apply: given `fa-IR`, the grid is the Gregorian month, right to left and in Persian digits, under the caption `Intl.DateTimeFormat` writes for that locale (the Persian month and year). The weekdays' names come from `formatters.formatWeekdayName`, as React DayPicker's do.

```tsx
import { createSignal } from "solid-js"
import { createCalendar } from "@internationalized/date"

const weekday = new Intl.DateTimeFormat("fa-IR", { weekday: "narrow" })
const formatters = { formatWeekdayName: (day: Date) => weekday.format(day) }

export function Example() {
  const [date, setDate] = createSignal<Date | undefined>(new Date())

  return (
    <DirectionProvider locale="fa-IR">
      <Calendar
        mode="single"
        selected={date()}
        onSelectedChange={(details) => setDate(details.selected)}
        locale="fa-IR"
        dir="rtl"
        createCalendar={createCalendar}
        formatters={formatters}
      />
    </DirectionProvider>
  )
}
```

<!-- ::preview item="calendar-hijri" height="400" combinations="solid/kirana,solid/ark,solid/uisdk" -->

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

## International Calendars

Angular's calendar is drawn on `@internationalized/date`, so it draws any of its calendar systems. Pass its `createCalendar` and a locale whose calendar it is, such as `fa-IR` for the Persian (Jalali) calendar, with the locale's direction. The weekdays' names come from `formatters.formatWeekdayName`, as React DayPicker's do.

```ts
import { createCalendar } from "@internationalized/date"

const weekday = new Intl.DateTimeFormat("fa-IR", { weekday: "narrow" })
const formatters = { formatWeekdayName: (day: Date) => weekday.format(day) }
```

```html
<div
  kuiCalendar
  mode="single"
  [(selected)]="date"
  locale="fa-IR"
  dir="rtl"
  [createCalendar]="createCalendar"
  [formatters]="formatters"
></div>
```

<!-- ::preview item="calendar-hijri" height="400" combinations="react/kirana,vue/kirana,vue/uisdk,svelte/kirana,svelte/uisdk,solid/kirana,solid/uisdk,angular/kirana,angular/ng" -->

<!-- ::end:only -->

## Basic

<!-- ::preview item="calendar-basic" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Range Calendar

<!-- ::preview item="calendar-range" height="380" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Month and Year Selector

<!-- ::preview item="calendar-caption" height="380" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Presets

<!-- ::preview item="calendar-presets" height="480" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Date and Time Picker

<!-- ::preview item="calendar-time" height="480" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Booked dates

<!-- ::preview item="calendar-booked-dates" height="384" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Custom Cell Size

<!-- ::preview item="calendar-custom-days" height="560" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

The calendar's cells are `calendarCtx.cellSize` (shadcn/ui's `--cell-size`). Set it through `sx`, and
make it responsive with breakpoint-specific values:

```tsx
const cells = css({
  [calendarCtx.cellSize]: { base: spacing(11), [breakpoint.md]: spacing(12) },
})

<Calendar sx={cells} />
```

Or use fixed values:

```tsx
const cells = css({
  [calendarCtx.cellSize]: { base: "2.75rem", [breakpoint.md]: "3rem" },
})
```

<!-- ::start:only react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

## Week Numbers

Use `showWeekNumber` (`show-week-number` on Vue) to show week numbers.

<!-- ::preview item="calendar-week-numbers" height="384" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

<!-- ::end:only -->

## RTL

To set the direction, see [Right to left](/docs/design-system/rtl).

<!-- ::start:only react/kirana,react/base,react/uisdk -->

See also the [Hijri Guide](#persian-hijri-jalali-calendar) for enabling the Persian / Hijri / Jalali calendar.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

See also the [International Calendars Guide](#international-calendars) for enabling the international calendars such as Persian / Hijri / Jalali.

<!-- ::end:only -->

<!-- ::preview item="calendar-rtl" height="384" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->

<!-- ::start:only react/kirana,react/base,react/uisdk -->

When using RTL, import the locale from `react-day-picker/locale` and pass both the `locale` and `dir` props to the Calendar component:

```tsx showLineNumbers
import { arSA } from "react-day-picker/locale"

;<Calendar
  mode="single"
  selected={date}
  onSelect={setDate}
  locale={arSA}
  dir="rtl"
/>
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

When using RTL, wrap the calendar in `DirectionProvider` and pass the locale's tag as `locale`, with `dir`. `weekStartsOn` sets the week's first day, `0` for Sunday as react-day-picker's `arSA`:

```vue showLineNumbers
<DirectionProvider locale="ar-SA">
  <Calendar v-model:selected="date" mode="single" locale="ar-SA" dir="rtl" :week-starts-on="0" />
</DirectionProvider>
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

When using RTL, pass the locale's tag as `locale`, with `dir`. The week's first day is the locale's (Saturday in Arabic); `weekStartsOn` sets it, `0` for Sunday as react-day-picker's `arSA`:

```html showLineNumbers
<div
  kuiCalendar
  mode="single"
  [(selected)]="date"
  locale="ar-SA"
  dir="rtl"
  [weekStartsOn]="0"
></div>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

When using RTL, wrap the calendar in `DirectionProvider` and pass the locale's tag as `locale`, with `dir`. `weekStartsOn` sets the week's first day, `0` for Sunday as react-day-picker's `arSA`:

```svelte showLineNumbers
<DirectionProvider locale="ar-SA">
  <Calendar
    mode="single"
    selected={date}
    onSelectedChange={(details) => (date = details.selected)}
    locale="ar-SA"
    dir="rtl"
    weekStartsOn={0}
  />
</DirectionProvider>
```

<!-- ::end:only -->

<!-- ::start:only solid/ark -->

When using RTL, wrap the calendar in `DirectionProvider` and pass the locale's tag as `locale`, with `dir`. Ark UI takes the week's first day from the tag (Saturday in Arabic); `weekStartsOn` sets it, `0` for Sunday as react-day-picker's `arSA`:

```tsx showLineNumbers
<DirectionProvider locale="ar-SA">
  <Calendar
    mode="single"
    selected={date()}
    onSelectedChange={(details) => setDate(details.selected)}
    locale="ar-SA"
    dir="rtl"
    weekStartsOn={0}
  />
</DirectionProvider>
```

<!-- ::end:only -->

## API Reference

<!-- ::start:only react/kirana,react/base,react/uisdk -->

See the [React DayPicker](https://react-day-picker.js.org) documentation for more information on the `Calendar` component.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

See the [React Aria](https://react-aria.adobe.com/Calendar) documentation for more information on the `Calendar` component.

<!-- ::end:only -->

<!-- ::start:only react/kirana,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

### Labels

<!-- ::end:only -->

<!-- ::start:only react/kirana,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk -->

The names `Calendar` writes itself for a screen reader are its `labels`, as react-day-picker's: each
a function, read from the [labels provider](/docs/design-system/labels)'s `calendar` strings when
it is not given, and in English when there is none.

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

The names `kuiCalendar` writes itself for a screen reader are its `labels` input, as
react-day-picker's: each a function, read from the [labels provider](/docs/design-system/labels)'s
`calendar` strings when it is not given, and in English when there is none.

<!-- ::end:only -->

<!-- ::start:only react/kirana,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

| Label                   | Default                      | Labels key                  |
| ----------------------- | ---------------------------- | --------------------------- |
| `labelNav`              | `"Navigation bar"`           | `calendar.navigation`       |
| `labelPrevious`         | `"Go to the Previous Month"` | `calendar.previousMonth`    |
| `labelNext`             | `"Go to the Next Month"`     | `calendar.nextMonth`        |
| `labelMonthDropdown`    | `"Choose the Month"`         | `calendar.monthDropdown`    |
| `labelYearDropdown`     | `"Choose the Year"`          | `calendar.yearDropdown`     |
| `labelWeekNumberHeader` | `"Week Number"`              | `calendar.weekNumberHeader` |
| `labelWeekNumber`       | `` `Week ${week}` ``         | `calendar.weekNumber`       |

`labelPrevious` and `labelNext` are given the month the button goes to, `labelWeekNumber` the
week's number.

<!-- ::end:only -->

<!-- ::start:only vue/ark,vue/reka,vue/uisdk,svelte/ark,svelte/bits,svelte/uisdk,solid/ark,solid/uisdk -->

A week's number is not named on this base, so `labelWeekNumber` is not read.

<!-- ::end:only -->

<!-- ::start:only react/base,react/uisdk -->

react-day-picker writes its own words: a `locale` from `react-day-picker/locale` carries them
translated, and its `labels` change them one by one.

<!-- ::end:only -->

<!-- ::start:only vue/ark -->

See the [Ark UI Date Picker](https://ark-ui.com/vue/docs/components/date-picker#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/reka -->

See the [Reka UI Calendar](https://reka-ui.com/docs/components/calendar#api-reference) and [Range Calendar](https://reka-ui.com/docs/components/range-calendar#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/ark -->

See the [Ark UI Date Picker](https://ark-ui.com/svelte/docs/components/date-picker#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/bits -->

See the [Bits UI Calendar](https://bits-ui.com/docs/components/calendar#api-reference) and [Range Calendar](https://bits-ui.com/docs/components/range-calendar#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only solid/ark -->

See the [Ark UI Date Picker](https://ark-ui.com/solid/docs/components/date-picker#api-reference) documentation.

<!-- ::end:only -->

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

Angular's is the registry's own, drawn as react-day-picker draws React's, with its API in `Date`s: `mode`, `[(selected)]`, `defaultMonth`, `[(month)]`, `numberOfMonths`, `captionLayout`, `disabled`, `modifiers` and `modifiersClassNames`, `showOutsideDays`, `showWeekNumber`, `fixedWeeks`, `locale` (a BCP 47 tag), `weekStartsOn`, `createCalendar` and `formatters`. `<ng-template kuiCalendarDay let-date let-outside="outside">` draws a day's content.

<!-- ::end:only -->
