<script setup lang="ts">
import { css } from "@kirana-style/core"
import { useId } from "vue"
import { toast } from "vue-sonner"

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

const taskTitleId = useId()
const outputTitleId = useId()

function handleSubmit(event: SubmitEvent) {
  event.preventDefault()

  const formData = new FormData(event.currentTarget as HTMLFormElement)

  toast("Agent task created", {
    description: `Task: ${formData.get("task") ?? "None"} · Handoff: ${formData.get("output") ?? "None"}`,
  })
}
</script>

<template>
  <div :sx="page.example">
    <Questionnaire
      :sx="styles.mxAutoMaxWMd"
      default-item="task"
      :items="items"
      shortcuts="numbers"
      @submit="handleSubmit"
    >
      <Card>
        <QuestionnaireItem :aria-labelledby="taskTitleId" name="task" required>
          <CardHeader>
            <QuestionnaireTitle :id="taskTitleId" as-child>
              <CardTitle :sx="questionnaire.title">
                What should the agent work on?
              </CardTitle>
            </QuestionnaireTitle>
            <QuestionnaireDescription as-child>
              <CardDescription :sx="questionnaire.description">
                Choose the task that should be handled next.
              </CardDescription>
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

        <QuestionnaireItem
          :aria-labelledby="outputTitleId"
          name="output"
          required
        >
          <CardHeader>
            <QuestionnaireTitle :id="outputTitleId" as-child>
              <CardTitle :sx="questionnaire.title">
                What should the final handoff include?
              </CardTitle>
            </QuestionnaireTitle>
            <QuestionnaireDescription as-child>
              <CardDescription :sx="questionnaire.description">
                Pick the level of detail needed for review.
              </CardDescription>
            </QuestionnaireDescription>
            <CardAction>
              <QuestionnaireProgress />
            </CardAction>
          </CardHeader>
          <CardContent>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="summary"
                >Summary only</QuestionnaireChoice
              >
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
          <QuestionnaireActions :sx="styles.full">
            <QuestionnairePrevious />
            <QuestionnaireNext>Next</QuestionnaireNext>
            <QuestionnaireSubmit>Create task</QuestionnaireSubmit>
          </QuestionnaireActions>
        </CardFooter>
      </Card>
    </Questionnaire>
  </div>
</template>
