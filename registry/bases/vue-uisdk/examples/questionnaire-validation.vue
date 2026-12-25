<script setup lang="ts">
import { css } from "@kirana-style/core"
import { ref } from "vue"
import { toast } from "vue-sonner"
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

const item = ref("detail")
const errors = ref<QuestionnaireErrors>({})

function clearError(name: QuestionnaireItemName) {
  if (!errors.value[name]) return
  const nextErrors = { ...errors.value }
  delete nextErrors[name]
  errors.value = nextErrors
}

function handleSubmit(event: SubmitEvent) {
  event.preventDefault()

  const result = questionnaireSchema.safeParse(
    Object.fromEntries(new FormData(event.currentTarget as HTMLFormElement))
  )

  if (result.success) {
    errors.value = {}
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

  errors.value = nextErrors

  if (firstInvalidItem === "detail" || firstInvalidItem === "audience") {
    item.value = firstInvalidItem
  }
}
</script>

<template>
  <div :sx="page.example">
    <Questionnaire
      v-model:item="item"
      :sx="styles.mxAutoMaxWMd"
      :items="items"
      @submit="handleSubmit"
    >
      <Card :sx="styles.full">
        <QuestionnaireItem
          :invalid="Boolean(errors.detail)"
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
              <QuestionnaireProgress
                v-slot="{ current, total }"
                :sx="styles.minW0"
              >
                {{ current }} / {{ total }}
              </QuestionnaireProgress>
            </CardAction>
          </CardHeader>
          <CardContent>
            <QuestionnaireChoices>
              <QuestionnaireChoice
                value="summary"
                @change="clearError('detail')"
              >
                Concise summary
              </QuestionnaireChoice>
              <QuestionnaireChoice
                value="complete"
                @change="clearError('detail')"
              >
                Complete answer
              </QuestionnaireChoice>
            </QuestionnaireChoices>
            <!-- The default message while the schema has none. -->
            <QuestionnaireError>
              <template v-if="errors.detail">{{ errors.detail }}</template>
            </QuestionnaireError>
          </CardContent>
        </QuestionnaireItem>

        <QuestionnaireItem
          :invalid="Boolean(errors.audience)"
          name="audience"
          required
        >
          <CardHeader>
            <QuestionnaireTitle>Who will read the answer?</QuestionnaireTitle>
            <QuestionnaireDescription>
              Public answers require complete context.
            </QuestionnaireDescription>
            <CardAction>
              <QuestionnaireProgress
                v-slot="{ current, total }"
                :sx="styles.minW0"
              >
                {{ current }} / {{ total }}
              </QuestionnaireProgress>
            </CardAction>
          </CardHeader>
          <CardContent>
            <QuestionnaireChoices>
              <QuestionnaireChoice
                value="team"
                @change="clearError('audience')"
              >
                My team
              </QuestionnaireChoice>
              <QuestionnaireChoice
                value="public"
                @change="clearError('audience')"
              >
                Public audience
              </QuestionnaireChoice>
            </QuestionnaireChoices>
            <QuestionnaireError>
              <template v-if="errors.audience">{{ errors.audience }}</template>
            </QuestionnaireError>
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
</template>
