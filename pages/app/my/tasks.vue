<template>
  <div>
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Meine Aufgaben</h1>
      <p class="text-gray-600 mt-1">{{ myTasks.length }} offene Aufgaben</p>
    </div>
    
    <!-- Filter Tabs -->
    <div class="flex flex-wrap gap-2 mb-6">
      <button 
        @click="activeFilter = 'all'"
        :class="['px-4 py-2 rounded-lg text-sm font-medium transition-colors', activeFilter === 'all' ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200']"
      >
        Alle ({{ myTasks.length }})
      </button>
      <button 
        @click="activeFilter = 'todo'"
        :class="['px-4 py-2 rounded-lg text-sm font-medium transition-colors', activeFilter === 'todo' ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200']"
      >
        Offen ({{ countByStatus('todo') }})
      </button>
      <button 
        @click="activeFilter = 'doing'"
        :class="['px-4 py-2 rounded-lg text-sm font-medium transition-colors', activeFilter === 'doing' ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200']"
      >
        In Arbeit ({{ countByStatus('doing') }})
      </button>
      <button 
        @click="activeFilter = 'overdue'"
        :class="['px-4 py-2 rounded-lg text-sm font-medium transition-colors', activeFilter === 'overdue' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200']"
      >
        Überfällig ({{ overdueTasks.length }})
      </button>
    </div>
    
    <!-- Task List -->
    <div v-if="filteredTasks.length === 0" class="text-center py-16 bg-white rounded-xl border border-gray-200">
      <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      </div>
      <h3 class="text-lg font-medium text-gray-900 mb-2">Keine Aufgaben</h3>
      <p class="text-gray-500">Sie haben aktuell keine zugewiesenen Aufgaben.</p>
    </div>
    
    <div v-else class="space-y-4">
      <div 
        v-for="task in filteredTasks" 
        :key="task.id"
        class="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow"
      >
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <div class="flex items-center space-x-3 mb-2">
              <span class="px-2 py-0.5 text-xs font-medium rounded" :class="statusClass(task.status)">
                {{ TASK_STATUS_LABELS[task.status] }}
              </span>
              <span class="px-2 py-0.5 text-xs font-medium rounded" :class="priorityClass(task.priority)">
                {{ PRIORITY_LABELS[task.priority] }}
              </span>
              <span v-if="isOverdue(task.dueDate) && task.status !== 'done'" class="px-2 py-0.5 text-xs font-medium rounded bg-red-100 text-red-800">
                Überfällig
              </span>
            </div>
            <h3 class="text-lg font-medium text-gray-900">{{ task.title }}</h3>
            <p v-if="task.description" class="text-sm text-gray-600 mt-1">{{ task.description }}</p>
            <div class="flex items-center space-x-4 mt-3 text-sm text-gray-500">
              <NuxtLink :to="`/app/projects/${task.projectId}`" class="hover:text-brand-600">
                {{ getProjectName(task.projectId) }}
              </NuxtLink>
              <span v-if="task.dueDate" :class="isOverdue(task.dueDate) && task.status !== 'done' ? 'text-red-600 font-medium' : ''">
                Fällig: {{ formatDate(task.dueDate) }}
              </span>
              <span v-if="task.estimatedHours">~{{ task.estimatedHours }}h geschätzt</span>
            </div>
          </div>
          <div class="flex items-center space-x-2 ml-4">
            <select 
              :value="task.status" 
              @change="updateTaskStatus(task.id, ($event.target as HTMLSelectElement).value)"
              class="text-sm border border-gray-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-brand-500"
            >
              <option v-for="(label, key) in TASK_STATUS_LABELS" :key="key" :value="key">{{ label }}</option>
            </select>
            <NuxtLink 
              :to="`/app/projects/${task.projectId}/board`"
              class="text-gray-400 hover:text-brand-600"
              title="Zum Board"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { TASK_STATUS_LABELS, PRIORITY_LABELS, type TaskStatus, type TaskPriority } from '~/types'

definePageMeta({ layout: 'app' })

const store = useCoreStore()
const activeFilter = ref<'all' | TaskStatus | 'overdue'>('all')

const myTasks = computed(() => {
  const currentEmployeeId = store.currentUser.id
  return store.tasks.filter(t => t.assigneeId === currentEmployeeId && t.status !== 'done')
})

const overdueTasks = computed(() => {
  return myTasks.value.filter(t => isOverdue(t.dueDate))
})

const filteredTasks = computed(() => {
  if (activeFilter.value === 'all') return myTasks.value
  if (activeFilter.value === 'overdue') return overdueTasks.value
  return myTasks.value.filter(t => t.status === activeFilter.value)
})

function countByStatus(status: TaskStatus): number {
  return myTasks.value.filter(t => t.status === status).length
}

function getProjectName(projectId: string): string {
  const project = store.getProjectById(projectId)
  return project?.name || '–'
}

function updateTaskStatus(taskId: string, newStatus: string) {
  store.updateTask(taskId, { status: newStatus as TaskStatus })
}

function statusClass(status: TaskStatus) {
  const classes: Record<TaskStatus, string> = {
    todo: 'bg-gray-100 text-gray-800',
    doing: 'bg-blue-100 text-blue-800',
    review: 'bg-purple-100 text-purple-800',
    blocked: 'bg-red-100 text-red-800',
    done: 'bg-green-100 text-green-800'
  }
  return classes[status]
}

function priorityClass(priority: TaskPriority) {
  const classes: Record<TaskPriority, string> = {
    low: 'bg-gray-100 text-gray-600',
    medium: 'bg-blue-100 text-blue-700',
    high: 'bg-orange-100 text-orange-700',
    critical: 'bg-red-100 text-red-700'
  }
  return classes[priority]
}

function isOverdue(dateStr?: string): boolean {
  if (!dateStr) return false
  return new Date(dateStr) < new Date(new Date().toDateString())
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
}
</script>
