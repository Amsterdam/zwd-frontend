# zwd-frontend


## Description

Frontend project for Zaken Woninkwaliteit en Duurzaamheid (ZWD). 🏠 It's used to make housing more sustainable and to improve the quality of buildings by collaborating with the homeowners' associations (VvE's).  

This project is using React, typescript + SWC and is bootstrapped with `npm create vite@latest`.


## Features
- BPMN-models
- Task-overview
- Cases-overview


## Getting Started

### Prerequisites
Node Version Manager (NVM) installed on your local machine.

### Installation

1. Clone the repository:

```bash
git clone git@github.com:Amsterdam/zwd-frontend.git
```

2. Navigate into the project directory:

```bash
cd zwd-frontend
```

3. Install dependencies with npm:

```bash
npm install
```

### Running the App

```bash
npm start
```
This will start the development server and open the app in your default browser. http://localhost:5173/

### Dummy data

To test creating a case without filling in the whole form, add `?dummydata=true` to the URL of the form:

```
http://localhost:5173/vve/<id>/zaken/nieuw?dummydata=true
```

The form is then filled in with an energy advice (Advies - Energieadvies) with two contacts. Check the values and click "Zaak aanmaken". The values are in `defaultDummyValues` in `src/app/pages/CaseCreatePage/mapData.ts`.

## Layout and conventions

The look and feel follows [zaken-frontend](https://github.com/Amsterdam/zaken-frontend), with the Amsterdam Design System (ADS):

- Every page starts with `PageHeading` (breadcrumbs and title) and puts its content in `Grid.Cell`s of the grid in `DefaultLayout`: a white area per block.
- A block has an h2 (`SectionHeading`) with its action on the same line. Only the main action is a primary button.
- While loading: an ADS `Skeleton`, not a spinner.
- After a successful action: a toast (`app/components/toasts`).
- Filters, sorting and pagination are in the URL, with Dutch parameter names. Sorting is a "Sorteren op" field, not the column headers. Table rows are clickable.
- ADS layout components (`Grid`, `Column`, `Row`) and CSS Modules instead of inline styles. Overrides of ADS only in `src/app/styles/design-system-overrides.css`, each with a comment why.

The full list of agreements (also for AI coding assistants) is in [AGENTS.md](AGENTS.md).

## Checks

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
```

# Directory tree structure

```typescript
tree -I "node_modules|.next|.git" -L 10 > directory-tree.txt
```