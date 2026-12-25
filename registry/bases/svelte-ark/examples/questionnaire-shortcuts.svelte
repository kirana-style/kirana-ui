<script lang="ts">
  import { css } from "@kirana-style/core"
  import { toast } from "svelte-sonner"

  import { containerSize } from "../../../core/scales"
  import { page } from "../../../styles/page.styles"
  import { NativeSelect, NativeSelectOption } from "../ui/native-select"
  import {
    Questionnaire,
    QuestionnaireActions,
    QuestionnaireChoice,
    QuestionnaireChoices,
    QuestionnaireDescription,
    QuestionnaireError,
    QuestionnaireItem,
    QuestionnaireSubmit,
    QuestionnaireTitle,
  } from "../ui/questionnaire"
  import type { QuestionnaireShortcutMode } from "../ui/questionnaire"

  const styles = {
    relativeMxAutoFlexHFullW: css({
      position: "relative",
      marginInline: "auto",
      display: "flex",
      height: "100%",
      width: "100%",
      maxWidth: containerSize.md,
      flexDirection: "column",
    }),
    absoluteEnd0Top0: css({
      position: "absolute",
      insetInlineEnd: "0",
      top: "0",
    }),
    mtAuto: css({ marginTop: "auto" }),
  }

  const items = [
    {
      choices: [{ value: "inspect" }, { value: "tests" }, { value: "patch" }],
      name: "action",
      required: true,
    },
  ] as const

  let shortcuts = $state<QuestionnaireShortcutMode | undefined>("letters")

  function setShortcuts(value: string | undefined) {
    shortcuts = value === "letters" || value === "numbers" ? value : undefined
  }

  function handleSubmit(
    event: SubmitEvent & { currentTarget: HTMLFormElement }
  ) {
    event.preventDefault()

    const action = new FormData(event.currentTarget).get("action")

    toast("Next action selected", {
      description: `Action: ${action ?? "None"} · Shortcuts: ${shortcuts ?? "none"}`,
    })
  }
</script>

<div sx={page.example}>
  <div sx={styles.relativeMxAutoFlexHFullW}>
    <NativeSelect
      aria-label="Shortcut style"
      sx={styles.absoluteEnd0Top0}
      value={shortcuts ?? "none"}
      onchange={(event) => setShortcuts(event.currentTarget.value)}
    >
      <NativeSelectOption value="none">No shortcuts</NativeSelectOption>
      <NativeSelectOption value="letters">Letters</NativeSelectOption>
      <NativeSelectOption value="numbers">Numbers</NativeSelectOption>
    </NativeSelect>

    <Questionnaire
      sx={styles.mtAuto}
      {items}
      {shortcuts}
      onsubmit={handleSubmit}
    >
      <QuestionnaireItem name="action" required>
        <QuestionnaireTitle>What should the agent do next?</QuestionnaireTitle>
        <QuestionnaireDescription>
          Use the displayed shortcut or navigate with the keyboard.
        </QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="inspect">
            Inspect the implementation
          </QuestionnaireChoice>
          <QuestionnaireChoice value="tests">
            Run the relevant tests
          </QuestionnaireChoice>
          <QuestionnaireChoice value="patch">
            Prepare the patch
          </QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>

      <QuestionnaireActions>
        <QuestionnaireSubmit>Confirm action</QuestionnaireSubmit>
      </QuestionnaireActions>
    </Questionnaire>
  </div>
</div>
