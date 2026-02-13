<template>
  <div v-if="project">
    <!-- Header -->
    <div class="flex items-center space-x-4 mb-6">
      <NuxtLink to="/app/projects" class="text-gray-400 hover:text-gray-600">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </NuxtLink>
      <div>
        <h1 class="text-2xl font-bold text-gray-900">{{ project.name }}</h1>
        <p class="text-gray-500">Kanban Board</p>
      </div>
    </div>
    
    <!-- Sub-Navigation -->
    <div class="flex space-x-1 border-b border-gray-200 mb-6 overflow-x-auto">
      <NuxtLink :to="`/app/projects/${projectId}`" class="px-4 py-2 border-b-2 border-transparent text-gray-500 hover:text-gray-700 text-sm">Überblick</NuxtLink>
      <NuxtLink :to="`/app/projects/${projectId}/board`" class="px-4 py-2 border-b-2 border-brand-600 text-brand-600 font-medium text-sm">Kanban Board</NuxtLink>
      <NuxtLink :to="`/app/projects/${projectId}/timesheets`" class="px-4 py-2 border-b-2 border-transparent text-gray-500 hover:text-gray-700 text-sm">Zeiterfassung</NuxtLink>
      <NuxtLink :to="`/app/projects/${projectId}/reports`" class="px-4 py-2 border-b-2 border-transparent text-gray-500 hover:text-gray-700 text-sm">Berichte</NuxtLink>
    </div>
    
    <!-- Workflow Settings -->
    <div class="mb-6 flex items-center justify-between">
      <form @submit.prevent="quickAddTask" class="flex flex-wrap gap-2 flex-1">
        <input v-model="quickTaskTitle" type="text" placeholder="Neue Aufgabe..." class="flex-1 min-w-[200px] px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500" />
        <select v-model="quickTaskAssigneeId" class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500">
          <option value="">– Zuweisen –</option>
          <option v-for="member in projectMembers" :key="member.employeeId" :value="member.employeeId">
            {{ store.getEmployeeFullName(member.employeeId) }}
          </option>
        </select>
        <select v-model="quickTaskPriority" class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500">
          <option value="low">Niedrig</option>
          <option value="medium">Mittel</option>
          <option value="high">Hoch</option>
          <option value="critical">Kritisch</option>
        </select>
        <button type="submit" :disabled="!quickTaskTitle.trim()" class="px-6 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 disabled:opacity-50">Hinzufügen</button>
      </form>
      <button @click="showAddColumnModal = true" class="ml-4 px-4 py-2 border-2 border-dashed border-gray-300 text-gray-500 rounded-lg hover:border-brand-400 hover:text-brand-600 transition-colors flex items-center gap-2">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
        Spalte
      </button>
    </div>
    
    <!-- Kanban Columns with Drag & Drop -->
    <div class="flex gap-4 overflow-x-auto pb-4" :style="{ minWidth: (columns.length * 280 + 100) + 'px' }">
      <div 
        v-for="(column, columnIndex) in columns" 
        :key="column.id"
        draggable="true"
        @dragstart="onColumnDragStart($event, column, columnIndex)"
        @dragend="onColumnDragEnd"
        @dragover.prevent="onColumnDragOver($event, columnIndex)"
        @drop="onColumnDrop($event, columnIndex)"
        class="bg-gray-100 rounded-xl p-4 min-h-[400px] w-[280px] flex-shrink-0 transition-all group/column"
        :class="{ 
          'ring-2 ring-brand-400 bg-brand-50': dragOverColumn === column.status && !draggedColumn,
          'opacity-50 scale-95': draggedColumn?.id === column.id,
          'border-l-4 border-brand-500': dragOverColumnIndex === columnIndex && draggedColumn
        }"
      >
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center gap-2 flex-1 cursor-grab active:cursor-grabbing">
            <svg class="w-4 h-4 text-gray-400 opacity-0 group-hover/column:opacity-100 transition-opacity" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm0 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm0 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm8-12a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm0 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm0 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0z"/>
            </svg>
            <span class="w-3 h-3 rounded-full" :class="getColumnColorClass(column.color)"></span>
            <h3 class="font-semibold text-sm uppercase tracking-wide text-gray-700">{{ column.label }}</h3>
          </div>
          <div class="flex items-center gap-1">
            <span class="text-xs text-gray-500 bg-white px-2 py-1 rounded-full">{{ getTasksByStatus(column.status).length }}</span>
            <button @click.stop="openEditColumnModal(column)" class="p-1 text-gray-400 hover:text-brand-600 opacity-0 group-hover/column:opacity-100 transition-opacity">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
            </button>
            <button v-if="columns.length > 1" @click.stop="confirmDeleteColumn(column)" class="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover/column:opacity-100 transition-opacity">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
          </div>
        </div>
        
        <div 
          class="space-y-3 min-h-[300px]"
          @dragover.prevent.stop="onDragOver(column.status)"
          @dragleave.stop="onDragLeave"
          @drop.stop="onDrop(column.status)"
        >
          <div 
            v-for="task in getTasksByStatus(column.status)" 
            :key="task.id"
            draggable="true"
            @dragstart.stop="onDragStart($event, task)"
            @dragend="onDragEnd"
            @click="openEditModal(task)"
            class="bg-white rounded-lg p-4 border border-gray-200 shadow-sm hover:shadow-md hover:border-brand-300 transition-all cursor-grab active:cursor-grabbing group"
            :class="{ 'opacity-50 scale-95': draggedTask?.id === task.id }"
          >
            <!-- Priority Badge -->
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs px-2 py-0.5 rounded-full font-medium" :class="priorityClass(task.priority)">
                {{ priorityLabel(task.priority) }}
              </span>
              <span v-if="task.estimatedHours" class="text-xs text-gray-400">~{{ task.estimatedHours }}h</span>
            </div>
            
            <p class="font-medium text-gray-900 text-sm mb-2 group-hover:text-brand-600">{{ task.title }}</p>
            
            <div class="flex items-center justify-between text-xs text-gray-500 mb-3">
              <span>{{ getAssigneeName(task.assigneeId) }}</span>
              <span :class="isOverdue(task.dueDate) && task.status !== 'done' ? 'text-red-600 font-medium' : ''">
                {{ formatDate(task.dueDate) }}
              </span>
            </div>
          </div>
          
          <div v-if="getTasksByStatus(column.status).length === 0" class="text-center py-8 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-lg">
            Hierher ziehen
          </div>
        </div>
      </div>
      
      <!-- Add Column Placeholder -->
      <div 
        @click="showAddColumnModal = true"
        class="bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl p-4 min-h-[400px] w-[280px] flex-shrink-0 flex items-center justify-center cursor-pointer hover:border-brand-400 hover:bg-brand-50 transition-colors group"
      >
        <div class="text-center">
          <svg class="w-10 h-10 mx-auto text-gray-300 group-hover:text-brand-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
          <p class="text-sm text-gray-400 mt-2 group-hover:text-brand-600">Neue Spalte</p>
        </div>
      </div>
    </div>
    
    <!-- Edit Modal -->
    <div v-if="editingTask" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" @click.self="closeEditModal">
      <div class="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div class="p-6 border-b border-gray-200">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-gray-900">Aufgabe bearbeiten</h2>
            <button @click="closeEditModal" class="text-gray-400 hover:text-gray-600">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        
        <form @submit.prevent="saveTask" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Titel</label>
            <input v-model="editForm.title" type="text" required class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500" />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Beschreibung</label>
            <textarea v-model="editForm.description" rows="3" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500" placeholder="Optionale Beschreibung..."></textarea>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Zuständig</label>
              <select v-model="editForm.assigneeId" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500">
                <option value="">– Nicht zugewiesen –</option>
                <option v-for="member in projectMembers" :key="member.employeeId" :value="member.employeeId">
                  {{ store.getEmployeeFullName(member.employeeId) }}
                </option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Fälligkeitsdatum</label>
              <input v-model="editForm.dueDate" type="date" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500" />
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select v-model="editForm.status" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500">
                <option v-for="col in columns" :key="col.status" :value="col.status">{{ col.label }}</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Priorität</label>
              <select v-model="editForm.priority" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500">
                <option value="low">Niedrig</option>
                <option value="medium">Mittel</option>
                <option value="high">Hoch</option>
                <option value="critical">Kritisch</option>
              </select>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Geschätzte Stunden</label>
            <input v-model.number="editForm.estimatedHours" type="number" min="0" step="0.5" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500" placeholder="z.B. 4" />
          </div>
          
          <div class="flex gap-2 pt-4">
            <button type="button" @click="closeEditModal" class="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">Abbrechen</button>
            <button type="submit" class="flex-1 py-2 px-4 bg-brand-600 text-white rounded-lg hover:bg-brand-700">Speichern</button>
          </div>
        </form>
      </div>
    </div>
    
    <!-- Add Column Modal -->
    <div v-if="showAddColumnModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" @click.self="showAddColumnModal = false">
      <div class="bg-white rounded-2xl w-full max-w-md">
        <div class="p-6 border-b border-gray-200">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-gray-900">Neue Workflow-Spalte</h2>
            <button @click="showAddColumnModal = false" class="text-gray-400 hover:text-gray-600">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        
        <form @submit.prevent="addColumn" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Spaltenname</label>
            <input v-model="newColumnLabel" type="text" required placeholder="z.B. Review, QA, Testing..." class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500" />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Farbe</label>
            <div class="flex gap-2 flex-wrap">
              <button 
                v-for="color in availableColors" 
                :key="color.value"
                type="button"
                @click="newColumnColor = color.value"
                class="w-8 h-8 rounded-full border-2 transition-all"
                :class="[
                  color.bg,
                  newColumnColor === color.value ? 'border-gray-800 scale-110' : 'border-transparent hover:scale-105'
                ]"
              ></button>
            </div>
          </div>
          
          <div class="flex gap-2 pt-4">
            <button type="button" @click="showAddColumnModal = false" class="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">Abbrechen</button>
            <button type="submit" :disabled="!newColumnLabel.trim()" class="flex-1 py-2 px-4 bg-brand-600 text-white rounded-lg hover:bg-brand-700 disabled:opacity-50">Hinzufügen</button>
          </div>
        </form>
      </div>
    </div>
    
    <!-- Delete Column Confirmation -->
    <div v-if="columnToDelete" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" @click.self="columnToDelete = null">
      <div class="bg-white rounded-2xl w-full max-w-md p-6">
        <div class="text-center">
          <div class="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2">Spalte löschen?</h3>
          <p class="text-gray-600 mb-6">Die Spalte "{{ columnToDelete.label }}" wird gelöscht. Alle {{ getTasksByStatus(columnToDelete.status).length }} Aufgaben werden in die erste Spalte verschoben.</p>
          <div class="flex gap-2">
            <button @click="columnToDelete = null" class="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">Abbrechen</button>
            <button @click="deleteColumn" class="flex-1 py-2 px-4 bg-red-600 text-white rounded-lg hover:bg-red-700">Löschen</button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Edit Column Modal -->
    <div v-if="editingColumn" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" @click.self="editingColumn = null">
      <div class="bg-white rounded-2xl w-full max-w-md">
        <div class="p-6 border-b border-gray-200">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-gray-900">Spalte bearbeiten</h2>
            <button @click="editingColumn = null" class="text-gray-400 hover:text-gray-600">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        
        <form @submit.prevent="saveColumn" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Spaltenname</label>
            <input v-model="editColumnForm.label" type="text" required class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500" />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Farbe</label>
            <div class="flex gap-2 flex-wrap">
              <button 
                v-for="color in availableColors" 
                :key="color.value"
                type="button"
                @click="editColumnForm.color = color.value"
                class="w-8 h-8 rounded-full border-2 transition-all"
                :class="[
                  color.bg,
                  editColumnForm.color === color.value ? 'border-gray-800 scale-110' : 'border-transparent hover:scale-105'
                ]"
              ></button>
            </div>
          </div>
          
          <div class="flex gap-2 pt-4">
            <button type="button" @click="editingColumn = null" class="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">Abbrechen</button>
            <button type="submit" :disabled="!editColumnForm.label.trim()" class="flex-1 py-2 px-4 bg-brand-600 text-white rounded-lg hover:bg-brand-700 disabled:opacity-50">Speichern</button>
          </div>
        </form>
      </div>
    </div>
  </div>
  <div v-else class="text-center py-16">
    <h2 class="text-xl text-gray-600">Projekt nicht gefunden</h2>
    <NuxtLink to="/app/projects" class="text-brand-600 hover:text-brand-700 mt-4 inline-block">← Zurück zur Übersicht</NuxtLink>
  </div>
