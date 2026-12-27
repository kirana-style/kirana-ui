---
title: Questionnaire
description: A multi-step questionnaire with single-choice, multiple-choice, freeform, and skippable questions.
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
  [questionnaire, chat, component, base, aria, vue, svelte, solid, angular]
---

# Questionnaire

<!-- ::preview item="questionnaire-demo" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Installation

<!-- ::installation name="questionnaire" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

<!-- ::start:tabs -->

### Kirana Primitives, Base UI, React Aria, UI SDK

```tsx
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@/components/ui/questionnaire"
```

```tsx
const items = [
  {
    name: "direction",
    required: true,
    prompt: "What should we prototype next?",
    description: "Choose a direction or write your own.",
    choices: [
      {
        value: "delegation",
        label: "Delegation",
        description: "Show how work moves to a specialist.",
      },
      {
        value: "questions",
        label: "Question prompts",
        description: "Show choices while the interface waits.",
      },
      { value: "both", label: "Both together" },
    ],
    input: { label: "Another answer", placeholder: "Type another answer…" },
  },
  {
    name: "detail",
    required: false,
    prompt: "How much detail should it include?",
    description: "Skip this if you are not sure yet.",
    choices: [
      { value: "focused", label: "Focused" },
      { value: "complete", label: "Complete flow" },
    ],
  },
] as const
```

Define the collection once: pass it to `Questionnaire` for server-rendered
progress, actions, and shortcuts, then map it into the parts.

```tsx
<Questionnaire items={items} onSubmit={handleSubmit}>
  <QuestionnaireProgress />
  {items.map((question) => (
    <QuestionnaireItem
      key={question.name}
      name={question.name}
      required={question.required}
    >
      <QuestionnaireTitle>{question.prompt}</QuestionnaireTitle>
      <QuestionnaireDescription>
        {question.description}
      </QuestionnaireDescription>
      <QuestionnaireChoices>
        {question.choices.map((choice) => (
          <QuestionnaireChoice key={choice.value} value={choice.value}>
            <span>{choice.label}</span>
            {"description" in choice ? <span>{choice.description}</span> : null}
          </QuestionnaireChoice>
        ))}
        {"input" in question ? (
          <QuestionnaireInput
            aria-label={question.input.label}
            placeholder={question.input.placeholder}
          />
        ) : null}
      </QuestionnaireChoices>
      <QuestionnaireError />
    </QuestionnaireItem>
  ))}
  <QuestionnaireActions>
    <QuestionnairePrevious />
    <QuestionnaireSkip />
    <QuestionnaireNext />
    <QuestionnaireSubmit />
  </QuestionnaireActions>
</Questionnaire>
```

```tsx
function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault()
  const answers = new FormData(event.currentTarget)
  // answers.get("direction"), answers.getAll(...) for multiple items.
}
```

### Vue · Kirana Primitives, Vue · Ark UI, Vue · Reka UI, Vue · UI SDK

Define the collection once: pass it to `Questionnaire` for its progress, actions and shortcuts,
then list it into the parts. The form submits once every item is answered or skipped.

