import { defineStore } from 'pinia'
import type {
  Employee, Initiative, Project, ProjectMember, Task, WorkflowColumn,
  Timesheet, CostEntry, AuditItem, CurrentUser,
  ToolRole, ProjectRole, ContractType, ProjectStatus, InitiativeStatus,
  CostCategory, RecurrenceType, TaskPriority, TrafficLight, TaskStatus
} from '~/types'

// ============================================
// SEED DATA
// ============================================

const seedEmployees: Employee[] = [
  {
    id: 'emp1',
    employeeNumber: 'MA-001',
    firstName: 'Max',
    lastName: 'Mustermann',
    email: 'max.mustermann@firma.de',
    department: 'IT',
    position: 'Senior Entwickler',
    toolRole: 'project_lead',
    contractType: 'permanent',
    contractStart: '2020-01-15',
    weeklyHours: 40,
    annualSalary: 72000,
    hourlyRate: 85,
    costRate: 95,
    isActive: true,
    avatarInitials: 'MM'
  },
  {
    id: 'emp2',
    employeeNumber: 'MA-002',
    firstName: 'Anna',
    lastName: 'Schmidt',
    email: 'anna.schmidt@firma.de',
    department: 'PMO',
    position: 'Projektleiterin',
    toolRole: 'project_lead',
    contractType: 'permanent',
    contractStart: '2019-03-01',
    weeklyHours: 40,
    annualSalary: 78000,
    hourlyRate: 95,
    costRate: 110,
    isActive: true,
    avatarInitials: 'AS'
  },
  {
    id: 'emp3',
    employeeNumber: 'MA-003',
    firstName: 'Thomas',
    lastName: 'Müller',
    email: 'thomas.mueller@firma.de',
    department: 'Design',
    position: 'UX Designer',
    toolRole: 'employee',
    contractType: 'permanent',
    contractStart: '2021-06-01',
    weeklyHours: 40,
    annualSalary: 58000,
    hourlyRate: 75,
    costRate: 85,
    isActive: true,
    avatarInitials: 'TM'
  },
  {
    id: 'emp4',
    employeeNumber: 'MA-004',
    firstName: 'Lisa',
    lastName: 'Weber',
    email: 'lisa.weber@firma.de',
    department: 'IT-Security',
    position: 'Security Analyst',
    toolRole: 'employee',
    contractType: 'permanent',
    contractStart: '2022-02-01',
    weeklyHours: 40,
    annualSalary: 65000,
    hourlyRate: 80,
    costRate: 92,
    isActive: true,
    avatarInitials: 'LW'
  },
  {
    id: 'emp5',
    employeeNumber: 'EXT-001',
    firstName: 'Stefan',
    lastName: 'Berger',
    email: 'stefan.berger@consulting.de',
    department: 'Extern',
    position: 'Senior Consultant',
    toolRole: 'employee',
    contractType: 'contractor',
    contractStart: '2026-01-20',
    contractEnd: '2026-06-30',
    weeklyHours: 40,
    hourlyRate: 150,
    costRate: 150,
    dailyRate: 1200,
    company: 'Berger Consulting GmbH',
    isActive: true,
    avatarInitials: 'SB'
  },
  {
    id: 'emp6',
    employeeNumber: 'EXT-002',
    firstName: 'Maria',
    lastName: 'Fischer',
    email: 'maria.fischer@devhouse.io',
    department: 'Extern',
    position: 'Cloud Architect',
    toolRole: 'employee',
    contractType: 'freelance',
    contractStart: '2026-02-01',
    contractEnd: '2026-05-31',
    weeklyHours: 20,
    hourlyRate: 180,
    costRate: 180,
    company: 'DevHouse Solutions',
    isActive: true,
    avatarInitials: 'MF'
  },
  {
    id: 'emp7',
    employeeNumber: 'MA-005',
    firstName: 'Klaus',
    lastName: 'Richter',
    email: 'klaus.richter@firma.de',
    department: 'Controlling',
    position: 'Controller',
    toolRole: 'controlling',
    contractType: 'permanent',
    contractStart: '2018-09-01',
    weeklyHours: 40,
    annualSalary: 68000,
    hourlyRate: 82,
    costRate: 95,
    isActive: true,
    avatarInitials: 'KR'
  },
  {
    id: 'emp8',
    employeeNumber: 'MA-000',
    firstName: 'Admin',
    lastName: 'System',
    email: 'admin@firma.de',
    department: 'IT',
    position: 'Administrator',
    toolRole: 'admin',
    contractType: 'permanent',
    contractStart: '2015-01-01',
    weeklyHours: 40,
    annualSalary: 85000,
    hourlyRate: 100,
    costRate: 120,
    isActive: true,
    avatarInitials: 'AD'
  }
]

