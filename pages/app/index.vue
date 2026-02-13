<template>
  <div>
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">Dashboard</h1>
      <p class="text-gray-600 mt-1">Willkommen zurück, {{ store.currentUser.firstName }} {{ store.currentUser.lastName }}</p>
    </div>
    
    <!-- Role-based Stats -->
    <!-- Admin / Controlling View -->
    <div v-if="permissions.isAdminOrControlling()" class="space-y-6">
      <!-- Portfolio KPIs -->
      <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div class="bg-white p-5 rounded-xl border border-gray-200">
          <div class="text-sm text-gray-500 mb-1">Vorhaben</div>
          <div class="text-2xl font-bold text-gray-900">{{ store.initiatives.length }}</div>
        </div>
        <div class="bg-white p-5 rounded-xl border border-gray-200">
          <div class="text-sm text-gray-500 mb-1">Projekte</div>
          <div class="text-2xl font-bold text-gray-900">{{ store.projects.length }}</div>
        </div>
        <div class="bg-white p-5 rounded-xl border border-gray-200">
          <div class="text-sm text-gray-500 mb-1">Im Plan</div>
          <div class="text-2xl font-bold text-green-600">{{ greenProjects }}</div>
        </div>
        <div class="bg-white p-5 rounded-xl border border-gray-200">
          <div class="text-sm text-gray-500 mb-1">Gefährdet</div>
          <div class="text-2xl font-bold text-yellow-600">{{ yellowProjects }}</div>
        </div>
        <div class="bg-white p-5 rounded-xl border border-gray-200">
          <div class="text-sm text-gray-500 mb-1">Kritisch</div>
          <div class="text-2xl font-bold text-red-600">{{ redProjects }}</div>
        </div>
      </div>
      
      <!-- Budget Overview -->
      <div class="grid md:grid-cols-3 gap-4">
        <div class="bg-white p-5 rounded-xl border border-gray-200">
          <div class="text-sm text-gray-500 mb-1">Gesamtbudget</div>
          <div class="text-2xl font-bold text-gray-900">{{ formatCurrency(totalBudget) }}</div>
        </div>
        <div class="bg-white p-5 rounded-xl border border-gray-200">
          <div class="text-sm text-gray-500 mb-1">Ist-Kosten</div>
          <div class="text-2xl font-bold text-gray-900">{{ formatCurrency(totalActualCosts) }}</div>
        </div>
        <div class="bg-white p-5 rounded-xl border border-gray-200">
          <div class="text-sm text-gray-500 mb-1">Verfügbar</div>
          <div class="text-2xl font-bold" :class="totalBudget - totalActualCosts >= 0 ? 'text-green-600' : 'text-red-600'">
            {{ formatCurrency(totalBudget - totalActualCosts) }}
          </div>
        </div>
      </div>
      
      <div class="grid lg:grid-cols-2 gap-6">
        <!-- Critical Projects -->
        <div class="bg-white rounded-xl border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Kritische Projekte</h2>
          <div v-if="criticalProjects.length === 0" class="text-center py-8">
            <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p class="text-sm text-gray-600">Keine kritischen Projekte</p>
          </div>
          <div v-else class="space-y-3">
            <NuxtLink 
              v-for="prj in criticalProjects" 
              :key="prj.id"
              :to="`/app/projects/${prj.id}`"
              class="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100 hover:bg-red-100"
            >
              <div class="flex items-center space-x-3">
                <span class="w-3 h-3 rounded-full bg-red-500"></span>
                <span class="text-sm font-medium text-gray-900">{{ prj.name }}</span>
              </div>
              <span class="text-xs text-gray-500">{{ formatCurrency(store.getProjectActualCosts(prj.id).total) }} / {{ formatCurrency(prj.budgetTotal) }}</span>
            </NuxtLink>
          </div>
          <div class="mt-4 pt-4 border-t border-gray-100">
            <NuxtLink to="/app/reports" class="text-sm text-brand-600 hover:text-brand-700">
              Zu den Berichten →
            </NuxtLink>
          </div>
        </div>
        
        <!-- Recent Audit Log -->
        <div class="bg-white rounded-xl border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Letzte Aktivitäten</h2>
          <div class="space-y-3">
            <div 
              v-for="item in store.auditLog.slice(0, 5)" 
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
                  <span>{{ item.userName }}</span>
                  <span class="mx-1">•</span>
                  <span>{{ formatDateTime(item.timestamp) }}</span>
                </div>
              </div>
            </div>
          </div>
          <div class="mt-4 pt-4 border-t border-gray-100">
            <NuxtLink to="/app/settings" class="text-sm text-brand-600 hover:text-brand-700">
              Vollständiges Audit-Log →
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Employee / Project Lead View -->
    <div v-else class="space-y-6">
      <!-- Personal Stats -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-white p-5 rounded-xl border border-gray-200">
          <div class="text-sm text-gray-500 mb-1">Meine Aufgaben</div>
          <div class="text-2xl font-bold text-gray-900">{{ myTasks.length }}</div>
        </div>
        <div class="bg-white p-5 rounded-xl border border-gray-200">
          <div class="text-sm text-gray-500 mb-1">Überfällig</div>
          <div class="text-2xl font-bold" :class="overdueTasks.length > 0 ? 'text-red-600' : 'text-green-600'">
            {{ overdueTasks.length }}
          </div>
        </div>
        <div class="bg-white p-5 rounded-xl border border-gray-200">
          <div class="text-sm text-gray-500 mb-1">Meine Projekte</div>
          <div class="text-2xl font-bold text-gray-900">{{ myProjects.length }}</div>
        </div>
        <div class="bg-white p-5 rounded-xl border border-gray-200">
          <div class="text-sm text-gray-500 mb-1">Stunden (Monat)</div>
          <div class="text-2xl font-bold text-gray-900">{{ myMonthlyHours.toFixed(1) }}h</div>
        </div>
      </div>
      
      <div class="grid lg:grid-cols-2 gap-6">
        <!-- My Tasks -->
        <div class="bg-white rounded-xl border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Meine Aufgaben</h2>
          <div v-if="myTasks.length === 0" class="text-center py-8 text-gray-500">
            Keine offenen Aufgaben
          </div>
          <div v-else class="space-y-3">
            <div 
              v-for="task in myTasks.slice(0, 5)" 
              :key="task.id"
              class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900 truncate">{{ task.title }}</p>
                <p class="text-xs text-gray-500 mt-0.5">
                  {{ getProjectName(task.projectId) }} • {{ formatDate(task.dueDate) }}
                </p>
              </div>
              <span class="px-2 py-0.5 text-xs font-medium rounded-full" :class="statusClass(task.status)">
                {{ TASK_STATUS_LABELS[task.status] }}
              </span>
            </div>
          </div>
          <div class="mt-4 pt-4 border-t border-gray-100">
            <NuxtLink to="/app/my/tasks" class="text-sm text-brand-600 hover:text-brand-700">
              Alle Aufgaben anzeigen →
            </NuxtLink>
          </div>
        </div>
        
        <!-- Overdue Tasks -->
        <div class="bg-white rounded-xl border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Überfällige Aufgaben</h2>
          <div v-if="overdueTasks.length === 0" class="text-center py-8">
            <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p class="text-sm text-gray-600">Keine überfälligen Aufgaben</p>
          </div>
          <div v-else class="space-y-3">
            <div 
              v-for="task in overdueTasks.slice(0, 5)" 
              :key="task.id"
              class="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100"
            >
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900 truncate">{{ task.title }}</p>
                <p class="text-xs text-red-600 mt-0.5">Fällig: {{ formatDate(task.dueDate) }}</p>
              </div>
              <NuxtLink 
                :to="`/app/projects/${task.projectId}/board`"
                class="text-sm text-brand-600 hover:text-brand-700"
              >
                Öffnen
              </NuxtLink>
            </div>
          </div>
        </div>
        
        <!-- My Projects -->
        <div class="bg-white rounded-xl border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Meine Projekte</h2>
          <div v-if="myProjects.length === 0" class="text-center py-8 text-gray-500">
            Keine Projektzuweisungen
          </div>
          <div v-else class="space-y-3">
            <NuxtLink 
              v-for="project in myProjects" 
              :key="project.id"
              :to="`/app/projects/${project.id}`"
              class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div class="flex items-center space-x-3">
                <span class="w-3 h-3 rounded-full" :class="trafficClass(project.trafficLight)"></span>
                <span class="text-sm font-medium text-gray-900">{{ project.name }}</span>
              </div>
              <span class="text-xs text-gray-500">{{ PROJECT_STATUS_LABELS[project.status] }}</span>
            </NuxtLink>
          </div>
          <div class="mt-4 pt-4 border-t border-gray-100">
            <NuxtLink to="/app/projects" class="text-sm text-brand-600 hover:text-brand-700">
              Alle Projekte →
            </NuxtLink>
          </div>
        </div>
        
        <!-- Recent Timesheets -->
        <div class="bg-white rounded-xl border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Letzte Zeiterfassungen</h2>
          <div v-if="myRecentTimesheets.length === 0" class="text-center py-8 text-gray-500">
            Keine Zeiterfassungen
          </div>
          <div v-else class="space-y-3">
            <div 
              v-for="ts in myRecentTimesheets" 
              :key="ts.id"
              class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900 truncate">{{ getProjectName(ts.projectId) }}</p>
                <p class="text-xs text-gray-500 mt-0.5">{{ formatDate(ts.date) }}</p>
              </div>
              <span class="text-sm font-bold text-gray-900">{{ ts.hours }}h</span>
            </div>
          </div>
          <div class="mt-4 pt-4 border-t border-gray-100">
            <NuxtLink to="/app/my/timesheets" class="text-sm text-brand-600 hover:text-brand-700">
              Alle Zeiterfassungen →
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { PROJECT_STATUS_LABELS, TASK_STATUS_LABELS, type TaskStatus, type TrafficLight } from '~/types'

