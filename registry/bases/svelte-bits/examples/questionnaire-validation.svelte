<script lang="ts">
  import { css } from "@kirana-style/core"
  import { toast } from "svelte-sonner"
  import { z } from "zod"

  import { containerSize, space } from "../../../core/scales"
  import { page } from "../../../styles/page.styles"
  import {
    Card,
    CardAction,
    CardContent,
    CardFooter,
    CardHeader,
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
    minW0: css({ minWidth: space[0] }),
    mxAutoMaxWMd: css({ marginInline: "auto", maxWidth: containerSize.md }),
    full: css({ width: "100%" }),
  }

  const items = [
    { name: "detail", required: true },
    { name: "audience", required: true },
  ] as const

  const questionnaireSchema = z
    .object({
      detail: z.enum(["summary", "complete"]),
      audience: z.enum(["team", "public"]),
    })
    .superRefine((answers, context) => {
      if (answers.audience === "public" && answers.detail === "summary") {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            "Public answers need enough context. Choose a complete answer.",
          path: ["detail"],
        })
      }
    })

  type QuestionnaireItemName = keyof z.infer<typeof questionnaireSchema>
  type QuestionnaireErrors = Partial<Record<QuestionnaireItemName, string>>

  let item = $state("detail")
  let errors = $state<QuestionnaireErrors>({})

  function clearError(name: QuestionnaireItemName) {
    if (!errors[name]) return
    const nextErrors = { ...errors }
    delete nextErrors[name]
    errors = nextErrors
  }

  function handleSubmit(
    event: SubmitEvent & { currentTarget: HTMLFormElement }
  ) {
    event.preventDefault()

    const result = questionnaireSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget))
    )

    if (result.success) {
      errors = {}
      toast("Agent response configured", {
        description: `Detail: ${result.data.detail} · Audience: ${result.data.audience}`,
      })
      return
    }

    const nextErrors: QuestionnaireErrors = {}

    for (const issue of result.error.issues) {
      const name = issue.path[0]

      if ((name === "detail" || name === "audience") && !nextErrors[name]) {
        nextErrors[name] = issue.message
      }
    }

    const firstInvalidItem = result.error.issues[0]?.path[0]

    errors = nextErrors

    if (firstInvalidItem === "detail" || firstInvalidItem === "audience") {
      item = firstInvalidItem
    }
  }
</script>

<div sx={page.example}>
  <Questionnaire
    bind:item
    sx={styles.mxAutoMaxWMd}
    {items}
    onsubmit={handleSubmit}
  >
    <Card sx={styles.full}>
      <QuestionnaireItem
        invalid={Boolean(errors.detail)}
        name="detail"
        required
      >
        <CardHeader>
          <QuestionnaireTitle>
            How much detail should the answer include?
          </QuestionnaireTitle>
          <QuestionnaireDescription>
            Choose the response depth.
          </QuestionnaireDescription>
          <CardAction>
            <QuestionnaireProgress sx={styles.minW0}>
              {#snippet children(state)}
                {state.current} / {state.total}
              {/snippet}
            </QuestionnaireProgress>
          </CardAction>
        </CardHeader>
        <CardContent>
          <QuestionnaireChoices>
            <QuestionnaireChoice
              value="summary"
              onchange={() => clearError("detail")}
            >
              Concise summary
            </QuestionnaireChoice>
            <QuestionnaireChoice
              value="complete"
              onchange={() => clearError("detail")}
            >
              Complete answer
            </QuestionnaireChoice>
          </QuestionnaireChoices>
          <!-- The default message while the schema has none. -->
          {#if errors.detail}
            <QuestionnaireError>{errors.detail}</QuestionnaireError>
          {:else}
            <QuestionnaireError />
          {/if}
        </CardContent>
      </QuestionnaireItem>

      <QuestionnaireItem
        invalid={Boolean(errors.audience)}
        name="audience"
        required
      >
        <CardHeader>
          <QuestionnaireTitle>Who will read the answer?</QuestionnaireTitle>
          <QuestionnaireDescription>
            Public answers require complete context.
          </QuestionnaireDescription>
          <CardAction>
            <QuestionnaireProgress sx={styles.minW0}>
              {#snippet children(state)}
                {state.current} / {state.total}
              {/snippet}
            </QuestionnaireProgress>
          </CardAction>
        </CardHeader>
        <CardContent>
          <QuestionnaireChoices>
            <QuestionnaireChoice
              value="team"
              onchange={() => clearError("audience")}
            >
              My team
            </QuestionnaireChoice>
            <QuestionnaireChoice
              value="public"
              onchange={() => clearError("audience")}
            >
              Public audience
            </QuestionnaireChoice>
          </QuestionnaireChoices>
          {#if errors.audience}
            <QuestionnaireError>{errors.audience}</QuestionnaireError>
          {:else}
            <QuestionnaireError />
          {/if}
        </CardContent>
      </QuestionnaireItem>

      <CardFooter>
        <QuestionnaireActions>
          <QuestionnairePrevious />
          <QuestionnaireNext>Next</QuestionnaireNext>
          <QuestionnaireSubmit>Validate answers</QuestionnaireSubmit>
        </QuestionnaireActions>
      </CardFooter>
    </Card>
  </Questionnaire>
</div>
