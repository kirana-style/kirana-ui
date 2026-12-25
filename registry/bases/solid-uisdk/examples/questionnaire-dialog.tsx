import { createSignal } from "solid-js"
import { toast } from "solid-sonner"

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
import { page } from "../../../styles/page.styles"

const items = [
  { name: "scope", required: true },
  { name: "tests", required: true },
] as const

/**
 * The title and description draw as the dialog's own, with the dialog's look (`class={undefined}`),
 * as React's Dialog keeps its own.
 */
export default function QuestionnaireDialog() {
  const [open, setOpen] = createSignal(false)

  function handleSubmit(
    event: SubmitEvent & { currentTarget: HTMLFormElement }
  ) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)

    setOpen(false)
    toast("Clarification sent", {
      description: `Scope: ${formData.get("scope") ?? "None"} · Verification: ${formData.get("tests") ?? "None"}`,
    })
  }

  return (
    <div sx={page.example}>
      <Dialog
        open={open()}
        onOpenChange={(details: { open: boolean }) => setOpen(details.open)}
      >
        <DialogTrigger
          asChild={(props) => (
            <Button {...props()} variant="outline">
              Open clarification
            </Button>
          )}
        />
        <DialogContent>
          <Questionnaire
            defaultItem="scope"
            items={items}
            onSubmit={handleSubmit}
          >
            <QuestionnaireItem name="scope" required>
              <DialogHeader>
                <QuestionnaireProgress />
                <QuestionnaireTitle
                  asChild={(props) => (
                    <DialogTitle {...props()} class={undefined}>
                      Which files are in scope?
                    </DialogTitle>
                  )}
                />
                <QuestionnaireDescription
                  asChild={(props) => (
                    <DialogDescription {...props()} class={undefined}>
                      Choose how broadly the agent can update the workspace.
                    </DialogDescription>
                  )}
                />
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
                <QuestionnaireTitle
                  asChild={(props) => (
                    <DialogTitle {...props()} class={undefined}>
                      How much verification is needed?
                    </DialogTitle>
                  )}
                />
                <QuestionnaireDescription
                  asChild={(props) => (
                    <DialogDescription {...props()} class={undefined}>
                      Choose the checks the agent should run before handoff.
                    </DialogDescription>
                  )}
                />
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
              <DialogClose
                asChild={(props) => (
                  <Button {...props()} type="button" variant="outline">
                    Cancel
                  </Button>
                )}
              />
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
  )
}