</template>

<script setup lang="ts">
import type { Task, TaskPriority, WorkflowColumn, TaskStatus } from '~/types'

definePageMeta({ layout: 'app' })

const route = useRoute()
const store = useCoreStore()

const projectId = computed(() => route.params.id as string)
const project = computed(() => store.getProjectById(projectId.value))
const tasks = computed(() => store.getTasksByProject(projectId.value))
const columns = computed(() => store.sortedWorkflowColumns)
const projectMembers = computed(() => store.getProjectMembersByProject(projectId.value))

function getTasksByStatus(status: string) {
  return tasks.value
    .filter((t: Task) => t.status === status)
    .sort((a: Task, b: Task) => {
      const priorityOrder: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 }
      return (priorityOrder[a.priority] ?? 4) - (priorityOrder[b.priority] ?? 4)
    })
}

function getAssigneeName(assigneeId?: string): string {
  if (!assigneeId) return '–'
  return store.getEmployeeFullName(assigneeId)
}

// Quick Add
const quickTaskTitle = ref('')
const quickTaskAssigneeId = ref('')
const quickTaskPriority = ref<TaskPriority>('medium')

function quickAddTask() {
  if (!quickTaskTitle.value.trim()) return
  const firstColumn = columns.value[0]
  store.createTask({
    projectId: projectId.value,
    title: quickTaskTitle.value,
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    assigneeId: quickTaskAssigneeId.value || undefined,
    status: (firstColumn?.status || 'todo') as TaskStatus,
    priority: quickTaskPriority.value
  })
  quickTaskTitle.value = ''
  quickTaskPriority.value = 'medium'
}

