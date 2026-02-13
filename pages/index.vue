<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50">
    <div class="text-center">
      <p class="text-gray-600 mb-4">Redirecting…</p>
      <NuxtLink to="/app" class="text-brand-600 hover:text-brand-700 underline">
        Zur App →
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'default'
})

// Redirect to /app on mount
onMounted(() => {
  navigateTo('/app')
})
</script>
