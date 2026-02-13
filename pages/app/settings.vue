<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-900 mb-6">Einstellungen</h1>
    
    <div class="grid lg:grid-cols-2 gap-6">
      <!-- DSGVO Info -->
      <div class="bg-white rounded-xl border border-gray-200 p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">DSGVO-Hinweis</h2>
        <div class="prose prose-sm text-gray-600">
          <p class="mb-3">
            <strong>Datenspeicherung:</strong> Alle Daten werden ausschließlich lokal in Ihrem Browser 
            (LocalStorage) gespeichert. Es findet keine Übertragung zu externen Servern statt.
          </p>
          <p class="mb-3">
            <strong>Keine Tracking-Cookies:</strong> Diese Anwendung verwendet keine Tracking-Cookies 
            oder Analytics-Dienste.
          </p>
          <p class="mb-3">
            <strong>Ihre Rechte:</strong> Sie können jederzeit alle Daten löschen, indem Sie den 
            Browser-Speicher leeren oder die "Demo-Daten zurücksetzen"-Funktion nutzen.
          </p>
          <p class="text-xs text-gray-400 mt-4">
            Demo-Anwendung – keine echten personenbezogenen Daten speichern.
          </p>
        </div>
      </div>
      
      <!-- Roles -->
      <div class="bg-white rounded-xl border border-gray-200 p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Rollen & Berechtigungen</h2>
        <div class="space-y-3">
          <div class="p-3 bg-gray-50 rounded-lg">
            <div class="flex items-center justify-between">
              <span class="font-medium text-gray-900">Admin</span>
              <span class="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-full">Vollzugriff</span>
            </div>
            <p class="text-sm text-gray-500 mt-1">
              Alle Rechte: Projekte, Benutzer, Einstellungen, Reports, Audit-Log
            </p>
          </div>
          
          <div class="p-3 bg-gray-50 rounded-lg">
            <div class="flex items-center justify-between">
              <span class="font-medium text-gray-900">Projektleiter</span>
              <span class="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">Erweitert</span>
            </div>
            <p class="text-sm text-gray-500 mt-1">
              Eigene Projekte verwalten, Tasks zuweisen, Meetings, Zeiterfassung, Reports
            </p>
          </div>
          
          <div class="p-3 bg-gray-50 rounded-lg">
            <div class="flex items-center justify-between">
              <span class="font-medium text-gray-900">Mitarbeiter</span>
              <span class="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">Standard</span>
            </div>
            <p class="text-sm text-gray-500 mt-1">
              Zugewiesene Tasks bearbeiten, Zeiten erfassen, eigene Aufgaben sehen
            </p>
          </div>
          
          <div class="p-3 bg-gray-50 rounded-lg">
            <div class="flex items-center justify-between">
              <span class="font-medium text-gray-900">Gast</span>
              <span class="text-xs px-2 py-1 bg-gray-200 text-gray-700 rounded-full">Nur Lesen</span>
            </div>
            <p class="text-sm text-gray-500 mt-1">
              Projekte und Reports ansehen, keine Bearbeitungsrechte
            </p>
          </div>
        </div>
        
        <div class="mt-4 p-3 bg-brand-50 border border-brand-200 rounded-lg">
          <p class="text-sm text-brand-800">
            <strong>Aktueller Benutzer:</strong> {{ store.currentUser.name }} 
            <span class="text-xs">({{ store.currentUser.role }})</span>
          </p>
        </div>
      </div>
      
      <!-- Audit Log -->
      <div class="bg-white rounded-xl border border-gray-200 p-6 lg:col-span-2">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900">Audit-Log</h2>
          <span class="text-xs text-gray-500">{{ store.auditLog.length }} Einräge</span>
        </div>
        
        <div v-if="store.auditLog.length === 0" class="text-center py-8 text-gray-500">
          Keine Audit-Einträge vorhanden
        </div>
        
        <div v-else class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Zeitstempel</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Benutzer</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Aktion</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Entität</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Entitäts-ID</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <tr v-for="entry in paginatedAuditLog" :key="entry.id" class="hover:bg-gray-50">
                <td class="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">
                  {{ formatDateTime(entry.at) }}
                </td>
                <td class="px-4 py-3 text-sm text-gray-900">
                  {{ entry.user }}
                </td>
                <td class="px-4 py-3 text-sm text-gray-700">
                  {{ entry.action }}
                </td>
                <td class="px-4 py-3 text-sm">
                  <span class="px-2 py-0.5 text-xs rounded-full" :class="getEntityClass(entry.entity)">
                    {{ entry.entity }}
                  </span>
                </td>
                <td class="px-4 py-3 text-sm text-gray-500 font-mono text-xs">
                  {{ entry.entityId || '-' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- Pagination -->
        <div v-if="totalPages > 1" class="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
          <button 
            @click="currentPage = Math.max(1, currentPage - 1)"
            :disabled="currentPage === 1"
            class="px-3 py-1 text-sm text-gray-600 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ← Zurück
          </button>
          <span class="text-sm text-gray-500">Seite {{ currentPage }} von {{ totalPages }}</span>
          <button 
            @click="currentPage = Math.min(totalPages, currentPage + 1)"
            :disabled="currentPage === totalPages"
            class="px-3 py-1 text-sm text-gray-600 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Weiter →
          </button>
        </div>
      </div>
      
      <!-- Reset Data -->
      <div class="bg-white rounded-xl border border-gray-200 p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Demo-Daten</h2>
        <p class="text-sm text-gray-600 mb-4">
          Setzt alle Daten auf die ursprünglichen Demo-Daten zurück. 
          Alle Ihre Änderungen gehen verloren.
        </p>
        
        <button 
          @click="confirmReset"
          class="w-full py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Demo-Daten zurücksetzen
        </button>
        
        <div v-if="resetConfirm" class="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p class="text-sm text-red-800 mb-3">
            <strong>Warnung:</strong> Alle Änderungen werden unwiderruflich gelöscht!
          </p>
          <div class="flex gap-2">
            <button 
              @click="resetData"
              class="flex-1 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Ja, zurücksetzen
            </button>
            <button 
              @click="resetConfirm = false"
              class="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            >
              Abbrechen
            </button>
          </div>
        </div>
      </div>
      
      <!-- App Info -->
      <div class="bg-white rounded-xl border border-gray-200 p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">App-Info</h2>
        <div class="space-y-3 text-sm">
          <div class="flex justify-between">
            <span class="text-gray-500">Name</span>
            <span class="text-gray-900 font-medium">WorldOfProject</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">Version</span>
            <span class="text-gray-900">1.0.0 Demo</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">Framework</span>
            <span class="text-gray-900">Nuxt 3</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">State Management</span>
            <span class="text-gray-900">Pinia</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">Styling</span>
            <span class="text-gray-900">Tailwind CSS</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'app' })

const store = useCoreStore()

// Pagination
const pageSize = 10
const currentPage = ref(1)

const totalPages = computed(() => Math.ceil(store.auditLog.length / pageSize))

const paginatedAuditLog = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return store.auditLog.slice(start, start + pageSize)
})

// Reset
const resetConfirm = ref(false)

function confirmReset() {
  resetConfirm.value = true
}

function resetData() {
  store.resetDemoData()
  resetConfirm.value = false
}

// Helpers
function formatDateTime(isoString: string): string {
  return new Date(isoString).toLocaleString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function getEntityClass(entity: string): string {
  const classes: Record<string, string> = {
    project: 'bg-blue-100 text-blue-700',
    task: 'bg-green-100 text-green-700',
    risk: 'bg-red-100 text-red-700',
    meeting: 'bg-purple-100 text-purple-700',
    decision: 'bg-yellow-100 text-yellow-700',
    timesheet: 'bg-orange-100 text-orange-700',
    system: 'bg-gray-100 text-gray-700'
  }
  return classes[entity] || 'bg-gray-100 text-gray-700'
}
</script>
