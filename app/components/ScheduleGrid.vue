<script setup lang="ts">
import { computed, toRef } from 'vue'
import { useWeekGrid } from '~/composables/useWeekGrid'
import { useNeedStore } from '~/stores/need'
import { useShiftStore } from '~/stores/shift'
import { useAvailabilityStore } from '~/stores/availability'
import { useJobStore } from '~/stores/job'
import { useUIStore } from '~/stores/ui'
import { useEmployeeStore } from '~/stores/employee'

const ui = useUIStore()
const needStore = useNeedStore()
const shiftStore = useShiftStore()
const availStore = useAvailabilityStore()
const jobStore = useJobStore()
const employeeStore = useEmployeeStore()

const weekStart = computed(() => ui.selectedWeekStart)

const needs = computed(() => {
  if (!ui.selectedDepartmentId) return []
  const deptJobs = jobStore.getJobsByDepartment(ui.selectedDepartmentId)
  const jobIds = deptJobs.map(j => j.id)
  return needStore.needs.filter(n => jobIds.includes(n.jobId))
})

const shifts = computed(() => {
  if (!ui.selectedDepartmentId) return []
  const deptJobs = jobStore.getJobsByDepartment(ui.selectedDepartmentId)
  const jobIds = deptJobs.map(j => j.id)
  return shiftStore.shifts.filter(s => jobIds.includes(s.jobId))
})

const availabilities = computed(() => {
  if (!ui.selectedDepartmentId) return []
  return availStore.availabilities
})

const jobs = computed(() => {
  if (!ui.selectedDepartmentId) return []
  return jobStore.getJobsByDepartment(ui.selectedDepartmentId)
})

const { weekDays, hours, grid } = useWeekGrid(toRef(ui, 'selectedWeekStart'), needs, shifts, availabilities, jobs)

function getDayCells(hour: number) {
  return grid.value.map(dayCells => dayCells.find(c => c.hour === hour)).filter(Boolean)
}

function formatHour(hour: number): string {
  const suffix = hour >= 12 ? 'pm' : 'am'
  const h = hour > 12 ? hour - 12 : hour
  return `${h}${suffix}`
}

function getEmployeeName(employeeId: string): string {
  const emp = employeeStore.employees.find(e => e.id === employeeId)
  return emp?.name || 'Unknown'
}
</script>

<template>
  <div class="schedule-grid overflow-auto">
    <table class="w-full border-collapse">
      <thead>
        <tr>
          <th class="w-16 border p-2 text-sm font-medium text-gray-500"></th>
          <th v-for="day in weekDays" :key="day.toISOString()" class="border p-2 text-center text-sm font-medium">
            <div>{{ day.toLocaleDateString('en-US', { weekday: 'short' }) }}</div>
            <div class="text-gray-500">{{ day.getDate() }}</div>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="hour in hours" :key="hour">
          <td class="border p-2 text-right text-sm text-gray-500">
            {{ formatHour(hour) }}
          </td>
          <td v-for="(cell, idx) in getDayCells(hour)" :key="idx" class="border p-1 min-h-[60px] align-top">
            <template v-if="cell">
              <div v-for="shift in cell.shifts" :key="shift.id" class="mb-1 rounded bg-blue-100 p-1 text-xs">
                {{ getEmployeeName(shift.employeeId) }}
              </div>
              <div v-for="need in cell.needs" :key="need.id" class="mb-1 rounded bg-amber-100 p-1 text-xs">
                Need: {{ need.count }}
              </div>
            </template>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
