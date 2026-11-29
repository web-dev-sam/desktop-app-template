<script setup lang="ts">
import { cn } from 'cn'
import type { HTMLAttributes } from 'vue'

import { useVModel } from '@vueuse/core'

const props = defineProps<{
  defaultValue?: string | number
  modelValue?: string | number
  class?: HTMLAttributes['class']
}>()
const emits = defineEmits<{
  'update:modelValue': [value: string | number]
}>()

const modelValue = useVModel(props, 'modelValue', emits, {
  passive: true,
  defaultValue: props.defaultValue,
})
</script>

<template>
  <input
    v-model="modelValue"
    data-slot="input"
    :class="
      cn(
        'h-8 w-full min-w-0 rounded-md border border-foreground/10 bg-input px-2.5 py-1 text-sm transition-colors duration-100 outline-none placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground hover:border-foreground/20 focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-transparent aria-invalid:ring-2 aria-invalid:ring-destructive/50 file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
        props.class,
      )
    "
  />
</template>
