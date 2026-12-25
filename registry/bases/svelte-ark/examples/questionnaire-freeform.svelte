<script lang="ts">
  import { css } from "@kirana-style/core"
  import { toast } from "svelte-sonner"

  import { containerSize } from "../../../core/scales"
  import { page } from "../../../styles/page.styles"
  import {
    Questionnaire,
    QuestionnaireActions,
    QuestionnaireChoice,
    QuestionnaireChoices,
    QuestionnaireDescription,
    QuestionnaireError,
    QuestionnaireInput,
    QuestionnaireItem,
    QuestionnaireSubmit,
    QuestionnaireTitle,
  } from "../ui/questionnaire"

  const styles = {
    mxAutoMaxWMd: css({ marginInline: "auto", maxWidth: containerSize.md }),
  }

  const items = [
    {
      choices: [
        { value: "incremental" },
        { value: "module" },
        { value: "rewrite" },
      ],
      name: "approach",
      required: true,
    },
  ] as const

  function handleSubmit(
    event: SubmitEvent & { currentTarget: HTMLFormElement }
  ) {
    event.preventDefault()

    const approach = new FormData(event.currentTarget).get("approach")

    toast("Approach selected", {
      description: `Approach: ${approach ?? "None"}`,
    })
  }
</script>

<div sx={page.example}>
  <Questionnaire
    sx={styles.mxAutoMaxWMd}
    {items}
    shortcuts="letters"
    onsubmit={handleSubmit}
  >
    <QuestionnaireItem name="approach" required>
      <QuestionnaireTitle>
        How should the agent approach this refactor?
      </QuestionnaireTitle>
      <QuestionnaireDescription>
        Choose a strategy or write a more specific instruction.
      </QuestionnaireDescription>
      <QuestionnaireChoices>
        <QuestionnaireChoice value="incremental">
          Make the smallest safe change
        </QuestionnaireChoice>
        <QuestionnaireChoice value="module">
          Refactor one module at a time
        </QuestionnaireChoice>
        <QuestionnaireChoice value="rewrite">
          Replace the implementation completely
        </QuestionnaireChoice>
        <QuestionnaireInput
          aria-label="Another refactoring approach"
          placeholder="Describe another approach…"
        />
      </QuestionnaireChoices>
      <QuestionnaireError />
    </QuestionnaireItem>

    <QuestionnaireActions>
      <QuestionnaireSubmit>Use this approach</QuestionnaireSubmit>
    </QuestionnaireActions>
  </Questionnaire>
</div>
