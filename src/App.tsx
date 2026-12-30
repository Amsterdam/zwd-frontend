import { useEffect, useState } from "react"
import { useAuth, hasAuthParams } from "react-oidc-context"
import { RouterProvider } from "react-router-dom"
import { QueryClientProvider } from "@tanstack/react-query"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import { queryClient } from "app/api/queryClient"
import router from "app/routing/router"
import { LoggingInPage, LoggingInErrorPage } from "app/pages"
import ApiProvider from "app/state/rest/provider/ApiProvider"
import ValueProvider from "app/state/context/ValueProvider"
import { ToastProvider } from "app/components/toasts/ToastProvider"

const App = () => {
  const auth = useAuth()
  const [hasTriedSignin, setHasTriedSignin] = useState(false)

  // automatically sign-in
  useEffect(() => {
    if (
      !hasAuthParams() &&
      !auth.isAuthenticated &&
      !auth.activeNavigator &&
      !auth.isLoading &&
      !hasTriedSignin
    ) {
      const currentUrl = new URL(window.location.href)
      const fullPathWithQuery = `${currentUrl.pathname}${currentUrl.search}`
      void auth.signinRedirect({
        url_state: fullPathWithQuery
      })
      setHasTriedSignin(true)
    }
  }, [auth, hasTriedSignin])

  if (auth.isLoading || auth.activeNavigator) {
    return <LoggingInPage />
  }

  // A failed login: an error, or back from the login page without a user.
  if (auth.error || (!auth.isAuthenticated && hasAuthParams())) {
    return <LoggingInErrorPage />
  }

  // On the way to the login page. Not the error page: react-oidc-context
  // clears activeNavigator before the browser has left, so it would flash.
  if (!auth.isAuthenticated) {
    return <LoggingInPage />
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ApiProvider>
        <ToastProvider>
          <ValueProvider>
            <RouterProvider router={router} />
          </ValueProvider>
        </ToastProvider>
      </ApiProvider>
      {import.meta.env.DEV && <ReactQueryDevtools />}
    </QueryClientProvider>
  )
}

export default App
