<template>
  <UModal v-model="open" title="Set Availability">
    <template #body>
      <form @submit.prevent="submit" class="space-y-4">
        <UInput v-model="form.start" type="datetime-local" label="Start" required />
        <UInput v-model="form.end" type="datetime-local" label="End" required />
        <USelect v-model="form.type" label="Type" :items="typeOptions" required />

        <div class="flex justify-end gap-2">
          <UButton label="Cancel" color="neutral" variant="ghost" @click="close" />
          <UButton type="submit" label="Save" />
        </div>
      </form>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAvailabilityStore } from '~/stores/availability'
import { useAuthStore } from '~/stores/auth'
import { useUIStore } from '~/stores/ui'
import type { AvailabilityType } from '~/types'

const availStore = useAvailabilityStore()
const auth = useAuthStore()
const ui = useUIStore()

const open = computed({
  get: () => ui.showAvailabilityForm,
  set: (val: boolean) => val ? ui.openAvailabilityForm() : ui.closeAvailabilityForm(),
})

const typeOptions = [
  { label: 'Available', value: 'available' },
  { label: 'Preferred Available', value: 'preferred' },
  { label: 'Unavailable', value: 'unavailable' },
  { label: 'Preferred Unavailable', value: 'preferred_unavailable' },
]

const form = ref({
  start: '',
  end: '',
  type: 'available' as AvailabilityType,
})

function submit() {
  if (!auth.user) return
  availStore.addAvailability(auth.user.id, form.value.start, form.value.end, form.value.type)
  form.value = { start: '', end: '', type: 'available' }
  ui.closeAvailabilityForm()
}

function close() {
  ui.closeAvailabilityForm()
}
</script>
