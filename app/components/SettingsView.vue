<template>
  <div class="space-y-6">
    <section>
      <h2 class="mb-3 text-lg font-semibold">Locations</h2>
      <div class="space-y-2">
        <div v-for="loc in deptStore.locations" :key="loc.id" class="flex items-center justify-between rounded border p-3">
          <span>{{ loc.name }}</span>
          <UButton size="sm" color="error" label="Delete" @click="deptStore.removeLocation(loc.id)" />
        </div>
      </div>
      <form @submit.prevent="addLocation" class="mt-2 flex gap-2">
        <UInput v-model="newLocation" placeholder="New location name" class="flex-1" />
        <UButton type="submit" label="Add" />
      </form>
    </section>

    <section>
      <h2 class="mb-3 text-lg font-semibold">Departments</h2>
      <div class="space-y-2">
        <div v-for="dept in deptStore.departments" :key="dept.id" class="flex items-center justify-between rounded border p-3">
          <span>{{ dept.name }}</span>
          <UButton size="sm" color="error" label="Delete" @click="deptStore.removeDepartment(dept.id)" />
        </div>
      </div>
      <form @submit.prevent="addDepartment" class="mt-2 flex gap-2">
        <UInput v-model="newDepartment" placeholder="New department name" class="flex-1" />
        <USelect v-model="newDepartmentLocation" :items="locationOptions" placeholder="Location" class="w-48" />
        <UButton type="submit" label="Add" />
      </form>
    </section>

    <section>
      <h2 class="mb-3 text-lg font-semibold">Jobs</h2>
      <div class="space-y-2">
        <div v-for="job in jobStore.jobs" :key="job.id" class="flex items-center justify-between rounded border p-3">
          <span>{{ job.title }} ({{ getDepartmentName(job.departmentId) }})</span>
          <UButton size="sm" color="error" label="Delete" @click="jobStore.removeJob(job.id)" />
        </div>
      </div>
      <form @submit.prevent="addJob" class="mt-2 flex gap-2">
        <UInput v-model="newJob" placeholder="New job title" class="flex-1" />
        <USelect v-model="newJobDepartment" :items="departmentOptions" placeholder="Department" class="w-48" />
        <UButton type="submit" label="Add" />
      </form>
    </section>

    <section>
      <h2 class="mb-3 text-lg font-semibold">Employees</h2>
      <div class="space-y-2">
        <div v-for="emp in employeeStore.employees" :key="emp.id" class="flex items-center justify-between rounded border p-3">
          <span>{{ emp.name }} ({{ emp.email }})</span>
          <UButton size="sm" color="error" label="Delete" @click="employeeStore.removeEmployee(emp.id)" />
        </div>
      </div>
      <form @submit.prevent="addEmployee" class="mt-2 flex gap-2">
        <UInput v-model="newEmployeeName" placeholder="Name" class="w-40" />
        <UInput v-model="newEmployeeEmail" placeholder="Email" class="w-40" />
        <USelect v-model="newEmployeeRole" :items="roleOptions" placeholder="Role" class="w-32" />
        <UButton type="submit" label="Add" />
      </form>
    </section>

    <section>
      <h2 class="mb-3 text-lg font-semibold">Schedule Periods</h2>
      <div class="space-y-2">
        <div v-for="period in periodStore.periods" :key="period.id" class="flex items-center justify-between rounded border p-3">
          <span>{{ getDepartmentName(period.departmentId) }}: {{ period.duration }} {{ period.unit }} from {{ period.anchorDate }}</span>
          <UButton size="sm" color="error" label="Delete" @click="periodStore.removePeriod(period.id)" />
        </div>
      </div>
      <form @submit.prevent="addPeriod" class="mt-2 flex gap-2">
        <USelect v-model="newPeriodDepartment" :items="departmentOptions" placeholder="Department" class="w-48" />
        <UInput v-model="newPeriodAnchor" type="date" class="w-40" />
        <UInput v-model.number="newPeriodDuration" type="number" placeholder="Duration" class="w-20" min="1" />
        <USelect v-model="newPeriodUnit" :items="unitOptions" placeholder="Unit" class="w-32" />
        <UButton type="submit" label="Add" />
      </form>
    </section>

    <section>
      <h2 class="mb-3 text-lg font-semibold">Employee Assignments</h2>
      <form @submit.prevent="addAssignment" class="flex flex-wrap gap-2">
        <USelect v-model="newAssignmentEmployee" :items="employeeOptions" placeholder="Employee" class="w-40" />
        <USelect v-model="newAssignmentDepartment" :items="departmentOptions" placeholder="Department" class="w-48" />
        <USelect v-model="newAssignmentPrimaryJob" :items="jobOptionsForDepartment" placeholder="Primary Job" class="w-40" />
        <UButton type="submit" label="Assign" />
      </form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useDepartmentStore } from '~/stores/department'
