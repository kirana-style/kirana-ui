/**
 * Parts drawn for what each is given: a page's links with an `href` and without, sliders given one
 * number and a list, controls named by their labels, a checkbox marked invalid until a press, and a
 * switch inside a drawer. A base's
 * component (`ng.ts`, `uisdk.ts`, `kirana.ts`) draws it with its own parts, whose selectors are the
 * same on every base.
 */
export const PARTS = `
  <nav kuiPagination>
    <ul kuiPaginationContent>
      <li kuiPaginationItem><button kuiPaginationPrevious></button></li>
      <li kuiPaginationItem><button kuiPaginationLink [isActive]="true">1</button></li>
      <li kuiPaginationItem><a kuiPaginationLink href="#two">2</a></li>
      <li kuiPaginationItem><button kuiPaginationLink>3</button></li>
      <li kuiPaginationItem><button kuiPaginationNext></button></li>
    </ul>
  </nav>
  <div data-testid="one-number"><div kuiSlider [defaultValue]="50"></div></div>
  <div data-testid="a-list"><div kuiSlider [defaultValue]="[25, 50]"></div></div>
  <span kuiSwitch id="parts-switch"></span>
  <label kuiLabel for="parts-switch">Airplane Mode</label>
  <span kuiCheckbox id="parts-checkbox"></span>
  <label kuiLabel for="parts-checkbox">Accept terms</label>
  <span kuiCheckbox id="parts-invalid" [aria-invalid]="invalid()"></span>
  <label kuiLabel for="parts-invalid">Checked once</label>
  <button type="button" (click)="invalid.set(false)">Make it valid</button>
  <div kuiRadioGroup defaultValue="comfortable">
    <span kuiRadioGroupItem value="comfortable" id="parts-radio"></span>
    <label kuiLabel for="parts-radio">Comfortable</label>
  </div>
  <ng-container kuiDrawer>
    <button kuiDrawerTrigger>Drawer</button>
    <div kuiDrawerContent>
      <h2 kuiDrawerTitle>Drawer</h2>
      <span kuiSwitch id="drawer-switch"></span>
      <label kuiLabel for="drawer-switch">In the drawer</label>
    </div>
  </ng-container>
`
