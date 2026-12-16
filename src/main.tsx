import { StrictMode } from "react"
import ReactDOM from "react-dom/client"
import { AuthProvider } from "react-oidc-context"
// First, so the CSS Modules of the components come after (and can override)
// the ADS CSS.
import "./index.css"
import App from "./App.tsx"
import { oidcConfig } from "./app/utils/authConst.ts"

ReactDOM.createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider {...oidcConfig}>
      <App />
    </AuthProvider>
  </StrictMode>
)
