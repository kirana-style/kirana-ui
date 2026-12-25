import { Component, Directive, computed, input } from "@angular/core"
import {
  Avatar as UiAvatar,
  AvatarFallback as UiAvatarFallback,
  AvatarImage as UiAvatarImage,
} from "@ui-sdk/angular/avatar"
import { partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { KeepSlot, keepSlot } from "../../../lib/angular/uisdk-slot"
import { avatar } from "../../../styles/avatar.styles"

/**
 * An avatar: `<span kuiAvatar size="sm">` around its image and fallback, on ui-sdk's avatar
 * (`uiAvatar`), the frame its picture and stand-in share, which writes the picture's
 * `data-loading-status`.
 */
@Directive({
  selector: "span[kuiAvatar]",
  hostDirectives: [UiAvatar],
  providers: [provideSxPart()],
  host: {
    "[attr.data-size]": "size()",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class Avatar {
  readonly size = input<"default" | "sm" | "lg">("default")
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(avatar.root, this.sx()))

  constructor() {
    keepSlot("avatar")
  }
}

/**
 * Its picture, `<img kuiAvatarImage src="…" alt="…">`: ui-sdk's image on the caller's own `<img>`
 * (`uiAvatarImage`), which loads itself and hides itself until it has, which is when the fallback
 * goes.
 */
@Directive({
  selector: "img[kuiAvatarImage]",
  providers: [provideSxPart()],
  hostDirectives: [UiAvatarImage],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class AvatarImage {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(avatar.image, this.sx()))

  constructor() {
    keepSlot("avatar-image")
  }
}

/**
 * What stands in for the picture (initials) until it loads, or when it fails: `<span
 * kuiAvatarFallback>CN</span>`, shown after `delay` milliseconds when given one, as Base UI's.
 * ui-sdk's fallback takes Base UI's form (out of the page once the picture loads) as a structural
 * part (`*uiAvatarFallback`), which an attribute cannot put around its own element: the part draws
 * it in its template, its children projected into it, and its own element stays where it was
 * written, drawing nothing (its corner handed down, which the fallback inherits).
 */
@Component({
  selector: "span[kuiAvatarFallback]",
  imports: [KeepSlot, UiAvatarFallback],
  providers: [provideSxPart()],
  host: { style: "display: contents; border-radius: inherit" },
  template: `
    <span
      *uiAvatarFallback="options()"
      kuiSlot="avatar-fallback"
      [class]="part().class"
      [style]="part().style"
    >
      <ng-content />
    </span>
  `,
})
class AvatarFallback {
  readonly delay = input<number>()
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(avatar.fallback, this.sx()))
  /** ui-sdk's options: the delay only when one is given. */
  protected readonly options = computed(() => {
    const delay = this.delay()
    return delay === undefined ? {} : { delay }
  })
}

/** A dot at its corner (a status). */
@Directive({
  selector: "[kuiAvatarBadge]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "avatar-badge",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class AvatarBadge {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(avatar.badge, this.sx()))
}

/** Avatars overlapping in a row. */
@Directive({
  selector: "[kuiAvatarGroup]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "avatar-group",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class AvatarGroup {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(avatar.group, this.sx()))
}

/** The count of avatars a group leaves out (`+3`). */
@Directive({
  selector: "[kuiAvatarGroupCount]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "avatar-group-count",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class AvatarGroupCount {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(avatar.groupCount, this.sx()))
}

export {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
}