const seedInitiatives: Initiative[] = [
  {
    id: 'init1',
    code: 'INIT-2026-001',
    name: 'Digitalisierung 2026',
    description: 'Unternehmensweite Digitalisierungsinitiative zur Modernisierung aller Kernprozesse',
    status: 'active',
    ownerId: 'emp2',
    strategicGoal: 'Effizienzsteigerung um 30% durch digitale Prozesse',
    budgetTotal: 1000000,
    startDate: '2025-10-01',
    targetDate: '2026-12-31',
    createdAt: '2025-09-15T10:00:00Z'
  },
  {
    id: 'init2',
    code: 'INIT-2026-002',
    name: 'Compliance & Sicherheit',
    description: 'Erfüllung regulatorischer Anforderungen und Stärkung der IT-Sicherheit',
    status: 'active',
    ownerId: 'emp4',
    strategicGoal: 'ISO 27001 Zertifizierung und DSGVO-Compliance',
    budgetTotal: 150000,
    startDate: '2025-07-01',
    targetDate: '2026-06-30',
    createdAt: '2025-06-01T09:00:00Z'
  },
  {
    id: 'init3',
    code: 'INIT-2026-003',
    name: 'Kundenportal 2.0',
    description: 'Neuentwicklung des Kundenportals mit Self-Service Funktionen',
    status: 'approved',
    ownerId: 'emp1',
    strategicGoal: 'Kundenzufriedenheit steigern, Support-Anfragen um 40% reduzieren',
    budgetTotal: 350000,
    startDate: '2026-03-01',
    targetDate: '2026-09-30',
    createdAt: '2026-01-10T14:00:00Z'
  }
]

const seedProjects: Project[] = [
  {
    id: 'prj1',
    code: 'PRJ-2026-001',
    name: 'ERP-Modernisierung',
    description: 'Migration des Legacy-ERP auf moderne Cloud-Architektur',
    initiativeId: 'init1',
    status: 'active',
    trafficLight: 'green',
    plannedStart: '2026-01-15',
    plannedEnd: '2026-06-30',
    actualStart: '2026-01-15',
    budgetTotal: 500000,
    budgetInternal: 150000,
    budgetExternal: 200000,
    budgetMaterial: 100000,
    budgetFixed: 50000,
    costCenter: 'IT-4200',
    managerId: 'emp2',
    createdAt: '2026-01-10T10:00:00Z'
  },
  {
    id: 'prj2',
    code: 'PRJ-2026-002',
    name: 'Website Relaunch',
    description: 'Modernisierung der Unternehmenswebsite mit neuem CMS',
    initiativeId: 'init1',
    status: 'active',
    trafficLight: 'yellow',
    plannedStart: '2026-01-01',
    plannedEnd: '2026-04-30',
    forecastEnd: '2026-05-15',
    actualStart: '2026-01-08',
    delayReason: 'Externe Abhängigkeit: Designfreigabe verzögert',
    budgetTotal: 120000,
    budgetInternal: 60000,
    budgetExternal: 30000,
    budgetMaterial: 20000,
    budgetFixed: 10000,
    costCenter: 'MARK-3100',
    managerId: 'emp1',
    createdAt: '2025-12-15T09:00:00Z'
  },
  {
    id: 'prj3',
    code: 'PRJ-2025-008',
    name: 'ISO 27001 Zertifizierung',
    description: 'Vorbereitung und Durchführung der ISO 27001 Zertifizierung',
    initiativeId: 'init2',
    status: 'active',
    trafficLight: 'red',
    plannedStart: '2025-10-01',
    plannedEnd: '2026-03-31',
    forecastEnd: '2026-06-01',
    actualStart: '2025-10-01',
    delayReason: 'Dokumentationslücken im Audit festgestellt',
    budgetTotal: 80000,
    budgetInternal: 30000,
    budgetExternal: 35000,
    budgetMaterial: 5000,
    budgetFixed: 10000,
    costCenter: 'SEC-5000',
    managerId: 'emp4',
    createdAt: '2025-09-01T08:00:00Z'
  }
]

const seedProjectMembers: ProjectMember[] = [
  // ERP-Modernisierung
  { id: 'pm1', projectId: 'prj1', employeeId: 'emp2', projectRole: 'project_manager', allocation: 50, startDate: '2026-01-15', plannedHours: 400 },
  { id: 'pm2', projectId: 'prj1', employeeId: 'emp1', projectRole: 'team_member', allocation: 80, startDate: '2026-01-15', plannedHours: 640 },
  { id: 'pm3', projectId: 'prj1', employeeId: 'emp5', projectRole: 'team_member', allocation: 100, startDate: '2026-01-20', plannedHours: 800 },
  { id: 'pm4', projectId: 'prj1', employeeId: 'emp6', projectRole: 'team_member', allocation: 50, startDate: '2026-02-01', plannedHours: 400 },
  // Website Relaunch
  { id: 'pm5', projectId: 'prj2', employeeId: 'emp1', projectRole: 'project_manager', allocation: 30, startDate: '2026-01-01', plannedHours: 240 },
  { id: 'pm6', projectId: 'prj2', employeeId: 'emp3', projectRole: 'team_member', allocation: 60, startDate: '2026-01-01', plannedHours: 480 },
  // ISO Zertifizierung
  { id: 'pm7', projectId: 'prj3', employeeId: 'emp4', projectRole: 'project_manager', allocation: 40, startDate: '2025-10-01', plannedHours: 320 },
  { id: 'pm8', projectId: 'prj3', employeeId: 'emp2', projectRole: 'sponsor', allocation: 10, startDate: '2025-10-01', plannedHours: 80 }
]

