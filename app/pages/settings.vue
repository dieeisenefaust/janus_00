<template>
  <div class="min-h-screen bg-gray-50">
    <header class="border-b bg-white px-4 py-3">
      <div class="mx-auto flex max-w-7xl items-center justify-between">
        <h1 class="text-lg font-semibold">Settings</h1>
        <NuxtLink to="/">
          <UButton label="Back to Schedule" variant="ghost" />
        </NuxtLink>
      </div>
    </header>
    <main class="mx-auto max-w-7xl p-4">
      <SettingsView />
    </main>
  </div>
</template>

<script setup lang="ts">
// Auth middleware is global and handles role-based redirects
</script>
