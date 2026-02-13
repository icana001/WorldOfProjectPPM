# WorldOfProject – ProjectOps ohne Overhead

Pragmatische ProjectOps/PPM-light Plattform für den deutschen Mittelstand.  
Self-hosted. DSGVO-freundlich. KI als Assist.

## Quick Start

```bash
# 1. Dependencies installieren
pnpm install

# 2. Development Server starten
pnpm dev

# 3. Im Browser öffnen
# http://localhost:3000        → Landingpage
# http://localhost:3000/app    → App Dashboard
```

## Technologie

- **Nuxt 3** + **Vue 3** + **TypeScript**
- **Tailwind CSS** für Styling
- **Pinia** für State Management
- Keine externen UI-Frameworks
- Keine echte Datenbank (Dummy-Daten im Store)
- Formulare loggen nur in die Console

## Projektstruktur

```
├── app.vue                    # Root-Komponente
├── nuxt.config.ts             # Nuxt Konfiguration
├── tailwind.config.ts         # Tailwind Konfiguration
├── components/                # Wiederverwendbare UI-Komponenten
│   ├── UiButton.vue
│   ├── UiCard.vue
│   ├── UiModal.vue
│   ├── UiTabs.vue
│   ├── FormField.vue
│   ├── StatusPill.vue
│   ├── EmptyState.vue
│   ├── KanbanBoard.vue
│   └── AuditLog.vue
├── layouts/
│   ├── default.vue            # Layout für Landingpage
│   └── app.vue                # Layout für App (Sidebar + Topbar)
├── pages/
│   ├── index.vue              # Landingpage (Marketing)
│   └── app/
│       ├── index.vue          # Dashboard
│       ├── settings.vue       # Einstellungen
│       └── projects/
│           ├── index.vue      # Projektliste
│           └── [id]/
│               ├── index.vue  # One-Page Projekt
│               ├── meetings.vue
│               ├── board.vue
│               ├── timesheets.vue
│               └── reports.vue
├── stores/
│   └── core.ts                # Pinia Store mit Dummy-Daten
├── types/
│   └── index.ts               # TypeScript Typen
└── plugins/
    └── persisted.client.ts    # LocalStorage Persistenz
```

## Features (MVP)

### Core
- ✅ One-Page Projekt (Ziel, Scope, Owner, Risiken, nächste Schritte)
- ✅ Meeting Notes (Agenda, Notes, Decisions, Actions)
- ✅ Kanban Board (Todo/Doing/Blocked/Done)
- ✅ Zeiterfassung pro Projekt
- ✅ Reports (Weekly Digest, Leistungsnachweis, Portfolio light)

### In Entwicklung (Platzhalter)
- 🔄 KI-Schnittstelle (Dummy-Buttons)
- 🔄 Report Templates (Simple + Pro Mode)
- 🔄 Freigabe-Workflows

## Umgebungsvariablen

```bash
# .env
PUBLIC_SITE_INDEXING=true   # true = index,follow | false = noindex,nofollow
```

## Routen

| Route | Beschreibung |
|-------|-------------|
| `/` | Landingpage (Marketing, One-Page) |
| `/app` | App Dashboard |
| `/app/projects` | Projektliste |
| `/app/projects/[id]` | One-Page Projekt |
| `/app/projects/[id]/meetings` | Meeting Notes |
| `/app/projects/[id]/board` | Kanban Board |
| `/app/projects/[id]/timesheets` | Zeiterfassung |
| `/app/projects/[id]/reports` | Reports |
| `/app/settings` | Einstellungen (Self-host/Compliance) |

## Lizenz

© 2026 WorldOfProject. Alle Rechte vorbehalten.
