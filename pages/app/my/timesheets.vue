<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Meine Zeiterfassung</h1>
        <p class="text-gray-600 mt-1">{{ currentMonthLabel }}</p>
      </div>
      <div class="flex items-center space-x-2">
        <button @click="prevMonth" class="p-2 rounded-lg hover:bg-gray-100">
          <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button @click="currentMonth" class="px-3 py-1 text-sm rounded-lg border border-gray-300 hover:bg-gray-50">
          Heute
        </button>
        <button @click="nextMonth" class="p-2 rounded-lg hover:bg-gray-100">
          <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
    
    <!-- Summary Cards -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div class="bg-white p-4 rounded-xl border border-gray-200">
        <div class="text-xs text-gray-500 uppercase tracking-wide">Monat</div>
        <div class="text-2xl font-bold text-gray-900 mt-1">{{ monthlyHours.toFixed(1) }}h</div>
      </div>
      <div class="bg-white p-4 rounded-xl border border-gray-200">
        <div class="text-xs text-gray-500 uppercase tracking-wide">Diese Woche</div>
        <div class="text-2xl font-bold text-brand-600 mt-1">{{ weeklyHours.toFixed(1) }}h</div>
      </div>
      <div class="bg-white p-4 rounded-xl border border-gray-200">
        <div class="text-xs text-gray-500 uppercase tracking-wide">Abrechenbar</div>
        <div class="text-2xl font-bold text-green-600 mt-1">{{ billableHours.toFixed(1) }}h</div>
      </div>
      <div class="bg-white p-4 rounded-xl border border-gray-200">
        <div class="text-xs text-gray-500 uppercase tracking-wide">Projekte</div>
        <div class="text-2xl font-bold text-gray-900 mt-1">{{ projectCount }}</div>
      </div>
    </div>
    
    <div class="grid lg:grid-cols-3 gap-6">
      <!-- Entry Form -->
      <div class="lg:col-span-1">
        <div class="bg-white rounded-xl border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Zeit erfassen</h2>
          
          <form @submit.prevent="addEntry" class="space-y-4">
            <div>
              <label class="block text-sm text-gray-600 mb-1">Projekt *</label>
              <select 
                v-model="form.projectId"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              >
                <option value="">– Auswählen –</option>
                <option v-for="prj in myProjects" :key="prj.id" :value="prj.id">
                  {{ prj.name }}
                </option>
              </select>
            </div>
            
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm text-gray-600 mb-1">Datum *</label>
                <input 
                  v-model="form.date"
                  type="date"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                />
              </div>
              <div>
                <label class="block text-sm text-gray-600 mb-1">Stunden *</label>
                <input 
                  v-model.number="form.hours"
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
              <label class="block text-sm text-gray-600 mb-1">Beschreibung *</label>
              <textarea 
                v-model="form.description"
                rows="2"
                required
                placeholder="Was wurde erledigt?"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              ></textarea>
            </div>
            
            <div>
              <label class="block text-sm text-gray-600 mb-1">Aufgabe</label>
              <select 
                v-model="form.taskId"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              >
                <option value="">– Keine –</option>
                <option v-for="task in projectTasks" :key="task.id" :value="task.id">
                  {{ task.title }}
                </option>
              </select>
            </div>
            
            <div class="flex items-center">
              <input 
                v-model="form.billable"
                type="checkbox"
                id="billable"
                class="w-4 h-4 text-brand-600 border-gray-300 rounded focus:ring-brand-500"
              />
              <label for="billable" class="ml-2 text-sm text-gray-700">Abrechenbar</label>
            </div>
            
            <button 
              type="submit"
              class="w-full py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
            >
              Buchen
            </button>
          </form>
        </div>
      </div>
      
      <!-- Monthly List -->
      <div class="lg:col-span-2">
        <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div class="p-4 border-b border-gray-200 flex items-center justify-between">
            <h2 class="text-lg font-semibold text-gray-900">Einträge</h2>
            <span class="text-sm text-gray-500">{{ monthlyEntries.length }} Einträge</span>
          </div>
          
          <div v-if="monthlyEntries.length === 0" class="text-center py-16 text-gray-500">
            Keine Einträge in diesem Monat
          </div>
          
          <div v-else class="divide-y divide-gray-100">
            <div 
              v-for="entry in monthlyEntries" 
              :key="entry.id"
              class="p-4 hover:bg-gray-50 flex items-center justify-between"
            >
              <div class="flex-1">
                <div class="flex items-center space-x-3 mb-1">
                  <span class="text-sm font-medium text-gray-900">{{ formatWeekday(entry.date) }}</span>
                  <span class="text-sm text-gray-500">{{ formatDate(entry.date) }}</span>
                  <span v-if="entry.billable" class="px-1.5 py-0.5 text-xs font-medium rounded bg-green-100 text-green-700">Abrechenbar</span>
                </div>
                <p class="text-sm text-gray-700">{{ entry.description }}</p>
                <NuxtLink :to="`/app/projects/${entry.projectId}`" class="text-xs text-brand-600 hover:underline">
                  {{ getProjectName(entry.projectId) }}
                </NuxtLink>
              </div>
              <div class="text-right ml-4">
                <div class="text-lg font-bold text-gray-900">{{ entry.hours }}h</div>
                <button @click="deleteEntry(entry.id)" class="text-xs text-red-600 hover:underline">
                  Löschen
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'app' })

