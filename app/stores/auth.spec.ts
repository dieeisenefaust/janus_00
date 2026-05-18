import { createPinia, setActivePinia } from 'pinia'
import { useAuthStore } from './auth'

describe('auth store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  test('starts with no user and not authenticated', () => {
    const store = useAuthStore()

    expect(store.user).toBeNull()
    expect(store.isAuthenticated).toBe(false)
  })

  test('logs in and sets user', () => {
    const store = useAuthStore()

    const result = store.login('alice@example.com', 'manager123')

    expect(result).toBe(true)
    expect(store.user).not.toBeNull()
    expect(store.user?.email).toBe('alice@example.com')
    expect(store.user?.name).toBe('Alice')
    expect(store.isAuthenticated).toBe(true)
  })

  test('logs out and clears user', () => {
    const store = useAuthStore()
    store.login('alice@example.com', 'manager123')
    expect(store.user).not.toBeNull()

    store.logout()

    expect(store.user).toBeNull()
    expect(store.isAuthenticated).toBe(false)
  })

  test('returns false for invalid credentials', () => {
    const store = useAuthStore()

    const result = store.login('wrong@example.com', 'wrongpassword')

    expect(result).toBe(false)
    expect(store.user).toBeNull()
  })

  test('checks isManager and isEmployee', () => {
    const managerStore = useAuthStore()
    managerStore.login('alice@example.com', 'manager123')

    expect(managerStore.isManager).toBe(true)
    expect(managerStore.isEmployee).toBe(false)

    setActivePinia(createPinia())
    const employeeStore = useAuthStore()
    employeeStore.login('bob@example.com', 'employee123')

    expect(employeeStore.isManager).toBe(false)
    expect(employeeStore.isEmployee).toBe(true)
  })
})
