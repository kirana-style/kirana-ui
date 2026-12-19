<script lang="ts">
  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { Alert, AlertDescription, AlertTitle } from "../alert"
  import type { ElementProps } from "./context.svelte"

  let { props }: ElementProps<"Alert"> = $props()
  const type = $derived(props.type ?? "info")
</script>

<Alert variant={type === "error" ? "destructive" : "default"}>
  {#if type === "success"}
    <IconPlaceholder
      lucide="CheckCircle2Icon"
      tabler="IconCircleCheckFilled"
      hugeicons="CheckmarkCircle02Icon"
      phosphor="CheckCircleIcon"
      remixicon="RiCheckboxCircleLine"
    />
  {:else if type === "warning"}
    <IconPlaceholder
      lucide="AlertTriangleIcon"
      tabler="IconAlertTriangle"
      hugeicons="AlertCircleIcon"
      phosphor="WarningIcon"
      remixicon="RiErrorWarningLine"
    />
  {:else if type === "error"}
    <IconPlaceholder
      lucide="CircleAlertIcon"
      tabler="IconExclamationCircle"
      hugeicons="AlertCircleIcon"
      phosphor="WarningCircleIcon"
      remixicon="RiErrorWarningLine"
    />
  {:else}
    <IconPlaceholder
      lucide="InfoIcon"
      tabler="IconInfoCircle"
      hugeicons="AlertCircleIcon"
      phosphor="InfoIcon"
      remixicon="RiInformationLine"
    />
  {/if}
  <AlertTitle>{props.title}</AlertTitle>
  {#if props.message}
    <AlertDescription>{props.message}</AlertDescription>
  {/if}
</Alert>
