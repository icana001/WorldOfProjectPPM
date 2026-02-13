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
    
    <div class="max-w-3xl">
      <h1 class="text-2xl font-bold text-gray-900 mb-6">Neuen Mitarbeiter anlegen</h1>
      
      <form @submit.prevent="createEmployee" class="space-y-6">
        <!-- Basic Info -->
        <div class="bg-white rounded-xl border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Stammdaten</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Personalnummer *</label>
              <input v-model="form.employeeNumber" type="text" class="input" required placeholder="z.B. MA-010">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">E-Mail *</label>
              <input v-model="form.email" type="email" class="input" required placeholder="vorname.nachname@firma.de">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Vorname *</label>
              <input v-model="form.firstName" type="text" class="input" required>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Nachname *</label>
              <input v-model="form.lastName" type="text" class="input" required>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Abteilung *</label>
              <input v-model="form.department" type="text" class="input" required placeholder="z.B. IT, Marketing, Vertrieb">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Position *</label>
              <input v-model="form.position" type="text" class="input" required placeholder="z.B. Entwickler, Designer">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">System-Rolle *</label>
              <select v-model="form.toolRole" class="input" required>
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
              <label class="block text-sm font-medium text-gray-700 mb-1">Vertragsart *</label>
              <select v-model="form.contractType" class="input" required>
                <option v-for="(label, key) in CONTRACT_TYPE_LABELS" :key="key" :value="key">{{ label }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Wochenstunden *</label>
              <input v-model.number="form.weeklyHours" type="number" class="input" required min="1" max="60">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Vertragsbeginn *</label>
              <input v-model="form.contractStart" type="date" class="input" required>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Vertragsende (optional)</label>
              <input v-model="form.contractEnd" type="date" class="input">
            </div>
            <div v-if="isExternal">
              <label class="block text-sm font-medium text-gray-700 mb-1">Firma</label>
              <input v-model="form.company" type="text" class="input" placeholder="Firmenname">
            </div>
          </div>
        </div>
        
        <!-- Costs -->
        <div class="bg-white rounded-xl border border-gray-200 p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Kosten & Vergütung</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div v-if="!isExternal">
              <label class="block text-sm font-medium text-gray-700 mb-1">Jahresgehalt (brutto)</label>
              <div class="relative">
                <input v-model.number="form.annualSalary" type="number" class="input pr-8" placeholder="0">
                <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">€</span>
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Stundensatz *</label>
              <div class="relative">
                <input v-model.number="form.hourlyRate" type="number" class="input pr-10" required min="0">
                <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">€/h</span>
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Interner Kostensatz *</label>
              <div class="relative">
                <input v-model.number="form.costRate" type="number" class="input pr-10" required min="0">
                <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">€/h</span>
              </div>
              <p class="text-xs text-gray-500 mt-1">Für interne Kalkulation (inkl. Overhead)</p>
            </div>
            <div v-if="isExternal">
              <label class="block text-sm font-medium text-gray-700 mb-1">Tagessatz</label>
              <div class="relative">
                <input v-model.number="form.dailyRate" type="number" class="input pr-12" placeholder="0">
                <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">€/Tag</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Actions -->
        <div class="flex items-center justify-end space-x-3">
          <NuxtLink to="/app/employees" class="btn-secondary">Abbrechen</NuxtLink>
          <button type="submit" class="btn-primary">Mitarbeiter anlegen</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { TOOL_ROLE_LABELS, CONTRACT_TYPE_LABELS, type Employee, type ToolRole, type ContractType } from '~/types'

definePageMeta({ layout: 'app' })

const router = useRouter()
const store = useCoreStore()

const form = reactive({
  employeeNumber: '',
  firstName: '',
  lastName: '',
  email: '',
  department: '',
  position: '',
  toolRole: 'employee' as ToolRole,
  contractType: 'permanent' as ContractType,
  contractStart: new Date().toISOString().split('T')[0],
  contractEnd: undefined as string | undefined,
  weeklyHours: 40,
  annualSalary: undefined as number | undefined,
  hourlyRate: 0,
  costRate: 0,
  dailyRate: undefined as number | undefined,
  company: undefined as string | undefined,
  isActive: true
})

const isExternal = computed(() => ['freelance', 'contractor'].includes(form.contractType))

function createEmployee() {
  const avatarInitials = form.firstName[0] + form.lastName[0]
  store.createEmployee({
    ...form,
    avatarInitials
  } as Omit<Employee, 'id'>)
  router.push('/app/employees')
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
