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

# Directory tree structure

```typescript
tree -I "node_modules|.next|.git" -L 10 > directory-tree.txt
```