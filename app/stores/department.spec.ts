// app/stores/department.spec.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useDepartmentStore } from './department'

describe('department store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts empty', () => {
    const store = useDepartmentStore()
    expect(store.departments).toEqual([])
    expect(store.locations).toEqual([])
  })

  it('adds a location', () => {
    const store = useDepartmentStore()
    store.addLocation('Downtown Store')
    expect(store.locations).toHaveLength(1)
    expect(store.locations[0].name).toBe('Downtown Store')
  })

  it('adds a department', () => {
    const store = useDepartmentStore()
    store.addLocation('Downtown Store')
    const locationId = store.locations[0].id
    store.addDepartment('Front Desk', locationId)
    expect(store.departments).toHaveLength(1)
    expect(store.departments[0].name).toBe('Front Desk')
    expect(store.departments[0].locationId).toBe(locationId)
  })

  it('gets departments by location', () => {
    const store = useDepartmentStore()
    store.addLocation('Loc A')
    store.addLocation('Loc B')
    store.addDepartment('Dept A1', store.locations[0].id)
    store.addDepartment('Dept A2', store.locations[0].id)
    store.addDepartment('Dept B1', store.locations[1].id)
    const locADepts = store.getDepartmentsByLocation(store.locations[0].id)
    expect(locADepts).toHaveLength(2)
  })

  it('generates unique UUID-format IDs', () => {
    const store = useDepartmentStore()
    store.addLocation('Location 1')
    store.addLocation('Location 2')
    store.addDepartment('Dept 1', store.locations[0].id)
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
    expect(store.locations[0].id).toMatch(uuidRegex)
    expect(store.locations[1].id).toMatch(uuidRegex)
    expect(store.departments[0].id).toMatch(uuidRegex)
    expect(store.locations[0].id).not.toBe(store.locations[1].id)
  })

  it('removes a location', () => {
    const store = useDepartmentStore()
    store.addLocation('Location 1')
    store.addLocation('Location 2')
    const idToRemove = store.locations[0].id
    store.removeLocation(idToRemove)
    expect(store.locations).toHaveLength(1)
    expect(store.locations[0].id).toBe(store.locations[0].id)
    expect(store.locations.find(l => l.id === idToRemove)).toBeUndefined()
  })

  it('removes associated departments when removing a location', () => {
    const store = useDepartmentStore()
    store.addLocation('Location 1')
    store.addLocation('Location 2')
    store.addDepartment('Dept A', store.locations[0].id)
    store.addDepartment('Dept B', store.locations[0].id)
    store.addDepartment('Dept C', store.locations[1].id)
    store.removeLocation(store.locations[0].id)
    expect(store.departments).toHaveLength(1)
    expect(store.departments[0].name).toBe('Dept C')
  })

  it('removes a department', () => {
    const store = useDepartmentStore()
    store.addLocation('Location 1')
    store.addDepartment('Dept A', store.locations[0].id)
    store.addDepartment('Dept B', store.locations[0].id)
    const idToRemove = store.departments[0].id
    store.removeDepartment(idToRemove)
    expect(store.departments).toHaveLength(1)
    expect(store.departments.find(d => d.id === idToRemove)).toBeUndefined()
    expect(store.departments[0].name).toBe('Dept B')
  })
})
