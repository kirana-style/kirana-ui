<script setup lang="ts">
import { initials } from "../../../../lib/json-render"
import { Avatar, AvatarFallback, AvatarImage } from "../avatar"
import { elementProps } from "./context"

defineProps(elementProps<"Avatar">())

const SIZES = { sm: "sm", md: "default", lg: "lg" } as const
</script>

<template>
  <Avatar :size="SIZES[props.size ?? 'md']">
    <AvatarImage v-if="props.src" :src="props.src" :alt="props.name" />
    <AvatarFallback>{{ initials(props.name) }}</AvatarFallback>
  </Avatar>
</template>
