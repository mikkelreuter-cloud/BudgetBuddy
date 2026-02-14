# BudgetBuddy

En komplet budget-tracking Progressive Web App bygget med React.

## Features

- **Budget-skabelon** - 6 faste kategorier med redigerbare beløb og faste udgifter
- **Udgifts-logging** - Hurtig tilføjelse med smart kategorisering og kvitteringsbilleder
- **Live dashboard** - Budgetteret vs. brugt per kategori med progress bars
- **Ugentlig breakdown** - Se forbrug per uge og dagligt restbeløb
- **Måneds-afslutning** - Sammenlign budget med faktisk forbrug
- **Historik & trend-grafer** - Line charts over tid per kategori
- **Gentagne udgifter** - Abonnementer med auto-log funktion
- **Opsparingsmål** - Sæt mål med deadline og track fremgang
- **Indkomst-tracking** - Log indkomst og se cash-flow
- **Budget-forslag** - Forslag baseret på historisk forbrug
- **Hvad-hvis scenarier** - Simuler ændringer i dit budget
- **Gamification** - Badges, streaks og achievements
- **Notifikationer** - Påmindelser og budget-advarsler
- **Mørk tilstand** - Toggle mellem lys og mørk tema
- **CSV eksport** - Eksporter måneds-data
- **PWA** - Installerbar på hjemmeskærm, offline support

## Tech Stack

- React 18 + Vite
- Tailwind CSS v4
- Recharts (grafer)
- Lucide React (ikoner)
- localStorage (data-persistens)
- Service Worker (offline)

## Setup

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Struktur

```
src/
  components/
    budget/        - Budget-skabelon
    dashboard/     - Dashboard og måneds-opsummering
    expenses/      - Udgifts-formular
    gamification/  - Badges og achievements
    goals/         - Opsparingsmål
    history/       - Historik og trend-grafer
    income/        - Indkomst-tracking
    notifications/ - Notifikationshåndtering
    scenarios/     - Hvad-hvis simulator
    settings/      - Indstillinger, gentagne udgifter, budget-forslag
    ui/            - Genbrugelige UI-komponenter
  hooks/           - Custom React hooks
  lib/             - Utilities, storage, konstanter
```
