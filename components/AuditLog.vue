<template>
  <div class="space-y-2">
    <div 
      v-for="item in items" 
      :key="item.id"
      class="flex items-start space-x-3 py-2 border-b border-gray-100 last:border-0"
    >
      <div class="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
        <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <div class="flex-1 min-w-0">
        <p class="text-sm text-gray-900">{{ item.action }}</p>
        <div class="flex items-center mt-1 text-xs text-gray-500">
          <span>{{ item.user }}</span>
          <span class="mx-1">•</span>
          <span>{{ formatDateTime(item.at) }}</span>
        </div>
      </div>
    </div>
    
    <div v-if="items.length === 0" class="text-center py-4 text-sm text-gray-500">
      Keine Einträge vorhanden
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AuditItem } from '~/types'

defineProps<{
  items: AuditItem[]
}>()

function formatDateTime(isoString: string): string {
  const date = new Date(isoString)
  return date.toLocaleDateString('de-DE', { 
    day: '2-digit', 
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>
