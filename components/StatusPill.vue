<template>
  <span 
    :class="[
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
      colorClasses
    ]"
  >
    <span v-if="showDot" :class="['w-1.5 h-1.5 rounded-full mr-1.5', dotClasses]" />
    <slot>{{ label }}</slot>
  </span>
</template>

<script setup lang="ts">
import type { ProjectStatus, TaskStatus } from '~/types'

interface Props {
  status?: ProjectStatus | TaskStatus | 'info' | 'warning' | 'success' | 'error'
  label?: string
  showDot?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  status: 'info',
  showDot: true
})

const colorClasses = computed(() => {
  switch (props.status) {
    case 'green':
    case 'done':
    case 'success':
      return 'bg-green-100 text-green-800'
    case 'yellow':
    case 'doing':
    case 'warning':
      return 'bg-yellow-100 text-yellow-800'
    case 'red':
    case 'blocked':
    case 'error':
      return 'bg-red-100 text-red-800'
    case 'todo':
      return 'bg-gray-100 text-gray-800'
    default:
      return 'bg-blue-100 text-blue-800'
  }
})

const dotClasses = computed(() => {
  switch (props.status) {
    case 'green':
    case 'done':
    case 'success':
      return 'bg-green-500'
    case 'yellow':
    case 'doing':
    case 'warning':
      return 'bg-yellow-500'
    case 'red':
    case 'blocked':
    case 'error':
      return 'bg-red-500'
    case 'todo':
      return 'bg-gray-500'
    default:
      return 'bg-blue-500'
  }
})
</script>
