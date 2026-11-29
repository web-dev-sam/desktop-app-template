<script setup lang="ts">
import { ref } from 'vue'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'

const name = ref('')
const isReminded = ref(true)
const isShared = ref(false)
</script>

<template>
  <Card class="w-80">
    <CardHeader>
      <CardTitle>Components</CardTitle>
      <CardDescription
        >The shadcn-vue items this template ships.</CardDescription
      >
    </CardHeader>
    <CardContent class="flex flex-col gap-4">
      <div class="flex flex-col gap-1.5">
        <Label for="preview-name">Name</Label>
        <Input id="preview-name" v-model="name" placeholder="A new note" />
      </div>
      <div class="flex items-center justify-between gap-4">
        <Label for="preview-reminder" class="text-sm text-foreground">
          Remind me
        </Label>
        <Switch id="preview-reminder" v-model="isReminded" />
      </div>
      <div class="flex items-center gap-2">
        <Checkbox id="preview-shared" v-model="isShared" />
        <Label for="preview-shared" class="text-sm text-foreground">
          Share with others
        </Label>
      </div>
      <Separator />
      <div class="flex flex-wrap gap-2">
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Delete</Button>
        <Button variant="link">Link</Button>
      </div>
    </CardContent>
    <CardFooter class="justify-end">
      <Button variant="ghost">Cancel</Button>
      <Button>Save</Button>
    </CardFooter>
  </Card>
</template>
