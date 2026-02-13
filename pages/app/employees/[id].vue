<template>
  <div>
    <div class="mb-6">
      <NuxtLink to="/app/employees" class="text-sm text-gray-500 hover:text-gray-700 flex items-center">
        <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
        Zurück zur Übersicht
      </NuxtLink>
    </div>
    
    <div v-if="employee" class="max-w-3xl">
      <div class="flex items-center justify-between mb-6">
        <div class="flex items-center space-x-4">
          <div class="w-16 h-16 rounded-full flex items-center justify-center"
               :class="isExternal ? 'bg-orange-100' : 'bg-brand-100'">
            <span class="text-xl font-bold" :class="isExternal ? 'text-orange-700' : 'text-brand-700'">
              {{ employee.avatarInitials || employee.firstName[0] + employee.lastName[0] }}
            </span>
          </div>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">{{ employee.firstName }} {{ employee.lastName }}</h1>
            <p class="text-gray-600">{{ employee.position }} • {{ employee.department }}</p>
          </div>
        </div>
        <span class="px-3 py-1 text-sm font-medium rounded-full"
              :class="isExternal ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'">
          {{ isExternal ? 'Extern' : 'Intern' }}
        </span>
      </div>
      
      <!-- Form -->
      <form @submit.prevent="saveEmployee" class="space-y-6">
        <!-- Basic Info -->
        <div class="bg-white rounded-xl border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Stammdaten</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Personalnummer</label>
              <input v-model="form.employeeNumber" type="text" class="input" :disabled="!canEdit">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">E-Mail</label>
              <input v-model="form.email" type="email" class="input" :disabled="!canEdit">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Vorname</label>
              <input v-model="form.firstName" type="text" class="input" :disabled="!canEdit">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Nachname</label>
              <input v-model="form.lastName" type="text" class="input" :disabled="!canEdit">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Abteilung</label>
              <input v-model="form.department" type="text" class="input" :disabled="!canEdit">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Position</label>
              <input v-model="form.position" type="text" class="input" :disabled="!canEdit">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">System-Rolle</label>
              <select v-model="form.toolRole" class="input" :disabled="!canEdit">
                <option v-for="(label, key) in TOOL_ROLE_LABELS" :key="key" :value="key">{{ label }}</option>
              </select>
            </div>
          </div>
        </div>
        
        <!-- Contract -->
        <div class="bg-white rounded-xl border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Vertragsdaten</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Vertragsart</label>
              <select v-model="form.contractType" class="input" :disabled="!canEdit">
                <option v-for="(label, key) in CONTRACT_TYPE_LABELS" :key="key" :value="key">{{ label }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Wochenstunden</label>
              <input v-model.number="form.weeklyHours" type="number" class="input" :disabled="!canEdit">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Vertragsbeginn</label>
              <input v-model="form.contractStart" type="date" class="input" :disabled="!canEdit">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Vertragsende (optional)</label>
              <input v-model="form.contractEnd" type="date" class="input" :disabled="!canEdit">
            </div>
            <div v-if="isExternalForm">
              <label class="block text-sm font-medium text-gray-700 mb-1">Firma</label>
              <input v-model="form.company" type="text" class="input" :disabled="!canEdit">
            </div>
          </div>
        </div>
        
        <!-- Costs (only visible for admin/controlling) -->
        <div v-if="canViewSalary" class="bg-white rounded-xl border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Kosten & Vergütung</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div v-if="!isExternalForm">
              <label class="block text-sm font-medium text-gray-700 mb-1">Jahresgehalt (brutto)</label>
              <div class="relative">
                <input v-model.number="form.annualSalary" type="number" class="input pr-8" :disabled="!canEdit">
                <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">€</span>
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Stundensatz</label>
              <div class="relative">
                <input v-model.number="form.hourlyRate" type="number" class="input pr-10" :disabled="!canEdit">
                <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">€/h</span>
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Interner Kostensatz</label>
              <div class="relative">
                <input v-model.number="form.costRate" type="number" class="input pr-10" :disabled="!canEdit">
                <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">€/h</span>
              </div>
            </div>
            <div v-if="isExternalForm">
              <label class="block text-sm font-medium text-gray-700 mb-1">Tagessatz</label>
              <div class="relative">
                <input v-model.number="form.dailyRate" type="number" class="input pr-12" :disabled="!canEdit">
                <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">€/Tag</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Project Assignments -->
        <div class="bg-white rounded-xl border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Projektzuordnungen</h2>
          <div v-if="projectAssignments.length === 0" class="text-gray-500 text-sm">
            Keine Projektzuordnungen
          </div>
          <div v-else class="space-y-2">
            <div v-for="pa in projectAssignments" :key="pa.id" class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <span class="font-medium text-gray-900">{{ getProjectName(pa.projectId) }}</span>
                <span class="ml-2 text-sm text-gray-500">{{ PROJECT_ROLE_LABELS[pa.projectRole] }}</span>
              </div>
              <span class="text-sm text-gray-600">{{ pa.allocation }}% Zuordnung</span>
            </div>
          </div>
        </div>
        
        <!-- Actions -->
        <div v-if="canEdit" class="flex items-center justify-end space-x-3">
          <NuxtLink to="/app/employees" class="btn-secondary">Abbrechen</NuxtLink>
          <button type="submit" class="btn-primary">Speichern</button>
        </div>
      </form>
    </div>
    
    <div v-else class="text-center py-12 text-gray-500">
      Mitarbeiter nicht gefunden
    </div>
  </div>
</template>

<script setup lang="ts">
import { TOOL_ROLE_LABELS, CONTRACT_TYPE_LABELS, PROJECT_ROLE_LABELS, type Employee } from '~/types'

definePageMeta({ layout: 'app' })

const route = useRoute()
const router = useRouter()
const store = useCoreStore()
const permissions = usePermissions()

const employeeId = route.params.id as string
const employee = computed(() => store.getEmployeeById(employeeId))

const canEdit = computed(() => permissions.can('employees:edit'))
const canViewSalary = computed(() => permissions.can('employees:view_salary'))

const form = reactive<Partial<Employee>>({})

const isExternal = computed(() => employee.value && ['freelance', 'contractor'].includes(employee.value.contractType))
const isExternalForm = computed(() => ['freelance', 'contractor'].includes(form.contractType || ''))

const projectAssignments = computed(() => 
  store.projectMembers.filter(pm => pm.employeeId === employeeId)
)

function getProjectName(projectId: string) {
  return store.getProjectById(projectId)?.name || 'Unbekannt'
}

// Initialize form
watchEffect(() => {
  if (employee.value) {
    Object.assign(form, { ...employee.value })
  }
})

function saveEmployee() {
  if (!canEdit.value) return
  store.updateEmployee(employeeId, form as Employee)
  router.push('/app/employees')
}
</script>

<style scoped>
.input {
  @apply w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 disabled:bg-gray-100 disabled:text-gray-500;
}
.btn-primary {
  @apply px-4 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 transition-colors;
}
.btn-secondary {
  @apply px-4 py-2 bg-white text-gray-700 text-sm font-medium rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors;
}
</style>
