<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Kostenübersicht</h1>
        <p class="text-gray-600 mt-1">Fixkosten, Sachkosten und Projektkosten</p>
      </div>
      <button 
        v-if="permissions.can('costs:create')"
        @click="showModal = true"
        class="btn-primary"
      >
        <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        Kosten erfassen
      </button>
    </div>
    
    <!-- Summary Cards -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
      <div class="bg-white p-5 rounded-xl border border-gray-200">
        <div class="text-sm text-gray-500 mb-1">Monatliche Fixkosten</div>
        <div class="text-2xl font-bold text-gray-900">{{ formatCurrency(store.calculateMonthlyFixedCosts) }}</div>
      </div>
      <div class="bg-white p-5 rounded-xl border border-gray-200">
        <div class="text-sm text-gray-500 mb-1">Globale Fixkosten</div>
        <div class="text-2xl font-bold text-gray-900">{{ store.globalFixedCosts.length }}</div>
        <div class="text-xs text-gray-400">Positionen</div>
      </div>
      <div class="bg-white p-5 rounded-xl border border-gray-200">
        <div class="text-sm text-gray-500 mb-1">Projekt-Kosten</div>
        <div class="text-2xl font-bold text-gray-900">{{ projectCosts.length }}</div>
        <div class="text-xs text-gray-400">Positionen</div>
      </div>
      <div class="bg-white p-5 rounded-xl border border-gray-200">
        <div class="text-sm text-gray-500 mb-1">Gesamt (alle)</div>
        <div class="text-2xl font-bold text-brand-600">{{ formatCurrency(totalCosts) }}</div>
      </div>
    </div>
    
    <!-- Filter Tabs -->
    <div class="mb-6 border-b border-gray-200">
      <nav class="-mb-px flex space-x-8">
        <button 
          @click="filter = 'all'"
          class="tab-btn"
          :class="filter === 'all' ? 'tab-btn-active' : ''"
        >
          Alle
        </button>
        <button 
          @click="filter = 'global'"
          class="tab-btn"
          :class="filter === 'global' ? 'tab-btn-active' : ''"
        >
          Globale Fixkosten
        </button>
        <button 
          @click="filter = 'project'"
          class="tab-btn"
          :class="filter === 'project' ? 'tab-btn-active' : ''"
        >
          Projektkosten
        </button>
      </nav>
    </div>
    
    <!-- Costs Table -->
    <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bezeichnung</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kategorie</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Projekt</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Wiederholung</th>
            <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Betrag</th>
            <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aktionen</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="cost in filteredCosts" :key="cost.id" class="hover:bg-gray-50">
            <td class="px-6 py-4">
              <div class="text-sm font-medium text-gray-900">{{ cost.name }}</div>
              <div v-if="cost.description" class="text-sm text-gray-500">{{ cost.description }}</div>
              <div v-if="cost.supplier" class="text-xs text-gray-400 mt-1">Lieferant: {{ cost.supplier }}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="inline-flex px-2 py-1 text-xs font-medium rounded-full"
                    :class="categoryClass(cost.category)">
                {{ COST_CATEGORY_LABELS[cost.category] }}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              <template v-if="cost.projectId">
                <NuxtLink :to="`/app/projects/${cost.projectId}`" class="text-brand-600 hover:text-brand-800">
                  {{ getProjectName(cost.projectId) }}
                </NuxtLink>
              </template>
              <template v-else>
                <span class="text-gray-400">Global</span>
              </template>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              {{ RECURRENCE_LABELS[cost.recurrence] }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 text-right">
              {{ formatCurrency(cost.amount) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-right">
              <button 
                v-if="permissions.can('costs:edit')"
                @click="editCost(cost)"
                class="text-brand-600 hover:text-brand-900 mr-3"
              >
                Bearbeiten
              </button>
              <button 
                v-if="permissions.can('costs:delete')"
                @click="deleteCost(cost.id)"
                class="text-red-600 hover:text-red-900"
              >
                Löschen
              </button>
            </td>
          </tr>
          <tr v-if="filteredCosts.length === 0">
            <td colspan="6" class="px-6 py-12 text-center text-gray-500">
              Keine Kosten gefunden
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <!-- Create/Edit Modal -->
    <UiModal v-model="showModal" :title="editingCost ? 'Kosten bearbeiten' : 'Kosten erfassen'">
      <form @submit.prevent="saveCost" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Bezeichnung *</label>
          <input v-model="form.name" type="text" class="input" required>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Beschreibung</label>
          <textarea v-model="form.description" class="input" rows="2"></textarea>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Kategorie *</label>
            <select v-model="form.category" class="input" required>
              <option v-for="(label, key) in COST_CATEGORY_LABELS" :key="key" :value="key">{{ label }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Betrag *</label>
            <div class="relative">
              <input v-model.number="form.amount" type="number" class="input pr-8" required min="0" step="0.01">
              <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">€</span>
            </div>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Wiederholung *</label>
            <select v-model="form.recurrence" class="input" required>
              <option v-for="(label, key) in RECURRENCE_LABELS" :key="key" :value="key">{{ label }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Datum *</label>
            <input v-model="form.date" type="date" class="input" required>
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Projekt (optional)</label>
          <select v-model="form.projectId" class="input">
            <option value="">Globale Fixkosten</option>
            <option v-for="prj in store.activeProjects" :key="prj.id" :value="prj.id">{{ prj.name }}</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Lieferant</label>
          <input v-model="form.supplier" type="text" class="input">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Rechnungsnummer</label>
          <input v-model="form.invoiceNumber" type="text" class="input">
        </div>
        <div class="flex justify-end space-x-3 pt-4">
          <button type="button" @click="closeModal" class="btn-secondary">Abbrechen</button>
          <button type="submit" class="btn-primary">{{ editingCost ? 'Speichern' : 'Anlegen' }}</button>
        </div>
      </form>
    </UiModal>
  </div>
</template>

<script setup lang="ts">
import { COST_CATEGORY_LABELS, RECURRENCE_LABELS, type CostEntry, type CostCategory, type RecurrenceType } from '~/types'

definePageMeta({ layout: 'app' })

const store = useCoreStore()
const permissions = usePermissions()

const filter = ref<'all' | 'global' | 'project'>('all')
const showModal = ref(false)
const editingCost = ref<CostEntry | null>(null)

const form = reactive({
  name: '',
  description: '',
  category: 'fixed' as CostCategory,
  amount: 0,
  recurrence: 'monthly' as RecurrenceType,
  date: new Date().toISOString().split('T')[0],
  projectId: '' as string | undefined,
  supplier: '',
  invoiceNumber: ''
})

const projectCosts = computed(() => store.costEntries.filter(c => c.projectId))

const filteredCosts = computed(() => {
  switch (filter.value) {
    case 'global': return store.globalFixedCosts
    case 'project': return projectCosts.value
    default: return store.costEntries
  }
})

const totalCosts = computed(() => store.costEntries.reduce((sum, c) => sum + c.amount, 0))

function getProjectName(projectId: string) {
  return store.getProjectById(projectId)?.name || 'Unbekannt'
}

function categoryClass(category: CostCategory) {
  switch (category) {
    case 'internal_staff': return 'bg-blue-100 text-blue-800'
    case 'external_staff': return 'bg-purple-100 text-purple-800'
    case 'material': return 'bg-green-100 text-green-800'
    case 'fixed': return 'bg-orange-100 text-orange-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(value)
}

function editCost(cost: CostEntry) {
  editingCost.value = cost
  Object.assign(form, {
    name: cost.name,
    description: cost.description || '',
    category: cost.category,
    amount: cost.amount,
    recurrence: cost.recurrence,
    date: cost.date,
    projectId: cost.projectId || '',
    supplier: cost.supplier || '',
    invoiceNumber: cost.invoiceNumber || ''
  })
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingCost.value = null
  resetForm()
}

function resetForm() {
  form.name = ''
  form.description = ''
  form.category = 'fixed'
  form.amount = 0
  form.recurrence = 'monthly'
  form.date = new Date().toISOString().split('T')[0]
  form.projectId = ''
  form.supplier = ''
  form.invoiceNumber = ''
}

function saveCost() {
  const data = {
    name: form.name,
    description: form.description || undefined,
    category: form.category,
    amount: form.amount,
    recurrence: form.recurrence,
    date: form.date,
    projectId: form.projectId || undefined,
    supplier: form.supplier || undefined,
    invoiceNumber: form.invoiceNumber || undefined
  }
  
  if (editingCost.value) {
    store.updateCostEntry(editingCost.value.id, data)
  } else {
    store.createCostEntry(data as Omit<CostEntry, 'id' | 'createdAt'>)
  }
  closeModal()
}

function deleteCost(id: string) {
  if (confirm('Kostenposition wirklich löschen?')) {
    store.deleteCostEntry(id)
  }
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
.tab-btn {
  @apply py-2 px-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors;
}
.tab-btn-active {
  @apply border-brand-500 text-brand-600;
}
</style>
