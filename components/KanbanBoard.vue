<template>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
    <div 
      v-for="column in columns" 
      :key="column.status"
      class="bg-gray-50 rounded-lg p-4"
    >
      <div class="flex items-center justify-between mb-3">
        <h3 class="font-medium text-gray-900 flex items-center">
          <span :class="['w-2 h-2 rounded-full mr-2', statusDotColor(column.status)]" />
          {{ column.label }}
        </h3>
        <span class="text-sm text-gray-500">{{ getTasksByStatus(column.status).length }}</span>
      </div>
      
      <div class="space-y-2 min-h-[200px]">
        <div
          v-for="task in getTasksByStatus(column.status)"
          :key="task.id"
          class="bg-white p-3 rounded-lg border border-gray-200 shadow-sm"
        >
          <p class="text-sm font-medium text-gray-900 mb-2">{{ task.title }}</p>
          <div class="flex items-center justify-between text-xs text-gray-500">
            <span>{{ task.owner }}</span>
            <span>{{ formatDate(task.dueDate) }}</span>
          </div>
          
          <div class="mt-3 pt-2 border-t border-gray-100 flex justify-end space-x-1">
            <button
              v-if="canMoveLeft(column.status)"
              class="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
              title="Nach links verschieben"
              @click="moveLeft(task)"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              v-if="canMoveRight(column.status)"
              class="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
              title="Nach rechts verschieben"
              @click="moveRight(task)"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
        
        <div 
          v-if="getTasksByStatus(column.status).length === 0"
          class="text-center py-8 text-sm text-gray-400"
        >
          Keine Aufgaben
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Task, TaskStatus } from '~/types'

const props = defineProps<{
  tasks: Task[]
}>()

const emit = defineEmits<{
  move: [taskId: string, newStatus: TaskStatus]
}>()

const columns = [
  { status: 'todo' as TaskStatus, label: 'Zu erledigen' },
  { status: 'doing' as TaskStatus, label: 'In Arbeit' },
  { status: 'blocked' as TaskStatus, label: 'Blockiert' },
  { status: 'done' as TaskStatus, label: 'Erledigt' }
]

const statusOrder: TaskStatus[] = ['todo', 'doing', 'blocked', 'done']

function getTasksByStatus(status: TaskStatus) {
  return props.tasks.filter(t => t.status === status)
}

function statusDotColor(status: TaskStatus): string {
  switch (status) {
    case 'todo': return 'bg-gray-400'
    case 'doing': return 'bg-yellow-400'
    case 'blocked': return 'bg-red-400'
    case 'done': return 'bg-green-400'
    default: return 'bg-gray-400'
  }
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })
}

function canMoveLeft(status: TaskStatus): boolean {
  return statusOrder.indexOf(status) > 0
}

function canMoveRight(status: TaskStatus): boolean {
  return statusOrder.indexOf(status) < statusOrder.length - 1
}

function moveLeft(task: Task) {
  const currentIndex = statusOrder.indexOf(task.status)
  if (currentIndex > 0) {
    emit('move', task.id, statusOrder[currentIndex - 1])
  }
}

function moveRight(task: Task) {
  const currentIndex = statusOrder.indexOf(task.status)
  if (currentIndex < statusOrder.length - 1) {
    emit('move', task.id, statusOrder[currentIndex + 1])
  }
}
</script>
