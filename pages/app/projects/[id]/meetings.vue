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
        <p class="text-gray-500">Meeting Notes</p>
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
        class="px-4 py-2 border-b-2 border-brand-600 text-brand-600 font-medium text-sm"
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
        class="px-4 py-2 border-b-2 border-transparent text-gray-500 hover:text-gray-700 text-sm"
      >
        Berichte
      </NuxtLink>
    </div>
    
    <div class="grid lg:grid-cols-3 gap-6">
      <!-- Meetings List -->
      <div class="lg:col-span-1">
        <div class="bg-white rounded-xl border border-gray-200 p-4">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-semibold text-gray-900">Meetings</h2>
            <button 
              @click="showAddMeeting = !showAddMeeting"
              class="text-sm text-brand-600 hover:text-brand-700"
            >
              {{ showAddMeeting ? '×' : '+' }}
            </button>
          </div>
          
          <!-- Add Meeting Form -->
          <form v-if="showAddMeeting" @submit.prevent="addMeeting" class="mb-4 p-3 bg-gray-50 rounded-lg">
            <div class="space-y-2">
              <input 
                v-model="newMeeting.title"
                type="text"
                placeholder="Meeting-Titel"
                required
                class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500"
              />
              <input 
                v-model="newMeeting.date"
                type="date"
                required
                class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500"
              />
              <input 
                v-model="newMeeting.participants"
                type="text"
                placeholder="Teilnehmer (kommagetrennt)"
                class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500"
              />
              <button 
                type="submit"
                class="w-full py-2 bg-brand-600 text-white rounded-lg text-sm hover:bg-brand-700"
              >
                Meeting erstellen
              </button>
            </div>
          </form>
          
          <!-- Meetings -->
          <div v-if="meetings.length === 0" class="text-center py-8 text-gray-500 text-sm">
            Noch keine Meetings
          </div>
          <div v-else class="space-y-2">
            <button 
              v-for="meeting in meetings" 
              :key="meeting.id"
              @click="selectMeeting(meeting.id)"
              :class="[
                'w-full text-left p-3 rounded-lg transition-colors',
                selectedMeetingId === meeting.id 
                  ? 'bg-brand-50 border border-brand-200' 
                  : 'hover:bg-gray-50'
              ]"
            >
              <p class="font-medium text-sm text-gray-900">{{ meeting.title }}</p>
              <p class="text-xs text-gray-500 mt-1">{{ formatDate(meeting.date) }}</p>
            </button>
          </div>
        </div>
      </div>
      
      <!-- Meeting Detail -->
      <div class="lg:col-span-2">
        <div v-if="!selectedMeeting" class="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 class="text-lg font-medium text-gray-900 mb-2">Kein Meeting ausgewählt</h3>
          <p class="text-gray-500">Wähle ein Meeting aus der Liste oder erstelle ein neues.</p>
        </div>
        
        <div v-else class="space-y-4">
          <!-- Meeting Header -->
          <div class="bg-white rounded-xl border border-gray-200 p-6">
            <div class="flex items-start justify-between mb-4">
              <div>
                <h2 class="text-xl font-semibold text-gray-900">{{ selectedMeeting.title }}</h2>
                <p class="text-gray-500 mt-1">{{ formatDate(selectedMeeting.date) }}</p>
              </div>
              <button 
                @click="generateAiDraft"
                :disabled="generatingDraft"
                class="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg text-sm hover:from-purple-700 hover:to-blue-700 disabled:opacity-50"
              >
                {{ generatingDraft ? 'Generiere...' : '✨ AI-Protokoll' }}
              </button>
            </div>
            
            <div class="flex flex-wrap gap-2 mb-4">
              <span 
                v-for="participant in selectedMeeting.participants" 
                :key="participant"
                class="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-full"
              >
                {{ participant }}
              </span>
            </div>
            
            <!-- Notes -->
            <div>
              <label class="text-xs text-gray-500 uppercase tracking-wide">Meeting Notes</label>
              <textarea 
                v-model="editableNotes"
                @blur="saveNotes"
                rows="4"
                placeholder="Notizen zum Meeting..."
                class="w-full mt-2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              ></textarea>
            </div>
          </div>
          
          <!-- Decisions -->
          <div class="bg-white rounded-xl border border-gray-200 p-6">
            <div class="flex items-center justify-between mb-4">
              <h3 class="font-semibold text-gray-900">Beschlüsse</h3>
              <button 
                @click="showAddDecision = !showAddDecision"
                class="text-sm text-brand-600 hover:text-brand-700"
              >
                {{ showAddDecision ? 'Abbrechen' : '+ Beschluss' }}
              </button>
            </div>
            
            <!-- Add Decision Form -->
            <form v-if="showAddDecision" @submit.prevent="addDecision" class="mb-4 p-3 bg-gray-50 rounded-lg">
              <div class="space-y-2">
                <input 
                  v-model="newDecision.text"
                  type="text"
                  placeholder="Beschlusstext"
                  required
                  class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500"
                />
                <input 
                  v-model="newDecision.responsible"
                  type="text"
                  placeholder="Verantwortlich"
                  class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500"
                />
                <input 
                  v-model="newDecision.deadline"
                  type="date"
                  class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500"
                />
                <button 
                  type="submit"
                  class="w-full py-2 bg-brand-600 text-white rounded-lg text-sm hover:bg-brand-700"
                >
                  Hinzufügen
                </button>
              </div>
            </form>
            
            <!-- Decisions List -->
            <div v-if="!selectedMeeting.decisions?.length && !showAddDecision" class="text-center py-6 text-gray-500 text-sm">
              Keine Beschlüsse erfasst
            </div>
            <div v-else class="space-y-3">
              <div 
                v-for="decision in selectedMeeting.decisions" 
                :key="decision.id"
                class="flex items-start justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div class="flex-1">
                  <p class="text-sm font-medium text-gray-900">{{ decision.text }}</p>
                  <p class="text-xs text-gray-500 mt-1">
                    {{ decision.responsible || 'Kein Verantwortlicher' }}
                    <span v-if="decision.deadline"> • bis {{ formatDate(decision.deadline) }}</span>
                  </p>
                </div>
                <button 
                  @click="createActionFromDecision(decision)"
                  class="ml-3 px-3 py-1 text-xs bg-brand-100 text-brand-700 rounded-full hover:bg-brand-200"
                >
                  → Aufgabe
                </button>
              </div>
            </div>
          </div>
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
import type { Decision } from '~/types'

