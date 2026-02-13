<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Projekte</h1>
        <p class="text-gray-600 mt-1">{{ store.projects.length }} Projekte</p>
      </div>
      <div class="flex items-center space-x-3 mt-4 sm:mt-0">
        <input 
          v-model="searchQuery"
          type="text"
          placeholder="Projekt suchen..."
          class="w-64 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
        />
        <NuxtLink 
          v-if="permissions.can('projects:create')"
          to="/app/projects/new"
          class="btn-primary"
        >
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Projekt anlegen
        </NuxtLink>
      </div>
    </div>
    
    <!-- Filters -->
    <div class="flex flex-wrap gap-2 mb-6">
      <button 
        @click="activeFilter = 'all'"
        :class="[
          'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
          activeFilter === 'all' ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        ]"
      >
        Alle ({{ store.projects.length }})
      </button>
      <button 
        @click="activeFilter = 'green'"
        :class="[
          'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
          activeFilter === 'green' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        ]"
      >
        🟢 Im Plan ({{ countByTrafficLight('green') }})
      </button>
      <button 
        @click="activeFilter = 'yellow'"
        :class="[
          'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
          activeFilter === 'yellow' ? 'bg-yellow-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        ]"
      >
        🟡 Gefährdet ({{ countByTrafficLight('yellow') }})
      </button>
      <button 
        @click="activeFilter = 'red'"
        :class="[
          'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
          activeFilter === 'red' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        ]"
      >
        🔴 Kritisch ({{ countByTrafficLight('red') }})
      </button>
    </div>
    
    <!-- Projects Grid -->
    <div v-if="filteredProjects.length === 0" class="text-center py-16">
      <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      </div>
      <h3 class="text-lg font-medium text-gray-900 mb-2">Keine Projekte gefunden</h3>
      <p class="text-gray-500">Passen Sie Ihre Suche an oder ändern Sie den Filter.</p>
    </div>
    
    <div v-else class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <NuxtLink 
        v-for="project in filteredProjects" 
        :key="project.id"
        :to="`/app/projects/${project.id}`"
        class="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg hover:border-brand-300 transition-all group"
      >
        <div class="flex items-start justify-between mb-4">
          <div class="flex items-center space-x-2">
            <span class="w-3 h-3 rounded-full" :class="trafficLightClass(project.trafficLight)"></span>
            <span class="px-2 py-0.5 text-xs font-medium rounded-full" :class="statusBadgeClass(project.status)">
              {{ PROJECT_STATUS_LABELS[project.status] }}
            </span>
          </div>
          <span class="text-xs text-gray-400 font-mono">{{ project.code }}</span>
        </div>
        
        <h3 class="text-lg font-semibold text-gray-900 mb-2 group-hover:text-brand-600 transition-colors">
          {{ project.name }}
        </h3>
        
        <p class="text-sm text-gray-500 mb-4 line-clamp-2">{{ project.description || '–' }}</p>
        
        <div class="flex items-center justify-between text-sm text-gray-500 border-t border-gray-100 pt-4">
          <div class="flex items-center space-x-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span>{{ getManagerName(project.managerId) }}</span>
          </div>
          <div class="flex items-center space-x-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>bis {{ formatDate(project.plannedEnd) }}</span>
          </div>
        </div>
        
        <!-- Quick stats -->
        <div class="flex items-center space-x-4 mt-4 pt-4 border-t border-gray-100">
          <div class="text-xs text-gray-500">
            <span class="font-medium text-gray-900">{{ getTaskCount(project.id) }}</span> Tasks
          </div>
          <div class="text-xs text-gray-500">
            <span class="font-medium text-gray-900">{{ getTeamCount(project.id) }}</span> Team
          </div>
          <div class="text-xs text-gray-500">
            <span class="font-medium text-gray-900">{{ formatCurrency(project.budgetTotal) }}</span>
          </div>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { PROJECT_STATUS_LABELS, type ProjectStatus, type TrafficLight } from '~/types'

definePageMeta({ layout: 'app' })

const store = useCoreStore()
const permissions = usePermissions()
const searchQuery = ref('')
const activeFilter = ref<'all' | TrafficLight>('all')

const filteredProjects = computed(() => {
  let projects = store.projects
  
  if (activeFilter.value !== 'all') {
    projects = projects.filter(p => p.trafficLight === activeFilter.value)
  }
  
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    projects = projects.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.description.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q)
    )
  }
  
  return projects
})

function countByTrafficLight(tl: TrafficLight): number {
  return store.projects.filter(p => p.trafficLight === tl).length
}

function trafficLightClass(tl: TrafficLight): string {
  const classes: Record<TrafficLight, string> = {
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    red: 'bg-red-500'
  }
  return classes[tl]
}

function statusBadgeClass(status: ProjectStatus): string {
  const classes: Record<ProjectStatus, string> = {
    draft: 'bg-gray-100 text-gray-800',
    active: 'bg-green-100 text-green-800',
    on_hold: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-purple-100 text-purple-800',
    cancelled: 'bg-red-100 text-red-800'
  }
  return classes[status]
}

function getManagerName(managerId?: string): string {
  if (!managerId) return '–'
  return store.getEmployeeFullName(managerId)
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' })
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount)
}

function getTaskCount(projectId: string): number {
  return store.getTasksByProject(projectId).length
}

function getTeamCount(projectId: string): number {
  return store.getProjectMembersByProject(projectId).length
}
</script>

<style scoped>
.btn-primary {
  @apply inline-flex items-center px-4 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 transition-colors;
}
</style>
