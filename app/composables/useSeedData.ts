import { useDepartmentStore } from '~/stores/department'
import { useJobStore } from '~/stores/job'
import { useEmployeeStore } from '~/stores/employee'
import { useAssignmentStore } from '~/stores/assignment'
import { useSchedulePeriodStore } from '~/stores/schedulePeriod'
import { useNeedStore } from '~/stores/need'
import { useShiftStore } from '~/stores/shift'
import { useAvailabilityStore } from '~/stores/availability'

export function useSeedData() {
  const deptStore = useDepartmentStore()
  const jobStore = useJobStore()
  const employeeStore = useEmployeeStore()
  const assignmentStore = useAssignmentStore()
  const periodStore = useSchedulePeriodStore()
  const needStore = useNeedStore()
  const shiftStore = useShiftStore()
  const availStore = useAvailabilityStore()

  function seed() {
    if (deptStore.locations.length > 0) return

    deptStore.addLocation('Downtown Store')
    deptStore.addLocation('Uptown Store')

    const loc0 = deptStore.locations[0]!
    const loc1 = deptStore.locations[1]!

    deptStore.addDepartment('Front of House', loc0.id)
    deptStore.addDepartment('Back of House', loc0.id)
    deptStore.addDepartment('Retail', loc1.id)

    const dept0 = deptStore.departments[0]!
    const dept1 = deptStore.departments[1]!
    const dept2 = deptStore.departments[2]!

    jobStore.addJob('Cashier', dept0.id)
    jobStore.addJob('Host', dept0.id)
    jobStore.addJob('Cook', dept1.id)
    jobStore.addJob('Sales Associate', dept2.id)

    const job0 = jobStore.jobs[0]!
    const job1 = jobStore.jobs[1]!
    const job2 = jobStore.jobs[2]!

    employeeStore.addEmployee('Alice Manager', 'alice@example.com', 'manager')
    employeeStore.addEmployee('Bob Employee', 'bob@example.com', 'employee')
    employeeStore.addEmployee('Carol Employee', 'carol@example.com', 'employee')

    assignmentStore.addAssignment('emp-2', dept0.id, job0.id, [job1.id])
    assignmentStore.addAssignment('emp-3', dept0.id, job0.id, [])
    assignmentStore.addAssignment('emp-2', dept1.id, job2.id, [])

    periodStore.addPeriod(dept0.id, '2026-03-02', 4, 'weeks')
    periodStore.addPeriod(dept1.id, '2026-03-02', 2, 'weeks')
    periodStore.addPeriod(dept2.id, '2026-03-01', 1, 'months')

    const monday = '2026-03-02T09:00:00'
    const mondayEnd = '2026-03-02T17:00:00'
    const tuesday = '2026-03-03T09:00:00'
    const tuesdayEnd = '2026-03-03T17:00:00'

    needStore.addNeed(job0.id, monday, mondayEnd, 2, 'span')
    needStore.addNeed(job0.id, tuesday, tuesdayEnd, 2, 'span')
    needStore.addNeed(job2.id, monday, mondayEnd, 1, 'exact')

    const need0 = needStore.needs[0]!
    shiftStore.addShift(need0.id, job0.id, 'emp-2', monday, '2026-03-02T13:00:00', 'assigned')

    availStore.addAvailability('emp-2', monday, mondayEnd, 'available')
    availStore.addAvailability('emp-2', tuesday, tuesdayEnd, 'preferred')
  }

  return { seed }
}