definePageMeta({ layout: 'app' })

const route = useRoute()
const store = useCoreStore()

const projectId = computed(() => route.params.id as string)
const project = computed(() => store.getProjectById(projectId.value))
const meetings = computed(() => store.getMeetingsByProject(projectId.value))

const selectedMeetingId = ref<string | null>(meetings.value[0]?.id || null)
const selectedMeeting = computed(() => selectedMeetingId.value ? store.getMeetingById(selectedMeetingId.value) : null)

watch(meetings, (m) => {
  if (!selectedMeetingId.value && m.length > 0) {
    selectedMeetingId.value = m[0].id
  }
}, { immediate: true })

// Notes
const editableNotes = ref('')
watch(selectedMeeting, (m) => {
  editableNotes.value = m?.notes || ''
}, { immediate: true })

function saveNotes() {
  if (selectedMeeting.value && editableNotes.value !== selectedMeeting.value.notes) {
    store.updateMeeting(selectedMeeting.value.id, { notes: editableNotes.value })
  }
}

// Add Meeting
const showAddMeeting = ref(false)
const newMeeting = ref({
  title: '',
  date: new Date().toISOString().split('T')[0],
  participants: ''
})

function addMeeting() {
  if (!newMeeting.value.title.trim()) return
  const participants = newMeeting.value.participants
    .split(',')
    .map(p => p.trim())
    .filter(p => p)
  store.addMeeting({
    projectId: projectId.value,
    title: newMeeting.value.title,
    date: newMeeting.value.date,
    participants: participants.length > 0 ? participants : [store.currentUser.name]
  })
  newMeeting.value = { title: '', date: new Date().toISOString().split('T')[0], participants: '' }
  showAddMeeting.value = false
  // Select the newly created meeting
  selectedMeetingId.value = meetings.value[meetings.value.length - 1]?.id || null
}

function selectMeeting(id: string) {
  selectedMeetingId.value = id
}

// Add Decision
const showAddDecision = ref(false)
const newDecision = ref({
  text: '',
  responsible: '',
  deadline: ''
})

function addDecision() {
  if (!newDecision.value.text.trim() || !selectedMeeting.value) return
  store.addDecisionToMeeting(selectedMeeting.value.id, {
    text: newDecision.value.text,
    responsible: newDecision.value.responsible || undefined,
    deadline: newDecision.value.deadline || undefined
  })
  newDecision.value = { text: '', responsible: '', deadline: '' }
  showAddDecision.value = false
}

function createActionFromDecision(decision: Decision) {
  store.createActionFromDecision(decision.id)
}

// AI Draft
const generatingDraft = ref(false)

async function generateAiDraft() {
  if (!selectedMeeting.value) return
  generatingDraft.value = true
  await new Promise(r => setTimeout(r, 800))
  const draft = store.generateAiDraftForMeeting(selectedMeeting.value.id)
  editableNotes.value = draft
  generatingDraft.value = false
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
}
</script>
