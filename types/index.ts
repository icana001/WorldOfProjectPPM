// ============================================
// WorldOfProject - Type Definitions
// MVP für deutschen Mittelstand
// ============================================

// === GLOBAL ENUMS ===

// Tool-Rollen (globale Berechtigung)
export type ToolRole = 'admin' | 'controlling' | 'project_lead' | 'employee' | 'viewer'

// Projekt-Rollen (pro Projekt)
export type ProjectRole = 'project_manager' | 'sponsor' | 'team_member' | 'stakeholder'

// Vertragsart
export type ContractType = 'permanent' | 'temporary' | 'freelance' | 'contractor'

// Projektstatus
export type ProjectStatus = 'draft' | 'active' | 'on_hold' | 'completed' | 'cancelled'

// Vorhaben-Status
export type InitiativeStatus = 'idea' | 'approved' | 'active' | 'completed'

// Kostenkategorie
export type CostCategory = 'internal_staff' | 'external_staff' | 'material' | 'fixed'

// Wiederholung
export type RecurrenceType = 'one_time' | 'monthly' | 'quarterly' | 'yearly'

// Task-Priorität
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical'

// Task-Status (Kanban)
export type TaskStatus = 'todo' | 'doing' | 'review' | 'blocked' | 'done'

// Ampelstatus
export type TrafficLight = 'green' | 'yellow' | 'red'

// ============================================
// EMPLOYEE (Mitarbeiter - zentrale Entity)
// ============================================
export interface Employee {
  id: string
  employeeNumber: string        // Personalnummer
  firstName: string
  lastName: string
  email: string
  department: string
  position: string              // Funktionale Rolle (z.B. "Entwickler")
  toolRole: ToolRole            // Globale Berechtigung
  
  // Vertrag
  contractType: ContractType
  contractStart: string
  contractEnd?: string
  weeklyHours: number           // Sollstunden/Woche (z.B. 40)
  
  // Kosten (nur für admin/controlling sichtbar)
  annualSalary?: number         // Jahresgehalt brutto (nur Interne)
  hourlyRate: number            // Stundensatz für Abrechnung
  costRate: number              // Interner Kostensatz für Kalkulation
  
  // Externe Dienstleister
  company?: string              // Firma
  dailyRate?: number            // Tagessatz
  
  isActive: boolean
  avatarInitials?: string       // z.B. "MM"
}

// ============================================
// INITIATIVE (Vorhaben)
// ============================================
export interface Initiative {
  id: string
  code: string                  // z.B. "INIT-2026-001"
  name: string
  description: string
  status: InitiativeStatus
  ownerId: string               // Ref zu Employee
  strategicGoal?: string        // Strategisches Ziel
  budgetTotal: number
  startDate: string
  targetDate: string
  createdAt: string
}

// ============================================
// PROJECT
// ============================================
export interface Project {
  id: string
  code: string                  // z.B. "PRJ-2026-001"
  name: string
  description: string
  initiativeId?: string         // Optionale Zuordnung zu Vorhaben
  status: ProjectStatus
  trafficLight: TrafficLight    // Ampelstatus
  
  // Termine (Baseline vs Forecast)
  plannedStart: string          // Baseline Start
  plannedEnd: string            // Baseline Ende
  forecastEnd?: string          // Aktueller Forecast (wenn abweichend)
  actualStart?: string          // Tatsächlicher Start
  actualEnd?: string            // Tatsächliches Ende
  delayReason?: string          // Begründung bei Verzögerung
  
  // Budget nach Kategorie
  budgetTotal: number
  budgetInternal: number        // Interne Personalkosten
  budgetExternal: number        // Externe Dienstleister
  budgetMaterial: number        // Material/Sachkosten
  budgetFixed: number           // Fixkosten
  
  costCenter?: string           // Kostenstelle
  managerId?: string            // Projektleiter (Ref zu Employee)
  createdAt: string
}

// ============================================
// PROJECT MEMBER (Projekt-Zuordnung)
// ============================================
export interface ProjectMember {
  id: string
  projectId: string
  employeeId: string
  projectRole: ProjectRole
  allocation: number            // 0-100%
  startDate: string
  endDate?: string
  plannedHours?: number
}