```vue
<script setup lang="ts">
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@/components/ui/questionnaire"

const items = [
  {
    name: "direction",
    required: true,
    prompt: "What should we prototype next?",
    description: "Choose a direction or write your own.",
    choices: [
      {
        value: "delegation",
        label: "Delegation",
        description: "Show how work moves to a specialist.",
      },
      {
        value: "questions",
        label: "Question prompts",
        description: "Show choices while the interface waits.",
      },
      { value: "both", label: "Both together" },
    ],
    input: { label: "Another answer", placeholder: "Type another answer…" },
  },
  {
    name: "detail",
    required: false,
    prompt: "How much detail should it include?",
    description: "Skip this if you are not sure yet.",
    choices: [
      { value: "focused", label: "Focused" },
      { value: "complete", label: "Complete flow" },
    ],
  },
] as const

function handleSubmit(event: SubmitEvent) {
  event.preventDefault()
  const answers = new FormData(event.currentTarget as HTMLFormElement)
  // answers.get("direction"), answers.getAll(...) for multiple items.
}
</script>

<template>
  <Questionnaire :items="items" @submit="handleSubmit">
    <QuestionnaireProgress />
    <QuestionnaireItem
      v-for="question in items"
      :key="question.name"
      :name="question.name"
      :required="question.required"
    >
      <QuestionnaireTitle>{{ question.prompt }}</QuestionnaireTitle>
      <QuestionnaireDescription>
        {{ question.description }}
      </QuestionnaireDescription>
      <QuestionnaireChoices>
        <QuestionnaireChoice
          v-for="choice in question.choices"
          :key="choice.value"
          :value="choice.value"
        >
          <span>{{ choice.label }}</span>
          <span v-if="'description' in choice">{{ choice.description }}</span>
        </QuestionnaireChoice>
        <QuestionnaireInput
          v-if="'input' in question"
          :aria-label="question.input.label"
          :placeholder="question.input.placeholder"
        />
      </QuestionnaireChoices>
      <QuestionnaireError />
    </QuestionnaireItem>
    <QuestionnaireActions>
      <QuestionnairePrevious />
      <QuestionnaireSkip />
      <QuestionnaireNext />
      <QuestionnaireSubmit />
    </QuestionnaireActions>
  </Questionnaire>
</template>
```

### Svelte · Kirana Primitives, Svelte · Ark UI, Svelte · Bits UI, Svelte · UI SDK

Define the collection once: pass it to `Questionnaire` for its progress, actions and shortcuts,
then list it into the parts. The form submits once every item is answered or skipped.

```svelte
<script lang="ts">
  import {
    Questionnaire,
    QuestionnaireActions,
    QuestionnaireChoice,
    QuestionnaireChoices,
    QuestionnaireDescription,
    QuestionnaireError,
    QuestionnaireInput,
    QuestionnaireItem,
    QuestionnaireNext,
    QuestionnairePrevious,
    QuestionnaireProgress,
    QuestionnaireSkip,
    QuestionnaireSubmit,
    QuestionnaireTitle,
  } from "@/components/ui/questionnaire"

  const items = [
    {
      name: "direction",
      required: true,
      prompt: "What should we prototype next?",
      description: "Choose a direction or write your own.",
      choices: [
        {
          value: "delegation",
          label: "Delegation",
          description: "Show how work moves to a specialist.",
        },
        {
          value: "questions",
          label: "Question prompts",
          description: "Show choices while the interface waits.",
        },
        { value: "both", label: "Both together" },
      ],
      input: { label: "Another answer", placeholder: "Type another answer…" },
    },
    {
      name: "detail",
      required: false,
      prompt: "How much detail should it include?",
      description: "Skip this if you are not sure yet.",
      choices: [
        { value: "focused", label: "Focused" },
        { value: "complete", label: "Complete flow" },
      ],
    },
  ] as const

  function handleSubmit(
    event: SubmitEvent & { currentTarget: HTMLFormElement }
  ) {
    event.preventDefault()
    const answers = new FormData(event.currentTarget)
    // answers.get("direction"), answers.getAll(...) for multiple items.
  }
</script>

<Questionnaire {items} onsubmit={handleSubmit}>
  <QuestionnaireProgress />
  {#each items as question (question.name)}
    <QuestionnaireItem name={question.name} required={question.required}>
      <QuestionnaireTitle>{question.prompt}</QuestionnaireTitle>
      <QuestionnaireDescription>
        {question.description}
      </QuestionnaireDescription>
      <QuestionnaireChoices>
        {#each question.choices as choice (choice.value)}
          <QuestionnaireChoice value={choice.value}>
            <span>{choice.label}</span>
            {#if "description" in choice}
              <span>{choice.description}</span>
            {/if}
          </QuestionnaireChoice>
        {/each}
        {#if "input" in question}
          <QuestionnaireInput
            aria-label={question.input.label}
            placeholder={question.input.placeholder}
          />
        {/if}
      </QuestionnaireChoices>
      <QuestionnaireError />
    </QuestionnaireItem>
  {/each}
  <QuestionnaireActions>
    <QuestionnairePrevious />
    <QuestionnaireSkip />
    <QuestionnaireNext />
    <QuestionnaireSubmit />
  </QuestionnaireActions>
</Questionnaire>
```

