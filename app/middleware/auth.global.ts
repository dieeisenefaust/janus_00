export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuthStore()

  // If not authenticated and not going to login, redirect to login
  if (!auth.isAuthenticated && to.path !== '/login') {
    return navigateTo('/login')
  }

  // If authenticated and going to login, redirect to home
  if (auth.isAuthenticated && to.path === '/login') {
    return navigateTo('/')
  }

  // Manager-only routes
  if (to.path.startsWith('/settings') && !auth.isManager) {
    return navigateTo('/')
  }

  // Employee-only routes
  if (to.path.startsWith('/profile') && !auth.isEmployee) {
    return navigateTo('/')
  }
})
