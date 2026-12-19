/**
 * json-render's catalog drawn with the project's own components: `catalog` is what a model
 * composes from (`catalog.prompt()` is its system prompt), `registry` each of its components, a
 * component of this folder given json-render's props, bindings and events.
 */
import { defineCatalog } from "@json-render/core"
import { defineRegistry } from "@json-render/vue"
import type { BaseComponentProps } from "@json-render/vue"
import { schema } from "@json-render/vue/schema"
import { h } from "vue"
import type { Component } from "vue"

import { components } from "../../../../lib/json-render"
import JsonRenderAccordion from "./JsonRenderAccordion.vue"
import JsonRenderAlert from "./JsonRenderAlert.vue"
import JsonRenderAvatar from "./JsonRenderAvatar.vue"
import JsonRenderBadge from "./JsonRenderBadge.vue"
import JsonRenderButton from "./JsonRenderButton.vue"
import JsonRenderButtonGroup from "./JsonRenderButtonGroup.vue"
import JsonRenderCard from "./JsonRenderCard.vue"
import JsonRenderCarousel from "./JsonRenderCarousel.vue"
import JsonRenderCheckbox from "./JsonRenderCheckbox.vue"
import JsonRenderCollapsible from "./JsonRenderCollapsible.vue"
import JsonRenderDialog from "./JsonRenderDialog.vue"
import JsonRenderDrawer from "./JsonRenderDrawer.vue"
import JsonRenderDropdownMenu from "./JsonRenderDropdownMenu.vue"
import JsonRenderGrid from "./JsonRenderGrid.vue"
import JsonRenderHeading from "./JsonRenderHeading.vue"
import JsonRenderImage from "./JsonRenderImage.vue"
import JsonRenderInput from "./JsonRenderInput.vue"
import JsonRenderLink from "./JsonRenderLink.vue"
import JsonRenderPagination from "./JsonRenderPagination.vue"
import JsonRenderPopover from "./JsonRenderPopover.vue"
import JsonRenderProgress from "./JsonRenderProgress.vue"
import JsonRenderRadio from "./JsonRenderRadio.vue"
import JsonRenderSelect from "./JsonRenderSelect.vue"
import JsonRenderSeparator from "./JsonRenderSeparator.vue"
import JsonRenderSkeleton from "./JsonRenderSkeleton.vue"
import JsonRenderSlider from "./JsonRenderSlider.vue"
import JsonRenderSpinner from "./JsonRenderSpinner.vue"
import JsonRenderStack from "./JsonRenderStack.vue"
import JsonRenderSwitch from "./JsonRenderSwitch.vue"
import JsonRenderTable from "./JsonRenderTable.vue"
import JsonRenderTabs from "./JsonRenderTabs.vue"
import JsonRenderText from "./JsonRenderText.vue"
import JsonRenderTextarea from "./JsonRenderTextarea.vue"
import JsonRenderToggle from "./JsonRenderToggle.vue"
import JsonRenderToggleGroup from "./JsonRenderToggleGroup.vue"
import JsonRenderTooltip from "./JsonRenderTooltip.vue"

export const catalog = defineCatalog(schema, { components, actions: {} })

/** A component of this folder, given what json-render gives the catalog's component. */
function draw(component: Component) {
  return (context: BaseComponentProps<Record<string, unknown>>) =>
    h(
      component,
      {
        props: context.props,
        bindings: context.bindings,
        emit: context.emit,
        on: context.on,
        loading: context.loading,
      },
      context.slots
    )
}

export const { registry } = defineRegistry(catalog, {
  components: {
    Card: draw(JsonRenderCard),
    Stack: draw(JsonRenderStack),
    Grid: draw(JsonRenderGrid),
    Separator: draw(JsonRenderSeparator),
    Tabs: draw(JsonRenderTabs),
    Accordion: draw(JsonRenderAccordion),
    Collapsible: draw(JsonRenderCollapsible),
    Dialog: draw(JsonRenderDialog),
    Drawer: draw(JsonRenderDrawer),
    Carousel: draw(JsonRenderCarousel),
    Table: draw(JsonRenderTable),
    Heading: draw(JsonRenderHeading),
    Text: draw(JsonRenderText),
    Image: draw(JsonRenderImage),
    Avatar: draw(JsonRenderAvatar),
    Badge: draw(JsonRenderBadge),
    Alert: draw(JsonRenderAlert),
    Progress: draw(JsonRenderProgress),
    Skeleton: draw(JsonRenderSkeleton),
    Spinner: draw(JsonRenderSpinner),
    Tooltip: draw(JsonRenderTooltip),
    Popover: draw(JsonRenderPopover),
    Input: draw(JsonRenderInput),
    Textarea: draw(JsonRenderTextarea),
    Select: draw(JsonRenderSelect),
    Checkbox: draw(JsonRenderCheckbox),
    Radio: draw(JsonRenderRadio),
    Switch: draw(JsonRenderSwitch),
    Slider: draw(JsonRenderSlider),
    Button: draw(JsonRenderButton),
    Link: draw(JsonRenderLink),
    DropdownMenu: draw(JsonRenderDropdownMenu),
    Toggle: draw(JsonRenderToggle),
    ToggleGroup: draw(JsonRenderToggleGroup),
    ButtonGroup: draw(JsonRenderButtonGroup),
    Pagination: draw(JsonRenderPagination),
  },
})
