<template>
  <div class="space-y-6">
    <section>
      <h2 class="mb-3 text-lg font-semibold">My Availability</h2>
      <UButton label="Set Availability" @click="ui.openAvailabilityForm()" />
      <div v-if="myAvailabilities.length === 0" class="mt-3 text-sm text-gray-500">
        No availability set. Click above to add availability.
      </div>
      <ul v-else class="mt-3 space-y-1">
        <li v-for="avail in myAvailabilities" :key="avail.id" class="flex items-center justify-between rounded border p-2">
          <span>{{ formatAvailability(avail) }}</span>
          <UButton size="xs" color="error" label="Remove" @click="availStore.removeAvailability(avail.id)" />
        </li>
      </ul>
    </section>

    <section>
      <h2 class="mb-3 text-lg font-semibold">My Shifts</h2>
      <div v-if="myShifts.length === 0" class="text-sm text-gray-500">
        No shifts assigned.
      </div>
      <ul v-else class="space-y-1">
        <li v-for="shift in myShifts" :key="shift.id" class="flex items-center justify-between rounded border p-2">
          <span>{{ formatShift(shift) }}</span>
          <span class="rounded px-2 py-0.5 text-xs" :class="shift.status === 'assigned' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'">
            {{ shift.status }}
          </span>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useAvailabilityStore } from '~/stores/availability'
import { useShiftStore } from '~/stores/shift'
import { useUIStore } from '~/stores/ui'
import { formatDate, formatTime } from '~/utils/date'
import type { Availability, Shift } from '~/types'

const auth = useAuthStore()
const availStore = useAvailabilityStore()
const shiftStore = useShiftStore()
const ui = useUIStore()

const myAvailabilities = computed(() => {
  if (!auth.user) return []
  return availStore.getAvailabilityByEmployee(auth.user.id)
})

const myShifts = computed(() => {
  if (!auth.user) return []
  return shiftStore.getShiftsByEmployee(auth.user.id)
})

function formatAvailability(avail: Availability): string {
  const start = new Date(avail.start)
  const end = new Date(avail.end)
  return `${formatDate(start)} ${formatTime(start)} — ${formatTime(end)} (${avail.type})`
}

function formatShift(shift: Shift): string {
  const start = new Date(shift.start)
  const end = new Date(shift.end)
  return `${formatDate(start)} ${formatTime(start)} — ${formatTime(end)}`
}
</script>
