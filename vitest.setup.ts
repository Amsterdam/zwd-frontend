// vitest.setup.ts

import "@testing-library/jest-dom/vitest"
import { configure } from "@testing-library/react"

// How long findBy... and waitFor wait: the default (1 second) is too short for
// the first render of a page on a busy machine.
configure({ asyncUtilTimeout: 3000 })
