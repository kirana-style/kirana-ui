<script setup lang="ts">
import { Button } from "../button"
import { Popover, PopoverContent, PopoverTrigger } from "../popover"
import { elementProps } from "./context"

defineProps(elementProps<"Popover">())
</script>

<template>
  <Popover>
    <PopoverTrigger as-child>
      <Button type="button" variant="outline">{{ props.trigger }}</Button>
    </PopoverTrigger>
    <PopoverContent>{{ props.content }}</PopoverContent>
  </Popover>
</template>