// ============================================
// TASK (Aufgabe)
// ============================================
export interface Task {
  id: string
  projectId: string
  title: string
  description?: string
  assigneeId?: string           // Ref zu Employee
  status: TaskStatus            // Workflow-Status (todo, doing, done etc.)
  priority: TaskPriority
  dueDate?: string
  estimatedHours?: number
  createdAt: string
}

// ============================================
// WORKFLOW COLUMN
// ============================================
export interface WorkflowColumn {
  id: string
  status: string
  label: string
  color: string
  order: number
}

// ============================================
// TIMESHEET (Zeiterfassung)
// ============================================
export interface Timesheet {
  id: string
  employeeId: string
  projectId: string
  taskId?: string
  date: string
  hours: number
  description: string
  billable: boolean
  hourlyRate: number            // Snapshot zum Zeitpunkt der Erfassung
  createdAt: string
}

// ============================================
// COST ENTRY (Kostenposition)
// ============================================
export interface CostEntry {
  id: string
  projectId?: string            // Optional - null = globale Fixkosten
  category: CostCategory
  name: string
  description?: string
  amount: number
  date: string
  recurrence: RecurrenceType
  recurrenceEnd?: string        // Bei wiederkehrend: Enddatum
  supplier?: string             // Lieferant
  invoiceNumber?: string        // Rechnungsnummer
  createdAt: string
}

// ============================================
// AUDIT ITEM (Protokoll)
// ============================================
export interface AuditItem {
  id: string
  timestamp: string
  userId: string
  userName: string
  action: string
  entity: string
  entityId?: string
  details?: string
}

// ============================================
// CURRENT USER (Session)
// ============================================
export interface CurrentUser {
  id: string
  employeeNumber: string
  firstName: string
  lastName: string
  email: string
  toolRole: ToolRole
  avatarInitials: string
}

// ============================================
// LABELS (für UI)
// ============================================
export const TOOL_ROLE_LABELS: Record<ToolRole, string> = {
  admin: 'Administrator',
  controlling: 'Controlling',
  project_lead: 'Projektleitung',
  employee: 'Mitarbeiter',
  viewer: 'Betrachter'
}

export const PROJECT_ROLE_LABELS: Record<ProjectRole, string> = {
  project_manager: 'Projektleiter',
  sponsor: 'Auftraggeber',
  team_member: 'Teammitglied',
  stakeholder: 'Stakeholder'
}

export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  permanent: 'Festanstellung',
  temporary: 'Befristet',
  freelance: 'Freiberufler',
  contractor: 'Dienstleister'
}

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  draft: 'Entwurf',
  active: 'Aktiv',
  on_hold: 'Pausiert',
  completed: 'Abgeschlossen',
  cancelled: 'Abgebrochen'
}

export const INITIATIVE_STATUS_LABELS: Record<InitiativeStatus, string> = {
  idea: 'Idee',
  approved: 'Genehmigt',
  active: 'In Umsetzung',
  completed: 'Abgeschlossen'
}

export const COST_CATEGORY_LABELS: Record<CostCategory, string> = {
  internal_staff: 'Interne Mitarbeiter',
  external_staff: 'Externe Dienstleister',
  material: 'Material/Sachkosten',
  fixed: 'Fixkosten'
}

export const RECURRENCE_LABELS: Record<RecurrenceType, string> = {
  one_time: 'Einmalig',
  monthly: 'Monatlich',
  quarterly: 'Quartalsweise',
  yearly: 'Jährlich'
}

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Niedrig',
  medium: 'Mittel',
  high: 'Hoch',
  critical: 'Kritisch'
}

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'Offen',
  doing: 'In Arbeit',
  review: 'Review',
  blocked: 'Blockiert',
  done: 'Erledigt'
}

export const TRAFFIC_LIGHT_LABELS: Record<TrafficLight, string> = {
  green: 'Im Plan',
  yellow: 'Gefährdet',
  red: 'Kritisch'
}
