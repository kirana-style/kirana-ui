import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { containerSize, space } from "../../../core/scales"
import { page } from "../../../styles/page.styles"
import { IconPlaceholder } from "../../../icons/angular"
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "../ui/attachment"
import { Bubble, BubbleContent } from "../ui/bubble"
import { Message, MessageContent } from "../ui/message"

const styles = {
  flexWFullMaxWSmFlexColGa: css({
    display: "flex",
    width: { "*": null, base: "100%" },
    maxWidth: containerSize.sm,
    flexDirection: "column",
    gap: { "*": null, base: space[8] },
    paddingBlock: { "*": null, base: space[12] },
  }),
}

@Component({
  selector: "message-attachment",
  imports: [
    Attachment,
    AttachmentAction,
    AttachmentActions,
    AttachmentContent,
    AttachmentDescription,
    AttachmentMedia,
    AttachmentTitle,
    Bubble,
    BubbleContent,
    IconPlaceholder,
    Message,
    MessageContent,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <div [sx]="styles.flexWFullMaxWSmFlexColGa">
        <div kuiMessage align="end">
          <div kuiMessageContent>
            <div kuiAttachment orientation="vertical">
              <div kuiAttachmentMedia variant="image">
                <img
                  src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900&auto=format&fit=crop&q=80"
                  alt="Workspace"
                />
              </div>
            </div>
            <div kuiBubble>
              <div kuiBubbleContent>
                Here's the image. Can you add it to the PDF? Use it for the
                cover page.
              </div>
            </div>
          </div>
        </div>
        <div kuiMessage>
          <div kuiMessageContent>
            <div kuiBubble variant="muted">
              <div kuiBubbleContent>
                Done. Here's the PDF with the image added as the cover page.
              </div>
            </div>
            <div kuiAttachment>
              <div kuiAttachmentMedia>
                <svg
                  iconPlaceholder
                  lucide="FileTextIcon"
                  tabler="IconFileText"
                  hugeicons="FileIcon"
                  phosphor="FileTextIcon"
                  remixicon="RiFileTextLine"
                ></svg>
              </div>
              <div kuiAttachmentContent>
                <span kuiAttachmentTitle>sales-dashboard.pdf</span>
                <span kuiAttachmentDescription>PDF · 2.4 MB</span>
              </div>
              <div kuiAttachmentActions>
                <button
                  kuiAttachmentAction
                  type="button"
                  title="Download"
                  aria-label="Download"
                  size="icon-sm"
                  variant="secondary"
                >
                  <svg
                    iconPlaceholder
                    lucide="DownloadIcon"
                    tabler="IconDownload"
                    hugeicons="DownloadIcon"
                    phosphor="DownloadIcon"
                    remixicon="RiDownloadLine"
                  ></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
        <div kuiMessage align="end">
          <div kuiMessageContent>
            <div kuiBubble>
              <div kuiBubbleContent>Thanks. Looks good.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class MessageAttachmentDemo {
  protected readonly page = page
  protected readonly styles = styles
}
