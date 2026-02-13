<template>
  <div class="max-w-3xl mx-auto">
    <div class="mb-6">
      <NuxtLink to="/app/projects" class="text-sm text-brand-600 hover:text-brand-800 flex items-center gap-1">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
        Zurück zur Projektliste
      </NuxtLink>
      <h1 class="text-2xl font-bold text-gray-900 mt-2">Neues Projekt anlegen</h1>
      <p v-if="linkedInitiative" class="text-gray-600 mt-1">
        Verknüpft mit Vorhaben: <strong>{{ linkedInitiative.name }}</strong>
      </p>
    </div>

    <form @submit.prevent="createProject" class="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Projektnummer *</label>
          <input v-model="form.code" type="text" class="input" required placeholder="z.B. PRJ-2025-010">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select v-model="form.status" class="input">
            <option v-for="(label, key) in PROJECT_STATUS_LABELS" :key="key" :value="key">{{ label }}</option>
          </select>
        </div>
      </div>
      
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Projektname *</label>
        <input v-model="form.name" type="text" class="input" required>
      </div>
      
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Beschreibung</label>
        <textarea v-model="form.description" class="input" rows="3"></textarea>
      </div>
      
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Vorhaben</label>
          <select v-model="form.initiativeId" class="input">
            <option value="">– Ohne Vorhaben –</option>
            <option v-for="init in activeInitiatives" :key="init.id" :value="init.id">
              {{ init.code }} – {{ init.name }}
            </option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Ampelstatus</label>
          <select v-model="form.trafficLight" class="input">
            <option value="green">🟢 Grün</option>
            <option value="yellow">🟡 Gelb</option>
            <option value="red">🔴 Rot</option>
          </select>
        </div>
      </div>
      
      <div class="border-t border-gray-200 pt-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Zeitplanung</h3>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Geplanter Start *</label>
            <input v-model="form.plannedStart" type="date" class="input" required>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Geplantes Ende *</label>
            <input v-model="form.plannedEnd" type="date" class="input" required>
          </div>
        </div>
      </div>
      
      <div class="border-t border-gray-200 pt-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Budget</h3>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Gesamtbudget *</label>
            <div class="relative">
              <input v-model.number="form.budgetTotal" type="number" class="input pr-8" required min="0">
              <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">€</span>
            </div>
          </div>
        </div>
        <div class="grid grid-cols-4 gap-4 mt-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Intern</label>
            <input v-model.number="form.budgetInternal" type="number" class="input" min="0" placeholder="0">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Extern</label>
            <input v-model.number="form.budgetExternal" type="number" class="input" min="0" placeholder="0">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Material</label>
            <input v-model.number="form.budgetMaterial" type="number" class="input" min="0" placeholder="0">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Fix</label>
            <input v-model.number="form.budgetFixed" type="number" class="input" min="0" placeholder="0">
          </div>
        </div>
      </div>
      
      <div class="flex justify-end space-x-3 pt-4 border-t border-gray-200">
        <NuxtLink to="/app/projects" class="btn-secondary">Abbrechen</NuxtLink>
        <button type="submit" class="btn-primary">Projekt anlegen</button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { PROJECT_STATUS_LABELS, type ProjectStatus, type TrafficLight } from '~/types'

definePageMeta({ layout: 'app' })

const router = useRouter()
const route = useRoute()
const store = useCoreStore()

const linkedInitiativeId = route.query.initiativeId as string | undefined
const linkedInitiative = computed(() => linkedInitiativeId ? store.initiatives.find(i => i.id === linkedInitiativeId) : null)

const activeInitiatives = computed(() => store.initiatives.filter(i => i.status === 'approved' || i.status === 'active'))

const form = reactive({
  code: '',
  name: linkedInitiative.value ? `${linkedInitiative.value.name} - Projekt` : '',
  description: '',
  initiativeId: linkedInitiativeId || '',
  status: 'draft' as ProjectStatus,
  plannedStart: new Date().toISOString().split('T')[0],
  plannedEnd: '',
  budgetTotal: linkedInitiative.value ? Math.round(linkedInitiative.value.budgetTotal * 0.3) : 0,
  budgetInternal: 0,
  budgetExternal: 0,
  budgetMaterial: 0,
  budgetFixed: 0,
  trafficLight: 'green' as TrafficLight
})

function createProject() {
  const project = store.createProject({
    code: form.code,
    name: form.name,
    description: form.description,
    initiativeId: form.initiativeId || undefined,
    status: form.status,
    plannedStart: form.plannedStart,
    plannedEnd: form.plannedEnd,
    budgetTotal: form.budgetTotal,
    budgetInternal: form.budgetInternal,
    budgetExternal: form.budgetExternal,
    budgetMaterial: form.budgetMaterial,
    budgetFixed: form.budgetFixed,
    trafficLight: form.trafficLight
  })
  router.push(`/app/projects/${project.id}`)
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
  @apply inline-flex items-center px-4 py-2 bg-white text-gray-700 text-sm font-medium rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors;
}
</style>
