<template>
  <UModal v-model="open" title="Create Need">
    <template #body>
      <form @submit.prevent="submit" class="space-y-4">
        <USelect v-model="form.jobId" label="Job" :items="jobOptions" required />
        <UInput v-model="form.start" type="datetime-local" label="Start" required />
        <UInput v-model="form.end" type="datetime-local" label="End" required />
        <UInput v-model.number="form.count" type="number" label="Employees Needed" min="1" required />
        <USelect v-model="form.type" label="Type" :items="typeOptions" required />

        <div class="flex justify-end gap-2">
          <UButton label="Cancel" color="neutral" variant="ghost" @click="close" />
          <UButton type="submit" label="Create" />
        </div>
      </form>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useNeedStore } from '~/stores/need'
import { useJobStore } from '~/stores/job'
import { useUIStore } from '~/stores/ui'
import type { NeedType } from '~/types'

const needStore = useNeedStore()
const jobStore = useJobStore()
const ui = useUIStore()

const open = computed({
  get: () => ui.showNeedForm,
  set: (val: boolean) => val ? ui.openNeedForm() : ui.closeNeedForm(),
})

const jobOptions = computed(() => {
  if (!ui.selectedDepartmentId) return []
  return jobStore.getJobsByDepartment(ui.selectedDepartmentId).map(j => ({
    label: j.title,
    value: j.id,
  }))
})

const typeOptions = [
  { label: 'Exact Shift', value: 'exact' },
  { label: 'Span (Flexible)', value: 'span' },
]

const form = ref({
  jobId: '',
  start: '',
  end: '',
  count: 1,
  type: 'span' as NeedType,
})

function submit() {
  needStore.addNeed(form.value.jobId, form.value.start, form.value.end, form.value.count, form.value.type)
  form.value = { jobId: '', start: '', end: '', count: 1, type: 'span' }
  ui.closeNeedForm()
}

function close() {
  ui.closeNeedForm()
}
</script>