definePageMeta({ layout: 'app' })

const store = useCoreStore()
const permissions = usePermissions()

// Portfolio KPIs (for admin/controlling)
const greenProjects = computed(() => store.projects.filter(p => p.trafficLight === 'green').length)
const yellowProjects = computed(() => store.projects.filter(p => p.trafficLight === 'yellow').length)
const redProjects = computed(() => store.projects.filter(p => p.trafficLight === 'red').length)
const totalBudget = computed(() => store.projects.reduce((sum, p) => sum + p.budgetTotal, 0))
const totalActualCosts = computed(() => store.projects.reduce((sum, p) => sum + store.getProjectActualCosts(p.id).total, 0))
const criticalProjects = computed(() => store.projects.filter(p => p.trafficLight === 'red'))

// Personal data (for employee/project lead)
const myTasks = computed(() => {
  if (!store.currentUser.id) return []
  return store.tasks.filter(t => t.assigneeId === store.currentUser.id && t.status !== 'done')
})
const overdueTasks = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  return myTasks.value.filter(t => t.dueDate && t.dueDate < today)
})
const myProjects = computed(() => {
  if (!store.currentUser.id) return store.projects
  return store.getProjectsByEmployee(store.currentUser.id)
})
const myMonthlyHours = computed(() => {
  if (!store.currentUser.id) return 0
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  return store.timesheets
    .filter(t => {
      if (t.employeeId !== store.currentUser.id) return false
      const d = new Date(t.date)
      return d.getFullYear() === year && d.getMonth() === month
    })
    .reduce((sum, t) => sum + t.hours, 0)
})
const myRecentTimesheets = computed(() => {
  if (!store.currentUser.id) return []
  return store.timesheets
    .filter(t => t.employeeId === store.currentUser.id)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)
})

// Helpers
function getProjectName(projectId: string): string {
  return store.getProjectById(projectId)?.name || 'Unbekannt'
}

function formatDate(dateStr: string | undefined): string {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })
}

function formatDateTime(isoString: string): string {
  return new Date(isoString).toLocaleDateString('de-DE', { 
    day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
  })
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount)
}

function statusClass(status: TaskStatus): string {
  const classes: Record<TaskStatus, string> = {
    todo: 'bg-gray-100 text-gray-800',
    doing: 'bg-blue-100 text-blue-800',
    review: 'bg-purple-100 text-purple-800',
    blocked: 'bg-red-100 text-red-800',
    done: 'bg-green-100 text-green-800'
  }
  return classes[status]
}

function trafficClass(tl: TrafficLight): string {
  const classes: Record<TrafficLight, string> = {
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    red: 'bg-red-500'
  }
  return classes[tl]
}
</script>
