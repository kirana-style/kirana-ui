/**
 * Every kind of trigger inside one form, on a plain `<button>` and on the registry's Button: none
 * may submit the form. A base's component (`ng.ts`, `uisdk.ts`, `kirana.ts`) draws it with its own
 * parts, whose selectors are the same on every base.
 */
export const FORM = `
  <form>
    <ng-container kuiAlertDialog>
      <button kuiAlertDialogTrigger>Alert dialog</button>
      <div kuiAlertDialogContent>
        <h2 kuiAlertDialogTitle>Alert dialog</h2>
        <form><button kuiAlertDialogClose>Leave the alert dialog</button></form>
      </div>
    </ng-container>
    <ng-container kuiAlertDialog>
      <button kuiButton kuiAlertDialogTrigger>Alert dialog on a Button</button>
      <div kuiAlertDialogContent><h2 kuiAlertDialogTitle>Alert dialog</h2></div>
    </ng-container>
    <div kuiCollapsible>
      <button kuiCollapsibleTrigger>Collapsible</button>
      <div kuiCollapsibleContent>Collapsible content</div>
    </div>
    <div kuiCollapsible>
      <button kuiButton kuiCollapsibleTrigger>Collapsible on a Button</button>
      <div kuiCollapsibleContent>Collapsible content</div>
    </div>
    <ng-container kuiDialog>
      <button kuiDialogTrigger>Dialog</button>
      <div kuiDialogContent>
        <h2 kuiDialogTitle>Dialog</h2>
        <form><button kuiDialogClose>Leave the dialog</button></form>
      </div>
    </ng-container>
    <ng-container kuiDialog>
      <button kuiButton kuiDialogTrigger>Dialog on a Button</button>
      <div kuiDialogContent><h2 kuiDialogTitle>Dialog</h2></div>
    </ng-container>
    <ng-container kuiDrawer>
      <button kuiDrawerTrigger>Drawer</button>
      <div kuiDrawerContent>
        <h2 kuiDrawerTitle>Drawer</h2>
        <form><button kuiDrawerClose>Leave the drawer</button></form>
      </div>
    </ng-container>
    <ng-container kuiDrawer>
      <button kuiButton kuiDrawerTrigger>Drawer on a Button</button>
      <div kuiDrawerContent><h2 kuiDrawerTitle>Drawer</h2></div>
    </ng-container>
    <ng-container kuiDropdownMenu>
      <button kuiDropdownMenuTrigger>Menu</button>
      <div kuiDropdownMenuContent><div kuiDropdownMenuItem>Item</div></div>
    </ng-container>
    <ng-container kuiDropdownMenu>
      <button kuiButton kuiDropdownMenuTrigger>Menu on a Button</button>
      <div kuiDropdownMenuContent><div kuiDropdownMenuItem>Item</div></div>
    </ng-container>
    <ng-container kuiPopover>
      <button kuiPopoverTrigger>Popover</button>
      <div kuiPopoverContent>Popover content</div>
    </ng-container>
    <ng-container kuiPopover>
      <button kuiButton kuiPopoverTrigger>Popover on a Button</button>
      <div kuiPopoverContent>Popover content</div>
    </ng-container>
    <ng-container kuiSheet>
      <button kuiSheetTrigger>Sheet</button>
      <div kuiSheetContent>
        <h2 kuiSheetTitle>Sheet</h2>
        <form><button kuiSheetClose>Leave the sheet</button></form>
      </div>
    </ng-container>
    <ng-container kuiSheet>
      <button kuiButton kuiSheetTrigger>Sheet on a Button</button>
      <div kuiSheetContent><h2 kuiSheetTitle>Sheet</h2></div>
    </ng-container>
    <ng-container kuiTooltip>
      <button kuiTooltipTrigger>Tooltip</button>
      <div kuiTooltipContent>Tooltip content</div>
    </ng-container>
    <ng-container kuiTooltip>
      <button kuiButton kuiTooltipTrigger>Tooltip on a Button</button>
      <div kuiTooltipContent>Tooltip content</div>
    </ng-container>
  </form>
`
