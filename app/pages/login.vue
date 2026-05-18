<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-50 px-4">
    <UCard class="w-full max-w-md">
      <template #header>
        <h1 class="text-2xl font-bold text-center">Sign In</h1>
      </template>

      <form @submit.prevent="handleLogin" class="space-y-4">
        <UInput
          v-model="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          required
        />

        <UInput
          v-model="password"
          label="Password"
          type="password"
          placeholder="••••••••"
          required
        />

        <div v-if="error" class="text-sm text-red-600">
          {{ error }}
        </div>

        <UButton type="submit" label="Sign In" block />
      </form>

      <template #footer>
        <div class="text-sm text-gray-500 space-y-1">
          <p class="font-medium">Demo Credentials:</p>
          <p>Manager: alice@example.com / manager123</p>
          <p>Employee: bob@example.com / employee123</p>
        </div>
      </template>
    </UCard>
  </div>
</template>

<script setup lang="ts">
const auth = useAuthStore()
const router = useRouter()

const email = ref('')
const password = ref('')
const error = ref('')

async function handleLogin() {
  error.value = ''
  const success = auth.login(email.value, password.value)
  if (success) {
    await router.push('/')
  } else {
    error.value = 'Invalid email or password'
  }
}
</script>
