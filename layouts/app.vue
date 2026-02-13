<template>
  <div class="min-h-screen bg-gray-50 flex">
    <!-- Sidebar -->
    <aside class="hidden lg:flex lg:flex-col lg:w-64 bg-white border-r border-gray-200 fixed inset-y-0 left-0 z-30">
      <!-- Logo -->
      <div class="h-16 flex items-center px-4 border-b border-gray-200">
        <NuxtLink to="/app" class="flex items-center space-x-2">
          <span class="text-2xl">🌐</span>
          <span class="font-bold text-gray-900">WorldOfProject</span>
        </NuxtLink>
      </div>
      
      <!-- Navigation -->
      <nav class="flex-1 p-4 space-y-1 overflow-y-auto">
        <NuxtLink 
          to="/app" 
          class="nav-link"
          :class="route.path === '/app' ? 'nav-link-active' : ''"
        >
          <svg class="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          Dashboard
        </NuxtLink>
        
        <!-- Mein Bereich -->
        <div class="pt-4">
          <p class="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Mein Bereich</p>
        </div>
        
        <NuxtLink 
          to="/app/my/tasks" 
          class="nav-link"
          :class="route.path === '/app/my/tasks' ? 'nav-link-active' : ''"
        >
          <svg class="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
          Meine Aufgaben
          <span v-if="store.myTasks.length > 0" class="ml-auto bg-brand-100 text-brand-700 text-xs font-medium px-2 py-0.5 rounded-full">
            {{ store.myTasks.length }}
          </span>
        </NuxtLink>
        
        <NuxtLink 
          to="/app/my/timesheets" 
          class="nav-link"
          :class="route.path === '/app/my/timesheets' ? 'nav-link-active' : ''"
        >
          <svg class="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Meine Zeiten
        </NuxtLink>
        
        <!-- Projekte -->
        <div class="pt-4">
          <p class="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Projekte</p>
        </div>
        
        <NuxtLink 
          v-if="permissions.can('initiatives:list')"
          to="/app/initiatives" 
          class="nav-link"
          :class="route.path.startsWith('/app/initiatives') ? 'nav-link-active' : ''"
        >
          <svg class="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Vorhaben
        </NuxtLink>
        
        <NuxtLink 
          to="/app/projects" 
          class="nav-link"
          :class="route.path.startsWith('/app/projects') ? 'nav-link-active' : ''"
        >
          <svg class="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          Projekte
        </NuxtLink>
        
        <!-- Verwaltung -->
        <div v-if="permissions.isAdminOrControlling()" class="pt-4">
          <p class="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Verwaltung</p>
        </div>
        
        <NuxtLink 
          v-if="permissions.can('employees:list')"
          to="/app/employees" 
          class="nav-link"
          :class="route.path.startsWith('/app/employees') ? 'nav-link-active' : ''"
        >
          <svg class="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          Mitarbeiter
        </NuxtLink>
        
        <NuxtLink 
          v-if="permissions.can('costs:list')"
          to="/app/costs" 
          class="nav-link"
          :class="route.path.startsWith('/app/costs') ? 'nav-link-active' : ''"
        >
          <svg class="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Kosten
        </NuxtLink>
        
        <NuxtLink 
          v-if="permissions.can('reports:view')"
          to="/app/reports" 
          class="nav-link"
          :class="route.path.startsWith('/app/reports') ? 'nav-link-active' : ''"
        >
          <svg class="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          Reports
        </NuxtLink>
        
        <!-- System -->
        <div class="pt-4">
          <p class="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">System</p>
        </div>
        
        <NuxtLink 
          to="/app/settings" 
          class="nav-link"
          :class="route.path === '/app/settings' ? 'nav-link-active' : ''"
        >
          <svg class="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Einstellungen
        </NuxtLink>
      </nav>
      
      <!-- User Section -->
      <div class="p-4 border-t border-gray-200">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">
            <span class="text-sm font-semibold text-brand-700">{{ store.currentUser.avatarInitials }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-gray-900 truncate">
              {{ store.currentUser.firstName }} {{ store.currentUser.lastName }}
            </p>
            <p class="text-xs text-gray-500 truncate">{{ roleLabel }}</p>
          </div>
        </div>
      </div>
    </aside>
    
    <!-- Main Content -->
    <div class="flex-1 flex flex-col min-h-screen lg:pl-64">
      <!-- Topbar -->
      <header class="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 sticky top-0 z-20">
        <div class="flex items-center space-x-4">
          <!-- Mobile menu button -->
          <button 
            class="lg:hidden p-2 rounded-lg hover:bg-gray-100"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          
          <NuxtLink to="/app" class="lg:hidden flex items-center space-x-2">
            <span class="text-xl">🌐</span>
            <span class="font-bold text-gray-900">WorldOfProject</span>
          </NuxtLink>
        </div>
        
        <div class="flex items-center space-x-3">
          <!-- Role Switcher (Demo) -->
          <div class="relative">
            <select 
              v-model="selectedUserId"
              @change="switchUserHandler"
              class="text-xs border border-gray-200 rounded-lg px-2 py-1.5 pr-8 bg-yellow-50 text-yellow-800 appearance-none cursor-pointer"
            >
              <option v-for="emp in store.employees.filter(e => e.isActive)" :key="emp.id" :value="emp.id">
                {{ emp.firstName }} {{ emp.lastName }} ({{ TOOL_ROLE_LABELS[emp.toolRole] }})
              </option>
            </select>
            <svg class="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-yellow-600 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
          <span class="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded">
            Demo
          </span>
        </div>
      </header>
      
      <!-- Mobile Menu Overlay -->
      <div 
        v-if="mobileMenuOpen"
        class="lg:hidden fixed inset-0 z-40 bg-black/50"
        @click="mobileMenuOpen = false"
      />
      
      <!-- Mobile Menu -->
      <div 
        v-if="mobileMenuOpen" 
        class="lg:hidden fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform"
      >
        <div class="h-16 flex items-center justify-between px-4 border-b border-gray-200">
          <span class="font-bold text-gray-900">Navigation</span>
          <button @click="mobileMenuOpen = false" class="p-2 rounded-lg hover:bg-gray-100">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <nav class="p-4 space-y-1">
          <NuxtLink to="/app" class="nav-link" @click="mobileMenuOpen = false">Dashboard</NuxtLink>
          <NuxtLink to="/app/my/tasks" class="nav-link" @click="mobileMenuOpen = false">Meine Aufgaben</NuxtLink>
          <NuxtLink to="/app/my/timesheets" class="nav-link" @click="mobileMenuOpen = false">Meine Zeiten</NuxtLink>
          <NuxtLink v-if="permissions.can('initiatives:list')" to="/app/initiatives" class="nav-link" @click="mobileMenuOpen = false">Vorhaben</NuxtLink>
          <NuxtLink to="/app/projects" class="nav-link" @click="mobileMenuOpen = false">Projekte</NuxtLink>
          <NuxtLink v-if="permissions.can('employees:list')" to="/app/employees" class="nav-link" @click="mobileMenuOpen = false">Mitarbeiter</NuxtLink>
          <NuxtLink v-if="permissions.can('costs:list')" to="/app/costs" class="nav-link" @click="mobileMenuOpen = false">Kosten</NuxtLink>
          <NuxtLink v-if="permissions.can('reports:view')" to="/app/reports" class="nav-link" @click="mobileMenuOpen = false">Reports</NuxtLink>
          <NuxtLink to="/app/settings" class="nav-link" @click="mobileMenuOpen = false">Einstellungen</NuxtLink>
        </nav>
      </div>
      
      <!-- Page Content -->
      <main class="flex-1 p-6">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { TOOL_ROLE_LABELS } from '~/types'

const route = useRoute()
const store = useCoreStore()
const permissions = usePermissions()

const mobileMenuOpen = ref(false)
const selectedUserId = ref(store.currentUser.id)

const roleLabel = computed(() => TOOL_ROLE_LABELS[store.currentUser.toolRole])

watch(() => route.path, () => {
  mobileMenuOpen.value = false
})

watch(() => store.currentUser.id, (newId) => {
  selectedUserId.value = newId
})

function switchUserHandler() {
  store.switchUser(selectedUserId.value)
}
</script>

<style scoped>
.nav-link {
  @apply flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors text-gray-700 hover:bg-gray-100;
}
.nav-link-active {
  @apply bg-brand-50 text-brand-700 hover:bg-brand-50;
}
</style>