const store = useCoreStore()

// Month navigation
const selectedDate = ref(new Date())

const currentMonthLabel = computed(() => {
  return selectedDate.value.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })
})

function prevMonth() {
  const d = new Date(selectedDate.value)
  d.setMonth(d.getMonth() - 1)
  selectedDate.value = d
}

function nextMonth() {
  const d = new Date(selectedDate.value)
  d.setMonth(d.getMonth() + 1)
  selectedDate.value = d
}

function currentMonth() {
  selectedDate.value = new Date()
}

// Data
const currentEmployeeId = computed(() => store.currentUser.id)

const myTimesheets = computed(() => {
  return store.timesheets.filter(t => t.employeeId === currentEmployeeId.value)
})

const monthlyEntries = computed(() => {
  const year = selectedDate.value.getFullYear()
  const month = selectedDate.value.getMonth()
  return myTimesheets.value
    .filter(t => {
      const d = new Date(t.date)
      return d.getFullYear() === year && d.getMonth() === month
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
})

const monthlyHours = computed(() => monthlyEntries.value.reduce((sum, t) => sum + t.hours, 0))
const billableHours = computed(() => monthlyEntries.value.filter(t => t.billable).reduce((sum, t) => sum + t.hours, 0))

const weeklyHours = computed(() => {
  const now = new Date()
  const startOfWeek = new Date(now)
  startOfWeek.setDate(now.getDate() - now.getDay() + 1)
  startOfWeek.setHours(0, 0, 0, 0)
  
  return myTimesheets.value
    .filter(t => new Date(t.date) >= startOfWeek)
    .reduce((sum, t) => sum + t.hours, 0)
})

const projectCount = computed(() => {
  const ids = new Set(monthlyEntries.value.map(t => t.projectId))
  return ids.size
})

const myProjects = computed(() => {
  return store.getProjectsByEmployee(currentEmployeeId.value)
})

// Form
const form = reactive({
  projectId: '',
  date: new Date().toISOString().split('T')[0],
  hours: 1,
  description: '',
  taskId: '',
  billable: true
})

const projectTasks = computed(() => {
  if (!form.projectId) return []
  return store.getTasksByProject(form.projectId)
})

function addEntry() {
  if (!form.projectId || !form.description.trim() || form.hours <= 0) return
  store.createTimesheet({
    employeeId: currentEmployeeId.value,
    projectId: form.projectId,
    date: form.date,
    hours: form.hours,
    description: form.description,
    taskId: form.taskId || undefined,
    billable: form.billable
  })
  form.date = new Date().toISOString().split('T')[0]
  form.hours = 1
  form.description = ''
  form.taskId = ''
  form.billable = true
}

function deleteEntry(id: string) {
  store.deleteTimesheet(id)
}

function getProjectName(projectId: string): string {
  return store.getProjectById(projectId)?.name || '–'
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })
}

function formatWeekday(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('de-DE', { weekday: 'short' })
}
</script>
