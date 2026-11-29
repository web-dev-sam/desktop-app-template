<script setup lang="ts">
import ComponentPreview from './components/ComponentPreview.vue'
import { useNameAndVersion } from './composables/useNameAndVersion'

const answer = useNameAndVersion()
</script>

<template>
  <main class="flex h-dvh flex-col items-center justify-center gap-1.5">
    <h1 class="text-2xl font-semibold tracking-tight">tempr</h1>
    <p
      v-if="answer === undefined"
      role="status"
      aria-label="Asking for the version"
      class="h-5 w-20 animate-pulse rounded-md bg-muted"
    />
    <p v-else-if="answer.ok" class="text-sm text-muted-foreground">
      Version {{ answer.value.version }}
    </p>
    <p v-else role="alert" class="text-sm text-destructive">
      {{ answer.message }}
    </p>
    <ComponentPreview class="mt-6" />
  </main>
</template>
