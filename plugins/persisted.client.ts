// Client-only plugin for localStorage persistence
export default defineNuxtPlugin(() => {
  if (import.meta.client) {
    const store = useCoreStore()
    
    // Load from localStorage on init
    const savedState = localStorage.getItem('worldofproject-state')
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState)
        // Only restore data arrays, not computeds
        if (parsed.projects) store.$patch({ projects: parsed.projects })
        if (parsed.tasks) store.$patch({ tasks: parsed.tasks })
        if (parsed.risks) store.$patch({ risks: parsed.risks })
        if (parsed.meetings) store.$patch({ meetings: parsed.meetings })
        if (parsed.timesheets) store.$patch({ timesheets: parsed.timesheets })
        if (parsed.auditLog) store.$patch({ auditLog: parsed.auditLog })
        console.log('State restored from localStorage')
      } catch (e) {
        console.warn('Failed to restore state from localStorage:', e)
      }
    }
    
    // Save to localStorage on changes
    store.$subscribe((mutation, state) => {
      const toSave = {
        projects: state.projects,
        tasks: state.tasks,
        risks: state.risks,
        meetings: state.meetings,
        timesheets: state.timesheets,
        auditLog: state.auditLog
      }
      localStorage.setItem('worldofproject-state', JSON.stringify(toSave))
    })
  }
})
