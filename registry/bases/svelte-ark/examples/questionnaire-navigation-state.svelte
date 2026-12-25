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

  let item = $state<ItemName>("permission")
  let statuses = $state<Record<ItemName, QuestionnaireItemStatus>>({
    permission: "unanswered",
    verification: "unanswered",
  })
  const unanswered = $derived.by(() => statuses[item] === "unanswered")

  function setStatus(name: ItemName, status: QuestionnaireItemStatus) {
    statuses = { ...statuses, [name]: status }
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
</script>

<div sx={page.example}>
  <Questionnaire
    sx={styles.mxAutoMaxWMd}
    {item}
    {items}
    onItemChange={(next) => (item = next as ItemName)}
    onsubmit={handleSubmit}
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
      onStatusChange={(status) => setStatus("verification", status)}
    >
      <QuestionnaireTitle>What must pass before completion?</QuestionnaireTitle>
      <QuestionnaireChoices>
        <QuestionnaireChoice value="tests">Tests</QuestionnaireChoice>
        <QuestionnaireChoice value="types">Tests and types</QuestionnaireChoice>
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
        disabled={unanswered}
        variant="secondary"
      >
        Next
      </QuestionnaireNext>
      <QuestionnaireSubmit disabled={unanswered}>
        Save permissions
      </QuestionnaireSubmit>
    </QuestionnaireActions>
  </Questionnaire>
</div>
