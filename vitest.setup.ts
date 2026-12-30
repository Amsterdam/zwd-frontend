// vitest.setup.ts

import "@testing-library/jest-dom/vitest"
import { configure, fireEvent } from "@testing-library/react"

// How long findBy... and waitFor wait: the default (1 second) is too short for
// the first render of a page on a busy machine.
configure({ asyncUtilTimeout: 3000 })

// jsdom has no showModal() and close() for a dialog. As in a browser: the
// focus goes back, and there is a close event a moment later.
if (typeof HTMLDialogElement !== "undefined") {
  const openers = new WeakMap<HTMLDialogElement, Element | null>()
  HTMLDialogElement.prototype.showModal = function () {
    openers.set(this, document.activeElement)
    this.setAttribute("open", "")
  }
  HTMLDialogElement.prototype.close = function () {
    if (!this.hasAttribute("open")) return
    this.removeAttribute("open")
    ;(openers.get(this) as HTMLElement | null)?.focus()
    setTimeout(() => fireEvent(this, new Event("close")))
  }
}
