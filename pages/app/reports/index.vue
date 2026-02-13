<template>
  <div>
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-900">Berichte</h1>
      <p class="text-gray-600 mt-1">Portfolio-Übersichten und Auswertungen</p>
    </div>
    
    <!-- Report Selection Tabs -->
    <div class="flex flex-wrap gap-2 mb-6">
      <button 
        v-for="tab in tabs"
        :key="tab.key"
        @click="activeTab = tab.key"
        :class="['px-4 py-2 rounded-lg text-sm font-medium transition-colors', activeTab === tab.key ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200']"
      >
        {{ tab.label }}
      </button>
    </div>
    
    <!-- Portfolio Overview -->
    <div v-if="activeTab === 'portfolio'" class="space-y-6">
      <!-- KPI Cards -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-white p-4 rounded-xl border border-gray-200">
          <div class="text-xs text-gray-500 uppercase tracking-wide">Vorhaben</div>
          <div class="text-2xl font-bold text-gray-900 mt-1">{{ store.initiatives.length }}</div>
        </div>
        <div class="bg-white p-4 rounded-xl border border-gray-200">
          <div class="text-xs text-gray-500 uppercase tracking-wide">Projekte</div>
          <div class="text-2xl font-bold text-gray-900 mt-1">{{ store.projects.length }}</div>
        </div>
        <div class="bg-white p-4 rounded-xl border border-gray-200">
          <div class="text-xs text-gray-500 uppercase tracking-wide">Aktive Projekte</div>
          <div class="text-2xl font-bold text-green-600 mt-1">{{ activeProjects }}</div>
        </div>
        <div class="bg-white p-4 rounded-xl border border-gray-200">
          <div class="text-xs text-gray-500 uppercase tracking-wide">Kritisch (Rot)</div>
          <div class="text-2xl font-bold text-red-600 mt-1">{{ redProjects }}</div>
        </div>
      </div>
      
      <!-- Traffic Light Distribution -->
      <div class="bg-white rounded-xl border border-gray-200 p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Ampel-Verteilung</h3>
        <div class="flex items-center space-x-8">
          <div class="flex items-center">
            <div class="w-8 h-8 rounded-full bg-green-500 mr-3"></div>
            <div>
              <div class="text-2xl font-bold text-gray-900">{{ greenProjects }}</div>
              <div class="text-sm text-gray-500">Im Plan</div>
            </div>
          </div>
          <div class="flex items-center">
            <div class="w-8 h-8 rounded-full bg-yellow-500 mr-3"></div>
            <div>
              <div class="text-2xl font-bold text-gray-900">{{ yellowProjects }}</div>
              <div class="text-sm text-gray-500">Gefährdet</div>
            </div>
          </div>
          <div class="flex items-center">
            <div class="w-8 h-8 rounded-full bg-red-500 mr-3"></div>
            <div>
              <div class="text-2xl font-bold text-gray-900">{{ redProjects }}</div>
              <div class="text-sm text-gray-500">Kritisch</div>
            </div>
          </div>
        </div>
        <div class="mt-4 h-4 bg-gray-200 rounded-full overflow-hidden flex">
          <div class="bg-green-500" :style="{ width: `${(greenProjects / store.projects.length) * 100}%` }"></div>
          <div class="bg-yellow-500" :style="{ width: `${(yellowProjects / store.projects.length) * 100}%` }"></div>
          <div class="bg-red-500" :style="{ width: `${(redProjects / store.projects.length) * 100}%` }"></div>
        </div>
      </div>
      
      <!-- Projects Table -->
      <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div class="p-4 border-b border-gray-200">
          <h3 class="text-lg font-semibold text-gray-900">Projektübersicht</h3>
        </div>
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Projekt</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ampel</th>
              <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Budget</th>
              <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ist-Kosten</th>
              <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Verbrauch</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr v-for="prj in store.projects" :key="prj.id" class="hover:bg-gray-50">
              <td class="px-4 py-3">
                <NuxtLink :to="`/app/projects/${prj.id}`" class="text-sm font-medium text-brand-600 hover:underline">
                  {{ prj.name }}
                </NuxtLink>
              </td>
              <td class="px-4 py-3">
                <span class="px-2 py-0.5 text-xs font-medium rounded-full" :class="statusClass(prj.status)">
                  {{ PROJECT_STATUS_LABELS[prj.status] }}
                </span>
              </td>
              <td class="px-4 py-3">
                <span class="w-4 h-4 inline-block rounded-full" :class="trafficClass(prj.trafficLight)"></span>
              </td>
              <td class="px-4 py-3 text-sm text-right">{{ formatCurrency(prj.budgetTotal) }}</td>
              <td class="px-4 py-3 text-sm text-right">{{ formatCurrency(store.getProjectActualCosts(prj.id).total) }}</td>
              <td class="px-4 py-3 text-sm text-right font-medium" :class="getUsageColor(prj)">
                {{ getUsagePercent(prj) }}%
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <!-- Budget Report -->
    <div v-if="activeTab === 'budget'" class="space-y-6">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-white p-4 rounded-xl border border-gray-200">
          <div class="text-xs text-gray-500 uppercase tracking-wide">Gesamtbudget</div>
          <div class="text-2xl font-bold text-gray-900 mt-1">{{ formatCurrency(totalBudget) }}</div>
        </div>
        <div class="bg-white p-4 rounded-xl border border-gray-200">
          <div class="text-xs text-gray-500 uppercase tracking-wide">Ist-Kosten</div>
          <div class="text-2xl font-bold text-gray-900 mt-1">{{ formatCurrency(totalActualCosts) }}</div>
        </div>
        <div class="bg-white p-4 rounded-xl border border-gray-200">
          <div class="text-xs text-gray-500 uppercase tracking-wide">Verfügbar</div>
          <div class="text-2xl font-bold text-green-600 mt-1">{{ formatCurrency(totalBudget - totalActualCosts) }}</div>
        </div>
        <div class="bg-white p-4 rounded-xl border border-gray-200">
          <div class="text-xs text-gray-500 uppercase tracking-wide">Personalkosten</div>
          <div class="text-2xl font-bold text-brand-600 mt-1">{{ formatCurrency(totalTimesheetCosts) }}</div>
        </div>
      </div>
      
      <!-- Per Project Budget -->
      <div class="bg-white rounded-xl border border-gray-200 p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Budget nach Projekt</h3>
        <div class="space-y-4">
          <div v-for="prj in store.projects" :key="prj.id">
            <div class="flex items-center justify-between mb-1">
              <span class="text-sm font-medium text-gray-900">{{ prj.name }}</span>
              <span class="text-sm text-gray-500">{{ formatCurrency(store.getProjectActualCosts(prj.id).total) }} / {{ formatCurrency(prj.budgetTotal) }}</span>
            </div>
            <div class="h-3 bg-gray-200 rounded-full overflow-hidden">
              <div 
                class="h-full rounded-full transition-all"
                :class="getBudgetBarColor(prj)"
                :style="{ width: `${Math.min(getUsagePercentNum(prj), 100)}%` }"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Timesheet Report -->
    <div v-if="activeTab === 'time'" class="space-y-6">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-white p-4 rounded-xl border border-gray-200">
          <div class="text-xs text-gray-500 uppercase tracking-wide">Gesamt Stunden</div>
          <div class="text-2xl font-bold text-gray-900 mt-1">{{ totalHours.toFixed(0) }}h</div>
        </div>
        <div class="bg-white p-4 rounded-xl border border-gray-200">
          <div class="text-xs text-gray-500 uppercase tracking-wide">Abrechenbar</div>
          <div class="text-2xl font-bold text-green-600 mt-1">{{ billableHours.toFixed(0) }}h</div>
        </div>
        <div class="bg-white p-4 rounded-xl border border-gray-200">
          <div class="text-xs text-gray-500 uppercase tracking-wide">Quote</div>
          <div class="text-2xl font-bold text-brand-600 mt-1">{{ billableQuote.toFixed(0) }}%</div>
        </div>
        <div class="bg-white p-4 rounded-xl border border-gray-200">
          <div class="text-xs text-gray-500 uppercase tracking-wide">Diesen Monat</div>
          <div class="text-2xl font-bold text-gray-900 mt-1">{{ thisMonthHours.toFixed(0) }}h</div>
        </div>
      </div>
      
      <!-- Hours by Employee -->
      <div class="bg-white rounded-xl border border-gray-200 p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Stunden nach Mitarbeiter</h3>
        <div class="space-y-3">
          <div v-for="emp in employeeHours" :key="emp.id" class="flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-sm font-medium">
                {{ emp.initials }}
              </div>
              <span class="text-sm font-medium text-gray-900">{{ emp.name }}</span>
            </div>
            <div class="text-sm font-bold text-gray-900">{{ emp.hours.toFixed(1) }}h</div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Team Report -->
    <div v-if="activeTab === 'team'" class="space-y-6">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-white p-4 rounded-xl border border-gray-200">
          <div class="text-xs text-gray-500 uppercase tracking-wide">Mitarbeiter</div>
          <div class="text-2xl font-bold text-gray-900 mt-1">{{ store.employees.length }}</div>
        </div>
        <div class="bg-white p-4 rounded-xl border border-gray-200">
          <div class="text-xs text-gray-500 uppercase tracking-wide">Intern</div>
          <div class="text-2xl font-bold text-green-600 mt-1">{{ store.internalEmployees.length }}</div>
        </div>
        <div class="bg-white p-4 rounded-xl border border-gray-200">
          <div class="text-xs text-gray-500 uppercase tracking-wide">Extern</div>
          <div class="text-2xl font-bold text-orange-600 mt-1">{{ store.externalEmployees.length }}</div>
        </div>
        <div class="bg-white p-4 rounded-xl border border-gray-200">
          <div class="text-xs text-gray-500 uppercase tracking-wide">Aktiv</div>
          <div class="text-2xl font-bold text-brand-600 mt-1">{{ store.activeEmployees.length }}</div>
        </div>
      </div>
      
      <!-- Employee Table -->
      <div class="bg-white rounded-xl border border-gray-200 overflow-hidden" v-if="permissions.can('employees:salary')">
        <div class="p-4 border-b border-gray-200">
          <h3 class="text-lg font-semibold text-gray-900">Mitarbeiter Übersicht</h3>
        </div>
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Abteilung</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Typ</th>
              <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Stundensatz</th>
              <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Projekte</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr v-for="emp in store.activeEmployees" :key="emp.id" class="hover:bg-gray-50">
              <td class="px-4 py-3 text-sm font-medium text-gray-900">{{ emp.firstName }} {{ emp.lastName }}</td>
              <td class="px-4 py-3 text-sm text-gray-500">{{ emp.department }}</td>
              <td class="px-4 py-3">
                <span class="px-2 py-0.5 text-xs font-medium rounded-full" :class="['freelance', 'contractor'].includes(emp.contractType) ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'">
                  {{ ['freelance', 'contractor'].includes(emp.contractType) ? 'Extern' : 'Intern' }}
                </span>
              </td>
              <td class="px-4 py-3 text-sm text-right">{{ emp.hourlyRate }}€</td>
              <td class="px-4 py-3 text-sm text-right">{{ store.getProjectsByEmployee(emp.id).length }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { PROJECT_STATUS_LABELS, type ProjectStatus, type TrafficLight } from '~/types'

definePageMeta({ layout: 'app' })

const store = useCoreStore()
const permissions = usePermissions()

const tabs = [
  { key: 'portfolio', label: 'Portfolio' },
  { key: 'budget', label: 'Budget' },
  { key: 'time', label: 'Zeiterfassung' },
  { key: 'team', label: 'Team' }
]

const activeTab = ref('portfolio')

// Portfolio
const activeProjects = computed(() => store.projects.filter(p => p.status === 'active').length)
const greenProjects = computed(() => store.projects.filter(p => p.trafficLight === 'green').length)
const yellowProjects = computed(() => store.projects.filter(p => p.trafficLight === 'yellow').length)
const redProjects = computed(() => store.projects.filter(p => p.trafficLight === 'red').length)

// Budget
const totalBudget = computed(() => store.projects.reduce((sum, p) => sum + p.budgetTotal, 0))
const totalActualCosts = computed(() => store.projects.reduce((sum, p) => sum + store.getProjectActualCosts(p.id).total, 0))
const totalTimesheetCosts = computed(() => store.timesheets.reduce((sum, t) => sum + (t.hours * t.hourlyRate), 0))

// Time
const totalHours = computed(() => store.timesheets.reduce((sum, t) => sum + t.hours, 0))
const billableHours = computed(() => store.timesheets.filter(t => t.billable).reduce((sum, t) => sum + t.hours, 0))
const billableQuote = computed(() => totalHours.value ? (billableHours.value / totalHours.value) * 100 : 0)

const thisMonthHours = computed(() => {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  return store.timesheets
    .filter(t => {
      const d = new Date(t.date)
      return d.getFullYear() === year && d.getMonth() === month
    })
    .reduce((sum, t) => sum + t.hours, 0)
})

const employeeHours = computed(() => {
  const map = new Map<string, { id: string, name: string, initials: string, hours: number }>()
  store.timesheets.forEach(t => {
    const emp = store.getEmployeeById(t.employeeId)
    if (!emp) return
    const key = emp.id
    if (!map.has(key)) {
      map.set(key, {
        id: emp.id,
        name: `${emp.firstName} ${emp.lastName}`,
        initials: `${emp.firstName[0]}${emp.lastName[0]}`,
        hours: 0
      })
    }
    map.get(key)!.hours += t.hours
  })
  return Array.from(map.values()).sort((a, b) => b.hours - a.hours)
})

// Helpers
function statusClass(status: ProjectStatus): string {
  const classes: Record<ProjectStatus, string> = {
    draft: 'bg-gray-100 text-gray-800',
    active: 'bg-green-100 text-green-800',
    on_hold: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-purple-100 text-purple-800',
    cancelled: 'bg-red-100 text-red-800'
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

function getUsagePercentNum(prj: { id: string, budgetTotal: number }): number {
  if (!prj.budgetTotal) return 0
  return (store.getProjectActualCosts(prj.id).total / prj.budgetTotal) * 100
}

function getUsagePercent(prj: { id: string, budgetTotal: number }): string {
  return getUsagePercentNum(prj).toFixed(0)
}

function getUsageColor(prj: { id: string, budgetTotal: number }): string {
  const pct = getUsagePercentNum(prj)
  if (pct > 100) return 'text-red-600'
  if (pct > 80) return 'text-yellow-600'
  return 'text-gray-900'
}

function getBudgetBarColor(prj: { id: string, budgetTotal: number }): string {
  const pct = getUsagePercentNum(prj)
  if (pct > 100) return 'bg-red-500'
  if (pct > 80) return 'bg-yellow-500'
  return 'bg-green-500'
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount)
}
</script>
