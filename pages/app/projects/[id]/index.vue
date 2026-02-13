<template>
  <div v-if="project">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
      <div class="flex items-center space-x-4">
        <NuxtLink to="/app/projects" class="text-gray-400 hover:text-gray-600">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </NuxtLink>
        <div>
          <span class="text-xs text-gray-400 font-mono">{{ project.code }}</span>
          <h1 class="text-2xl font-bold text-gray-900">{{ project.name }}</h1>
          <p class="text-gray-500">{{ managerName }}</p>
        </div>
      </div>
      <div class="flex items-center space-x-3 mt-4 sm:mt-0">
        <span class="px-3 py-1 text-sm font-medium rounded-full" :class="statusBadgeClass">
          {{ PROJECT_STATUS_LABELS[project.status] }}
        </span>
        <span class="w-4 h-4 rounded-full" :class="trafficLightClass" :title="trafficLightLabel"></span>
      </div>
    </div>
    
    <!-- Sub-Navigation -->
    <div class="flex space-x-1 border-b border-gray-200 mb-6 overflow-x-auto">
      <NuxtLink 
        :to="`/app/projects/${projectId}`"
        class="px-4 py-2 border-b-2 border-brand-600 text-brand-600 font-medium text-sm"
      >
        Überblick
      </NuxtLink>
      <NuxtLink 
        :to="`/app/projects/${projectId}/board`"
        class="px-4 py-2 border-b-2 border-transparent text-gray-500 hover:text-gray-700 text-sm"
      >
        Kanban Board
      </NuxtLink>
      <NuxtLink 
        :to="`/app/projects/${projectId}/timesheets`"
        class="px-4 py-2 border-b-2 border-transparent text-gray-500 hover:text-gray-700 text-sm"
      >
        Zeiterfassung
      </NuxtLink>
      <NuxtLink 
        :to="`/app/projects/${projectId}/reports`"
        class="px-4 py-2 border-b-2 border-transparent text-gray-500 hover:text-gray-700 text-sm"
      >
        Berichte
      </NuxtLink>
    </div>
    
    <div class="grid lg:grid-cols-2 gap-6">
      <!-- Project Info -->
      <div class="bg-white rounded-xl border border-gray-200 p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900">Projektinformationen</h2>
          <button v-if="permissions.can('projects:edit')" @click="showEditModal = true" class="text-sm text-brand-600 hover:text-brand-800">
            Bearbeiten
          </button>
        </div>
        <div class="space-y-4">
          <div>
            <label class="text-xs text-gray-500 uppercase tracking-wide">Beschreibung</label>
            <p class="text-gray-900 mt-1">{{ project.description || '–' }}</p>
          </div>
          <div v-if="linkedInitiative" class="p-3 bg-brand-50 rounded-lg">
            <label class="text-xs text-brand-600 uppercase tracking-wide">Vorhaben</label>
            <NuxtLink :to="`/app/initiatives`" class="text-brand-700 font-medium mt-1 block hover:underline">
              {{ linkedInitiative.name }}
            </NuxtLink>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-xs text-gray-500 uppercase tracking-wide">Geplanter Start</label>
              <p class="text-gray-900 mt-1">{{ formatDate(project.plannedStart) }}</p>
            </div>
            <div>
              <label class="text-xs text-gray-500 uppercase tracking-wide">Geplantes Ende</label>
              <p class="text-gray-900 mt-1">{{ formatDate(project.plannedEnd) }}</p>
            </div>
          </div>
          <div v-if="project.forecastEnd && project.forecastEnd !== project.plannedEnd" class="p-3 bg-yellow-50 rounded-lg">
            <label class="text-xs text-yellow-700 uppercase tracking-wide">Forecast Ende (Abweichung)</label>
            <p class="text-yellow-800 font-medium mt-1">{{ formatDate(project.forecastEnd) }}</p>
            <p v-if="project.delayReason" class="text-sm text-yellow-700 mt-1">{{ project.delayReason }}</p>
          </div>
        </div>
      </div>
      
      <!-- Budget Overview -->
      <div class="bg-white rounded-xl border border-gray-200 p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Budget</h2>
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-xs text-gray-500 uppercase tracking-wide">Gesamt</label>
              <p class="text-xl font-bold text-gray-900 mt-1">{{ formatCurrency(project.budgetTotal) }}</p>
            </div>
            <div>
              <label class="text-xs text-gray-500 uppercase tracking-wide">Verbraucht</label>
              <p class="text-xl font-bold mt-1" :class="budgetPercent > 100 ? 'text-red-600' : 'text-gray-900'">
                {{ formatCurrency(actualCosts.total) }}
              </p>
            </div>
          </div>
          <div>
            <div class="flex justify-between text-xs text-gray-500 mb-1">
              <span>Budget-Fortschritt</span>
              <span>{{ budgetPercent.toFixed(0) }}%</span>
            </div>
            <div class="h-3 bg-gray-200 rounded-full overflow-hidden">
              <div 
                :class="[
                  'h-full rounded-full transition-all',
                  budgetPercent > 90 ? 'bg-red-500' : budgetPercent > 70 ? 'bg-yellow-500' : 'bg-green-500'
                ]"
                :style="{ width: `${Math.min(budgetPercent, 100)}%` }"
              ></div>
            </div>
          </div>
          <div class="pt-4 border-t border-gray-100 grid grid-cols-2 gap-2 text-sm">
            <div class="flex justify-between">
              <span class="text-gray-500">Intern:</span>
              <span class="font-medium">{{ formatCurrency(project.budgetInternal) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-500">Extern:</span>
              <span class="font-medium">{{ formatCurrency(project.budgetExternal) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-500">Material:</span>
              <span class="font-medium">{{ formatCurrency(project.budgetMaterial) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-500">Fix:</span>
              <span class="font-medium">{{ formatCurrency(project.budgetFixed) }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Team -->
      <div class="bg-white rounded-xl border border-gray-200 p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900">Team ({{ projectMembers.length }})</h2>
          <button v-if="permissions.can('projects:edit')" @click="showTeamModal = true" class="text-sm text-brand-600 hover:text-brand-800">
            + Mitglied
          </button>
        </div>
        <div v-if="projectMembers.length === 0" class="text-center py-6 text-gray-500">
          Keine Teammitglieder zugeordnet
        </div>
        <div v-else class="space-y-3">
          <div v-for="member in projectMembers" :key="member.id" class="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-sm font-medium">
                {{ getMemberInitials(member.employeeId) }}
              </div>
              <div>
                <p class="text-sm font-medium text-gray-900">{{ store.getEmployeeFullName(member.employeeId) }}</p>
                <p class="text-xs text-gray-500">{{ PROJECT_ROLE_LABELS[member.projectRole] }}</p>
              </div>
            </div>
            <span class="text-sm text-gray-500">{{ member.allocation }}%</span>
          </div>
        </div>
      </div>
      
      <!-- Next Steps (Recent Tasks) -->
      <div class="bg-white rounded-xl border border-gray-200 p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900">Nächste Schritte</h2>
          <button 
            @click="showTaskForm = !showTaskForm"
            class="text-sm text-brand-600 hover:text-brand-700"
          >
            {{ showTaskForm ? 'Abbrechen' : '+ Aufgabe' }}
          </button>
        </div>
        
        <!-- Task Form -->
        <form v-if="showTaskForm" @submit.prevent="addTask" class="mb-4 p-4 bg-gray-50 rounded-lg space-y-3">
          <input 
            v-model="newTask.title"
            type="text"
            placeholder="Aufgaben-Titel"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
          />
          <div class="grid grid-cols-2 gap-3">
            <select 
              v-model="newTask.assigneeId"
              class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            >
              <option value="">Zuständig wählen</option>
              <option v-for="m in projectMembers" :key="m.employeeId" :value="m.employeeId">
                {{ store.getEmployeeFullName(m.employeeId) }}
              </option>
            </select>
            <input 
              v-model="newTask.dueDate"
              type="date"
              class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            />
          </div>
          <button 
            type="submit"
            class="w-full py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
          >
            Speichern
          </button>
        </form>
        
        <!-- Tasks List -->
        <div v-if="pendingTasks.length === 0 && !showTaskForm" class="text-center py-6 text-gray-500">
          Keine offenen Aufgaben
        </div>
        <div v-else class="space-y-2">
          <div 
            v-for="task in pendingTasks.slice(0, 5)" 
            :key="task.id"
            class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <div class="flex items-center space-x-3">
              <span class="px-2 py-0.5 text-xs font-medium rounded" :class="taskStatusClass(task.status)">
                {{ TASK_STATUS_LABELS[task.status] }}
              </span>
              <span class="text-sm font-medium text-gray-900">{{ task.title }}</span>
            </div>
            <div class="text-sm text-gray-500">
              {{ task.dueDate ? formatDate(task.dueDate) : '' }}
            </div>
          </div>
        </div>
        
        <div class="mt-4 pt-4 border-t border-gray-100">
          <NuxtLink :to="`/app/projects/${projectId}/board`" class="text-sm text-brand-600 hover:text-brand-700">
            Alle Aufgaben im Kanban-Board →
          </NuxtLink>
        </div>
      </div>
    </div>
    
    <!-- Replan Modal -->
    <UiModal v-model="showEditModal" title="Projekt bearbeiten">
      <form @submit.prevent="saveProject" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Projektname</label>
          <input v-model="editForm.name" type="text" class="input" required>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Beschreibung</label>
          <textarea v-model="editForm.description" class="input" rows="2"></textarea>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select v-model="editForm.status" class="input">
              <option v-for="(label, key) in PROJECT_STATUS_LABELS" :key="key" :value="key">{{ label }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Ampel</label>
            <select v-model="editForm.trafficLight" class="input">
              <option value="green">🟢 Grün</option>
              <option value="yellow">🟡 Gelb</option>
              <option value="red">🔴 Rot</option>
            </select>
          </div>
        </div>
        <div class="border-t border-gray-200 pt-4">
          <h4 class="text-sm font-medium text-gray-900 mb-2">Forecast anpassen</h4>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Forecast Ende</label>
              <input v-model="editForm.forecastEnd" type="date" class="input">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Verzögerungsgrund</label>
              <input v-model="editForm.delayReason" type="text" class="input" placeholder="z.B. Ressourcenengpass">
            </div>
          </div>
        </div>
        <div class="flex justify-end space-x-3 pt-4">
          <button type="button" @click="showEditModal = false" class="btn-secondary">Abbrechen</button>
          <button type="submit" class="btn-primary">Speichern</button>
        </div>
      </form>
    </UiModal>
    
    <!-- Add Team Member Modal -->
    <UiModal v-model="showTeamModal" title="Teammitglied hinzufügen">
      <form @submit.prevent="addTeamMember" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Mitarbeiter *</label>
          <select v-model="newMember.employeeId" class="input" required>
            <option value="">– Auswählen –</option>
            <option v-for="emp in availableEmployees" :key="emp.id" :value="emp.id">
              {{ emp.firstName }} {{ emp.lastName }}
            </option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Projekt-Rolle *</label>
          <select v-model="newMember.projectRole" class="input" required>
            <option v-for="(label, key) in PROJECT_ROLE_LABELS" :key="key" :value="key">{{ label }}</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Auslastung (%)</label>
          <input v-model.number="newMember.allocation" type="number" class="input" min="0" max="100">
        </div>
        <div class="flex justify-end space-x-3 pt-4">
          <button type="button" @click="showTeamModal = false" class="btn-secondary">Abbrechen</button>
          <button type="submit" class="btn-primary">Hinzufügen</button>
        </div>
      </form>
    </UiModal>
  </div>
  <div v-else class="text-center py-16">
    <h2 class="text-xl text-gray-600">Projekt nicht gefunden</h2>
    <NuxtLink to="/app/projects" class="text-brand-600 hover:text-brand-700 mt-4 inline-block">
      ← Zurück zur Übersicht
    </NuxtLink>
  </div>
</template>

<script setup lang="ts">
import { PROJECT_STATUS_LABELS, PROJECT_ROLE_LABELS, TASK_STATUS_LABELS, type TaskStatus, type ProjectStatus, type TrafficLight, type ProjectRole } from '~/types'

definePageMeta({ layout: 'app' })

const route = useRoute()
const store = useCoreStore()
const permissions = usePermissions()

const projectId = computed(() => route.params.id as string)
const project = computed(() => store.getProjectById(projectId.value))
const projectMembers = computed(() => store.getProjectMembersByProject(projectId.value))
const tasks = computed(() => store.getTasksByProject(projectId.value))
const pendingTasks = computed(() => tasks.value.filter(t => t.status !== 'done'))
const actualCosts = computed(() => store.getProjectActualCosts(projectId.value))

const managerName = computed(() => project.value?.managerId ? store.getEmployeeFullName(project.value.managerId) : '–')
const linkedInitiative = computed(() => project.value?.initiativeId ? store.initiatives.find(i => i.id === project.value!.initiativeId) : null)

const budgetPercent = computed(() => {
  if (!project.value || !project.value.budgetTotal) return 0
  return (actualCosts.value.total / project.value.budgetTotal) * 100
})

const statusBadgeClass = computed(() => {
  if (!project.value) return ''
  const classes: Record<ProjectStatus, string> = {
    draft: 'bg-gray-100 text-gray-800',
    active: 'bg-green-100 text-green-800',
    on_hold: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-purple-100 text-purple-800',
    cancelled: 'bg-red-100 text-red-800'
  }
  return classes[project.value.status]
})

const trafficLightClass = computed(() => {
  if (!project.value) return 'bg-gray-400'
  const classes: Record<TrafficLight, string> = { green: 'bg-green-500', yellow: 'bg-yellow-500', red: 'bg-red-500' }
  return classes[project.value.trafficLight]
})

const trafficLightLabel = computed(() => {
  if (!project.value) return ''
  const labels: Record<TrafficLight, string> = { green: 'Im Plan', yellow: 'Achtung', red: 'Kritisch' }
  return labels[project.value.trafficLight]
})

// Edit Project Form
const showEditModal = ref(false)
const editForm = reactive({
  name: '',
  description: '',
  status: 'draft' as ProjectStatus,
  trafficLight: 'green' as TrafficLight,
  forecastEnd: '',
  delayReason: ''
})

watch(showEditModal, (val) => {
  if (val && project.value) {
    editForm.name = project.value.name
    editForm.description = project.value.description
    editForm.status = project.value.status
    editForm.trafficLight = project.value.trafficLight
    editForm.forecastEnd = project.value.forecastEnd || project.value.plannedEnd
    editForm.delayReason = project.value.delayReason || ''
  }
})

function saveProject() {
  store.updateProject(projectId.value, {
    name: editForm.name,
    description: editForm.description,
    status: editForm.status,
    trafficLight: editForm.trafficLight,
    forecastEnd: editForm.forecastEnd,
    delayReason: editForm.delayReason || undefined
  })
  showEditModal.value = false
}

// Team Modal
const showTeamModal = ref(false)
const newMember = reactive({
  employeeId: '',
  projectRole: 'team_member' as ProjectRole,
  allocation: 50
})

const availableEmployees = computed(() => {
  const existingIds = projectMembers.value.map(m => m.employeeId)
  return store.activeEmployees.filter(e => !existingIds.includes(e.id))
})

function addTeamMember() {
  if (!newMember.employeeId) return
  store.addProjectMember({
    projectId: projectId.value,
    employeeId: newMember.employeeId,
    projectRole: newMember.projectRole,
    allocation: newMember.allocation,
    startDate: new Date().toISOString().split('T')[0]
  })
  newMember.employeeId = ''
  newMember.projectRole = 'team_member'
  newMember.allocation = 50
  showTeamModal.value = false
}

function getMemberInitials(employeeId: string) {
  const emp = store.getEmployeeById(employeeId)
  if (!emp) return '?'
  return `${emp.firstName[0]}${emp.lastName[0]}`
}

// Task Form
const showTaskForm = ref(false)
const newTask = reactive({
  title: '',
  dueDate: '',
  assigneeId: ''
})

function addTask() {
  if (!newTask.title.trim()) return
  store.createTask({
    projectId: projectId.value,
    title: newTask.title,
    status: 'todo',
    priority: 'medium',
    dueDate: newTask.dueDate || undefined,
    assigneeId: newTask.assigneeId || undefined
  })
  newTask.title = ''
  newTask.dueDate = ''
  newTask.assigneeId = ''
  showTaskForm.value = false
}

function taskStatusClass(status: TaskStatus) {
  const classes: Record<TaskStatus, string> = {
    todo: 'bg-gray-100 text-gray-800',
    doing: 'bg-blue-100 text-blue-800',
    review: 'bg-purple-100 text-purple-800',
    blocked: 'bg-red-100 text-red-800',
    done: 'bg-green-100 text-green-800'
  }
  return classes[status]
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount)
}
</script>

<style scoped>
.input {
  @apply w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500;
}
.btn-primary {
  @apply px-4 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 transition-colors;
}
.btn-secondary {
  @apply px-4 py-2 bg-white text-gray-700 text-sm font-medium rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors;
}
</style>