const seedTasks: Task[] = [
  // ERP-Modernisierung
  { id: 'task1', projectId: 'prj1', title: 'API-Endpunkte dokumentieren', description: 'Swagger-Dokumentation für alle REST-Endpunkte erstellen', assigneeId: 'emp1', status: 'doing', priority: 'high', dueDate: '2026-02-14', estimatedHours: 8, createdAt: '2026-02-01T10:00:00Z' },
  { id: 'task2', projectId: 'prj1', title: 'Datenbank-Schema finalisieren', description: 'ERD überprüfen und Indizes optimieren', assigneeId: 'emp5', status: 'done', priority: 'critical', dueDate: '2026-02-12', estimatedHours: 16, createdAt: '2026-01-20T09:00:00Z' },
  { id: 'task3', projectId: 'prj1', title: 'Cloud-Infrastruktur aufsetzen', description: 'Azure Ressourcen provisionieren', assigneeId: 'emp6', status: 'doing', priority: 'high', dueDate: '2026-02-20', estimatedHours: 24, createdAt: '2026-02-01T11:00:00Z' },
  { id: 'task4', projectId: 'prj1', title: 'Migrations-Skripte entwickeln', assigneeId: 'emp1', status: 'todo', priority: 'high', dueDate: '2026-02-28', estimatedHours: 32, createdAt: '2026-02-10T14:00:00Z' },
  // Website Relaunch
  { id: 'task5', projectId: 'prj2', title: 'Design-System erstellen', assigneeId: 'emp3', status: 'doing', priority: 'high', dueDate: '2026-02-15', estimatedHours: 40, createdAt: '2026-01-15T10:00:00Z' },
  { id: 'task6', projectId: 'prj2', title: 'CMS evaluieren', assigneeId: 'emp1', status: 'done', priority: 'medium', dueDate: '2026-01-31', estimatedHours: 16, createdAt: '2026-01-10T09:00:00Z' },
  { id: 'task7', projectId: 'prj2', title: 'Content-Migration planen', assigneeId: 'emp3', status: 'todo', priority: 'medium', dueDate: '2026-03-01', estimatedHours: 24, createdAt: '2026-02-01T10:00:00Z' },
  // ISO Zertifizierung
  { id: 'task8', projectId: 'prj3', title: 'Sicherheitsrichtlinien dokumentieren', assigneeId: 'emp4', status: 'doing', priority: 'critical', dueDate: '2026-02-13', estimatedHours: 40, createdAt: '2025-11-01T09:00:00Z' },
  { id: 'task9', projectId: 'prj3', title: 'Risikobewertung durchführen', assigneeId: 'emp4', status: 'blocked', priority: 'high', dueDate: '2026-02-10', estimatedHours: 24, createdAt: '2026-01-15T10:00:00Z' },
  { id: 'task10', projectId: 'prj3', title: 'Audit-Nachweise sammeln', assigneeId: 'emp4', status: 'todo', priority: 'high', dueDate: '2026-03-15', estimatedHours: 60, createdAt: '2026-02-01T08:00:00Z' }
]

const seedWorkflowColumns: WorkflowColumn[] = [
  { id: 'wc1', status: 'todo', label: 'Offen', color: 'gray', order: 0 },
  { id: 'wc2', status: 'doing', label: 'In Arbeit', color: 'blue', order: 1 },
  { id: 'wc3', status: 'blocked', label: 'Blockiert', color: 'red', order: 2 },
  { id: 'wc4', status: 'done', label: 'Erledigt', color: 'green', order: 3 }
]

