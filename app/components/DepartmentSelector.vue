<template>
  <USelect
    v-model="selected"
    :items="departmentOptions"
    placeholder="Select department"
    class="w-full"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDepartmentStore } from '~/stores/department'
import { useUIStore } from '~/stores/ui'

const deptStore = useDepartmentStore()
const ui = useUIStore()

const departmentOptions = computed(() => {
  return deptStore.departments.map(d => ({
    label: d.name,
    value: d.id,
  }))
})

const selected = computed({
  get: () => ui.selectedDepartmentId ?? undefined,
  set: (val: string | undefined) => ui.setSelectedDepartment(val ?? null),
})
</script>
