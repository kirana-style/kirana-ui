<script lang="ts">
  import { toast } from "svelte-sonner"

  import { page } from "../../../styles/page.styles"
  import { Button } from "../ui/button"
  import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from "../ui/dialog"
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

  const items = [
    { name: "scope", required: true },
    { name: "tests", required: true },
  ] as const

  let open = $state(false)

  function handleSubmit(
    event: SubmitEvent & { currentTarget: HTMLFormElement }
  ) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)

    open = false
    toast("Clarification sent", {
      description: `Scope: ${formData.get("scope") ?? "None"} · Verification: ${formData.get("tests") ?? "None"}`,
    })
  }
</script>

<!-- The title and description draw as the dialog's own, with the dialog's look (`class: null`), as
     React's Dialog keeps its own. -->
<div sx={page.example}>
  <Dialog
    {open}
    onOpenChange={(details: { open: boolean }) => (open = details.open)}
  >
    <DialogTrigger>
      {#snippet asChild(props)}
        <Button {...props()} variant="outline">Open clarification</Button>
      {/snippet}
    </DialogTrigger>
    <DialogContent>
      <Questionnaire defaultItem="scope" {items} onsubmit={handleSubmit}>
        <QuestionnaireItem name="scope" required>
          <DialogHeader>
            <QuestionnaireProgress />
            <QuestionnaireTitle>
              {#snippet asChild(props)}
                <DialogTitle {...props({ class: null })}>
                  Which files are in scope?
                </DialogTitle>
              {/snippet}
            </QuestionnaireTitle>
            <QuestionnaireDescription>
              {#snippet asChild(props)}
                <DialogDescription {...props({ class: null })}>
                  Choose how broadly the agent can update the workspace.
                </DialogDescription>
              {/snippet}
            </QuestionnaireDescription>
          </DialogHeader>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="component">
              Component only
            </QuestionnaireChoice>
            <QuestionnaireChoice value="feature">
              Complete feature directory
            </QuestionnaireChoice>
            <QuestionnaireChoice value="workspace">
              Any related workspace file
            </QuestionnaireChoice>
          </QuestionnaireChoices>
          <QuestionnaireError />
        </QuestionnaireItem>

        <QuestionnaireItem name="tests" required>
          <DialogHeader>
            <QuestionnaireProgress />
            <QuestionnaireTitle>
              {#snippet asChild(props)}
                <DialogTitle {...props({ class: null })}>
                  How much verification is needed?
                </DialogTitle>
              {/snippet}
            </QuestionnaireTitle>
            <QuestionnaireDescription>
              {#snippet asChild(props)}
                <DialogDescription {...props({ class: null })}>
                  Choose the checks the agent should run before handoff.
                </DialogDescription>
              {/snippet}
            </QuestionnaireDescription>
          </DialogHeader>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="targeted">
              Targeted tests
            </QuestionnaireChoice>
            <QuestionnaireChoice value="package">
              Package tests
            </QuestionnaireChoice>
            <QuestionnaireChoice value="full">
              Full workspace verification
            </QuestionnaireChoice>
          </QuestionnaireChoices>
          <QuestionnaireError />
        </QuestionnaireItem>

        <DialogFooter>
          <DialogClose>
            {#snippet asChild(props)}
              <Button {...props()} type="button" variant="outline">
                Cancel
              </Button>
            {/snippet}
          </DialogClose>
          <QuestionnaireActions>
            <QuestionnairePrevious />
            <QuestionnaireNext>Next</QuestionnaireNext>
            <QuestionnaireSubmit>Send answer</QuestionnaireSubmit>
          </QuestionnaireActions>
        </DialogFooter>
      </Questionnaire>
    </DialogContent>
  </Dialog>
</div>
