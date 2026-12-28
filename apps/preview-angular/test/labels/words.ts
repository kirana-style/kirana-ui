/**
 * The words Kirana Primitives writes for assistive technology, as the Kirana Primitives base's
 * parts give them from the labels provider: a carousel's and its slides' kind, the message
 * scroller's region, the colour area's thumb, a rating's stars, a tag's buttons and a file's remove
 * button.
 */
import { Component, signal } from "@angular/core"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@workspace/registry/bases/angular-kirana/ui/carousel"
import {
  ColorPicker,
  ColorPickerArea,
} from "@workspace/registry/bases/angular-kirana/ui/color-picker"
import {
  FileUpload,
  FileUploadList,
} from "@workspace/registry/bases/angular-kirana/ui/file-upload"
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerViewport,
} from "@workspace/registry/bases/angular-kirana/ui/message-scroller"
import { Rating } from "@workspace/registry/bases/angular-kirana/ui/rating"
import { TagsInput } from "@workspace/registry/bases/angular-kirana/ui/tags-input"
import { LabelsProvider } from "@workspace/registry/lib/angular/labels-provider"
import type { LabelOverrides } from "@workspace/registry/lib/angular/labels-provider"

const FRENCH: LabelOverrides = {
  carousel: { carousel: "carrousel", slide: "diapositive" },
  colorPicker: { area: "Couleur", areaThumb: "curseur 2D" },
  messageScroller: { label: "Nachrichten" },
  rating: { item: (value, count) => `${value} sur ${count}` },
  tagsInput: {
    remove: (tag) => `Retirer ${tag}`,
    edit: (tag) => `Modifier ${tag}`,
  },
  fileUpload: { remove: (file) => `Retirer ${file}` },
}

const CAROUSEL = `
  <div kuiCarousel aria-label="Slides">
    <div kuiCarouselContent>
      <div kuiCarouselItem>One</div>
      <div kuiCarouselItem>Two</div>
    </div>
  </div>
`

/** The carousel and its first slide called what the page says, one written and one bound. */
const CAROUSEL_OWN = `
  <div kuiCarousel aria-roledescription="galerie">
    <div kuiCarouselContent>
      <div kuiCarouselItem [aria-roledescription]="kind()">One</div>
      <div kuiCarouselItem>Two</div>
    </div>
  </div>
`

const MESSAGES = `
  <div kuiMessageScrollerContent>
    <div kuiMessageScrollerItem messageId="1">Hello</div>
  </div>
`

const SCROLLER = `
  <div kuiMessageScroller>
    <div kuiMessageScrollerViewport>${MESSAGES}</div>
  </div>
`

/** Its viewport given a name of its own. */
const SCROLLER_OWN = `
  <div kuiMessageScroller>
    <div kuiMessageScrollerViewport aria-label="Unterhaltung">${MESSAGES}</div>
  </div>
`

/** Its viewport's name bound, as a page that knows it later writes it. */
const SCROLLER_BOUND = `
  <button (click)="name.set('Verlauf')">Rename</button>
  <div kuiMessageScroller>
    <div kuiMessageScrollerViewport [aria-label]="name()">${MESSAGES}</div>
  </div>
`

// Angular's compiler reads a template only from strings and constants, not a function's result.
const PROVIDED = `<ng-container kuiLabelsProvider [labels]="french">`
const END = `</ng-container>`

const CAROUSEL_PARTS = [Carousel, CarouselContent, CarouselItem]
const SCROLLER_PARTS = [
  MessageScroller,
  MessageScrollerViewport,
  MessageScrollerContent,
  MessageScrollerItem,
]

/** What each component reads: the provider's words, and a file to remove. */
class Words {
  protected readonly french = FRENCH
  protected readonly files = [
    new File(["x"], "photo.png", { type: "image/png" }),
  ]
  protected readonly own = { remove: (file: string) => `Supprimer ${file}` }
  protected readonly kind = signal("vue")
  protected readonly name = signal("Unterhaltung")
}

@Component({
  selector: "kui-test-words-carousel",
  imports: CAROUSEL_PARTS,
  template: CAROUSEL,
})
class CarouselPlain extends Words {}

@Component({
  selector: "kui-test-words-carousel-provided",
  imports: [...CAROUSEL_PARTS, LabelsProvider],
  template: `${PROVIDED}${CAROUSEL}${END}`,
})
class CarouselProvided extends Words {}

@Component({
  selector: "kui-test-words-carousel-own",
  imports: [...CAROUSEL_PARTS, LabelsProvider],
  template: `${PROVIDED}${CAROUSEL_OWN}${END}`,
})
class CarouselOwn extends Words {}

@Component({
  selector: "kui-test-words-color-picker",
  imports: [ColorPicker, ColorPickerArea, LabelsProvider],
  template: `${PROVIDED}
    <div kuiColorPicker><div kuiColorPickerArea></div></div>
    ${END}`,
})
class ColorPickerProvided extends Words {}

@Component({
  selector: "kui-test-words-scroller",
  imports: SCROLLER_PARTS,
  template: SCROLLER,
})
class ScrollerPlain extends Words {}

@Component({
  selector: "kui-test-words-scroller-provided",
  imports: [...SCROLLER_PARTS, LabelsProvider],
  template: `${PROVIDED}${SCROLLER}${END}`,
})
class ScrollerProvided extends Words {}

@Component({
  selector: "kui-test-words-scroller-own",
  imports: [...SCROLLER_PARTS, LabelsProvider],
  template: `${PROVIDED}${SCROLLER_OWN}${END}`,
})
class ScrollerOwn extends Words {}

@Component({
  selector: "kui-test-words-scroller-bound",
  imports: [...SCROLLER_PARTS, LabelsProvider],
  template: `${PROVIDED}${SCROLLER_BOUND}${END}`,
})
class ScrollerBound extends Words {}

@Component({
  selector: "kui-test-words-rating",
  imports: [Rating, LabelsProvider],
  template: `${PROVIDED}
    <div kuiRating [count]="2" aria-label="Score"></div>
    ${END}`,
})
class RatingProvided extends Words {}

@Component({
  selector: "kui-test-words-tags",
  imports: [TagsInput, LabelsProvider],
  template: `${PROVIDED}
    <div kuiTagsInput [defaultValue]="['rouge']" [editable]="true"></div>
    ${END}`,
})
class TagsProvided extends Words {}

@Component({
  selector: "kui-test-words-file-upload",
  imports: [FileUpload, FileUploadList, LabelsProvider],
  template: `${PROVIDED}
    <div kuiFileUpload [labels]="own" [defaultFiles]="files">
      <ul kuiFileUploadList></ul>
    </div>
    ${END}`,
})
class FileUploadOwn extends Words {}

export default {
  carousel: CarouselPlain,
  carouselProvided: CarouselProvided,
  carouselOwn: CarouselOwn,
  colorPicker: ColorPickerProvided,
  scroller: ScrollerPlain,
  scrollerProvided: ScrollerProvided,
  scrollerOwn: ScrollerOwn,
  scrollerBound: ScrollerBound,
  rating: RatingProvided,
  tags: TagsProvided,
  fileUpload: FileUploadOwn,
}