// Drag & Drop
const draggedTask = ref<Task | null>(null)
const dragOverColumn = ref<string | null>(null)

function onDragStart(event: DragEvent, task: Task) {
  draggedTask.value = task
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', task.id)
  }
}

function onDragEnd() {
  draggedTask.value = null
  dragOverColumn.value = null
}

function onDragOver(status: string) {
  dragOverColumn.value = status
}

function onDragLeave() {
  dragOverColumn.value = null
}

function onDrop(newStatus: string) {
  if (draggedTask.value && draggedTask.value.status !== newStatus) {
    store.moveTask(draggedTask.value.id, newStatus)
  }
  draggedTask.value = null
  dragOverColumn.value = null
}

// Column Management
const showAddColumnModal = ref(false)
const newColumnLabel = ref('')
const newColumnColor = ref('blue')
const columnToDelete = ref<WorkflowColumn | null>(null)
const editingColumn = ref<WorkflowColumn | null>(null)
const editColumnForm = ref({ label: '', color: 'blue' })

// Column Drag & Drop
const draggedColumn = ref<WorkflowColumn | null>(null)
const draggedColumnIndex = ref<number>(-1)
const dragOverColumnIndex = ref<number | null>(null)

function onColumnDragStart(event: DragEvent, column: WorkflowColumn, index: number) {
  if (draggedTask.value) return
  draggedColumn.value = column
  draggedColumnIndex.value = index
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('column-id', column.id)
  }
}

