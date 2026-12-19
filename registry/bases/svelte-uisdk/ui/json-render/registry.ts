/**
 * json-render's catalog drawn with the project's own components: `catalog` is what a model
 * composes from (`catalog.prompt()` is its system prompt), `registry` each of its components, a
 * component of this folder given json-render's props, bindings and events.
 */
import { defineCatalog } from "@json-render/core"
import { defineRegistry } from "@json-render/svelte"
import { schema } from "@json-render/svelte/schema"

import { components } from "../../../../lib/json-render"
import JsonRenderAccordion from "./JsonRenderAccordion.svelte"
import JsonRenderAlert from "./JsonRenderAlert.svelte"
import JsonRenderAvatar from "./JsonRenderAvatar.svelte"
import JsonRenderBadge from "./JsonRenderBadge.svelte"
import JsonRenderButton from "./JsonRenderButton.svelte"
import JsonRenderButtonGroup from "./JsonRenderButtonGroup.svelte"
import JsonRenderCard from "./JsonRenderCard.svelte"
import JsonRenderCarousel from "./JsonRenderCarousel.svelte"
import JsonRenderCheckbox from "./JsonRenderCheckbox.svelte"
import JsonRenderCollapsible from "./JsonRenderCollapsible.svelte"
import JsonRenderDialog from "./JsonRenderDialog.svelte"
import JsonRenderDrawer from "./JsonRenderDrawer.svelte"
import JsonRenderDropdownMenu from "./JsonRenderDropdownMenu.svelte"
import JsonRenderGrid from "./JsonRenderGrid.svelte"
import JsonRenderHeading from "./JsonRenderHeading.svelte"
import JsonRenderImage from "./JsonRenderImage.svelte"
import JsonRenderInput from "./JsonRenderInput.svelte"
import JsonRenderLink from "./JsonRenderLink.svelte"
import JsonRenderPagination from "./JsonRenderPagination.svelte"
import JsonRenderPopover from "./JsonRenderPopover.svelte"
import JsonRenderProgress from "./JsonRenderProgress.svelte"
import JsonRenderRadio from "./JsonRenderRadio.svelte"
import JsonRenderSelect from "./JsonRenderSelect.svelte"
import JsonRenderSeparator from "./JsonRenderSeparator.svelte"
import JsonRenderSkeleton from "./JsonRenderSkeleton.svelte"
import JsonRenderSlider from "./JsonRenderSlider.svelte"
import JsonRenderSpinner from "./JsonRenderSpinner.svelte"
import JsonRenderStack from "./JsonRenderStack.svelte"
import JsonRenderSwitch from "./JsonRenderSwitch.svelte"
import JsonRenderTable from "./JsonRenderTable.svelte"
import JsonRenderTabs from "./JsonRenderTabs.svelte"
import JsonRenderText from "./JsonRenderText.svelte"
import JsonRenderTextarea from "./JsonRenderTextarea.svelte"
import JsonRenderToggle from "./JsonRenderToggle.svelte"
import JsonRenderToggleGroup from "./JsonRenderToggleGroup.svelte"
import JsonRenderTooltip from "./JsonRenderTooltip.svelte"

export const catalog = defineCatalog(schema, { components, actions: {} })

export const { registry } = defineRegistry(catalog, {
  components: {
    Card: JsonRenderCard,
    Stack: JsonRenderStack,
    Grid: JsonRenderGrid,
    Separator: JsonRenderSeparator,
    Tabs: JsonRenderTabs,
    Accordion: JsonRenderAccordion,
    Collapsible: JsonRenderCollapsible,
    Dialog: JsonRenderDialog,
    Drawer: JsonRenderDrawer,
    Carousel: JsonRenderCarousel,
    Table: JsonRenderTable,
    Heading: JsonRenderHeading,
    Text: JsonRenderText,
    Image: JsonRenderImage,
    Avatar: JsonRenderAvatar,
    Badge: JsonRenderBadge,
    Alert: JsonRenderAlert,
    Progress: JsonRenderProgress,
    Skeleton: JsonRenderSkeleton,
    Spinner: JsonRenderSpinner,
    Tooltip: JsonRenderTooltip,
    Popover: JsonRenderPopover,
    Input: JsonRenderInput,
    Textarea: JsonRenderTextarea,
    Select: JsonRenderSelect,
    Checkbox: JsonRenderCheckbox,
    Radio: JsonRenderRadio,
    Switch: JsonRenderSwitch,
    Slider: JsonRenderSlider,
    Button: JsonRenderButton,
    Link: JsonRenderLink,
    DropdownMenu: JsonRenderDropdownMenu,
    Toggle: JsonRenderToggle,
    ToggleGroup: JsonRenderToggleGroup,
    ButtonGroup: JsonRenderButtonGroup,
    Pagination: JsonRenderPagination,
  },
})
