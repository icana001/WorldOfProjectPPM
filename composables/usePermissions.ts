// ============================================
// Permission System - WorldOfProject
// Einfache Policy-Matrix für MVP
// ============================================

import type { ToolRole, ProjectRole } from '~/types'

// Aktionen die geprüft werden können
export type PermissionAction = 
  // Employees
  | 'employees:list'
  | 'employees:view'
  | 'employees:create'
  | 'employees:edit'
  | 'employees:delete'
  | 'employees:view_salary'
  // Initiatives
  | 'initiatives:list'
  | 'initiatives:create'
  | 'initiatives:edit'
  | 'initiatives:delete'
  // Projects
  | 'projects:list'
  | 'projects:create'
  | 'projects:edit'
  | 'projects:delete'
  | 'projects:view_budget'
  // Tasks
  | 'tasks:list'
  | 'tasks:create'
  | 'tasks:edit'
  | 'tasks:assign'
  // Timesheets
  | 'timesheets:list_all'
  | 'timesheets:list_own'
  | 'timesheets:create'
  | 'timesheets:edit_own'
  // Costs
  | 'costs:list'
  | 'costs:create'
  | 'costs:edit'
  | 'costs:delete'
  // Reports
  | 'reports:view'
  | 'reports:export'
  // Audit
  | 'audit:view'
  // Settings
  | 'settings:admin'

// Permission Matrix: ToolRole -> erlaubte Aktionen
const PERMISSION_MATRIX: Record<ToolRole, PermissionAction[]> = {
  admin: [
    'employees:list', 'employees:view', 'employees:create', 'employees:edit', 'employees:delete', 'employees:view_salary',
    'initiatives:list', 'initiatives:create', 'initiatives:edit', 'initiatives:delete',
    'projects:list', 'projects:create', 'projects:edit', 'projects:delete', 'projects:view_budget',
    'tasks:list', 'tasks:create', 'tasks:edit', 'tasks:assign',
    'timesheets:list_all', 'timesheets:list_own', 'timesheets:create', 'timesheets:edit_own',
    'costs:list', 'costs:create', 'costs:edit', 'costs:delete',
    'reports:view', 'reports:export',
    'audit:view',
    'settings:admin'
  ],
  controlling: [
    'employees:list', 'employees:view', 'employees:view_salary',
    'initiatives:list',
    'projects:list', 'projects:view_budget',
    'tasks:list',
    'timesheets:list_all',
    'costs:list', 'costs:create', 'costs:edit',
    'reports:view', 'reports:export',
    'audit:view'
  ],
  project_lead: [
    'employees:list', 'employees:view',
    'initiatives:list', 'initiatives:create', 'initiatives:edit',
    'projects:list', 'projects:create', 'projects:edit', 'projects:view_budget',
    'tasks:list', 'tasks:create', 'tasks:edit', 'tasks:assign',
    'timesheets:list_all', 'timesheets:list_own', 'timesheets:create', 'timesheets:edit_own',
    'costs:list', 'costs:create',
    'reports:view'
  ],
  employee: [
    'projects:list',
    'tasks:list',
    'timesheets:list_own', 'timesheets:create', 'timesheets:edit_own'
  ],
  viewer: [
    'projects:list',
    'tasks:list',
    'reports:view'
  ]
}

// Projekt-Rollen Berechtigungen (zusätzlich zu ToolRole)
const PROJECT_ROLE_PERMISSIONS: Record<ProjectRole, PermissionAction[]> = {
  project_manager: [
    'projects:edit', 'projects:view_budget',
    'tasks:create', 'tasks:edit', 'tasks:assign',
    'timesheets:list_all',
    'costs:create'
  ],
  sponsor: [
    'projects:view_budget',
    'tasks:list',
    'timesheets:list_all'
  ],
  team_member: [
    'tasks:list', 'tasks:edit',
    'timesheets:create', 'timesheets:list_own'
  ],
  stakeholder: [
    'tasks:list'
  ]
}

/**
 * Prüft ob eine ToolRole eine Aktion ausführen darf
 */
export function canToolRole(role: ToolRole, action: PermissionAction): boolean {
  return PERMISSION_MATRIX[role]?.includes(action) ?? false
}

/**
 * Prüft ob eine ProjectRole eine Aktion im Projektkontext ausführen darf
 */
export function canProjectRole(role: ProjectRole, action: PermissionAction): boolean {
  return PROJECT_ROLE_PERMISSIONS[role]?.includes(action) ?? false
}

/**
 * Composable für Permission Checks
 */
export function usePermissions() {
  const store = useCoreStore()
  
  /**
   * Prüft ob der aktuelle User eine Aktion ausführen darf
   */
  function can(action: PermissionAction): boolean {
    return canToolRole(store.currentUser.toolRole, action)
  }
  
  /**
   * Prüft ob der aktuelle User eine Aktion im Projektkontext ausführen darf
   * Kombiniert ToolRole + ProjectRole
   */
  function canInProject(projectId: string, action: PermissionAction): boolean {
    // Erst globale Berechtigung prüfen
    if (can(action)) return true
    
    // Dann Projekt-Rolle prüfen
    const membership = store.getProjectMemberByEmployee(projectId, store.currentUser.id)
    if (membership) {
      return canProjectRole(membership.projectRole, action)
    }
    
    return false
  }
  
  /**
   * Prüft ob User Admin ist
   */
  function isAdmin(): boolean {
    return store.currentUser.toolRole === 'admin'
  }
  
  /**
   * Prüft ob User Admin oder Controlling ist
   */
  function isAdminOrControlling(): boolean {
    return ['admin', 'controlling'].includes(store.currentUser.toolRole)
  }
  
  /**
   * Prüft ob User Projektleitung oder höher ist
   */
  function isProjectLeadOrAbove(): boolean {
    return ['admin', 'controlling', 'project_lead'].includes(store.currentUser.toolRole)
  }
  
  return {
    can,
    canInProject,
    isAdmin,
    isAdminOrControlling,
    isProjectLeadOrAbove,
    currentRole: computed(() => store.currentUser.toolRole)
  }
}