import { useJobStore } from '~/stores/job'
import { useEmployeeStore } from '~/stores/employee'
import { useAssignmentStore } from '~/stores/assignment'
import { useSchedulePeriodStore } from '~/stores/schedulePeriod'
import type { Role, ScheduleUnit } from '~/types'

const deptStore = useDepartmentStore()
const jobStore = useJobStore()
const employeeStore = useEmployeeStore()
const assignmentStore = useAssignmentStore()
const periodStore = useSchedulePeriodStore()

const newLocation = ref('')
const newDepartment = ref('')
const newDepartmentLocation = ref('')
const newJob = ref('')
const newJobDepartment = ref('')
const newEmployeeName = ref('')
const newEmployeeEmail = ref('')
const newEmployeeRole = ref('employee' as Role)
const newPeriodDepartment = ref('')
const newPeriodAnchor = ref('')
const newPeriodDuration = ref(1)
const newPeriodUnit = ref('weeks' as ScheduleUnit)
const newAssignmentEmployee = ref('')
const newAssignmentDepartment = ref('')
const newAssignmentPrimaryJob = ref('')

const locationOptions = computed(() => deptStore.locations.map(l => ({ label: l.name, value: l.id })))
const departmentOptions = computed(() => deptStore.departments.map(d => ({ label: d.name, value: d.id })))
const employeeOptions = computed(() => employeeStore.employees.map(e => ({ label: e.name, value: e.id })))
const unitOptions = [
  { label: 'Days', value: 'days' },
  { label: 'Weeks', value: 'weeks' },
  { label: 'Months', value: 'months' },
  { label: 'Quarters', value: 'quarters' },
]
const roleOptions = [
  { label: 'Manager', value: 'manager' },
  { label: 'Employee', value: 'employee' },
]

const jobOptionsForDepartment = computed(() => {
  if (!newAssignmentDepartment.value) return []
  return jobStore.getJobsByDepartment(newAssignmentDepartment.value).map(j => ({ label: j.title, value: j.id }))
})

function addLocation() {
  if (newLocation.value) {
    deptStore.addLocation(newLocation.value)
    newLocation.value = ''
  }
}

function addDepartment() {
  if (newDepartment.value && newDepartmentLocation.value) {
    deptStore.addDepartment(newDepartment.value, newDepartmentLocation.value)
    newDepartment.value = ''
  }
}

function addJob() {
  if (newJob.value && newJobDepartment.value) {
    jobStore.addJob(newJob.value, newJobDepartment.value)
    newJob.value = ''
  }
}

function addEmployee() {
  if (newEmployeeName.value && newEmployeeEmail.value) {
    employeeStore.addEmployee(newEmployeeName.value, newEmployeeEmail.value, newEmployeeRole.value)
    newEmployeeName.value = ''
    newEmployeeEmail.value = ''
  }
}

function addPeriod() {
  if (newPeriodDepartment.value && newPeriodAnchor.value) {
    periodStore.addPeriod(newPeriodDepartment.value, newPeriodAnchor.value, newPeriodDuration.value, newPeriodUnit.value)
    newPeriodAnchor.value = ''
  }
}

function addAssignment() {
  if (newAssignmentEmployee.value && newAssignmentDepartment.value && newAssignmentPrimaryJob.value) {
    assignmentStore.addAssignment(
      newAssignmentEmployee.value,
      newAssignmentDepartment.value,
      newAssignmentPrimaryJob.value,
      []
    )
    newAssignmentEmployee.value = ''
    newAssignmentDepartment.value = ''
    newAssignmentPrimaryJob.value = ''
  }
}

function getDepartmentName(departmentId: string): string {
  const dept = deptStore.departments.find(d => d.id === departmentId)
  return dept?.name || 'Unknown'
}
</script>
