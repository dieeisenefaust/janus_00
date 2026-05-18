<script setup lang="ts">
import { computed } from 'vue'
import type { Need } from '~/types'
import { useShiftStore } from '~/stores/shift'
import { useAuthStore } from '~/stores/auth'
import { useJobStore } from '~/stores/job'
import { useAssignmentStore } from '~/stores/assignment'
import { formatTime } from '~/utils/date'

const props = defineProps<{ need: Need }>()

const shiftStore = useShiftStore()
const auth = useAuthStore()
const jobStore = useJobStore()
const assignmentStore = useAssignmentStore()

const jobTitle = computed(() => {
  const job = jobStore.jobs.find(j => j.id === props.need.jobId)
  return job?.title || 'Unknown'
})

const timeLabel = computed(() => {
  const start = new Date(props.need.start)
  const end = new Date(props.need.end)
  return `${formatTime(start)} — ${formatTime(end)}`
})

const filledCount = computed(() => shiftStore.getShiftsByNeed(props.need.id).length)

const isFull = computed(() => filledCount.value >= props.need.count)

const filledColor = computed(() => isFull.value ? 'text-green-600' : 'text-blue-600')

function claimShift() {
  if (!auth.user) return

  const deptId = getDepartmentIdForJob(props.need.jobId)
  if (!deptId || !assignmentStore.isQualified(auth.user.id, deptId, props.need.jobId)) {
    alert('You are not qualified for this job')
    return
  }

  const success = shiftStore.addShift(
    props.need.id,
    props.need.jobId,
    auth.user.id,
    props.need.start,
    props.need.end,
    'assigned'
  )

  if (!success) {
    alert('This shift overlaps with an existing shift')
  }
}

function getDepartmentIdForJob(jobId: string): string | null {
  const job = jobStore.jobs.find(j => j.id === jobId)
  return job?.departmentId || null
}
</script>

<template>
  <div class="w-56 rounded-lg border border-blue-200 bg-blue-50 p-3">
    <div class="font-medium">{{ jobTitle }}</div>
    <div class="mt-1 text-sm text-gray-600">{{ timeLabel }}</div>
    <div class="mt-1 text-sm" :class="filledColor">
      {{ filledCount }} of {{ need.count }} filled
    </div>
    <UButton
      class="mt-2 w-full"
      size="sm"
      label="Claim Shift"
      :disabled="isFull"
      @click="claimShift"
    />
  </div>
</template>
