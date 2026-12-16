import { useState, useEffect, useCallback } from "react"
import { useNavigate, useLocation } from "react-router-dom"

export const useURLState = (
  key: string,
  defaultValue: string
): [string, (value: string) => void] => {
  const navigate = useNavigate()
  const location = useLocation()

  const getQueryParam = (key: string): string | null => {
    const params = new URLSearchParams(location.search)
    return params.get(key)
  }

  const setQueryParam = (key: string, value: string): void => {
    const params = new URLSearchParams(location.search)
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    // Keep the state of the location (e.g. `from` for the breadcrumbs).
    void navigate(
      { search: params.toString() },
      { replace: true, state: location.state as unknown }
    )
  }

  const [state, setState] = useState<string>(
    () => getQueryParam(key) || defaultValue
  )

  useEffect(() => {
    setQueryParam(key, state)
  }, [key, state])

  const setURLState = useCallback((value: string) => {
    setState(value)
  }, [])

  return [state, setURLState]
}

export default useURLState
