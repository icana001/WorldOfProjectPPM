<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Mitarbeiter</h1>
        <p class="text-gray-600 mt-1">Übersicht aller Mitarbeiter und externen Dienstleister</p>
      </div>
      <NuxtLink 
        v-if="permissions.can('employees:create')"
        to="/app/employees/new"
        class="btn-primary"
      >
        <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        Mitarbeiter anlegen
      </NuxtLink>
    </div>
    
    <!-- Filter Tabs -->
    <div class="mb-6 border-b border-gray-200">
      <nav class="-mb-px flex space-x-8">
        <button 
          @click="filter = 'all'"
          class="py-2 px-1 border-b-2 text-sm font-medium transition-colors"
          :class="filter === 'all' ? 'border-brand-500 text-brand-600' : 'border-transparent text-gray-500 hover:text-gray-700'"
        >
          Alle ({{ store.activeEmployees.length }})
        </button>
        <button 
          @click="filter = 'internal'"
          class="py-2 px-1 border-b-2 text-sm font-medium transition-colors"
          :class="filter === 'internal' ? 'border-brand-500 text-brand-600' : 'border-transparent text-gray-500 hover:text-gray-700'"
        >
          Interne ({{ store.internalEmployees.length }})
        </button>
        <button 
          @click="filter = 'external'"
          class="py-2 px-1 border-b-2 text-sm font-medium transition-colors"
          :class="filter === 'external' ? 'border-brand-500 text-brand-600' : 'border-transparent text-gray-500 hover:text-gray-700'"
        >
          Externe ({{ store.externalEmployees.length }})
        </button>
      </nav>
    </div>
    
    <!-- Search -->
    <div class="mb-4">
      <input 
        v-model="search"
        type="text"
        placeholder="Suchen nach Name, E-Mail, Abteilung..."
        class="w-full sm:w-96 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
      >
    </div>
    
    <!-- Employee Table -->
    <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mitarbeiter</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Abteilung</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vertragsart</th>
            <th v-if="canViewSalary" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stundensatz</th>
            <th v-if="canViewSalary" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Jahresgehalt</th>
            <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aktionen</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="emp in filteredEmployees" :key="emp.id" class="hover:bg-gray-50">
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="flex items-center">
                <div class="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" 
                     :class="isExternal(emp) ? 'bg-orange-100' : 'bg-brand-100'">
                  <span class="text-sm font-semibold" :class="isExternal(emp) ? 'text-orange-700' : 'text-brand-700'">
                    {{ emp.avatarInitials || emp.firstName[0] + emp.lastName[0] }}
                  </span>
                </div>
                <div class="ml-4">
                  <div class="text-sm font-medium text-gray-900">{{ emp.firstName }} {{ emp.lastName }}</div>
                  <div class="text-sm text-gray-500">{{ emp.email }}</div>
                </div>
              </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ emp.department }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ emp.position }}</td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="inline-flex px-2 py-1 text-xs font-medium rounded-full"
                    :class="contractTypeClass(emp.contractType)">
                {{ CONTRACT_TYPE_LABELS[emp.contractType] }}
              </span>
            </td>
            <td v-if="canViewSalary" class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              {{ formatCurrency(emp.hourlyRate) }}/h
            </td>
            <td v-if="canViewSalary" class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              <template v-if="emp.annualSalary">{{ formatCurrency(emp.annualSalary) }}</template>
              <template v-else-if="emp.dailyRate">{{ formatCurrency(emp.dailyRate) }}/Tag</template>
              <template v-else>-</template>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
              <NuxtLink 
                :to="`/app/employees/${emp.id}`"
                class="text-brand-600 hover:text-brand-900"
              >
                Details
              </NuxtLink>
            </td>
          </tr>
          <tr v-if="filteredEmployees.length === 0">
            <td :colspan="canViewSalary ? 7 : 5" class="px-6 py-12 text-center text-gray-500">
              Keine Mitarbeiter gefunden
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CONTRACT_TYPE_LABELS, type ContractType } from '~/types'

definePageMeta({ layout: 'app' })

const store = useCoreStore()
const permissions = usePermissions()

const filter = ref<'all' | 'internal' | 'external'>('all')
const search = ref('')

const canViewSalary = computed(() => permissions.can('employees:view_salary'))

const filteredEmployees = computed(() => {
  let employees = store.activeEmployees
  
  if (filter.value === 'internal') {
    employees = store.internalEmployees
  } else if (filter.value === 'external') {
    employees = store.externalEmployees
  }
  
  if (search.value) {
    const s = search.value.toLowerCase()
    employees = employees.filter(e => 
      e.firstName.toLowerCase().includes(s) ||
      e.lastName.toLowerCase().includes(s) ||
      e.email.toLowerCase().includes(s) ||
      e.department.toLowerCase().includes(s) ||
      e.position.toLowerCase().includes(s)
    )
  }
  
  return employees
})

function isExternal(emp: { contractType: ContractType }) {
  return ['freelance', 'contractor'].includes(emp.contractType)
}

function contractTypeClass(type: ContractType) {
  switch (type) {
    case 'permanent': return 'bg-green-100 text-green-800'
    case 'temporary': return 'bg-blue-100 text-blue-800'
    case 'freelance': return 'bg-orange-100 text-orange-800'
    case 'contractor': return 'bg-purple-100 text-purple-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(value)
}
</script>

<style scoped>
.btn-primary {
  @apply inline-flex items-center px-4 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 transition-colors;
}
</style>
