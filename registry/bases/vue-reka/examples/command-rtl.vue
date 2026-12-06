<script setup lang="ts">
import { DirectionProvider } from "../ui/direction"
import IconPlaceholder from "../../../icons/IconPlaceholder.vue"
import { useTranslation } from "../components/language-selector"
import type { Translations } from "../components/language-selector"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "../ui/command"
import { css } from "@kirana-style/core"
import { axes } from "../../../core/axes"
import { radius, theme } from "../../../core/tokens"
import { containerSize } from "../../../core/scales"
import { page } from "../../../styles/page.styles"

const styles = {
  command: css({
    maxWidth: { "*": null, base: containerSize.sm },
    // Nova's and Vega's corners are `rounded-xl!`: a caller's corners do not reach them.
    borderRadius: {
      "*": null,
      base: radius.lg,
      [axes.style.nova]: radius.xl,
      [axes.style.vega]: radius.xl,
    },
    borderStyle: { "*": null, base: "solid" },
    borderWidth: { "*": null, base: "1px" },
    // Upstream's base layer gives every border `border-border`; the registry's reset cannot.
    borderColor: theme.border,
  }),
}

const translations: Translations = {
  en: {
    dir: "ltr",
    values: {
      placeholder: "Type a command or search...",
      empty: "No results found.",
      suggestions: "Suggestions",
      calendar: "Calendar",
      searchEmoji: "Search Emoji",
      calculator: "Calculator",
      settings: "Settings",
      profile: "Profile",
      billing: "Billing",
    },
  },
  ar: {
    dir: "rtl",
    values: {
      placeholder: "اكتب أمرًا أو ابحث...",
      empty: "لم يتم العثور على نتائج.",
      suggestions: "اقتراحات",
      calendar: "التقويم",
      searchEmoji: "البحث عن الرموز التعبيرية",
      calculator: "الآلة الحاسبة",
      settings: "الإعدادات",
      profile: "الملف الشخصي",
      billing: "الفوترة",
    },
  },
  he: {
    dir: "rtl",
    values: {
      placeholder: "הקלד פקודה או חפש...",
      empty: "לא נמצאו תוצאות.",
      suggestions: "הצעות",
      calendar: "לוח שנה",
      searchEmoji: "חפש אמוג'י",
      calculator: "מחשבון",
      settings: "הגדרות",
      profile: "פרופיל",
      billing: "חיוב",
    },
  },
}

const { dir, t, locale } = useTranslation(translations, "ar")
</script>

<template>
  <DirectionProvider :locale="locale">
    <div :sx="page.example">
      <Command :sx="styles.command" :dir="dir">
        <CommandInput :placeholder="t.placeholder" :dir="dir" />
        <CommandList>
          <CommandEmpty>
            {{ t.empty }}
          </CommandEmpty>
          <CommandGroup :heading="t.suggestions">
            <CommandItem>
              <IconPlaceholder
                lucide="CalendarIcon"
                tabler="IconCalendar"
                hugeicons="CalendarIcon"
                phosphor="CalendarIcon"
                remixicon="RiCalendarLine"
              />
              <span>
                {{ t.calendar }}
              </span>
            </CommandItem>
            <CommandItem>
              <IconPlaceholder
                lucide="SmileIcon"
                tabler="IconMoodSmile"
                hugeicons="SmileIcon"
                phosphor="SmileyIcon"
                remixicon="RiEmotionLine"
              />
              <span>
                {{ t.searchEmoji }}
              </span>
            </CommandItem>
            <CommandItem disabled>
              <IconPlaceholder
                lucide="CalculatorIcon"
                tabler="IconCalculator"
                hugeicons="CalculatorIcon"
                phosphor="CalculatorIcon"
                remixicon="RiCalculatorLine"
              />
              <span>
                {{ t.calculator }}
              </span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup :heading="t.settings">
            <CommandItem>
              <IconPlaceholder
                lucide="UserIcon"
                tabler="IconUser"
                hugeicons="UserIcon"
                phosphor="UserIcon"
                remixicon="RiUserLine"
              />
              <span>
                {{ t.profile }}
              </span>
              <CommandShortcut> ⌘P </CommandShortcut>
            </CommandItem>
            <CommandItem>
              <IconPlaceholder
                lucide="CreditCardIcon"
                tabler="IconCreditCard"
                hugeicons="CreditCardIcon"
                phosphor="CreditCardIcon"
                remixicon="RiBankCardLine"
              />
              <span>
                {{ t.billing }}
              </span>
              <CommandShortcut> ⌘B </CommandShortcut>
            </CommandItem>
            <CommandItem>
              <IconPlaceholder
                lucide="SettingsIcon"
                tabler="IconSettings"
                hugeicons="SettingsIcon"
                phosphor="TerminalIcon"
                remixicon="RiSettingsLine"
              />
              <span>
                {{ t.settings }}
              </span>
              <CommandShortcut> ⌘S </CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  </DirectionProvider>
</template>