### Solid · Kirana Primitives, Solid · Ark UI, Solid · UI SDK

Define the collection once: pass it to `Questionnaire` for its progress, actions and shortcuts,
then list it into the parts. The form submits once every item is answered or skipped.

```tsx
import { For } from "solid-js"

import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@/components/ui/questionnaire"

const items = [
  {
    name: "direction",
    required: true,
    prompt: "What should we prototype next?",
    description: "Choose a direction or write your own.",
    choices: [
      {
        value: "delegation",
        label: "Delegation",
        description: "Show how work moves to a specialist.",
      },
      {
        value: "questions",
        label: "Question prompts",
        description: "Show choices while the interface waits.",
      },
      { value: "both", label: "Both together" },
    ],
    input: { label: "Another answer", placeholder: "Type another answer…" },
  },
  {
    name: "detail",
    required: false,
    prompt: "How much detail should it include?",
    description: "Skip this if you are not sure yet.",
    choices: [
      { value: "focused", label: "Focused" },
      { value: "complete", label: "Complete flow" },
    ],
  },
] as const

export function ProjectQuestionnaire() {
  function handleSubmit(
    event: SubmitEvent & { currentTarget: HTMLFormElement }
  ) {
    event.preventDefault()
    const answers = new FormData(event.currentTarget)
    // answers.get("direction"), answers.getAll(...) for multiple items.
  }

  return (
    <Questionnaire items={items} onSubmit={handleSubmit}>
      <QuestionnaireProgress />
      <For each={items}>
        {(question) => (
          <QuestionnaireItem name={question.name} required={question.required}>
            <QuestionnaireTitle>{question.prompt}</QuestionnaireTitle>
            <QuestionnaireDescription>
              {question.description}
            </QuestionnaireDescription>
            <QuestionnaireChoices>
              <For each={question.choices}>
                {(choice) => (
                  <QuestionnaireChoice value={choice.value}>
                    <span>{choice.label}</span>
                    {"description" in choice ? (
                      <span>{choice.description}</span>
                    ) : null}
                  </QuestionnaireChoice>
                )}
              </For>
              {"input" in question ? (
                <QuestionnaireInput
                  aria-label={question.input.label}
                  placeholder={question.input.placeholder}
                />
              ) : null}
            </QuestionnaireChoices>
            <QuestionnaireError />
          </QuestionnaireItem>
        )}
      </For>
      <QuestionnaireActions>
        <QuestionnairePrevious />
        <QuestionnaireSkip />
        <QuestionnaireNext />
        <QuestionnaireSubmit />
      </QuestionnaireActions>
    </Questionnaire>
  )
}
```

### Angular · Kirana Primitives, Angular · NG Primitives, Angular · UI SDK

Each part is a directive on the element the questionnaire draws: the form, a `fieldset` per item
and its `legend`, a `label` per choice. Your own `(submit)` hears the form only once every item is
answered or skipped.