function onColumnDragEnd() {
  draggedColumn.value = null
  draggedColumnIndex.value = -1
  dragOverColumnIndex.value = null
}

function onColumnDragOver(event: DragEvent, targetIndex: number) {
  if (!draggedColumn.value) return
  event.preventDefault()
  dragOverColumnIndex.value = targetIndex
}

function onColumnDrop(event: DragEvent, targetIndex: number) {
  if (!draggedColumn.value || draggedColumnIndex.value === targetIndex) {
    onColumnDragEnd()
    return
  }
  
  const newOrder = columns.value.map((c: WorkflowColumn) => c.id)
  const [movedId] = newOrder.splice(draggedColumnIndex.value, 1)
  newOrder.splice(targetIndex, 0, movedId)
  store.reorderWorkflowColumns(newOrder)
  
  onColumnDragEnd()
}

function openEditColumnModal(column: WorkflowColumn) {
  editingColumn.value = column
  editColumnForm.value = {
    label: column.label,
    color: column.color
  }
}

function saveColumn() {
  if (!editingColumn.value || !editColumnForm.value.label.trim()) return
  store.updateWorkflowColumn(editingColumn.value.id, {
    label: editColumnForm.value.label,
    color: editColumnForm.value.color
  })
  editingColumn.value = null
}

