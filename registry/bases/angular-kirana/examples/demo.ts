import { Component, signal } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css, select } from "@kirana-style/core"
import { DARK_SCHEME, axes } from "../../../core/axes"
import { radius, theme } from "../../../core/tokens"
import {
  breakpoint,
  containerSize,
  fontFamily,
  fontSizeOf,
  space,
} from "../../../core/scales"
import { IconPlaceholder } from "../../../icons/angular"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../ui/alert-dialog"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import { ButtonGroup } from "../ui/button-group"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card"
import { Checkbox } from "../ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import { Field, FieldGroup } from "../ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "../ui/input-group"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "../ui/item"
import { RadioGroup, RadioGroupItem } from "../ui/radio-group"
import { Slider } from "../ui/slider"
import { Switch } from "../ui/switch"
import { Textarea } from "../ui/textarea"

const styles = {
  div: css({
    display: "flex",
    minHeight: "100vh",
    width: "100%",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: `light-dark(${theme.muted}, ${theme.background})`,
    padding: {
      base: space[4],
      [breakpoint.sm]: space[6],
      [breakpoint.lg]: space[12],
    },
  }),
  div2: css({
    display: "grid",
    maxWidth: containerSize["3xl"],
    gap: space[4],
    gridTemplateColumns: { [breakpoint.sm]: "repeat(2, minmax(0, 1fr))" },
  }),
  div3: css({
    display: "flex",
    flexDirection: "column",
    gap: space[4],
  }),
  cardDescription: css({
    WebkitLineClamp: { "*": null, base: "2" },
    WebkitBoxOrient: { "*": null, base: "vertical" },
    display: { "*": null, base: "-webkit-box" },
    overflow: { "*": null, base: "hidden" },
  }),
  div4: css({
    display: "grid",
    gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
    gap: space[3],
  }),
  div5: css({
    display: "flex",
    flexDirection: "column",
    flexWrap: "wrap",
    alignItems: "center",
    gap: space[2],
  }),
  div6: css({
    position: "relative",
    aspectRatio: "1 / 1",
    width: "100%",
    borderRadius: radius.lg,
    "::after": {
      content: '""',
      position: "absolute",
      insetBlock: space["0"],
      insetInline: space["0"],
      borderRadius: radius.lg,
      borderWidth: "1px",
      borderColor: theme.border,
      // `mix-blend-mode` is no colour, so it cannot be a `light-dark()` pair: the page's mode picks it.
      mixBlendMode: {
        base: "darken",
        [DARK_SCHEME]: { base: "lighten", [axes.mode.light]: "darken" },
        [axes.mode.dark]: "lighten",
      },
    },
  }),
  div7: css({
    display: { base: "none", [breakpoint.md]: "block" },
    maxWidth: space[14],
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    fontFamily: fontFamily.mono,
    fontSize: fontSizeOf("0.60rem"),
  }),
  div8: css({
    display: "grid",
    gridTemplateColumns: "repeat(8, minmax(0, 1fr))",
    placeItems: "center",
    gap: space[4],
  }),
  iconCard: css({
    display: { "*": null, base: "flex" },
    width: { "*": null, base: space[8] },
    height: { "*": null, base: space[8] },
    alignItems: { "*": null, base: "center" },
    justifyContent: { "*": null, base: "center" },
    padding: { "*": null, base: space["0"] },

    boxShadow: "none",
    [select.child("svg")]: {
      width: space[4],
      height: space[4],
    },
  }),
  div9: css({
    display: "flex",
    flexDirection: "column",
    gap: space[4],
  }),
  card17: css({
    width: { "*": null, base: "100%" },
  }),
  cardContent: css({
    display: { "*": null, base: "flex" },
    flexDirection: { "*": null, base: "column" },
    gap: { "*": null, base: space[6] },
  }),
  div10: css({
    display: "flex",
    flexDirection: "column",
    gap: space[4],
  }),
  div11: css({
    display: "flex",
    flexWrap: "wrap",
    gap: space[2],
  }),
  itemDescription: css({
    textWrap: { "*": null, base: "pretty" },
    display: { [breakpoint.xl]: "none", [breakpoint["2xl"]]: "block" },
  }),
  itemActions: css({
    display: { "*": null, base: "none", [breakpoint.md]: "flex" },
  }),
  slider: css({
    flex: "1 1 0%",
  }),
  field: css({
    flex: "1 1 0%",
  }),
  textarea: css({
    resize: { "*": null, base: "none" },
  }),
  div12: css({
    display: "flex",
    alignItems: "center",
    gap: space[2],
  }),
  div13: css({
    display: "flex",
    gap: space[2],
  }),
  radioGroup: css({
    marginLeft: { "*": null, base: "auto" },
    display: { "*": null, base: "flex" },
    width: { "*": null, base: "fit-content" },
    gap: { "*": null, base: space[3] },
  }),
  div14: css({
    display: "flex",
    gap: space[3],
  }),
  div15: css({
    display: "flex",
    alignItems: "center",
    gap: space[4],
  }),
  span: css({
    display: { base: "none", [breakpoint.md]: "block" },
  }),
  span2: css({
    display: { base: "block", [breakpoint.md]: "none" },
  }),
  dropdownMenuContent: css({
    width: { "*": null, base: "fit-content" },
  }),
  switch: css({
    marginLeft: { "*": null, base: "auto" },
  }),
}

