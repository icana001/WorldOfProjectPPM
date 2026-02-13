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
        <h1 class="text-2xl font-bold text-gray-900">{{ project.name }}</h1>
        <p class="text-gray-500">Berichte</p>
      </div>
    </div>
    
    <!-- Sub-Navigation -->
    <div class="flex space-x-1 border-b border-gray-200 mb-6 overflow-x-auto">
      <NuxtLink 
        :to="`/app/projects/${projectId}`"
        class="px-4 py-2 border-b-2 border-transparent text-gray-500 hover:text-gray-700 text-sm"
      >
        Überblick
      </NuxtLink>
      <NuxtLink 
        :to="`/app/projects/${projectId}/meetings`"
        class="px-4 py-2 border-b-2 border-transparent text-gray-500 hover:text-gray-700 text-sm"
      >
        Meeting Notes
      </NuxtLink>
      <NuxtLink 
        :to="`/app/projects/${projectId}/board`"
        class="px-4 py-2 border-b-2 border-transparent text-gray-500 hover:text-gray-700 text-sm"
      >
        Kanban Board
      </NuxtLink>
      <NuxtLink 
        :to="`/app/projects/${projectId}/timesheets`"
        class="px-4 py-2 border-b-2 border-transparent text-gray-500 hover:text-gray-700 text-sm"
      >
        Zeiterfassung
      </NuxtLink>
      <NuxtLink 
        :to="`/app/projects/${projectId}/reports`"
        class="px-4 py-2 border-b-2 border-brand-600 text-brand-600 font-medium text-sm"
      >
        Berichte
      </NuxtLink>
    </div>
    
    <!-- Period Selector -->
    <div class="bg-white rounded-xl border border-gray-200 p-4 mb-6">
      <div class="flex flex-wrap items-center gap-4">
        <label class="text-sm text-gray-600">Zeitraum:</label>
        <div class="flex gap-2">
          <input 
            v-model="periodStart"
            type="date"
            class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
          />
          <span class="text-gray-400 self-center">–</span>
          <input 
            v-model="periodEnd"
            type="date"
            class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
          />
        </div>
        <div class="flex gap-2">
          <button 
            @click="setThisWeek" 
            class="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            Diese Woche
          </button>
          <button 
            @click="setThisMonth" 
            class="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            Dieser Monat
          </button>
        </div>
      </div>
    </div>
    
    <!-- Reports Grid -->
    <div class="grid md:grid-cols-2 gap-6">
      <!-- Weekly Digest -->
      <div class="bg-white rounded-xl border border-gray-200 p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900">Weekly Digest</h2>
          <button 
            @click="generateDigest"
            :disabled="generatingDigest"
            class="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm hover:bg-brand-700 disabled:opacity-50"
          >
            {{ generatingDigest ? 'Generiere...' : 'Generieren' }}
          </button>
        </div>
        
        <div v-if="!weeklyDigest" class="text-center py-8 text-gray-500 text-sm">
          Klicken Sie auf "Generieren" um den Weekly Digest zu erstellen
        </div>
        <div v-else class="prose prose-sm max-w-none">
          <pre class="whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-4 rounded-lg overflow-auto max-h-80">{{ weeklyDigest }}</pre>
        </div>
      </div>
      
      <!-- Leistungsnachweis -->
      <div class="bg-white rounded-xl border border-gray-200 p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900">Leistungsnachweis</h2>
          <div class="flex gap-2">
            <button 
              @click="generateLeistungsnachweis"
              :disabled="generatingLN"
              class="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm hover:bg-brand-700 disabled:opacity-50"
            >
              {{ generatingLN ? 'Generiere...' : 'Erstellen' }}
            </button>
            <button 
              @click="generateAiLeistungsnachweis"
              :disabled="generatingAiLN"
              class="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg text-sm hover:from-purple-700 hover:to-blue-700 disabled:opacity-50"
            >
              {{ generatingAiLN ? '...' : '✨ AI' }}
            </button>
          </div>
        </div>
        
        <div v-if="!leistungsnachweis" class="text-center py-8 text-gray-500 text-sm">
          Erstellen Sie einen Leistungsnachweis für den gewählten Zeitraum
        </div>
        <div v-else class="prose prose-sm max-w-none">
          <pre class="whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-4 rounded-lg overflow-auto max-h-80">{{ leistungsnachweis }}</pre>
        </div>
      </div>
      
      <!-- Portfolio Overview -->
      <div class="bg-white rounded-xl border border-gray-200 p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900">Portfolio-Übersicht</h2>
          <button 
            @click="showPortfolio = true"
            class="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm hover:bg-brand-700"
          >
            Anzeigen
          </button>
        </div>
        
        <div v-if="!showPortfolio" class="text-center py-8 text-gray-500 text-sm">
          Übersicht aller Projekte im Portfolio
        </div>
        <div v-else class="space-y-3">
          <div 
            v-for="p in portfolioOverview" 
            :key="p.id"
            class="p-3 bg-gray-50 rounded-lg"
          >
            <div class="flex items-center justify-between mb-2">
              <span class="font-medium text-gray-900">{{ p.name }}</span>
              <span 
                class="px-2 py-0.5 text-xs rounded-full font-medium"
                :class="{
                  'bg-green-100 text-green-800': p.status === 'green',
                  'bg-yellow-100 text-yellow-800': p.status === 'yellow',
                  'bg-red-100 text-red-800': p.status === 'red'
                }"
              >
                {{ p.status === 'green' ? 'Im Plan' : p.status === 'yellow' ? 'Achtung' : 'Kritisch' }}
              </span>
            </div>
            <div class="grid grid-cols-3 gap-2 text-xs text-gray-500">
              <div>Tasks: {{ p.taskCount }}</div>
              <div>Risiken: {{ p.riskCount }}</div>
              <div>Stunden: {{ p.totalHours }}h</div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Export -->
      <div class="bg-white rounded-xl border border-gray-200 p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Export</h2>
        
        <div class="space-y-3">
          <button 
            @click="exportReport('pdf')"
            class="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <div class="flex items-center space-x-3">
              <span class="text-red-500">📄</span>
              <span class="text-sm font-medium text-gray-900">PDF exportieren</span>
            </div>
            <span class="text-xs text-gray-500">Projektbericht</span>
          </button>
          
          <button 
            @click="exportReport('excel')"
            class="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <div class="flex items-center space-x-3">
              <span class="text-green-500">📊</span>
              <span class="text-sm font-medium text-gray-900">Excel exportieren</span>
            </div>
            <span class="text-xs text-gray-500">Tabellarisch</span>
          </button>
          
          <button 
            @click="exportReport('json')"
            class="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <div class="flex items-center space-x-3">
              <span class="text-blue-500">{ }</span>
              <span class="text-sm font-medium text-gray-900">JSON exportieren</span>
            </div>
            <span class="text-xs text-gray-500">Rohdaten</span>
          </button>
        </div>
        
        <div v-if="lastExport" class="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <p class="text-sm text-green-800">✓ Export erstellt: {{ lastExport }}</p>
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

