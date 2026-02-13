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
        <span class="text-xs text-gray-400 font-mono">{{ project.code }}</span>
        <h1 class="text-2xl font-bold text-gray-900">{{ project.name }}</h1>
        <p class="text-gray-500">Zeiterfassung</p>
      </div>
    </div>
    
    <!-- Sub-Navigation -->
    <div class="flex space-x-1 border-b border-gray-200 mb-6 overflow-x-auto">
      <NuxtLink :to="`/app/projects/${projectId}`" class="px-4 py-2 border-b-2 border-transparent text-gray-500 hover:text-gray-700 text-sm">Überblick</NuxtLink>
      <NuxtLink :to="`/app/projects/${projectId}/board`" class="px-4 py-2 border-b-2 border-transparent text-gray-500 hover:text-gray-700 text-sm">Kanban Board</NuxtLink>
      <NuxtLink :to="`/app/projects/${projectId}/timesheets`" class="px-4 py-2 border-b-2 border-brand-600 text-brand-600 font-medium text-sm">Zeiterfassung</NuxtLink>
      <NuxtLink :to="`/app/projects/${projectId}/reports`" class="px-4 py-2 border-b-2 border-transparent text-gray-500 hover:text-gray-700 text-sm">Berichte</NuxtLink>
    </div>
    
    <!-- Summary Cards -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div class="bg-white p-4 rounded-xl border border-gray-200">
        <div class="text-xs text-gray-500 uppercase tracking-wide">Gesamt</div>
        <div class="text-2xl font-bold text-gray-900 mt-1">{{ totalHours.toFixed(1) }}h</div>
      </div>
      <div class="bg-white p-4 rounded-xl border border-gray-200">
        <div class="text-xs text-gray-500 uppercase tracking-wide">Abrechenbar</div>
        <div class="text-2xl font-bold text-green-600 mt-1">{{ billableHours.toFixed(1) }}h</div>
      </div>
      <div class="bg-white p-4 rounded-xl border border-gray-200">
        <div class="text-xs text-gray-500 uppercase tracking-wide">Nicht abrechenbar</div>
        <div class="text-2xl font-bold text-gray-500 mt-1">{{ (totalHours - billableHours).toFixed(1) }}h</div>
      </div>
      <div class="bg-white p-4 rounded-xl border border-gray-200">
        <div class="text-xs text-gray-500 uppercase tracking-wide">Kosten</div>
        <div class="text-2xl font-bold text-gray-900 mt-1">{{ formatCurrency(totalCosts) }}</div>
      </div>
    </div>
    
    <div class="grid lg:grid-cols-3 gap-6">
      <!-- Add Timesheet Form -->
      <div class="lg:col-span-1">
        <div class="bg-white rounded-xl border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Zeit erfassen</h2>
          
          <form @submit.prevent="addTimesheet" class="space-y-4">
            <div>
              <label class="block text-sm text-gray-600 mb-1">Mitarbeiter</label>
              <select 
                v-model="newEntry.employeeId"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                required
              >
                <option v-for="member in projectMembers" :key="member.employeeId" :value="member.employeeId">
                  {{ store.getEmployeeFullName(member.employeeId) }}
                </option>
              </select>
            </div>
            
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm text-gray-600 mb-1">Datum</label>
                <input 
                  v-model="newEntry.date"
                  type="date"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                />
              </div>
              <div>
                <label class="block text-sm text-gray-600 mb-1">Stunden</label>
                <input 
                  v-model.number="newEntry.hours"
                  type="number"
                  min="0.25"
                  max="24"
                  step="0.25"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                />
              </div>
            </div>
            
            <div>
              <label class="block text-sm text-gray-600 mb-1">Beschreibung</label>
              <textarea 
                v-model="newEntry.description"
                rows="2"
                required
                placeholder="Was wurde erledigt?"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              ></textarea>
            </div>
            
            <div>
              <label class="block text-sm text-gray-600 mb-1">Aufgabe (optional)</label>
              <select 
                v-model="newEntry.taskId"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              >
                <option value="">— Keine Aufgabe —</option>
                <option v-for="task in tasks" :key="task.id" :value="task.id">
                  {{ task.title }}
                </option>
              </select>
            </div>
            
            <div class="flex items-center justify-between">
              <label class="flex items-center">
                <input 
                  v-model="newEntry.billable"
                  type="checkbox"
                  class="w-4 h-4 text-brand-600 border-gray-300 rounded focus:ring-brand-500"
                />
                <span class="ml-2 text-sm text-gray-700">Abrechenbar</span>
              </label>
              <span class="text-sm text-gray-500">Rate: {{ selectedEmployeeRate }}€/h</span>
            </div>
            
            <button 
              type="submit"
              class="w-full py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
            >
              Zeit buchen
            </button>
          </form>
        </div>
      </div>
      
      <!-- Timesheets List -->
      <div class="lg:col-span-2">
        <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div class="p-4 border-b border-gray-200">
            <h2 class="text-lg font-semibold text-gray-900">Einträge ({{ timesheets.length }})</h2>
          </div>
          
          <div v-if="timesheets.length === 0" class="text-center py-16 text-gray-500">
            Noch keine Zeiteinträge
          </div>
          
          <table v-else class="w-full">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Datum</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Mitarbeiter</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Beschreibung</th>
                <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wide">Stunden</th>
                <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wide">Kosten</th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wide">Abr.</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <tr v-for="entry in sortedTimesheets" :key="entry.id" class="hover:bg-gray-50">
                <td class="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">
                  {{ formatDate(entry.date) }}
                </td>
                <td class="px-4 py-3 text-sm text-gray-700">
                  {{ store.getEmployeeFullName(entry.employeeId) }}
                </td>
                <td class="px-4 py-3 text-sm text-gray-700">
                  {{ entry.description }}
                </td>
                <td class="px-4 py-3 text-sm text-gray-900 text-right font-medium">
                  {{ entry.hours }}h
                </td>
                <td class="px-4 py-3 text-sm text-gray-900 text-right font-medium">
                  {{ formatCurrency(entry.hours * entry.hourlyRate) }}
                </td>
                <td class="px-4 py-3 text-center">
                  <span v-if="entry.billable" class="inline-block w-5 h-5 text-green-600">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <span v-else class="text-gray-300">—</span>
                </td>
              </tr>
            </tbody>
            <tfoot class="bg-gray-50">
              <tr>
                <td colspan="3" class="px-4 py-3 text-sm font-medium text-gray-900">Summe</td>
                <td class="px-4 py-3 text-sm text-right font-bold text-gray-900">{{ totalHours.toFixed(1) }}h</td>
                <td class="px-4 py-3 text-sm text-right font-bold text-gray-900">{{ formatCurrency(totalCosts) }}</td>
                <td class="px-4 py-3"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  </div>
  <div v-else class="text-center py-16">
    <h2 class="text-xl text-gray-600">Projekt nicht gefunden</h2>
    <NuxtLink to="/app/projects" class="text-brand-600 hover:text-brand-700 mt-4 inline-block">
      ← Zurück zur Übersicht
    </NuxtLink>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'app' })