const seedTimesheets: Timesheet[] = [
  { id: 'ts1', employeeId: 'emp1', projectId: 'prj1', taskId: 'task1', date: '2026-02-10', hours: 6, description: 'API-Dokumentation begonnen', billable: true, hourlyRate: 85, createdAt: '2026-02-10T17:00:00Z' },
  { id: 'ts2', employeeId: 'emp1', projectId: 'prj1', taskId: 'task1', date: '2026-02-11', hours: 4, description: 'API-Dokumentation fortgesetzt', billable: true, hourlyRate: 85, createdAt: '2026-02-11T17:00:00Z' },
  { id: 'ts3', employeeId: 'emp1', projectId: 'prj2', taskId: 'task6', date: '2026-02-11', hours: 3, description: 'CMS-Evaluation abgeschlossen', billable: true, hourlyRate: 85, createdAt: '2026-02-11T17:30:00Z' },
  { id: 'ts4', employeeId: 'emp5', projectId: 'prj1', taskId: 'task2', date: '2026-02-10', hours: 8, description: 'Schema-Design finalisiert', billable: true, hourlyRate: 150, createdAt: '2026-02-10T18:00:00Z' },
  { id: 'ts5', employeeId: 'emp5', projectId: 'prj1', taskId: 'task2', date: '2026-02-11', hours: 8, description: 'Index-Optimierung', billable: true, hourlyRate: 150, createdAt: '2026-02-11T18:00:00Z' },
  { id: 'ts6', employeeId: 'emp3', projectId: 'prj2', taskId: 'task5', date: '2026-02-12', hours: 6, description: 'Farbschema und Typografie definiert', billable: true, hourlyRate: 75, createdAt: '2026-02-12T17:00:00Z' },
  { id: 'ts7', employeeId: 'emp4', projectId: 'prj3', taskId: 'task8', date: '2026-02-12', hours: 5, description: 'Sicherheitsrichtlinien Kapitel 1-3', billable: true, hourlyRate: 80, createdAt: '2026-02-12T16:00:00Z' },
  { id: 'ts8', employeeId: 'emp6', projectId: 'prj1', taskId: 'task3', date: '2026-02-12', hours: 4, description: 'Azure Setup begonnen', billable: true, hourlyRate: 180, createdAt: '2026-02-12T18:00:00Z' }
]

const seedCostEntries: CostEntry[] = [
  // Globale Fixkosten (projectId = undefined)
  { id: 'cost1', category: 'fixed', name: 'Büro Miete', description: 'Hauptstandort München', amount: 12000, date: '2026-01-01', recurrence: 'monthly', supplier: 'Immobilien GmbH', createdAt: '2025-12-01T10:00:00Z' },
  { id: 'cost2', category: 'fixed', name: 'Cloud-Infrastruktur Basis', description: 'Microsoft 365 + Azure Grundausstattung', amount: 3500, date: '2026-01-01', recurrence: 'monthly', supplier: 'Microsoft', createdAt: '2025-12-01T10:00:00Z' },
  { id: 'cost3', category: 'fixed', name: 'Versicherungen', amount: 8000, date: '2026-01-01', recurrence: 'quarterly', supplier: 'Allianz', createdAt: '2025-12-01T10:00:00Z' },
  // Projekt-spezifische Kosten
  { id: 'cost4', projectId: 'prj1', category: 'material', name: 'Azure Zusatzkapazität', description: 'Zusätzliche Cloud-Ressourcen für Migration', amount: 2500, date: '2026-02-01', recurrence: 'monthly', recurrenceEnd: '2026-06-30', supplier: 'Microsoft', createdAt: '2026-01-15T10:00:00Z' },
  { id: 'cost5', projectId: 'prj1', category: 'material', name: 'Entwickler-Lizenzen', description: 'JetBrains Suite für Entwickler', amount: 1200, date: '2026-01-20', recurrence: 'one_time', supplier: 'JetBrains', invoiceNumber: 'JB-2026-4521', createdAt: '2026-01-20T11:00:00Z' },
  { id: 'cost6', projectId: 'prj2', category: 'external_staff', name: 'Externe Texterin', description: 'Content-Erstellung für neue Website', amount: 4500, date: '2026-02-15', recurrence: 'one_time', supplier: 'TextWerk Berlin', createdAt: '2026-02-01T09:00:00Z' },
  { id: 'cost7', projectId: 'prj3', category: 'external_staff', name: 'Audit-Partner Beratung', description: 'Externe Auditoren für Zertifizierung', amount: 15000, date: '2026-03-01', recurrence: 'one_time', supplier: 'Audit Partners GmbH', createdAt: '2025-10-01T10:00:00Z' },
  { id: 'cost8', projectId: 'prj3', category: 'material', name: 'Security-Tools', description: 'Penetration Testing Software', amount: 800, date: '2026-01-15', recurrence: 'one_time', supplier: 'Infosec Tools Ltd', createdAt: '2026-01-10T14:00:00Z' }
]

