<script lang="ts">
  import { css } from "@kirana-style/core"
  import { toast } from "svelte-sonner"

  import { containerSize } from "../../../core/scales"
  import { page } from "../../../styles/page.styles"
  import { questionnaire } from "../../../styles/questionnaire.styles"
  import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
  } from "../ui/card"
  import {
    Questionnaire,
    QuestionnaireActions,
    QuestionnaireChoice,
    QuestionnaireChoices,
    QuestionnaireDescription,
    QuestionnaireError,
    QuestionnaireItem,
    QuestionnaireNext,
    QuestionnairePrevious,
    QuestionnaireProgress,
    QuestionnaireSubmit,
    QuestionnaireTitle,
  } from "../ui/questionnaire"

  const styles = {
    mxAutoMaxWMd: css({ marginInline: "auto", maxWidth: containerSize.md }),
    full: css({ width: "100%" }),
  }

  const items = [
    {
      choices: [{ value: "fix" }, { value: "refactor" }, { value: "docs" }],
      name: "task",
      required: true,
    },
    {
      choices: [{ value: "summary" }, { value: "files" }, { value: "review" }],
      name: "output",
      required: true,
    },
  ] as const

  const id = $props.id()
  const taskTitleId = `${id}-task`
  const outputTitleId = `${id}-output`

  function handleSubmit(
    event: SubmitEvent & { currentTarget: HTMLFormElement }
  ) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)

    toast("Agent task created", {
      description: `Task: ${formData.get("task") ?? "None"} · Handoff: ${formData.get("output") ?? "None"}`,
    })
  }
</script>

<div sx={page.example}>
  <Questionnaire
    sx={styles.mxAutoMaxWMd}
    defaultItem="task"
    {items}
    shortcuts="numbers"
    onsubmit={handleSubmit}
  >
    <Card>
      <QuestionnaireItem aria-labelledby={taskTitleId} name="task" required>
        <CardHeader>
          <QuestionnaireTitle id={taskTitleId}>
            {#snippet asChild(props)}
              <CardTitle {...props()} sx={questionnaire.title}>
                What should the agent work on?
              </CardTitle>
            {/snippet}
          </QuestionnaireTitle>
          <QuestionnaireDescription>
            {#snippet asChild(props)}
              <CardDescription {...props()} sx={questionnaire.description}>
                Choose the task that should be handled next.
              </CardDescription>
            {/snippet}
          </QuestionnaireDescription>
          <CardAction>
            <QuestionnaireProgress />
          </CardAction>
        </CardHeader>
        <CardContent>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="fix">
              Fix the failing tests
            </QuestionnaireChoice>
            <QuestionnaireChoice value="refactor">
              Refactor the data layer
            </QuestionnaireChoice>
            <QuestionnaireChoice value="docs">
              Update the integration guide
            </QuestionnaireChoice>
          </QuestionnaireChoices>
          <QuestionnaireError />
        </CardContent>
      </QuestionnaireItem>

      <QuestionnaireItem aria-labelledby={outputTitleId} name="output" required>
        <CardHeader>
          <QuestionnaireTitle id={outputTitleId}>
            {#snippet asChild(props)}
              <CardTitle {...props()} sx={questionnaire.title}>
                What should the final handoff include?
              </CardTitle>
            {/snippet}
          </QuestionnaireTitle>
          <QuestionnaireDescription>
            {#snippet asChild(props)}
              <CardDescription {...props()} sx={questionnaire.description}>
                Pick the level of detail needed for review.
              </CardDescription>
            {/snippet}
          </QuestionnaireDescription>
          <CardAction>
            <QuestionnaireProgress />
          </CardAction>
        </CardHeader>
        <CardContent>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="summary">
              Summary only
            </QuestionnaireChoice>
            <QuestionnaireChoice value="files">
              Summary and changed files
            </QuestionnaireChoice>
            <QuestionnaireChoice value="review">
              Full review handoff
            </QuestionnaireChoice>
          </QuestionnaireChoices>
          <QuestionnaireError />
        </CardContent>
      </QuestionnaireItem>

      <CardFooter>
        <QuestionnaireActions sx={styles.full}>
          <QuestionnairePrevious />
          <QuestionnaireNext>Next</QuestionnaireNext>
          <QuestionnaireSubmit>Create task</QuestionnaireSubmit>
        </QuestionnaireActions>
      </CardFooter>
    </Card>
  </Questionnaire>
</div>