const route = useRoute()
const store = useCoreStore()

const projectId = computed(() => route.params.id as string)
const project = computed(() => store.getProjectById(projectId.value))
const timesheets = computed(() => store.getTimesheetsByProject(projectId.value))
const tasks = computed(() => store.getTasksByProject(projectId.value))
const projectMembers = computed(() => store.getProjectMembersByProject(projectId.value))

const sortedTimesheets = computed(() => {
  return [...timesheets.value].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
})

const totalHours = computed(() => timesheets.value.reduce((sum, t) => sum + t.hours, 0))
const billableHours = computed(() => timesheets.value.filter(t => t.billable).reduce((sum, t) => sum + t.hours, 0))
const totalCosts = computed(() => timesheets.value.reduce((sum, t) => sum + (t.hours * t.hourlyRate), 0))

// Form
const newEntry = reactive({
  employeeId: '',
  date: new Date().toISOString().split('T')[0],
  hours: 1,
  description: '',
  taskId: '',
  billable: true
})

const selectedEmployeeRate = computed(() => {
  const emp = store.getEmployeeById(newEntry.employeeId)
  return emp?.hourlyRate || 0
})

// Set default employee on mount
watch(() => projectMembers.value, (members) => {
  if (members.length > 0 && !newEntry.employeeId) {
    newEntry.employeeId = members[0].employeeId
  }
}, { immediate: true })

function addTimesheet() {
  if (!newEntry.description.trim() || newEntry.hours <= 0 || !newEntry.employeeId) return
  store.createTimesheet({
    projectId: projectId.value,
    employeeId: newEntry.employeeId,
    date: newEntry.date,
    hours: newEntry.hours,
    description: newEntry.description,
    taskId: newEntry.taskId || undefined,
    billable: newEntry.billable
  })
  newEntry.date = new Date().toISOString().split('T')[0]
  newEntry.hours = 1
  newEntry.description = ''
  newEntry.taskId = ''
  newEntry.billable = true
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('de-DE', { 
    weekday: 'short', day: '2-digit', month: '2-digit' 
  })
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount)
}
</script>