const seedAuditLog: AuditItem[] = [
  { id: 'audit1', timestamp: '2026-02-13T09:15:00Z', userId: 'emp1', userName: 'Max Mustermann', action: 'Timesheet erstellt', entity: 'timesheet', entityId: 'ts1', details: '6h auf ERP-Modernisierung' },
  { id: 'audit2', timestamp: '2026-02-12T16:30:00Z', userId: 'emp2', userName: 'Anna Schmidt', action: 'Projekt-Status geändert', entity: 'project', entityId: 'prj2', details: 'Ampel: grün → gelb' },
  { id: 'audit3', timestamp: '2026-02-12T14:00:00Z', userId: 'emp4', userName: 'Lisa Weber', action: 'Aufgabe blockiert', entity: 'task', entityId: 'task9', details: 'Risikobewertung wartet auf Input' },
  { id: 'audit4', timestamp: '2026-02-11T11:00:00Z', userId: 'emp2', userName: 'Anna Schmidt', action: 'Mitarbeiter zugeordnet', entity: 'project_member', entityId: 'pm4', details: 'Maria Fischer → ERP-Modernisierung' },
  { id: 'audit5', timestamp: '2026-02-10T09:00:00Z', userId: 'emp8', userName: 'Admin System', action: 'Fixkosten angelegt', entity: 'cost_entry', entityId: 'cost4', details: 'Azure Zusatzkapazität €2.500/Monat' }
]

// ============================================
// STORE
// ============================================

interface CoreState {
  currentUser: CurrentUser
  employees: Employee[]
  initiatives: Initiative[]
  projects: Project[]
  projectMembers: ProjectMember[]
  tasks: Task[]
  workflowColumns: WorkflowColumn[]
  timesheets: Timesheet[]
  costEntries: CostEntry[]
  auditLog: AuditItem[]
}

