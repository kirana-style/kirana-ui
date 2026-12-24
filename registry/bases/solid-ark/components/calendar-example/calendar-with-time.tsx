import { createSignal, splitProps } from "solid-js"
import { css, props as styleProps } from "@kirana-style/core"
import { Example } from "../../components/example"
import { Calendar } from "../../ui/calendar"
import { Card, CardContent, CardFooter } from "../../ui/card"
import { Field, FieldGroup, FieldLabel } from "../../ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../../ui/input-group"
import { IconPlaceholder } from "../../ui/icon-placeholder"
import { theme } from "../../../../core/tokens"
import { cardCtx } from "../../../../core/context"
import type { Sx } from "@kirana-style/core"

export function CalendarWithTime(props: {
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, ["class", "sx"])
  const styles = {
    p0: css({ padding: { "*": null, base: "0" } }),
    mxAutoWFit: css({ marginInline: "auto", width: "fit-content" }),
    borderTBgCard: css({
      borderTopWidth: { "*": null, base: "1px" },
      borderTopColor: theme.border,
      backgroundColor: { "*": null, base: theme.card },
      // The footer's `[.border-t]:pt-(--card-spacing)`, which a class name cannot reach here.
      paddingBlockStart: cardCtx.spacing,
    }),
    appearanceNoneWebkitCale: css({
      appearance: "none",
      "::-webkit-calendar-picker-indicator": {
        display: "none",
        appearance: "none",
      },
    }),
    textMutedForeground: css({ color: theme.mutedForeground }),
  }

  const [date, setDate] = createSignal<Date | undefined>(
    new Date(new Date().getFullYear(), new Date().getMonth(), 12)
  )

  return (
    <Example title="With Time" {...rest} class={local.class} sx={[local.sx]}>
      <Card size="sm" sx={styles.mxAutoWFit}>
        <CardContent>
          <Calendar
            mode="single"
            selected={date()}
            onSelectedChange={(details: {
              selected: ReturnType<typeof date>
            }) => setDate(details.selected)}
            sx={styles.p0}
          />
        </CardContent>
        <CardFooter sx={styles.borderTBgCard}>
          <FieldGroup>
            <Field>
              <FieldLabel for="time-from">Start Time</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="time-from"
                  type="time"
                  step="1"
                  defaultValue="10:30:00"
                  sx={styles.appearanceNoneWebkitCale}
                />
                <InputGroupAddon>
                  <IconPlaceholder
                    lucide="Clock2Icon"
                    tabler="IconClockHour2"
                    hugeicons="Clock03Icon"
                    phosphor="ClockIcon"
                    remixicon="RiTimeLine"
                    {...styleProps(styles.textMutedForeground)}
                  />
                </InputGroupAddon>
              </InputGroup>
            </Field>
            <Field>
              <FieldLabel for="time-to">End Time</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="time-to"
                  type="time"
                  step="1"
                  defaultValue="12:30:00"
                  sx={styles.appearanceNoneWebkitCale}
                />
                <InputGroupAddon>
                  <IconPlaceholder
                    lucide="Clock2Icon"
                    tabler="IconClockHour2"
                    hugeicons="Clock03Icon"
                    phosphor="ClockIcon"
                    remixicon="RiTimeLine"
                    {...styleProps(styles.textMutedForeground)}
                  />
                </InputGroupAddon>
              </InputGroup>
            </Field>
          </FieldGroup>
        </CardFooter>
      </Card>
    </Example>
  )
}
