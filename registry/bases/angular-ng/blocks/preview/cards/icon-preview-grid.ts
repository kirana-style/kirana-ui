import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css, select } from "@kirana-style/core"
import { axes } from "../../../../../core/axes"
import { radius, theme } from "../../../../../core/tokens"
import { space } from "../../../../../core/scales"
import { IconPlaceholder } from "../../../../../icons/angular"
import { Card, CardContent } from "../../../ui/card"

const styles = {
  div: css({
    display: "grid",
    gridTemplateColumns: "repeat(8, minmax(0, 1fr))",
    placeItems: "center",
    gap: space[4],
  }),
  div2: css({
    display: "flex",
    width: space[8],
    height: space[8],
    alignItems: "center",
    justifyContent: "center",
    borderRadius: { base: radius.md, [axes.style.sera]: "0" },
    boxShadow: `0 0 0 1px ${theme.border}`,

    [select.child("svg")]: {
      width: space[4],
      height: space[4],
    },
  }),
}

@Component({
  selector: "kui-icon-preview-grid",
  imports: [Card, CardContent, IconPlaceholder, SxDirective],
  host: { style: "display: contents" },
  template: `
    <div kuiCard>
      <div kuiCardContent>
        <div [sx]="styles.div">
          <div [sx]="styles.div2">
            <svg
              iconPlaceholder
              lucide="CopyIcon"
              tabler="IconCopy"
              hugeicons="Copy01Icon"
              phosphor="CopyIcon"
              remixicon="RiFileCopyLine"
            ></svg>
          </div>
          <div [sx]="styles.div2">
            <svg
              iconPlaceholder
              lucide="CircleAlertIcon"
              tabler="IconExclamationCircle"
              hugeicons="AlertCircleIcon"
              phosphor="WarningCircleIcon"
              remixicon="RiErrorWarningLine"
            ></svg>
          </div>
          <div [sx]="styles.div2">
            <svg
              iconPlaceholder
              lucide="TrashIcon"
              tabler="IconTrash"
              hugeicons="Delete02Icon"
              phosphor="TrashIcon"
              remixicon="RiDeleteBinLine"
            ></svg>
          </div>
          <div [sx]="styles.div2">
            <svg
              iconPlaceholder
              lucide="ShareIcon"
              tabler="IconShare"
              hugeicons="Share03Icon"
              phosphor="ShareIcon"
              remixicon="RiShareLine"
            ></svg>
          </div>
          <div [sx]="styles.div2">
            <svg
              iconPlaceholder
              lucide="ShoppingBagIcon"
              tabler="IconShoppingBag"
              hugeicons="ShoppingBag01Icon"
              phosphor="BagIcon"
              remixicon="RiShoppingBagLine"
            ></svg>
          </div>
          <div [sx]="styles.div2">
            <svg
              iconPlaceholder
              lucide="MoreHorizontalIcon"
              tabler="IconDots"
              hugeicons="MoreHorizontalCircle01Icon"
              phosphor="DotsThreeIcon"
              remixicon="RiMoreLine"
            ></svg>
          </div>
          <div [sx]="styles.div2">
            <svg
              iconPlaceholder
              lucide="Loader2Icon"
              tabler="IconLoader"
              hugeicons="Loading03Icon"
              phosphor="SpinnerIcon"
              remixicon="RiLoaderLine"
            ></svg>
          </div>
          <div [sx]="styles.div2">
            <svg
              iconPlaceholder
              lucide="PlusIcon"
              tabler="IconPlus"
              hugeicons="PlusSignIcon"
              phosphor="PlusIcon"
              remixicon="RiAddLine"
            ></svg>
          </div>
          <div [sx]="styles.div2">
            <svg
              iconPlaceholder
              lucide="MinusIcon"
              tabler="IconMinus"
              hugeicons="MinusSignIcon"
              phosphor="MinusIcon"
              remixicon="RiSubtractLine"
            ></svg>
          </div>
          <div [sx]="styles.div2">
            <svg
              iconPlaceholder
              lucide="ArrowLeftIcon"
              tabler="IconArrowLeft"
              hugeicons="ArrowLeft02Icon"
              phosphor="ArrowLeftIcon"
              remixicon="RiArrowLeftLine"
            ></svg>
          </div>
          <div [sx]="styles.div2">
            <svg
              iconPlaceholder
              lucide="ArrowRightIcon"
              tabler="IconArrowRight"
              hugeicons="ArrowRight02Icon"
              phosphor="ArrowRightIcon"
              remixicon="RiArrowRightLine"
            ></svg>
          </div>
          <div [sx]="styles.div2">
            <svg
              iconPlaceholder
              lucide="CheckIcon"
              tabler="IconCheck"
              hugeicons="Tick02Icon"
              phosphor="CheckIcon"
              remixicon="RiCheckLine"
            ></svg>
          </div>
          <div [sx]="styles.div2">
            <svg
              iconPlaceholder
              lucide="ChevronDownIcon"
              tabler="IconChevronDown"
              hugeicons="ArrowDown01Icon"
              phosphor="CaretDownIcon"
              remixicon="RiArrowDownSLine"
            ></svg>
          </div>
          <div [sx]="styles.div2">
            <svg
              iconPlaceholder
              lucide="ChevronRightIcon"
              tabler="IconChevronRight"
              hugeicons="ArrowRight01Icon"
              phosphor="CaretRightIcon"
              remixicon="RiArrowRightSLine"
            ></svg>
          </div>
          <div [sx]="styles.div2">
            <svg
              iconPlaceholder
              lucide="SearchIcon"
              tabler="IconSearch"
              hugeicons="Search01Icon"
              phosphor="MagnifyingGlassIcon"
              remixicon="RiSearchLine"
            ></svg>
          </div>
          <div [sx]="styles.div2">
            <svg
              iconPlaceholder
              lucide="SettingsIcon"
              tabler="IconSettings"
              hugeicons="Settings01Icon"
              phosphor="GearIcon"
              remixicon="RiSettingsLine"
            ></svg>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class IconPreviewGrid {
  protected readonly styles = styles
}
