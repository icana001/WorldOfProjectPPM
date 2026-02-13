<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Vorhaben</h1>
        <p class="text-gray-600 mt-1">Strategische Initiativen und Programme</p>
      </div>
      <button 
        v-if="permissions.can('initiatives:create')"
        @click="showModal = true"
        class="btn-primary"
      >
        <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        Vorhaben anlegen
      </button>
    </div>
    
    <!-- Initiatives Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div 
        v-for="init in store.initiatives" 
        :key="init.id"
        class="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow"
      >
        <div class="flex items-start justify-between mb-4">
          <div>
            <span class="text-xs text-gray-400 font-mono">{{ init.code }}</span>
            <h3 class="text-lg font-semibold text-gray-900 mt-1">{{ init.name }}</h3>
          </div>
          <span class="px-2 py-1 text-xs font-medium rounded-full"
                :class="statusClass(init.status)">
            {{ INITIATIVE_STATUS_LABELS[init.status] }}
          </span>
        </div>
        
        <p class="text-sm text-gray-600 mb-4 line-clamp-2">{{ init.description }}</p>
        
        <div v-if="init.strategicGoal" class="mb-4 p-3 bg-brand-50 rounded-lg">
          <div class="text-xs text-brand-600 font-medium mb-1">Strategisches Ziel</div>
          <div class="text-sm text-brand-800">{{ init.strategicGoal }}</div>
        </div>
        
        <div class="grid grid-cols-2 gap-4 mb-4 text-sm">
          <div>
            <span class="text-gray-500">Budget:</span>
            <span class="font-medium text-gray-900 ml-1">{{ formatCurrency(init.budgetTotal) }}</span>
          </div>
          <div>
            <span class="text-gray-500">Verantwortlich:</span>
            <span class="font-medium text-gray-900 ml-1">{{ getOwnerName(init.ownerId) }}</span>
          </div>
          <div>
            <span class="text-gray-500">Start:</span>
            <span class="font-medium text-gray-900 ml-1">{{ formatDate(init.startDate) }}</span>
          </div>
          <div>
            <span class="text-gray-500">Ziel:</span>
            <span class="font-medium text-gray-900 ml-1">{{ formatDate(init.targetDate) }}</span>
          </div>
        </div>
        
        <!-- Zugeordnete Projekte -->
        <div class="border-t border-gray-100 pt-4">
          <div class="text-xs text-gray-500 uppercase tracking-wider mb-2">Projekte ({{ getProjectCount(init.id) }})</div>
          <div v-if="getProjectCount(init.id) === 0" class="text-sm text-gray-400">
            Keine Projekte zugeordnet
          </div>
          <div v-else class="flex flex-wrap gap-2">
            <NuxtLink 
              v-for="prj in getProjects(init.id).slice(0, 3)" 
              :key="prj.id"
              :to="`/app/projects/${prj.id}`"
              class="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200"
            >
              <span class="w-2 h-2 rounded-full mr-1.5" :class="trafficLightClass(prj.trafficLight)"></span>
              {{ prj.name }}
            </NuxtLink>
            <span v-if="getProjectCount(init.id) > 3" class="text-xs text-gray-400 self-center">
              +{{ getProjectCount(init.id) - 3 }} weitere
            </span>
          </div>
        </div>
        
        <div class="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
          <button 
            v-if="permissions.can('initiatives:edit')"
            @click="editInitiative(init)"
            class="text-sm text-brand-600 hover:text-brand-800"
          >
            Bearbeiten
          </button>
          <button 
            v-if="permissions.can('projects:create') && canCreateProject(init)"
            @click="createProjectFromInitiative(init)"
            class="text-sm text-green-600 hover:text-green-800"
          >
            → Projekt erstellen
          </button>
        </div>
      </div>
      
      <div v-if="store.initiatives.length === 0" class="col-span-2 text-center py-12 text-gray-500">
        Keine Vorhaben vorhanden
      </div>
    </div>
    
    <!-- Create/Edit Modal -->
    <UiModal v-model="showModal" :title="editingInit ? 'Vorhaben bearbeiten' : 'Neues Vorhaben'">
      <form @submit.prevent="saveInitiative" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Code *</label>
            <input v-model="form.code" type="text" class="input" required placeholder="z.B. INIT-2026-004">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Status *</label>
            <select v-model="form.status" class="input" required>
              <option v-for="(label, key) in INITIATIVE_STATUS_LABELS" :key="key" :value="key">{{ label }}</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Name *</label>
          <input v-model="form.name" type="text" class="input" required>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Beschreibung *</label>
          <textarea v-model="form.description" class="input" rows="3" required></textarea>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Strategisches Ziel</label>
          <input v-model="form.strategicGoal" type="text" class="input" placeholder="z.B. Effizienzsteigerung um 30%">
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Verantwortlich *</label>
            <select v-model="form.ownerId" class="input" required>
              <option v-for="emp in store.activeEmployees" :key="emp.id" :value="emp.id">
                {{ emp.firstName }} {{ emp.lastName }}
              </option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Budget *</label>
            <div class="relative">
              <input v-model.number="form.budgetTotal" type="number" class="input pr-8" required min="0">
              <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">€</span>
            </div>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Startdatum *</label>
            <input v-model="form.startDate" type="date" class="input" required>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Zieldatum *</label>
            <input v-model="form.targetDate" type="date" class="input" required>
          </div>
        </div>
        <div class="flex justify-end space-x-3 pt-4">
          <button type="button" @click="closeModal" class="btn-secondary">Abbrechen</button>
          <button type="submit" class="btn-primary">{{ editingInit ? 'Speichern' : 'Anlegen' }}</button>
        </div>
      </form>
    </UiModal>
  </div>