```ts
import { Component } from "@angular/core"

import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@/components/ui/questionnaire"

const items = [
  {
    name: "direction",
    required: true,
    prompt: "What should we prototype next?",
    description: "Choose a direction or write your own.",
    choices: [
      {
        value: "delegation",
        label: "Delegation",
        description: "Show how work moves to a specialist.",
      },
      {
        value: "questions",
        label: "Question prompts",
        description: "Show choices while the interface waits.",
      },
      { value: "both", label: "Both together" },
    ],
    input: { label: "Another answer", placeholder: "Type another answer…" },
  },
  {
    name: "detail",
    required: false,
    prompt: "How much detail should it include?",
    description: "Skip this if you are not sure yet.",
    choices: [
      { value: "focused", label: "Focused" },
      { value: "complete", label: "Complete flow" },
    ],
  },
] as const

@Component({
  selector: "app-project-questionnaire",
  imports: [
    Questionnaire,
    QuestionnaireActions,
    QuestionnaireChoice,
    QuestionnaireChoices,
    QuestionnaireDescription,
    QuestionnaireError,
    QuestionnaireInput,
    QuestionnaireItem,
    QuestionnaireNext,
    QuestionnairePrevious,
    QuestionnaireProgress,
    QuestionnaireSkip,
    QuestionnaireSubmit,
    QuestionnaireTitle,
  ],
  template: `
    <form kuiQuestionnaire [items]="items" (submit)="handleSubmit($event)">
      <div kuiQuestionnaireProgress></div>
      @for (question of items; track question.name) {
        <fieldset
          kuiQuestionnaireItem
          [name]="question.name"
          [required]="question.required"
        >
          <legend kuiQuestionnaireTitle>{{ question.prompt }}</legend>
          <p kuiQuestionnaireDescription>{{ question.description }}</p>
          <div kuiQuestionnaireChoices>
            @for (choice of question.choices; track choice.value) {
              <label kuiQuestionnaireChoice [value]="choice.value">
                <span>{{ choice.label }}</span>
                @if ("description" in choice) {
                  <span>{{ choice.description }}</span>
                }
              </label>
            }
            @if ("input" in question) {
              <div
                kuiQuestionnaireInput
                [aria-label]="question.input.label"
                [placeholder]="question.input.placeholder"
              ></div>
            }
          </div>
          <p kuiQuestionnaireError></p>
        </fieldset>
      }
      <div kuiQuestionnaireActions>
        <button kuiQuestionnairePrevious></button>
        <button kuiQuestionnaireSkip></button>
        <button kuiQuestionnaireNext></button>
        <button kuiQuestionnaireSubmit></button>
      </div>
    </form>
  `,
})
export class ProjectQuestionnaire {
  protected readonly items = items

  protected handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    const answers = new FormData(event.currentTarget as HTMLFormElement)
    // answers.get("direction"), answers.getAll(...) for multiple items.
  }
}
```

<!-- ::end:tabs -->

## Composition

```text
Questionnaire
├── QuestionnaireProgress
├── QuestionnaireItem
│   ├── QuestionnaireTitle
│   ├── QuestionnaireDescription
│   ├── QuestionnaireChoices
│   │   ├── QuestionnaireChoice
│   │   └── QuestionnaireInput
│   └── QuestionnaireError
└── QuestionnaireActions
    ├── QuestionnairePrevious
    ├── QuestionnaireSkip
    ├── QuestionnaireNext
    └── QuestionnaireSubmit
```

Questionnaire owns the ordered items, active item, answer state, validation,
progress, and navigation. The containing page, card, dialog, or drawer owns
close and cancellation behavior, persistence, transport, and branching.

## Server Rendering

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

Pass `items` to server-render the active item, progress, actions, and answer
shortcuts. See the
headless Questionnaire for the complete behavior.

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

Pass `items` so the active item, progress, actions and answer shortcuts follow the collection's
order and definitions before every item is drawn: an item it leaves out, or marks `disabled`, is not
a step.

<!-- ::end:only -->

## Multiple Selection

Use `multiple` for an item that accepts more than one fixed answer.

<!-- ::preview item="questionnaire-multiple" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Freeform Answer

Compose `QuestionnaireInput` with fixed choices when the user can provide another answer.

<!-- ::preview item="questionnaire-freeform" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Explicit Skip

Add `QuestionnaireSkip` when an optional item may be intentionally left unanswered.

<!-- ::preview item="questionnaire-skip" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Shortcuts

Assign a letter or number key to each answer with `shortcuts`.

<!-- ::preview item="questionnaire-shortcuts" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Custom Validation

Combine controlled navigation with an external schema such as Zod to return to an invalid item and present its error.

