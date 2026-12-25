<script setup lang="ts">
import { css } from "@kirana-style/core"
import { computed, ref } from "vue"
import { toast } from "vue-sonner"

import { containerSize } from "../../../core/scales"
import { page } from "../../../styles/page.styles"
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
import type { QuestionnaireItemStatus } from "../ui/questionnaire"

const styles = {
  mxAutoMaxWMd: css({ marginInline: "auto", maxWidth: containerSize.md }),
  dataStatusUnansweredOpac: css({
    opacity: { '[data-status="unanswered"]': 0.5 },
  }),
}

const items = [
  { name: "permission", required: true },
  { name: "verification", required: true },
] as const

type ItemName = "permission" | "verification"

const item = ref<ItemName>("permission")
const statuses = ref<Record<ItemName, QuestionnaireItemStatus>>({
  permission: "unanswered",
  verification: "unanswered",
})
const unanswered = computed(() => statuses.value[item.value] === "unanswered")

function setStatus(name: ItemName, status: QuestionnaireItemStatus) {
  statuses.value = { ...statuses.value, [name]: status }
}

function handleSubmit(event: SubmitEvent) {
  event.preventDefault()

  const formData = new FormData(event.currentTarget as HTMLFormElement)

  toast("Permissions saved", {
    description: `Permission: ${formData.get("permission") ?? "None"} · Verification: ${formData.get("verification") ?? "None"}`,
  })
}
</script>

<template>
  <div :sx="page.example">
    <Questionnaire
      :sx="styles.mxAutoMaxWMd"
      :item="item"
      :items="items"
      @update:item="(next) => (item = next as ItemName)"
      @submit="handleSubmit"
    >
      <QuestionnaireProgress />

      <QuestionnaireItem
        name="permission"
        required
        @status-change="(status) => setStatus('permission', status)"
      >
        <QuestionnaireTitle>What may the agent modify?</QuestionnaireTitle>
        <QuestionnaireDescription>
          Next is intentionally disabled until an answer is selected.
        </QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="files">Project files</QuestionnaireChoice>
          <QuestionnaireChoice value="tests">
            Project files and tests
          </QuestionnaireChoice>
          <QuestionnaireChoice value="config">
            Files, tests, and configuration
          </QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>

      <QuestionnaireItem
        name="verification"
        required
        @status-change="(status) => setStatus('verification', status)"
      >
        <QuestionnaireTitle
          >What must pass before completion?</QuestionnaireTitle
        >
        <QuestionnaireChoices>
          <QuestionnaireChoice value="tests">Tests</QuestionnaireChoice>
          <QuestionnaireChoice value="types"
            >Tests and types</QuestionnaireChoice
          >
          <QuestionnaireChoice value="all">
            Tests, types, and visual QA
          </QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>

      <QuestionnaireActions>
        <QuestionnairePrevious />
        <QuestionnaireNext
          :sx="styles.dataStatusUnansweredOpac"
          :disabled="unanswered"
          variant="secondary"
        >
          Next
        </QuestionnaireNext>
        <QuestionnaireSubmit :disabled="unanswered">
          Save permissions
        </QuestionnaireSubmit>
      </QuestionnaireActions>
    </Questionnaire>
  </div>
</template>