</template>

<script setup lang="ts">
import { INITIATIVE_STATUS_LABELS, type Initiative, type InitiativeStatus, type TrafficLight } from '~/types'

definePageMeta({ layout: 'app' })

const router = useRouter()
const store = useCoreStore()
const permissions = usePermissions()

const showModal = ref(false)
const editingInit = ref<Initiative | null>(null)

const form = reactive({
  code: '',
  name: '',
  description: '',
  status: 'idea' as InitiativeStatus,
  ownerId: '',
  strategicGoal: '',
  budgetTotal: 0,
  startDate: new Date().toISOString().split('T')[0],
  targetDate: ''
})

function getOwnerName(ownerId: string) {
  return store.getEmployeeFullName(ownerId)
}

function getProjects(initId: string) {
  return store.getProjectsByInitiative(initId)
}

function getProjectCount(initId: string) {
  return store.getProjectsByInitiative(initId).length
}

function canCreateProject(init: Initiative) {
  return init.status === 'approved' || init.status === 'active'
}

function statusClass(status: InitiativeStatus) {
  switch (status) {
    case 'idea': return 'bg-gray-100 text-gray-800'
    case 'approved': return 'bg-blue-100 text-blue-800'
    case 'active': return 'bg-green-100 text-green-800'
    case 'completed': return 'bg-purple-100 text-purple-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

function trafficLightClass(tl: TrafficLight) {
  switch (tl) {
    case 'green': return 'bg-green-500'
    case 'yellow': return 'bg-yellow-500'
    case 'red': return 'bg-red-500'
    default: return 'bg-gray-400'
  }
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value)
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('de-DE')
}

function editInitiative(init: Initiative) {
  editingInit.value = init
  Object.assign(form, {
    code: init.code,
    name: init.name,
    description: init.description,
    status: init.status,
    ownerId: init.ownerId,
    strategicGoal: init.strategicGoal || '',
    budgetTotal: init.budgetTotal,
    startDate: init.startDate,
    targetDate: init.targetDate
  })
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingInit.value = null
  resetForm()
}

function resetForm() {
  form.code = ''
  form.name = ''
  form.description = ''
  form.status = 'idea'
  form.ownerId = ''
  form.strategicGoal = ''
  form.budgetTotal = 0
  form.startDate = new Date().toISOString().split('T')[0]
  form.targetDate = ''
}

function saveInitiative() {
  const data = {
    code: form.code,
    name: form.name,
    description: form.description,
    status: form.status,
    ownerId: form.ownerId,
    strategicGoal: form.strategicGoal || undefined,
    budgetTotal: form.budgetTotal,
    startDate: form.startDate,
    targetDate: form.targetDate
  }
  
  if (editingInit.value) {
    store.updateInitiative(editingInit.value.id, data)
  } else {
    store.createInitiative(data as Omit<Initiative, 'id' | 'createdAt'>)
  }
  closeModal()
}

function createProjectFromInitiative(init: Initiative) {
  router.push({
    path: '/app/projects/new',
    query: { initiativeId: init.id }
  })
}
</script>

<style scoped>
.input {
  @apply w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500;
}
.btn-primary {
  @apply inline-flex items-center px-4 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 transition-colors;
}
.btn-secondary {
  @apply px-4 py-2 bg-white text-gray-700 text-sm font-medium rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors;
}
</style>