<!-- ::preview item="questionnaire-validation" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Controlled

Control the active item from host state, such as returning to an invalid step.

<!-- ::preview item="questionnaire-controlled" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Resume

Restore a saved active item and default answers, then reset changes back to that saved state.

<!-- ::preview item="questionnaire-resume" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Conditional Items

Disable items that do not apply to the user's earlier answers.

<!-- ::preview item="questionnaire-conditional" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Navigation State

Read item status to opt into disabled navigation and custom action styling.

<!-- ::preview item="questionnaire-navigation-state" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Custom Progress

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

Use the Progress render state to build a custom progress indicator.

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

Draw your own indicator from the progress `QuestionnaireProgress` gives its slot
(`v-slot="{ current, total }"`), or your own element in its place with `as-child`.

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

Draw your own indicator from the progress `QuestionnaireProgress` gives its `children` snippet
(`{#snippet children(state)}`), or your own element in its place with an `asChild` snippet.

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

Draw your own indicator from the progress `QuestionnaireProgress` gives a function child
(`{(state) => …}`), or your own element in its place with `asChild`.

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

Write your own indicator inside `kuiQuestionnaireProgress`, reading its progress through a template
reference (`#progress="kuiQuestionnaireProgress"`, `progress.state().current`).

<!-- ::end:only -->

<!-- ::preview item="questionnaire-progress" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Animated Items

Animate the active item while keeping progress and navigation stationary.

<!-- ::preview item="questionnaire-animated" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Card

Compose Questionnaire with Card slots while keeping the question title and description semantic.

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

The title and description draw as the card's own with `as-child`, the card's title taking the
questionnaire's look by its `:sx`, as React's `render` does.

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk -->

The title and description draw as the card's own through `asChild`, given the part's props.

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

