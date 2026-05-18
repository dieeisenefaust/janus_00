<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useUIStore } from '~/stores/ui'
import { useNeedStore } from '~/stores/need'
import { useShiftStore } from '~/stores/shift'
import { useJobStore } from '~/stores/job'
import { formatDate } from '~/utils/date'

const auth = useAuthStore()
const ui = useUIStore()
const needStore = useNeedStore()
const shiftStore = useShiftStore()
const jobStore = useJobStore()

const weekLabel = computed(() => {
  const startStr = ui.selectedWeekStart
  if (!startStr) return ''
  const start = new Date(startStr)
  const end = new Date(start)
  end.setDate(end.getDate() + 6)
  return `${formatDate(start)} — ${formatDate(end)}`
})

const openNeeds = computed(() => {
  if (!ui.selectedDepartmentId) return []
  const deptJobs = jobStore.getJobsByDepartment(ui.selectedDepartmentId)
  const jobIds = deptJobs.map(j => j.id)
  return needStore.needs.filter(n => {
    if (!jobIds.includes(n.jobId)) return false
    if (n.type !== 'span') return false
    const filled = shiftStore.getShiftsByNeed(n.id).length
    return filled < n.count
  })
})

function handleLogout() {
  auth.logout()
  navigateTo('/login')
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <header class="border-b bg-white px-4 py-3">
      <div class="mx-auto flex max-w-7xl items-center justify-between">
        <div class="flex items-center gap-4">
          <h1 class="text-lg font-semibold">Schedule</h1>
          <DepartmentSelector class="w-48" />
        </div>

        <div class="flex items-center gap-2">
          <UButton variant="ghost" icon="i-lucide-chevron-left" @click="ui.navigateWeek(-1)" />
          <span class="text-sm font-medium">{{ weekLabel }}</span>
          <UButton variant="ghost" icon="i-lucide-chevron-right" @click="ui.navigateWeek(1)" />
        </div>

        <div class="flex items-center gap-2">
          <UButton v-if="auth.isManager" label="+ Need" @click="ui.openNeedForm()" />
          <UButton v-if="auth.isEmployee" label="Set Availability" @click="ui.openAvailabilityForm()" />
          <UButton variant="ghost" label="Logout" @click="handleLogout" />
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-7xl p-4">
      <ScheduleGrid />

      <div v-if="auth.isEmployee" class="mt-6">
        <h2 class="mb-3 text-lg font-semibold">Open Needs</h2>
        <div class="flex flex-wrap gap-3">
          <NeedCard v-for="need in openNeeds" :key="need.id" :need="need" />
        </div>
      </div>
    </main>

    <NeedForm />
    <AvailabilityForm />
  </div>
</template>