const availableColors = [
  { value: 'gray', bg: 'bg-gray-400' },
  { value: 'blue', bg: 'bg-blue-500' },
  { value: 'green', bg: 'bg-green-500' },
  { value: 'yellow', bg: 'bg-yellow-500' },
  { value: 'orange', bg: 'bg-orange-500' },
  { value: 'red', bg: 'bg-red-500' },
  { value: 'purple', bg: 'bg-purple-500' },
  { value: 'pink', bg: 'bg-pink-500' }
]

function addColumn() {
  if (!newColumnLabel.value.trim()) return
  store.addWorkflowColumn({
    label: newColumnLabel.value,
    color: newColumnColor.value
  })
  newColumnLabel.value = ''
  newColumnColor.value = 'blue'
  showAddColumnModal.value = false
}

function confirmDeleteColumn(column: WorkflowColumn) {
  columnToDelete.value = column
}

function deleteColumn() {
  if (columnToDelete.value) {
    store.deleteWorkflowColumn(columnToDelete.value.id)
    columnToDelete.value = null
  }
}

function getColumnColorClass(color: string): string {
  const colorMap: Record<string, string> = {
    gray: 'bg-gray-400',
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    orange: 'bg-orange-500',
    red: 'bg-red-500',
    purple: 'bg-purple-500',
    pink: 'bg-pink-500'
  }
  return colorMap[color] || 'bg-gray-400'
}

// Edit Modal
const editingTask = ref<Task | null>(null)
const editForm = ref({
  title: '',
  description: '',
  assigneeId: '',
  dueDate: '',
  status: 'todo' as string,
  priority: 'medium' as TaskPriority,
  estimatedHours: undefined as number | undefined
})

function openEditModal(task: Task) {
  editingTask.value = task
  editForm.value = {
    title: task.title,
    description: task.description || '',
    assigneeId: task.assigneeId || '',
    dueDate: task.dueDate || '',
    status: task.status,
    priority: task.priority,
    estimatedHours: task.estimatedHours
  }
}

function closeEditModal() {
  editingTask.value = null
}

function saveTask() {
  if (!editingTask.value) return
  store.updateTask(editingTask.value.id, {
    title: editForm.value.title,
    description: editForm.value.description || undefined,
    assigneeId: editForm.value.assigneeId || undefined,
    dueDate: editForm.value.dueDate || undefined,
    status: editForm.value.status as TaskStatus,
    priority: editForm.value.priority,
    estimatedHours: editForm.value.estimatedHours
  })
  closeEditModal()
}

// Helpers
function priorityClass(priority: TaskPriority): string {
  const classes: Record<TaskPriority, string> = {
    low: 'bg-gray-100 text-gray-600',
    medium: 'bg-blue-100 text-blue-700',
    high: 'bg-orange-100 text-orange-700',
    critical: 'bg-red-100 text-red-700'
  }
  return classes[priority]
}

function priorityLabel(priority: TaskPriority): string {
  const labels: Record<TaskPriority, string> = {
    low: 'Niedrig',
    medium: 'Mittel',
    high: 'Hoch',
    critical: 'Kritisch'
  }
  return labels[priority]
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '–'
  return new Date(dateStr).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })
}

function isOverdue(dateStr?: string): boolean {
  if (!dateStr) return false
  return new Date(dateStr) < new Date(new Date().toDateString())
}
</script>
