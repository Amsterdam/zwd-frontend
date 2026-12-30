import { Font } from "@react-pdf/renderer"
// TTF, not the WOFF2 of @amsterdam/design-system-assets: react-pdf fails on
// the accented letters of WOFF2. The same files as in top-frontend-v2.
import amsterdamSansRegular from "./assets/AmsterdamSans-Regular.ttf?url"
import amsterdamSansBold from "./assets/AmsterdamSans-Bold.ttf?url"

export const AMSTERDAM_SANS = "Amsterdam Sans"
/** Built into every pdf reader, so it needs no loading. */
export const FALLBACK_FONT = "Helvetica"

// react-pdf hyphenates by English rules, which breaks Dutch words in the wrong
// place. So words are kept whole.
Font.registerHyphenationCallback((word) => [word])

let loading: Promise<void> | undefined

/**
 * Registers Amsterdam Sans with react-pdf and waits until it has loaded, so the
 * pdf can fall back to Helvetica if it doesn't. A failure is not kept: the next
 * download tries again.
 */
export const loadAmsterdamSans = (): Promise<void> => {
  if (!loading) {
    Font.register({
      family: AMSTERDAM_SANS,
      fonts: [
        { src: amsterdamSansRegular, fontWeight: "normal" },
        { src: amsterdamSansBold, fontWeight: "bold" }
      ]
    })
    loading = Promise.all([
      Font.load({ fontFamily: AMSTERDAM_SANS, fontWeight: 400 }),
      Font.load({ fontFamily: AMSTERDAM_SANS, fontWeight: 700 })
    ])
      .then(() => undefined)
      .catch((error: unknown) => {
        loading = undefined
        throw error
      })
  }
  return loading
}
