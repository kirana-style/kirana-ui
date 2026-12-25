import { css } from "@kirana-style/core"
import { createSignal } from "solid-js"

import { toast } from "solid-sonner"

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
import { containerSize } from "../../../core/scales"
import { page } from "../../../styles/page.styles"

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

export default function QuestionnaireNavigationState() {
  const [item, setItem] = createSignal<ItemName>("permission")
  const [statuses, setStatuses] = createSignal<
    Record<ItemName, QuestionnaireItemStatus>
  >({
    permission: "unanswered",
    verification: "unanswered",
  })
  const unanswered = () => statuses()[item()] === "unanswered"

  function setStatus(name: ItemName, status: QuestionnaireItemStatus) {
    setStatuses((current) => ({ ...current, [name]: status }))
  }

  function handleSubmit(
    event: SubmitEvent & { currentTarget: HTMLFormElement }
  ) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)

    toast("Permissions saved", {
      description: `Permission: ${formData.get("permission") ?? "None"} · Verification: ${formData.get("verification") ?? "None"}`,
    })
  }

  return (
    <div sx={page.example}>
      <Questionnaire
        sx={styles.mxAutoMaxWMd}
        item={item()}
        items={items}
        onItemChange={(nextItem) => setItem(nextItem as ItemName)}
        onSubmit={handleSubmit}
      >
        <QuestionnaireProgress />

        <QuestionnaireItem
          name="permission"
          required
          onStatusChange={(status) => setStatus("permission", status)}
        >
          <QuestionnaireTitle>What may the agent modify?</QuestionnaireTitle>
          <QuestionnaireDescription>
            Next is intentionally disabled until an answer is selected.
          </QuestionnaireDescription>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="files">
              Project files
            </QuestionnaireChoice>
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
          onStatusChange={(status) => setStatus("verification", status)}
        >
          <QuestionnaireTitle>
            What must pass before completion?
          </QuestionnaireTitle>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="tests">Tests</QuestionnaireChoice>
            <QuestionnaireChoice value="types">
              Tests and types
            </QuestionnaireChoice>
            <QuestionnaireChoice value="all">
              Tests, types, and visual QA
            </QuestionnaireChoice>
          </QuestionnaireChoices>
          <QuestionnaireError />
        </QuestionnaireItem>

        <QuestionnaireActions>
          <QuestionnairePrevious />
          <QuestionnaireNext
            sx={styles.dataStatusUnansweredOpac}
            disabled={unanswered()}
            variant="secondary"
          >
            Next
          </QuestionnaireNext>
          <QuestionnaireSubmit disabled={unanswered()}>
            Save permissions
          </QuestionnaireSubmit>
        </QuestionnaireActions>
      </Questionnaire>
    </div>
  )
}