export const useCoreStore = defineStore('core', {
  state: (): CoreState => ({
    currentUser: {
      id: 'emp1',
      employeeNumber: 'MA-001',
      firstName: 'Max',
      lastName: 'Mustermann',
      email: 'max.mustermann@firma.de',
      toolRole: 'project_lead',
      avatarInitials: 'MM'
    },
    employees: [...seedEmployees],
    initiatives: [...seedInitiatives],
    projects: [...seedProjects],
    projectMembers: [...seedProjectMembers],
    tasks: [...seedTasks],
    workflowColumns: [...seedWorkflowColumns],
    timesheets: [...seedTimesheets],
    costEntries: [...seedCostEntries],
    auditLog: [...seedAuditLog]
  }),

  getters: {
    // === EMPLOYEES ===
    getEmployeeById: (state) => (id: string) => state.employees.find(e => e.id === id),
    
    activeEmployees: (state) => state.employees.filter(e => e.isActive),
    
    internalEmployees: (state) => state.employees.filter(e => e.isActive && ['permanent', 'temporary'].includes(e.contractType)),
    
    externalEmployees: (state) => state.employees.filter(e => e.isActive && ['freelance', 'contractor'].includes(e.contractType)),
    
    getEmployeeFullName: (state) => (id: string) => {
      const emp = state.employees.find(e => e.id === id)
      return emp ? `${emp.firstName} ${emp.lastName}` : 'Unbekannt'
    },

    // === INITIATIVES ===
    getInitiativeById: (state) => (id: string) => state.initiatives.find(i => i.id === id),
    
    activeInitiatives: (state) => state.initiatives.filter(i => i.status === 'active' || i.status === 'approved'),

    // === PROJECTS ===
    getProjectById: (state) => (id: string) => state.projects.find(p => p.id === id),
    
    activeProjects: (state) => state.projects.filter(p => p.status === 'active'),
    
    getProjectsByInitiative: (state) => (initiativeId: string) => state.projects.filter(p => p.initiativeId === initiativeId),

    // === PROJECT MEMBERS ===
    getProjectMembersByProject: (state) => (projectId: string) => state.projectMembers.filter(pm => pm.projectId === projectId),
    
    getProjectMemberByEmployee: (state) => (projectId: string, employeeId: string) => 
      state.projectMembers.find(pm => pm.projectId === projectId && pm.employeeId === employeeId),
    
    getProjectsByEmployee: (state) => (employeeId: string) => {
      const membershipProjectIds = state.projectMembers.filter(pm => pm.employeeId === employeeId).map(pm => pm.projectId)
      return state.projects.filter(p => membershipProjectIds.includes(p.id))
    },

    // === TASKS ===
    getTaskById: (state) => (id: string) => state.tasks.find(t => t.id === id),
    
    getTasksByProject: (state) => (projectId: string) => state.tasks.filter(t => t.projectId === projectId),
    
    getTasksByAssignee: (state) => (employeeId: string) => state.tasks.filter(t => t.assigneeId === employeeId),
    
    myTasks: (state) => state.tasks.filter(t => t.assigneeId === state.currentUser.id && t.status !== 'done'),
    
    overdueTasks: (state) => {
      const today = new Date().toISOString().split('T')[0]
      return state.tasks.filter(t => t.dueDate && t.dueDate < today && t.status !== 'done')
    },
    
    sortedWorkflowColumns: (state) => [...state.workflowColumns].sort((a, b) => a.order - b.order),

    // === TIMESHEETS ===
    getTimesheetsByProject: (state) => (projectId: string) => state.timesheets.filter(t => t.projectId === projectId),
    
    getTimesheetsByEmployee: (state) => (employeeId: string) => state.timesheets.filter(t => t.employeeId === employeeId),
    
    myTimesheets: (state) => state.timesheets.filter(t => t.employeeId === state.currentUser.id),
    
    totalHoursThisWeek: (state) => {
      const now = new Date()
      const weekStart = new Date(now)
      weekStart.setDate(now.getDate() - now.getDay() + 1) // Montag
      const weekStartStr = weekStart.toISOString().split('T')[0]
      return state.timesheets
        .filter(t => t.employeeId === state.currentUser.id && t.date >= weekStartStr)
        .reduce((sum, t) => sum + t.hours, 0)
    },

    // === COSTS ===
    globalFixedCosts: (state) => state.costEntries.filter(c => !c.projectId && c.category === 'fixed'),
    
    getCostsByProject: (state) => (projectId: string) => state.costEntries.filter(c => c.projectId === projectId),
    
    getCostsByCategory: (state) => (category: CostCategory) => state.costEntries.filter(c => c.category === category),
    
    // Gesamtkosten berechnen (inkl. recurring)
    calculateMonthlyFixedCosts: (state) => {
      let total = 0
      state.costEntries.filter(c => !c.projectId).forEach(c => {
        switch (c.recurrence) {
          case 'monthly': total += c.amount; break
          case 'quarterly': total += c.amount / 3; break
          case 'yearly': total += c.amount / 12; break
        }
      })
      return total
    },

    // === CALCULATED PROJECT COSTS ===
    getProjectActualCosts: (state) => (projectId: string) => {
      // Personalkosten aus Timesheets
      const timesheets = state.timesheets.filter(t => t.projectId === projectId)
      const internalStaff = timesheets
        .filter(t => {
          const emp = state.employees.find(e => e.id === t.employeeId)
          return emp && ['permanent', 'temporary'].includes(emp.contractType)
        })
        .reduce((sum, t) => sum + t.hours * t.hourlyRate, 0)
      
      const externalStaff = timesheets
        .filter(t => {
          const emp = state.employees.find(e => e.id === t.employeeId)
          return emp && ['freelance', 'contractor'].includes(emp.contractType)
        })
        .reduce((sum, t) => sum + t.hours * t.hourlyRate, 0)
      
      // Sachkosten
      const costs = state.costEntries.filter(c => c.projectId === projectId)
      const material = costs.filter(c => c.category === 'material').reduce((sum, c) => sum + c.amount, 0)
      const fixed = costs.filter(c => c.category === 'fixed').reduce((sum, c) => sum + c.amount, 0)
      const extCosts = costs.filter(c => c.category === 'external_staff').reduce((sum, c) => sum + c.amount, 0)
      
      return {
        internalStaff,
        externalStaff: externalStaff + extCosts,
        material,
        fixed,
        total: internalStaff + externalStaff + extCosts + material + fixed
      }
    },

    // === STATS ===
    portfolioStats: (state) => ({
      totalProjects: state.projects.length,
      activeProjects: state.projects.filter(p => p.status === 'active').length,
      greenProjects: state.projects.filter(p => p.trafficLight === 'green').length,
      yellowProjects: state.projects.filter(p => p.trafficLight === 'yellow').length,
      redProjects: state.projects.filter(p => p.trafficLight === 'red').length,
      totalBudget: state.projects.reduce((sum, p) => sum + p.budgetTotal, 0)
    })
  },

  actions: {
    // === AUDIT ===
    logAudit(action: string, entity: string, entityId?: string, details?: string) {
      const item: AuditItem = {
        id: 'audit' + Date.now(),
        timestamp: new Date().toISOString(),
        userId: this.currentUser.id,
        userName: `${this.currentUser.firstName} ${this.currentUser.lastName}`,
        action,
        entity,
        entityId,
        details
      }
      this.auditLog.unshift(item)
    },

    // === USER SWITCHING (Demo) ===
    switchUser(employeeId: string) {
      const emp = this.employees.find(e => e.id === employeeId)
      if (emp) {
        this.currentUser = {
          id: emp.id,
          employeeNumber: emp.employeeNumber,
          firstName: emp.firstName,
          lastName: emp.lastName,
          email: emp.email,
          toolRole: emp.toolRole,
          avatarInitials: emp.avatarInitials || emp.firstName[0] + emp.lastName[0]
        }
        this.logAudit('Benutzer gewechselt', 'user', emp.id, `Rolle: ${emp.toolRole}`)
      }
    },

    // === EMPLOYEES ===
    createEmployee(data: Omit<Employee, 'id'>) {
      const newEmployee: Employee = {
        id: 'emp' + Date.now(),
        ...data
      }
      this.employees.push(newEmployee)
      this.logAudit('Mitarbeiter angelegt', 'employee', newEmployee.id, `${data.firstName} ${data.lastName}`)
      return newEmployee
    },

    updateEmployee(id: string, updates: Partial<Employee>) {
      const idx = this.employees.findIndex(e => e.id === id)
      if (idx !== -1) {
        const emp = this.employees[idx]
        Object.assign(emp, updates)
        this.logAudit('Mitarbeiter aktualisiert', 'employee', id, `${emp.firstName} ${emp.lastName}`)
      }
    },

    deleteEmployee(id: string) {
      const emp = this.employees.find(e => e.id === id)
      if (emp) {
        emp.isActive = false
        this.logAudit('Mitarbeiter deaktiviert', 'employee', id, `${emp.firstName} ${emp.lastName}`)
      }
    },

    // === INITIATIVES ===
    createInitiative(data: Omit<Initiative, 'id' | 'createdAt'>) {
      const newInit: Initiative = {
        id: 'init' + Date.now(),
        createdAt: new Date().toISOString(),
        ...data
      }
      this.initiatives.push(newInit)
      this.logAudit('Vorhaben angelegt', 'initiative', newInit.id, data.name)
      return newInit
    },

    updateInitiative(id: string, updates: Partial<Initiative>) {
      const idx = this.initiatives.findIndex(i => i.id === id)
      if (idx !== -1) {
        Object.assign(this.initiatives[idx], updates)
        this.logAudit('Vorhaben aktualisiert', 'initiative', id)
      }
    },

    // === PROJECTS ===
    createProject(data: Omit<Project, 'id' | 'createdAt'>) {
      const newProject: Project = {
        id: 'prj' + Date.now(),
        createdAt: new Date().toISOString(),
        ...data
      }
      this.projects.push(newProject)
      this.logAudit('Projekt angelegt', 'project', newProject.id, data.name)
      return newProject
    },

    updateProject(id: string, updates: Partial<Project>) {
      const idx = this.projects.findIndex(p => p.id === id)
      if (idx !== -1) {
        const oldTrafficLight = this.projects[idx].trafficLight
        Object.assign(this.projects[idx], updates)
        if (updates.trafficLight && updates.trafficLight !== oldTrafficLight) {
          this.logAudit('Projekt-Status geändert', 'project', id, `Ampel: ${oldTrafficLight} → ${updates.trafficLight}`)
        } else {
          this.logAudit('Projekt aktualisiert', 'project', id)
        }
      }
    },

    replanProject(id: string, newForecastEnd: string, reason: string) {
      const project = this.projects.find(p => p.id === id)
      if (project) {
        project.forecastEnd = newForecastEnd
        project.delayReason = reason
        if (newForecastEnd > project.plannedEnd) {
          project.trafficLight = 'yellow'
        }
        this.logAudit('Projekt umgeplant', 'project', id, `Neuer Forecast: ${newForecastEnd}, Grund: ${reason}`)
      }
    },

    // === PROJECT MEMBERS ===
    addProjectMember(data: Omit<ProjectMember, 'id'>) {
      const newMember: ProjectMember = {
        id: 'pm' + Date.now(),
        ...data
      }
      this.projectMembers.push(newMember)
      const emp = this.getEmployeeById(data.employeeId)
      const prj = this.getProjectById(data.projectId)
      this.logAudit('Mitarbeiter zugeordnet', 'project_member', newMember.id, `${emp?.firstName} ${emp?.lastName} → ${prj?.name}`)
      return newMember
    },

    removeProjectMember(id: string) {
      const idx = this.projectMembers.findIndex(pm => pm.id === id)
      if (idx !== -1) {
        this.projectMembers.splice(idx, 1)
        this.logAudit('Mitarbeiter entfernt', 'project_member', id)
      }
    },

    // === TASKS ===
    createTask(data: Omit<Task, 'id' | 'createdAt'>) {
      const newTask: Task = {
        id: 'task' + Date.now(),
        createdAt: new Date().toISOString(),
        ...data
      }
      this.tasks.push(newTask)
      this.logAudit('Aufgabe erstellt', 'task', newTask.id, data.title)
      return newTask
    },

    updateTask(id: string, updates: Partial<Task>) {
      const idx = this.tasks.findIndex(t => t.id === id)
      if (idx !== -1) {
        const oldStatus = this.tasks[idx].status
        Object.assign(this.tasks[idx], updates)
        if (updates.status && updates.status !== oldStatus) {
          this.logAudit('Aufgaben-Status geändert', 'task', id, `${oldStatus} → ${updates.status}`)
        }
      }
    },

    moveTask(taskId: string, newStatus: string) {
      this.updateTask(taskId, { status: newStatus as TaskStatus })
    },

    // === WORKFLOW COLUMNS ===
    addWorkflowColumn(data: { label: string, color: string }) {
      const maxOrder = Math.max(...this.workflowColumns.map(c => c.order), -1)
      const status = data.label.toLowerCase().replace(/\s+/g, '_')
      const newColumn: WorkflowColumn = {
        id: 'wc' + Date.now(),
        status,
        label: data.label,
        color: data.color,
        order: maxOrder + 1
      }
      this.workflowColumns.push(newColumn)
      return newColumn
    },

    updateWorkflowColumn(id: string, updates: Partial<WorkflowColumn>) {
      const idx = this.workflowColumns.findIndex(c => c.id === id)
      if (idx !== -1) {
        Object.assign(this.workflowColumns[idx], updates)
      }
    },

    deleteWorkflowColumn(id: string) {
      const column = this.workflowColumns.find(c => c.id === id)
      if (!column) return
      
      // Move tasks from deleted column to first column
      const firstColumn = this.sortedWorkflowColumns[0]
      if (firstColumn && firstColumn.id !== id) {
        this.tasks.forEach(t => {
          if (t.status === column.status) {
            t.status = firstColumn.status as TaskStatus
          }
        })
      }
      
      const idx = this.workflowColumns.findIndex(c => c.id === id)
      if (idx !== -1) {
        this.workflowColumns.splice(idx, 1)
      }
    },

    reorderWorkflowColumns(orderedIds: string[]) {
      orderedIds.forEach((id, index) => {
        const col = this.workflowColumns.find(c => c.id === id)
        if (col) col.order = index
      })
    },

    // === TIMESHEETS ===
    createTimesheet(data: Omit<Timesheet, 'id' | 'createdAt' | 'hourlyRate'>) {
      const emp = this.getEmployeeById(data.employeeId)
      const newEntry: Timesheet = {
        id: 'ts' + Date.now(),
        createdAt: new Date().toISOString(),
        hourlyRate: emp?.hourlyRate || 0,
        ...data
      }
      this.timesheets.push(newEntry)
      const prj = this.getProjectById(data.projectId)
      this.logAudit('Timesheet erstellt', 'timesheet', newEntry.id, `${data.hours}h auf ${prj?.name}`)
      return newEntry
    },

    updateTimesheet(id: string, updates: Partial<Timesheet>) {
      const idx = this.timesheets.findIndex(t => t.id === id)
      if (idx !== -1) {
        Object.assign(this.timesheets[idx], updates)
        this.logAudit('Timesheet aktualisiert', 'timesheet', id)
      }
    },

    deleteTimesheet(id: string) {
      const idx = this.timesheets.findIndex(t => t.id === id)
      if (idx !== -1) {
        this.timesheets.splice(idx, 1)
        this.logAudit('Timesheet gelöscht', 'timesheet', id)
      }
    },

    // === COST ENTRIES ===
    createCostEntry(data: Omit<CostEntry, 'id' | 'createdAt'>) {
      const newCost: CostEntry = {
        id: 'cost' + Date.now(),
        createdAt: new Date().toISOString(),
        ...data
      }
      this.costEntries.push(newCost)
      this.logAudit('Kosten angelegt', 'cost_entry', newCost.id, `${data.name}: €${data.amount}`)
      return newCost
    },

    updateCostEntry(id: string, updates: Partial<CostEntry>) {
      const idx = this.costEntries.findIndex(c => c.id === id)
      if (idx !== -1) {
        Object.assign(this.costEntries[idx], updates)
        this.logAudit('Kosten aktualisiert', 'cost_entry', id)
      }
    },

    deleteCostEntry(id: string) {
      const idx = this.costEntries.findIndex(c => c.id === id)
      if (idx !== -1) {
        const cost = this.costEntries[idx]
        this.costEntries.splice(idx, 1)
        this.logAudit('Kosten gelöscht', 'cost_entry', id, cost.name)
      }
    },

    // === DEMO RESET ===
    resetDemoData() {
      this.employees = JSON.parse(JSON.stringify(seedEmployees))
      this.initiatives = JSON.parse(JSON.stringify(seedInitiatives))
      this.projects = JSON.parse(JSON.stringify(seedProjects))
      this.projectMembers = JSON.parse(JSON.stringify(seedProjectMembers))
      this.tasks = JSON.parse(JSON.stringify(seedTasks))
      this.workflowColumns = JSON.parse(JSON.stringify(seedWorkflowColumns))
      this.timesheets = JSON.parse(JSON.stringify(seedTimesheets))
      this.costEntries = JSON.parse(JSON.stringify(seedCostEntries))
      this.auditLog = [{
        id: 'audit' + Date.now(),
        timestamp: new Date().toISOString(),
        userId: this.currentUser.id,
        userName: `${this.currentUser.firstName} ${this.currentUser.lastName}`,
        action: 'Demo-Daten zurückgesetzt',
        entity: 'system'
      }]
    }
  }
})
