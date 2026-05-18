import { defineStore } from 'pinia'
import type { Role } from '~/types'

interface AuthUser {
  id: string
  name: string
  email: string
  role: Role
}

interface MockUser extends AuthUser {
  password: string
}

const mockUsers: MockUser[] = [
  { id: '1', name: 'Alice', email: 'alice@example.com', role: 'manager', password: 'manager123' },
  { id: '2', name: 'Bob', email: 'bob@example.com', role: 'employee', password: 'employee123' },
  { id: '3', name: 'Carol', email: 'carol@example.com', role: 'employee', password: 'employee123' },
]

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as AuthUser | null,
  }),
  getters: {
    isAuthenticated: (state) => state.user !== null,
    isManager: (state) => state.user?.role === 'manager',
    isEmployee: (state) => state.user?.role === 'employee',
  },
  actions: {
    login(email: string, password: string): boolean {
      const mockUser = mockUsers.find((u) => u.email === email && u.password === password)
      if (!mockUser) return false

      const { password: _, ...user } = mockUser
      this.user = user
      return true
    },
    logout() {
      this.user = null
    },
  },
  persist: true,
})
