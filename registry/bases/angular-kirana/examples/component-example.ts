import { Component, signal } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { theme } from "../../../core/tokens"
import { containerSize, space } from "../../../core/scales"
import { IconPlaceholder } from "../../../icons/angular"
import { Example, ExampleWrapper } from "../components/example"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../ui/alert-dialog"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "../ui/combobox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import { Field, FieldGroup, FieldLabel } from "../ui/field"
import { Input } from "../ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select"
import { Textarea } from "../ui/textarea"

const styles = {
  cardExampleExample: css({
    alignItems: "center",
    justifyContent: "center",
  }),
  cardExampleCard: css({
    position: { "*": null, base: "relative" },
    width: { "*": null, base: "100%" },
    maxWidth: { "*": null, base: containerSize.sm },
    overflow: { "*": null, base: "hidden" },
    paddingTop: { "*": null, base: space["0"] },
  }),
  cardExampleDiv: css({
    position: "absolute",
    inset: space["0"],
    zIndex: 30,
    aspectRatio: "16 / 9",
    backgroundColor: theme.primary,
    opacity: "50%",
    mixBlendMode: "color",
  }),
  cardExampleImg: css({
    position: "relative",
    zIndex: 20,
    aspectRatio: "16 / 9",
    width: "100%",
    objectFit: "cover",
    filter: "brightness(60%) grayscale(100%)",
  }),
  cardExampleBadge: css({
    marginLeft: { "*": null, base: "auto" },
  }),
  formExampleCard: css({
    width: { "*": null, base: "100%" },
    maxWidth: { "*": null, base: containerSize.md },
  }),
  formExampleSpan: css({
    borderWidth: "0",
    clipPath: "inset(50%)",
    height: "1px",
    margin: "-1px",
    overflow: "hidden",
    padding: "0",
    position: "absolute",
    whiteSpace: "nowrap",
    width: "1px",
  }),
  formExampleDropdownMenuContent: css({
    width: { "*": null, base: space[56] },
  }),
  formExampleDiv: css({
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: space[4],
  }),
}

const frameworks = [
  "Next.js",
  "SvelteKit",
  "Nuxt.js",
  "Remix",
  "Astro",
] as const

const roleItems = [
  { label: "Developer", value: "developer" },
  { label: "Designer", value: "designer" },
  { label: "Manager", value: "manager" },
  { label: "Other", value: "other" },
]

const notifications = {
  email: true,
  sms: false,
  push: true,
}

