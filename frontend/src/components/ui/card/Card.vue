<script setup lang="ts">
import { cn } from 'cn'
import type { HTMLAttributes } from 'vue'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <div
    data-slot="card"
    :class="
      cn(
        'flex flex-col gap-4 rounded-lg border border-border bg-card py-4 text-card-foreground',
        props.class,
      )
    "
  >
    <slot />
  </div>
</template>