The title and description are directives on the card's own elements (`<div kuiCardTitle
kuiQuestionnaireTitle>`), which keep the card's look.

<!-- ::end:only -->

<!-- ::preview item="questionnaire-card" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Dialog

Compose Questionnaire inside a Dialog while keeping cancellation and dismissal host-owned.

<!-- ::preview item="questionnaire-dialog" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Accessibility

`QuestionnaireItem` renders a `fieldset`, and `QuestionnaireTitle` renders its
`legend`. Descriptions and active errors are associated with the current item,
and invalid items and answer controls expose `aria-invalid`.

Fixed choices preserve native radio and checkbox behavior. Progress is exposed
as a named progressbar, navigation uses real buttons, and inactive items and
actions are hidden and inert. Successful navigation focuses the newly active
item; failed validation focuses an available answer control.

Always give `QuestionnaireInput` an accessible name with a visible label,
`aria-label`, or `aria-labelledby`. A placeholder is not a label. See the
Questionnaire accessibility guide
for labeling custom compositions and the complete keyboard behavior.

## Unstyled

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

The behavior in `Questionnaire` comes from the `@shadcn/react` package. To use
it directly with your own markup and styles, see
Questionnaire under @shadcn/react.

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

The behaviour comes from `lib/questionnaire.ts`, the logic of `@shadcn/react`'s Questionnaire
written once without a framework, which installs with the component beside its binding for your
framework. The parts draw the same elements and attributes as React's.

<!-- ::end:only -->

## API Reference

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

The props, data attributes, and render states for every part are documented on
the @shadcn/react Questionnaire page.
The styled components inherit the corresponding unstyled props. Navigation
components also accept Button `size` and `variant` props, and
`QuestionnaireActions` is a styled-only layout helper.

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

The parts take `@shadcn/react`'s props, in your framework's spelling, and write its data
attributes. Navigation components also accept Button `size` and `variant` props, and
`QuestionnaireActions` is a styled-only layout helper.

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

| Part                                                                      | Props                                                                      | Events                           |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------- | -------------------------------- |
| `Questionnaire`                                                           | `items`, `defaultItem`, `item` (`v-model:item`), `shortcuts`, `noValidate` | `submit`, `reset`, `update:item` |
| `QuestionnaireItem`                                                       | `name`, `required`, `multiple`, `disabled`, `invalid`                      | `status-change`                  |
| `QuestionnaireChoice`                                                     | `value`, `checked`, `defaultChecked`, `disabled`                           | `change`                         |
| `QuestionnaireInput`                                                      | `defaultValue`, `value` (`v-model:value`), `type`, `disabled`              | `update:value`                   |
| `QuestionnaireProgress`, `QuestionnaireTitle`, `QuestionnaireDescription` | `asChild`                                                                  | -                                |

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

| Part                                                                      | Props                                                                                                          |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `Questionnaire`                                                           | `items`, `defaultItem`, `item` (`bind:item`), `onItemChange`, `shortcuts`, `noValidate`, `onsubmit`, `onreset` |
| `QuestionnaireItem`                                                       | `name`, `required`, `multiple`, `disabled`, `invalid`, `onStatusChange`                                        |
| `QuestionnaireChoice`                                                     | `value`, `checked`, `defaultChecked`, `disabled`, `onchange`                                                   |
| `QuestionnaireInput`                                                      | `defaultValue`, `value` (`bind:value`), `type`, `disabled`, `oninput`                                          |
| `QuestionnaireProgress`, `QuestionnaireTitle`, `QuestionnaireDescription` | `asChild`                                                                                                      |

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

| Part                                                                      | Props                                                                                            |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `Questionnaire`                                                           | `items`, `defaultItem`, `item`, `onItemChange`, `shortcuts`, `noValidate`, `onSubmit`, `onReset` |
| `QuestionnaireItem`                                                       | `name`, `required`, `multiple`, `disabled`, `invalid`, `onStatusChange`                          |
| `QuestionnaireChoice`                                                     | `value`, `checked`, `defaultChecked`, `disabled`, `onChange`                                     |
| `QuestionnaireInput`                                                      | `defaultValue`, `value`, `type`, `disabled`, `onInput`                                           |
| `QuestionnaireProgress`, `QuestionnaireTitle`, `QuestionnaireDescription` | `asChild`                                                                                        |

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

| Part                             | Inputs                                                                                 | Outputs        |
| -------------------------------- | -------------------------------------------------------------------------------------- | -------------- |
| `form[kuiQuestionnaire]`         | `items`, `defaultItem`, `item` (`[(item)]`), `shortcuts`, `noValidate`                 | `itemChange`   |
| `fieldset[kuiQuestionnaireItem]` | `name`, `required`, `multiple`, `disabled`, `invalid`                                  | `statusChange` |
| `label[kuiQuestionnaireChoice]`  | `value`, `checked`, `defaultChecked`, `disabled`                                       | -              |
| `[kuiQuestionnaireInput]`        | `defaultValue`, `value` (`[(value)]`), `type`, `disabled`, `aria-label`, `placeholder` | `valueChange`  |
| `[kuiQuestionnaireProgress]`     | `aria-label`, `aria-valuetext`                                                         | -              |

A choice's `change` bubbles from its input to the label, where `(change)` hears it.

<!-- ::end:only -->

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

### Labels

<!-- ::end:only -->

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

The words Questionnaire writes itself are props, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part                    | Prop       | Default      | Labels key               |
| ----------------------- | ---------- | ------------ | ------------------------ |
| `QuestionnairePrevious` | `children` | `"Previous"` | `questionnaire.previous` |
| `QuestionnaireSkip`     | `children` | `"Skip"`     | `questionnaire.skip`     |
| `QuestionnaireNext`     | `children` | `"Next"`     | `questionnaire.next`     |
| `QuestionnaireSubmit`   | `children` | `"Submit"`   | `questionnaire.submit`   |

The progress's and the errors' words are shadcn/ui's package's, in English, and the labels do not change them: give `QuestionnaireProgress` its `aria-label`, `aria-valuetext` and `children`, and `QuestionnaireError` its `children`.

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk -->

The words Questionnaire writes itself are props, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part                    | Prop                            | Default                                     | Labels key                    |
| ----------------------- | ------------------------------- | ------------------------------------------- | ----------------------------- |
| `QuestionnairePrevious` | `children`                      | `"Previous"`                                | `questionnaire.previous`      |
| `QuestionnaireSkip`     | `children`                      | `"Skip"`                                    | `questionnaire.skip`          |
| `QuestionnaireNext`     | `children`                      | `"Next"`                                    | `questionnaire.next`          |
| `QuestionnaireSubmit`   | `children`                      | `"Submit"`                                  | `questionnaire.submit`        |
| `QuestionnaireProgress` | `aria-label`                    | `"Questionnaire progress"`                  | `questionnaire.progressLabel` |
| `QuestionnaireProgress` | `children` and `aria-valuetext` | `` `Question ${current} of ${total}` ``     | `questionnaire.progress`      |
| `QuestionnaireError`    | `children`, on a required item  | `"Choose an answer to continue."`           | `questionnaire.requiredError` |
| `QuestionnaireError`    | `children`, on an optional item | `"Choose an answer or skip this question."` | `questionnaire.optionalError` |

`questionnaire.progress` is a function, given the active item's place and the number of items: `` (current, total) => `Question ${current} of ${total}` ``.

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

The words Questionnaire writes itself are props, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part                    | Prop                                  | Default                                     | Labels key                    |
| ----------------------- | ------------------------------------- | ------------------------------------------- | ----------------------------- |
| `QuestionnairePrevious` | its default slot                      | `"Previous"`                                | `questionnaire.previous`      |
| `QuestionnaireSkip`     | its default slot                      | `"Skip"`                                    | `questionnaire.skip`          |
| `QuestionnaireNext`     | its default slot                      | `"Next"`                                    | `questionnaire.next`          |
| `QuestionnaireSubmit`   | its default slot                      | `"Submit"`                                  | `questionnaire.submit`        |
| `QuestionnaireProgress` | `aria-label`                          | `"Questionnaire progress"`                  | `questionnaire.progressLabel` |
| `QuestionnaireProgress` | its default slot and `aria-valuetext` | `` `Question ${current} of ${total}` ``     | `questionnaire.progress`      |
| `QuestionnaireError`    | its default slot, on a required item  | `"Choose an answer to continue."`           | `questionnaire.requiredError` |
| `QuestionnaireError`    | its default slot, on an optional item | `"Choose an answer or skip this question."` | `questionnaire.optionalError` |

`questionnaire.progress` is a function, given the active item's place and the number of items: `` (current, total) => `Question ${current} of ${total}` ``.

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

The words Questionnaire writes itself are inputs, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part                       | Input                            | Default                                     | Labels key                    |
| -------------------------- | -------------------------------- | ------------------------------------------- | ----------------------------- |
| `kuiQuestionnairePrevious` | its content                      | `"Previous"`                                | `questionnaire.previous`      |
| `kuiQuestionnaireSkip`     | its content                      | `"Skip"`                                    | `questionnaire.skip`          |
| `kuiQuestionnaireNext`     | its content                      | `"Next"`                                    | `questionnaire.next`          |
| `kuiQuestionnaireSubmit`   | its content                      | `"Submit"`                                  | `questionnaire.submit`        |
| `kuiQuestionnaireProgress` | `aria-label`                     | `"Questionnaire progress"`                  | `questionnaire.progressLabel` |
| `kuiQuestionnaireProgress` | its content and `aria-valuetext` | `` `Question ${current} of ${total}` ``     | `questionnaire.progress`      |
| `kuiQuestionnaireError`    | its content, on a required item  | `"Choose an answer to continue."`           | `questionnaire.requiredError` |
| `kuiQuestionnaireError`    | its content, on an optional item | `"Choose an answer or skip this question."` | `questionnaire.optionalError` |

`questionnaire.progress` is a function, given the active item's place and the number of items: `` (current, total) => `Question ${current} of ${total}` ``.

<!-- ::end:only -->