/** Upstream's swatches, each named by its variable and drawn in the design's token. */
const SWATCHES = [
  ["--background", css({ backgroundColor: theme.background })],
  ["--foreground", css({ backgroundColor: theme.foreground })],
  ["--primary", css({ backgroundColor: theme.primary })],
  ["--secondary", css({ backgroundColor: theme.secondary })],
  ["--muted", css({ backgroundColor: theme.muted })],
  ["--accent", css({ backgroundColor: theme.accent })],
  ["--border", css({ backgroundColor: theme.border })],
  ["--chart-1", css({ backgroundColor: theme.chart1 })],
  ["--chart-2", css({ backgroundColor: theme.chart2 })],
  ["--chart-3", css({ backgroundColor: theme.chart3 })],
  ["--chart-4", css({ backgroundColor: theme.chart4 })],
  ["--chart-5", css({ backgroundColor: theme.chart5 })],
] as const

@Component({
  selector: "demo",
  imports: [
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
    Badge,
    Button,
    ButtonGroup,
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    Checkbox,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    Field,
    FieldGroup,
    IconPlaceholder,
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
    InputGroupText,
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemTitle,
    RadioGroup,
    RadioGroupItem,
    Slider,
    Switch,
    SxDirective,
    Textarea,
  ],
  template: `
    <div [sx]="styles.div">
      <div [sx]="styles.div2">
        <div [sx]="styles.div3">
          <div kuiCard>
            <div kuiCardHeader>
              <div kuiCardTitle>Style Overview</div>
              <div kuiCardDescription [sx]="styles.cardDescription">
                Designers love packing quirky glyphs into test phrases. This is
                a preview of the typography styles.
              </div>
            </div>
            <div kuiCardContent>
              <div [sx]="styles.div4">
                @for (entry of SWATCHES; track entry) {
                  @let variant = entry[0];
                  @let color = entry[1];
                  <div [sx]="styles.div5">
                    <div [sx]="[styles.div6, color]"></div>
                    <div [sx]="styles.div7">{{ variant }}</div>
                  </div>
                }
              </div>
            </div>
          </div>
          <div kuiCard>
            <div kuiCardContent>
              <div [sx]="styles.div8">
                <div kuiCard [sx]="styles.iconCard">
                  <svg
                    iconPlaceholder
                    lucide="CopyIcon"
                    tabler="IconCopy"
                    hugeicons="Copy01Icon"
                    phosphor="CopyIcon"
                    remixicon="RiFileCopyLine"
                  ></svg>
                </div>
                <div kuiCard [sx]="styles.iconCard">
                  <svg
                    iconPlaceholder
                    lucide="CircleAlertIcon"
                    tabler="IconExclamationCircle"
                    hugeicons="AlertCircleIcon"
                    phosphor="WarningCircleIcon"
                    remixicon="RiErrorWarningLine"
                  ></svg>
                </div>
                <div kuiCard [sx]="styles.iconCard">
                  <svg
                    iconPlaceholder
                    lucide="TrashIcon"
                    tabler="IconTrash"
                    hugeicons="Delete02Icon"
                    phosphor="TrashIcon"
                    remixicon="RiDeleteBinLine"
                  ></svg>
                </div>
                <div kuiCard [sx]="styles.iconCard">
                  <svg
                    iconPlaceholder
                    lucide="ShareIcon"
                    tabler="IconShare"
                    hugeicons="Share03Icon"
                    phosphor="ShareIcon"
                    remixicon="RiShareLine"
                  ></svg>
                </div>
                <div kuiCard [sx]="styles.iconCard">
                  <svg
                    iconPlaceholder
                    lucide="ShoppingBagIcon"
                    tabler="IconShoppingBag"
                    hugeicons="ShoppingBag01Icon"
                    phosphor="BagIcon"
                    remixicon="RiShoppingBagLine"
                  ></svg>
                </div>
                <div kuiCard [sx]="styles.iconCard">
                  <svg
                    iconPlaceholder
                    lucide="MoreHorizontalIcon"
                    tabler="IconDots"
                    hugeicons="MoreHorizontalCircle01Icon"
                    phosphor="DotsThreeIcon"
                    remixicon="RiMoreLine"
                  ></svg>
                </div>
                <div kuiCard [sx]="styles.iconCard">
                  <svg
                    iconPlaceholder
                    lucide="Loader2Icon"
                    tabler="IconLoader"
                    hugeicons="Loading03Icon"
                    phosphor="SpinnerIcon"
                    remixicon="RiLoaderLine"
                  ></svg>
                </div>
                <div kuiCard [sx]="styles.iconCard">
                  <svg
                    iconPlaceholder
                    lucide="PlusIcon"
                    tabler="IconPlus"
                    hugeicons="PlusSignIcon"
                    phosphor="PlusIcon"
                    remixicon="RiAddLine"
                  ></svg>
                </div>
                <div kuiCard [sx]="styles.iconCard">
                  <svg
                    iconPlaceholder
                    lucide="MinusIcon"
                    tabler="IconMinus"
                    hugeicons="MinusSignIcon"
                    phosphor="MinusIcon"
                    remixicon="RiSubtractLine"
                  ></svg>
                </div>
                <div kuiCard [sx]="styles.iconCard">
                  <svg
                    iconPlaceholder
                    lucide="ArrowLeftIcon"
                    tabler="IconArrowLeft"
                    hugeicons="ArrowLeft02Icon"
                    phosphor="ArrowLeftIcon"
                    remixicon="RiArrowLeftLine"
                  ></svg>
                </div>
                <div kuiCard [sx]="styles.iconCard">
                  <svg
                    iconPlaceholder
                    lucide="ArrowRightIcon"
                    tabler="IconArrowRight"
                    hugeicons="ArrowRight02Icon"
                    phosphor="ArrowRightIcon"
                    remixicon="RiArrowRightLine"
                  ></svg>
                </div>
                <div kuiCard [sx]="styles.iconCard">
                  <svg
                    iconPlaceholder
                    lucide="CheckIcon"
                    tabler="IconCheck"
                    hugeicons="Tick02Icon"
                    phosphor="CheckIcon"
                    remixicon="RiCheckLine"
                  ></svg>
                </div>
                <div kuiCard [sx]="styles.iconCard">
                  <svg
                    iconPlaceholder
                    lucide="ChevronDownIcon"
                    tabler="IconChevronDown"
                    hugeicons="ArrowDown01Icon"
                    phosphor="CaretDownIcon"
                    remixicon="RiArrowDownSLine"
                  ></svg>
                </div>
                <div kuiCard [sx]="styles.iconCard">
                  <svg
                    iconPlaceholder
                    lucide="ChevronRightIcon"
                    tabler="IconChevronRight"
                    hugeicons="ArrowRight01Icon"
                    phosphor="CaretRightIcon"
                    remixicon="RiArrowRightSLine"
                  ></svg>
                </div>
                <div kuiCard [sx]="styles.iconCard">
                  <svg
                    iconPlaceholder
                    lucide="SearchIcon"
                    tabler="IconSearch"
                    hugeicons="Search01Icon"
                    phosphor="MagnifyingGlassIcon"
                    remixicon="RiSearchLine"
                  ></svg>
                </div>
                <div kuiCard [sx]="styles.iconCard">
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
        </div>
        <div [sx]="styles.div9">
          <div kuiCard [sx]="styles.card17">
            <div kuiCardContent [sx]="styles.cardContent">
              <div [sx]="styles.div10">
                <div [sx]="styles.div11">
                  <button kuiButton>Button</button>
                  <button kuiButton variant="secondary">Secondary</button>
                  <button kuiButton variant="outline">Outline</button>
                  <button kuiButton variant="ghost">Ghost</button>
                </div>
                <div kuiItem variant="outline">
                  <div kuiItemContent>
                    <div kuiItemTitle>Two-factor authentication</div>
                    <p kuiItemDescription [sx]="styles.itemDescription">
                      Verify via email or phone number.
                    </p>
                  </div>
                  <div kuiItemActions [sx]="styles.itemActions">
                    <button kuiButton size="sm" variant="secondary">
                      Enable
                    </button>
                  </div>
                </div>
              </div>
              <div
                kuiSlider
                [(value)]="sliderValue"
                [max]="1000"
                [min]="0"
                [step]="10"
                [sx]="styles.slider"
                aria-label="Slider"
              ></div>
              <div kuiFieldGroup>
                <div kuiField>
                  <div kuiInputGroup>
                    <input kuiInputGroupInput placeholder="Name" />
                    <div kuiInputGroupAddon align="inline-end">
                      <span kuiInputGroupText>
                        <svg
                          iconPlaceholder
                          lucide="SearchIcon"
                          tabler="IconSearch"
                          hugeicons="Search01Icon"
                          phosphor="MagnifyingGlassIcon"
                          remixicon="RiSearchLine"
                        ></svg>
                      </span>
                    </div>
                  </div>
                </div>
                <div kuiField [sx]="styles.field">
                  <textarea
                    kuiTextarea
                    placeholder="Message"
                    [sx]="styles.textarea"
                  ></textarea>
                </div>
              </div>
              <div [sx]="styles.div12">
                <div [sx]="styles.div13">
                  <span kuiBadge>Badge</span>
                  <span kuiBadge variant="secondary">Secondary</span>
                  <span kuiBadge variant="outline">Outline</span>
                </div>
                <div
                  kuiRadioGroup
                  defaultValue="apple"
                  [sx]="styles.radioGroup"
                >
                  <span kuiRadioGroupItem value="apple"></span>
                  <span kuiRadioGroupItem value="banana"></span>
                </div>
                <div [sx]="styles.div14">
                  <span kuiCheckbox defaultChecked></span>
                  <span kuiCheckbox></span>
                </div>
              </div>
              <div [sx]="styles.div15">
                <ng-container kuiAlertDialog>
                  <button kuiButton kuiAlertDialogTrigger variant="outline">
                    <span [sx]="styles.span">Alert Dialog</span>
                    <span [sx]="styles.span2">Dialog</span>
                  </button>
                  <div kuiAlertDialogContent size="sm">
                    <div kuiAlertDialogHeader>
                      <h2 kuiAlertDialogTitle>Allow accessory to connect?</h2>
                      <p kuiAlertDialogDescription>
                        Do you want to allow the USB accessory to connect to
                        this device and your data?
                      </p>
                    </div>
                    <div kuiAlertDialogFooter>
                      <button kuiAlertDialogCancel>Don't allow</button>
                      <button kuiAlertDialogAction>Allow</button>
                    </div>
                  </div>
                </ng-container>
                <div kuiButtonGroup>
                  <button kuiButton variant="outline">Button Group</button>
                  <ng-container kuiDropdownMenu>
                    <button
                      kuiButton
                      kuiDropdownMenuTrigger
                      variant="outline"
                      size="icon"
                    >
                      <svg
                        iconPlaceholder
                        lucide="ChevronUpIcon"
                        tabler="IconChevronUp"
                        hugeicons="ArrowUp01Icon"
                        phosphor="CaretUpIcon"
                        remixicon="RiArrowUpSLine"
                      ></svg>
                    </button>
                    <div
                      kuiDropdownMenuContent
                      align="end"
                      side="top"
                      [sx]="styles.dropdownMenuContent"
                    >
                      <div kuiDropdownMenuGroup>
                        <div kuiDropdownMenuLabel>Quick Actions</div>
                        <div kuiDropdownMenuItem>Mute Conversation</div>
                        <div kuiDropdownMenuItem>Mark as Read</div>
                        <div kuiDropdownMenuItem>Block User</div>
                      </div>
                      <div kuiDropdownMenuSeparator></div>
                      <div kuiDropdownMenuGroup>
                        <div kuiDropdownMenuLabel>Conversation</div>
                        <div kuiDropdownMenuItem>Share Conversation</div>
                        <div kuiDropdownMenuItem>Copy Conversation</div>
                        <div kuiDropdownMenuItem>Report Conversation</div>
                      </div>
                      <div kuiDropdownMenuSeparator></div>
                      <div kuiDropdownMenuGroup>
                        <div kuiDropdownMenuItem variant="destructive">
                          Delete Conversation
                        </div>
                      </div>
                    </div>
                  </ng-container>
                </div>
                <span kuiSwitch defaultChecked [sx]="styles.switch"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class Demo {
  protected readonly SWATCHES = SWATCHES
  protected readonly sliderValue = signal([500])
  protected readonly styles = styles
}