// Period
const now = new Date()
const startOfWeek = new Date(now)
startOfWeek.setDate(now.getDate() - now.getDay() + 1)
const endOfWeek = new Date(startOfWeek)
endOfWeek.setDate(startOfWeek.getDate() + 6)

const periodStart = ref(startOfWeek.toISOString().split('T')[0])
const periodEnd = ref(endOfWeek.toISOString().split('T')[0])

function setThisWeek() {
  const now = new Date()
  const start = new Date(now)
  start.setDate(now.getDate() - now.getDay() + 1)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  periodStart.value = start.toISOString().split('T')[0]
  periodEnd.value = end.toISOString().split('T')[0]
}

function setThisMonth() {
  const now = new Date()
  periodStart.value = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
  periodEnd.value = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0]
}

// Weekly Digest
const weeklyDigest = ref<string | null>(null)
const generatingDigest = ref(false)

async function generateDigest() {
  generatingDigest.value = true
  await new Promise(r => setTimeout(r, 600))
  weeklyDigest.value = store.generateWeeklyDigest(projectId.value, periodStart.value, periodEnd.value)
  generatingDigest.value = false
}

// Leistungsnachweis
const leistungsnachweis = ref<string | null>(null)
const generatingLN = ref(false)
const generatingAiLN = ref(false)

async function generateLeistungsnachweis() {
  generatingLN.value = true
  await new Promise(r => setTimeout(r, 600))
  leistungsnachweis.value = store.generateLeistungsnachweis(projectId.value, periodStart.value, periodEnd.value)
  generatingLN.value = false
}

async function generateAiLeistungsnachweis() {
  generatingAiLN.value = true
  await new Promise(r => setTimeout(r, 800))
  leistungsnachweis.value = store.generateAiLeistungsnachweis(projectId.value, periodStart.value, periodEnd.value)
  generatingAiLN.value = false
}

// Portfolio
const showPortfolio = ref(false)
const portfolioOverview = computed(() => store.getPortfolioOverview())

// Export
const lastExport = ref<string | null>(null)

async function exportReport(format: 'pdf' | 'excel' | 'json') {
  lastExport.value = null
  await new Promise(r => setTimeout(r, 500))
  const filename = store.exportReport(projectId.value, format)
  lastExport.value = filename
}
</script>
