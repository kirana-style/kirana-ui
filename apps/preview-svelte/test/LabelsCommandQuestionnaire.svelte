<!-- An open command dialog of one base and a questionnaire of a required item and an optional
     one, each with its error, inside a labels provider when `labels` is given. `command` and
     `questionnaire` hold the base's parts; `title`, `description` and `list` are the dialog's and
     its list's own words when they are set. The icon library's context is the preview page's
     (`Host.svelte`). -->
<script lang="ts">
  import { setContext } from "svelte"

  import type { LabelOverrides } from "@workspace/registry/lib/labels.ts"
  import { LabelsProvider } from "@workspace/registry/lib/svelte/labels-provider.ts"
  import { ICON_LIBRARY } from "@workspace/registry/icons/svelte.ts"
  import type { IconLibraryContext } from "@workspace/registry/icons/svelte.ts"

  import { design } from "../src/design.svelte"

  let {
    command,
    questionnaire,
    labels,
    title,
    description,
    list,
  }: {
    // The parts of one base, by their export names.
    // oxlint-disable-next-line typescript/no-explicit-any
    command: Record<string, any>
    // oxlint-disable-next-line typescript/no-explicit-any
    questionnaire: Record<string, any>
    labels?: LabelOverrides | undefined
    title?: string | undefined
    description?: string | undefined
    list?: string | undefined
  } = $props()

  setContext<IconLibraryContext>(
    ICON_LIBRARY,
    () => design.current.system.iconLibrary
  )

  const dialog = $derived({
    ...(title === undefined ? {} : { title }),
    ...(description === undefined ? {} : { description }),
  })
  const named = $derived(list === undefined ? {} : { "aria-label": list })
  const items = [{ name: "runtime", required: true }, { name: "notes" }]
</script>

{#snippet item(name: string, required: boolean)}
  <questionnaire.QuestionnaireItem {name} {required}>
    <questionnaire.QuestionnaireTitle>{name}</questionnaire.QuestionnaireTitle>
    <questionnaire.QuestionnaireChoices>
      <questionnaire.QuestionnaireChoice value="yes">
        Yes
      </questionnaire.QuestionnaireChoice>
    </questionnaire.QuestionnaireChoices>
    <questionnaire.QuestionnaireError />
  </questionnaire.QuestionnaireItem>
{/snippet}

{#snippet parts()}
  <command.CommandDialog open {...dialog}>
    <command.Command>
      <command.CommandInput placeholder="Type a command" />
      <command.CommandList {...named}>
        <command.CommandItem value="calendar">Calendar</command.CommandItem>
      </command.CommandList>
    </command.Command>
  </command.CommandDialog>
  <questionnaire.Questionnaire {items}>
    <questionnaire.QuestionnaireProgress />
    {@render item("runtime", true)}
    {@render item("notes", false)}
  </questionnaire.Questionnaire>
{/snippet}

{#if labels}
  <LabelsProvider {labels}>
    {@render parts()}
  </LabelsProvider>
{:else}
  {@render parts()}
{/if}