@Component({
  selector: "component-example",
  imports: [
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogTitle,
    AlertDialogTrigger,
    Badge,
    Button,
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuPortal,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
    Example,
    ExampleWrapper,
    Field,
    FieldGroup,
    FieldLabel,
    IconPlaceholder,
    Input,
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
    SxDirective,
    Textarea,
  ],
  template: `
    <div kuiExampleWrapper>
      <!-- CardExample -->
      <div kuiExample title="Card" [sx]="styles.cardExampleExample">
        <div kuiCard [sx]="styles.cardExampleCard">
          <div [sx]="styles.cardExampleDiv"></div>
          <img
            src="https://images.unsplash.com/photo-1604076850742-4c7221f3101b?q=80&w=1887&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
            alt="Photo by mymind on Unsplash"
            title="Photo by mymind on Unsplash"
            [sx]="styles.cardExampleImg"
          />
          <div kuiCardHeader>
            <div kuiCardTitle>Observability Plus is replacing Monitoring</div>
            <div kuiCardDescription>
              Switch to the improved way to explore your data, with natural
              language. Monitoring will no longer be available on the Pro plan
              in November, 2025
            </div>
          </div>
          <div kuiCardFooter>
            <ng-container kuiAlertDialog>
              <button kuiButton kuiAlertDialogTrigger>
                <svg
                  iconPlaceholder
                  lucide="PlusIcon"
                  tabler="IconPlus"
                  hugeicons="PlusSignIcon"
                  phosphor="PlusIcon"
                  remixicon="RiAddLine"
                  data-icon="inline-start"
                ></svg>
                Show Dialog
              </button>
              <div kuiAlertDialogContent size="sm">
                <div kuiAlertDialogHeader>
                  <div kuiAlertDialogMedia>
                    <svg
                      iconPlaceholder
                      lucide="BluetoothIcon"
                      tabler="IconBluetooth"
                      hugeicons="BluetoothIcon"
                      phosphor="BluetoothIcon"
                      remixicon="RiBluetoothLine"
                    ></svg>
                  </div>
                  <h2 kuiAlertDialogTitle>Allow accessory to connect?</h2>
                  <p kuiAlertDialogDescription>
                    Do you want to allow the USB accessory to connect to this
                    device?
                  </p>
                </div>
                <div kuiAlertDialogFooter>
                  <button kuiAlertDialogCancel>Don't allow</button>
                  <button kuiAlertDialogAction>Allow</button>
                </div>
              </div>
            </ng-container>
            <span kuiBadge variant="secondary" [sx]="styles.cardExampleBadge">
              Warning
            </span>
          </div>
        </div>
      </div>
      <!-- FormExample -->
      <div kuiExample title="Form">
        <div kuiCard [sx]="styles.formExampleCard">
          <div kuiCardHeader>
            <div kuiCardTitle>User Information</div>
            <div kuiCardDescription>Please fill in your details below</div>
            <div kuiCardAction>
              <ng-container kuiDropdownMenu>
                <button
                  kuiButton
                  kuiDropdownMenuTrigger
                  variant="ghost"
                  size="icon"
                >
                  <svg
                    iconPlaceholder
                    lucide="MoreVerticalIcon"
                    tabler="IconDotsVertical"
                    hugeicons="MoreVerticalCircle01Icon"
                    phosphor="DotsThreeVerticalIcon"
                    remixicon="RiMore2Line"
                  ></svg>
                  <span [sx]="styles.formExampleSpan">More options</span>
                </button>
                <div
                  kuiDropdownMenuContent
                  align="end"
                  [sx]="styles.formExampleDropdownMenuContent"
                >
                  <div kuiDropdownMenuGroup>
                    <div kuiDropdownMenuLabel>File</div>
                    <div kuiDropdownMenuItem>
                      <svg
                        iconPlaceholder
                        lucide="FileIcon"
                        tabler="IconFile"
                        hugeicons="FileIcon"
                        phosphor="FileIcon"
                        remixicon="RiFileLine"
                      ></svg>
                      New File
                      <span kuiDropdownMenuShortcut>⌘N</span>
                    </div>
                    <div kuiDropdownMenuItem>
                      <svg
                        iconPlaceholder
                        lucide="FolderIcon"
                        tabler="IconFolder"
                        hugeicons="FolderIcon"
                        phosphor="FolderIcon"
                        remixicon="RiFolderLine"
                      ></svg>
                      New Folder
                      <span kuiDropdownMenuShortcut>⇧⌘N</span>
                    </div>
                    <ng-container kuiDropdownMenuSub>
                      <div kuiDropdownMenuSubTrigger>
                        <svg
                          iconPlaceholder
                          lucide="FolderOpenIcon"
                          tabler="IconFolderOpen"
                          hugeicons="FolderOpenIcon"
                          phosphor="FolderOpenIcon"
                          remixicon="RiFolderOpenLine"
                        ></svg>
                        Open Recent
                      </div>
                      <ng-container kuiDropdownMenuPortal>
                        <div kuiDropdownMenuSubContent>
                          <div kuiDropdownMenuGroup>
                            <div kuiDropdownMenuLabel>Recent Projects</div>
                            <div kuiDropdownMenuItem>
                              <svg
                                iconPlaceholder
                                lucide="FileCodeIcon"
                                tabler="IconFileCode"
                                hugeicons="CodeIcon"
                                phosphor="CodeIcon"
                                remixicon="RiCodeLine"
                              ></svg>
                              Project Alpha
                            </div>
                            <div kuiDropdownMenuItem>
                              <svg
                                iconPlaceholder
                                lucide="FileCodeIcon"
                                tabler="IconFileCode"
                                hugeicons="CodeIcon"
                                phosphor="CodeIcon"
                                remixicon="RiCodeLine"
                              ></svg>
                              Project Beta
                            </div>
                            <ng-container kuiDropdownMenuSub>
                              <div kuiDropdownMenuSubTrigger>
                                <svg
                                  iconPlaceholder
                                  lucide="MoreHorizontalIcon"
                                  tabler="IconDots"
                                  hugeicons="MoreHorizontalCircle01Icon"
                                  phosphor="DotsThreeOutlineIcon"
                                  remixicon="RiMoreLine"
                                ></svg>
                                More Projects
                              </div>
                              <ng-container kuiDropdownMenuPortal>
                                <div kuiDropdownMenuSubContent>
                                  <div kuiDropdownMenuItem>
                                    <svg
                                      iconPlaceholder
                                      lucide="FileCodeIcon"
                                      tabler="IconFileCode"
                                      hugeicons="CodeIcon"
                                      phosphor="CodeIcon"
                                      remixicon="RiCodeLine"
                                    ></svg>
                                    Project Gamma
                                  </div>
                                  <div kuiDropdownMenuItem>
                                    <svg
                                      iconPlaceholder
                                      lucide="FileCodeIcon"
                                      tabler="IconFileCode"
                                      hugeicons="CodeIcon"
                                      phosphor="CodeIcon"
                                      remixicon="RiCodeLine"
                                    ></svg>
                                    Project Delta
                                  </div>
                                </div>
                              </ng-container>
                            </ng-container>
                          </div>
                          <div kuiDropdownMenuSeparator></div>
                          <div kuiDropdownMenuGroup>
                            <div kuiDropdownMenuItem>
                              <svg
                                iconPlaceholder
                                lucide="FolderSearchIcon"
                                tabler="IconFolderSearch"
                                hugeicons="SearchIcon"
                                phosphor="MagnifyingGlassIcon"
                                remixicon="RiSearchLine"
                              ></svg>
                              Browse...
                            </div>
                          </div>
                        </div>
                      </ng-container>
                    </ng-container>
                    <div kuiDropdownMenuSeparator></div>
                    <div kuiDropdownMenuItem>
                      <svg
                        iconPlaceholder
                        lucide="SaveIcon"
                        tabler="IconDeviceFloppy"
                        hugeicons="FloppyDiskIcon"
                        phosphor="FloppyDiskIcon"
                        remixicon="RiSaveLine"
                      ></svg>
                      Save
                      <span kuiDropdownMenuShortcut>⌘S</span>
                    </div>
                    <div kuiDropdownMenuItem>
                      <svg
                        iconPlaceholder
                        lucide="DownloadIcon"
                        tabler="IconDownload"
                        hugeicons="DownloadIcon"
                        phosphor="DownloadIcon"
                        remixicon="RiDownloadLine"
                      ></svg>
                      Export
                      <span kuiDropdownMenuShortcut>⇧⌘E</span>
                    </div>
                  </div>
                  <div kuiDropdownMenuSeparator></div>
                  <div kuiDropdownMenuGroup>
                    <div kuiDropdownMenuLabel>View</div>
                    <div
                      kuiDropdownMenuCheckboxItem
                      [(checked)]="notifications.email"
                    >
                      <svg
                        iconPlaceholder
                        lucide="EyeIcon"
                        tabler="IconEye"
                        hugeicons="EyeIcon"
                        phosphor="EyeIcon"
                        remixicon="RiEyeLine"
                      ></svg>
                      Show Sidebar
                    </div>
                    <div
                      kuiDropdownMenuCheckboxItem
                      [(checked)]="notifications.sms"
                    >
                      <svg
                        iconPlaceholder
                        lucide="LayoutIcon"
                        tabler="IconLayout"
                        hugeicons="LayoutIcon"
                        phosphor="LayoutIcon"
                        remixicon="RiLayoutLine"
                      ></svg>
                      Show Status Bar
                    </div>
                    <ng-container kuiDropdownMenuSub>
                      <div kuiDropdownMenuSubTrigger>
                        <svg
                          iconPlaceholder
                          lucide="PaletteIcon"
                          tabler="IconPalette"
                          hugeicons="PaintBoardIcon"
                          phosphor="PaletteIcon"
                          remixicon="RiPaletteLine"
                        ></svg>
                        Theme
                      </div>
                      <ng-container kuiDropdownMenuPortal>
                        <div kuiDropdownMenuSubContent>
                          <div kuiDropdownMenuGroup>
                            <div kuiDropdownMenuLabel>Appearance</div>
                            <div
                              kuiDropdownMenuRadioGroup
                              [(value)]="colorTheme"
                            >
                              <div kuiDropdownMenuRadioItem value="light">
                                <svg
                                  iconPlaceholder
                                  lucide="SunIcon"
                                  tabler="IconSun"
                                  hugeicons="SunIcon"
                                  phosphor="SunIcon"
                                  remixicon="RiSunLine"
                                ></svg>
                                Light
                              </div>
                              <div kuiDropdownMenuRadioItem value="dark">
                                <svg
                                  iconPlaceholder
                                  lucide="MoonIcon"
                                  tabler="IconMoon"
                                  hugeicons="MoonIcon"
                                  phosphor="MoonIcon"
                                  remixicon="RiMoonLine"
                                ></svg>
                                Dark
                              </div>
                              <div kuiDropdownMenuRadioItem value="system">
                                <svg
                                  iconPlaceholder
                                  lucide="MonitorIcon"
                                  tabler="IconDeviceDesktop"
                                  hugeicons="ComputerIcon"
                                  phosphor="MonitorIcon"
                                  remixicon="RiComputerLine"
                                ></svg>
                                System
                              </div>
                            </div>
                          </div>
                        </div>
                      </ng-container>
                    </ng-container>
                  </div>
                  <div kuiDropdownMenuSeparator></div>
                  <div kuiDropdownMenuGroup>
                    <div kuiDropdownMenuLabel>Account</div>
                    <div kuiDropdownMenuItem>
                      <svg
                        iconPlaceholder
                        lucide="UserIcon"
                        tabler="IconUser"
                        hugeicons="UserIcon"
                        phosphor="UserIcon"
                        remixicon="RiUserLine"
                      ></svg>
                      Profile
                      <span kuiDropdownMenuShortcut>⇧⌘P</span>
                    </div>
                    <div kuiDropdownMenuItem>
                      <svg
                        iconPlaceholder
                        lucide="CreditCardIcon"
                        tabler="IconCreditCard"
                        hugeicons="CreditCardIcon"
                        phosphor="CreditCardIcon"
                        remixicon="RiBankCardLine"
                      ></svg>
                      Billing
                    </div>
                    <ng-container kuiDropdownMenuSub>
                      <div kuiDropdownMenuSubTrigger>
                        <svg
                          iconPlaceholder
                          lucide="SettingsIcon"
                          tabler="IconSettings"
                          hugeicons="SettingsIcon"
                          phosphor="GearIcon"
                          remixicon="RiSettingsLine"
                        ></svg>
                        Settings
                      </div>
                      <ng-container kuiDropdownMenuPortal>
                        <div kuiDropdownMenuSubContent>
                          <div kuiDropdownMenuGroup>
                            <div kuiDropdownMenuLabel>Preferences</div>
                            <div kuiDropdownMenuItem>
                              <svg
                                iconPlaceholder
                                lucide="KeyboardIcon"
                                tabler="IconKeyboard"
                                hugeicons="KeyboardIcon"
                                phosphor="KeyboardIcon"
                                remixicon="RiKeyboardLine"
                              ></svg>
                              Keyboard Shortcuts
                            </div>
                            <div kuiDropdownMenuItem>
                              <svg
                                iconPlaceholder
                                lucide="LanguagesIcon"
                                tabler="IconLanguage"
                                hugeicons="LanguageCircleIcon"
                                phosphor="TranslateIcon"
                                remixicon="RiTranslate"
                              ></svg>
                              Language
                            </div>
                            <ng-container kuiDropdownMenuSub>
                              <div kuiDropdownMenuSubTrigger>
                                <svg
                                  iconPlaceholder
                                  lucide="BellIcon"
                                  tabler="IconBell"
                                  hugeicons="NotificationIcon"
                                  phosphor="BellIcon"
                                  remixicon="RiNotificationLine"
                                ></svg>
                                Notifications
                              </div>
                              <ng-container kuiDropdownMenuPortal>
                                <div kuiDropdownMenuSubContent>
                                  <div kuiDropdownMenuGroup>
                                    <div kuiDropdownMenuLabel>
                                      Notification Types
                                    </div>
                                    <div
                                      kuiDropdownMenuCheckboxItem
                                      [(checked)]="notifications.push"
                                    >
                                      <svg
                                        iconPlaceholder
                                        lucide="BellIcon"
                                        tabler="IconBell"
                                        hugeicons="NotificationIcon"
                                        phosphor="BellIcon"
                                        remixicon="RiNotificationLine"
                                      ></svg>
                                      Push Notifications
                                    </div>
                                    <div
                                      kuiDropdownMenuCheckboxItem
                                      [(checked)]="notifications.email"
                                    >
                                      <svg
                                        iconPlaceholder
                                        lucide="MailIcon"
                                        tabler="IconMail"
                                        hugeicons="MailIcon"
                                        phosphor="EnvelopeIcon"
                                        remixicon="RiMailLine"
                                      ></svg>
                                      Email Notifications
                                    </div>
                                  </div>
                                </div>
                              </ng-container>
                            </ng-container>
                          </div>
                          <div kuiDropdownMenuSeparator></div>
                          <div kuiDropdownMenuGroup>
                            <div kuiDropdownMenuItem>
                              <svg
                                iconPlaceholder
                                lucide="ShieldIcon"
                                tabler="IconShield"
                                hugeicons="ShieldIcon"
                                phosphor="ShieldIcon"
                                remixicon="RiShieldLine"
                              ></svg>
                              Privacy & Security
                            </div>
                          </div>
                        </div>
                      </ng-container>
                    </ng-container>
                  </div>
                  <div kuiDropdownMenuSeparator></div>
                  <div kuiDropdownMenuGroup>
                    <div kuiDropdownMenuItem>
                      <svg
                        iconPlaceholder
                        lucide="HelpCircleIcon"
                        tabler="IconHelpCircle"
                        hugeicons="HelpCircleIcon"
                        phosphor="QuestionIcon"
                        remixicon="RiQuestionLine"
                      ></svg>
                      Help & Support
                    </div>
                    <div kuiDropdownMenuItem>
                      <svg
                        iconPlaceholder
                        lucide="FileTextIcon"
                        tabler="IconFileText"
                        hugeicons="File01Icon"
                        phosphor="FileTextIcon"
                        remixicon="RiFileTextLine"
                      ></svg>
                      Documentation
                    </div>
                  </div>
                  <div kuiDropdownMenuSeparator></div>
                  <div kuiDropdownMenuGroup>
                    <div kuiDropdownMenuItem variant="destructive">
                      <svg
                        iconPlaceholder
                        lucide="LogOutIcon"
                        tabler="IconLogout"
                        hugeicons="LogoutIcon"
                        phosphor="SignOutIcon"
                        remixicon="RiLogoutBoxLine"
                      ></svg>
                      Sign Out
                      <span kuiDropdownMenuShortcut>⇧⌘Q</span>
                    </div>
                  </div>
                </div>
              </ng-container>
            </div>
          </div>
          <div kuiCardContent>
            <form>
              <div kuiFieldGroup>
                <div [sx]="styles.formExampleDiv">
                  <div kuiField>
                    <label kuiFieldLabel for="small-form-name">Name</label>
                    <input
                      kuiInput
                      id="small-form-name"
                      placeholder="Enter your name"
                      required
                    />
                  </div>
                  <div kuiField>
                    <label kuiFieldLabel for="small-form-role">Role</label>
                    <ng-container kuiSelect [items]="roleItems">
                      <button kuiSelectTrigger id="small-form-role">
                        <span kuiSelectValue></span>
                      </button>
                      <div kuiSelectContent>
                        <div kuiSelectGroup>
                          @for (item of roleItems; track item.value) {
                            <div kuiSelectItem [value]="item.value">
                              {{ item.label }}
                            </div>
                          }
                        </div>
                      </div>
                    </ng-container>
                  </div>
                </div>
                <div kuiField>
                  <label kuiFieldLabel for="small-form-framework">
                    Framework
                  </label>
                  <ng-container kuiCombobox [items]="frameworks">
                    <div
                      kuiComboboxInput
                      id="small-form-framework"
                      placeholder="Select a framework"
                    ></div>
                    <div kuiComboboxContent>
                      <div kuiComboboxEmpty>No frameworks found.</div>
                      <div kuiComboboxList>
                        <ng-template let-item>
                          <div kuiComboboxItem [value]="item">{{ item }}</div>
                        </ng-template>
                      </div>
                    </div>
                  </ng-container>
                </div>
                <div kuiField>
                  <label kuiFieldLabel for="small-form-comments"
                    >Comments</label
                  >
                  <textarea
                    kuiTextarea
                    id="small-form-comments"
                    placeholder="Add any additional comments"
                  ></textarea>
                </div>
                <div kuiField orientation="horizontal">
                  <button kuiButton type="submit">Submit</button>
                  <button kuiButton variant="outline" type="button">
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
})
export default class ComponentExample {
  protected readonly colorTheme = signal("light")
  protected readonly frameworks = frameworks
  protected readonly notifications = notifications
  protected readonly roleItems = roleItems
  protected readonly styles = styles
}
