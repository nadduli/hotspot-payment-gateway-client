import { useEffect, useState } from "react"
import { Navigate, Outlet, useLocation } from "react-router-dom"

import { me, refresh } from "@/auth/api"
import { useAuthStore } from "@/auth/store"

/**
 * Gate for authenticated routes.
 *
 * On mount, if there's no in-memory access token, try a single /refresh; if
 * the refresh cookie is valid we land on a session, otherwise we redirect to
 * /login. The "checked" flag keeps us from flashing the login page during
 * the refresh round-trip.
 */
export function ProtectedRoute() {
  const location = useLocation()
  const accessToken = useAuthStore((s) => s.accessToken)
  const setSession = useAuthStore((s) => s.setSession)
  const setAccessToken = useAuthStore((s) => s.setAccessToken)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    if (accessToken) {
      setChecked(true)
      return
    }
    let cancelled = false
    refresh()
      .then(async ({ access_token }) => {
        if (cancelled) return
        setAccessToken(access_token)
        const user = await me()
        if (!cancelled) setSession(access_token, user)
      })
      .catch(() => {
        // No valid session — the redirect below handles it.
      })
      .finally(() => {
        if (!cancelled) setChecked(true)
      })
    return () => {
      cancelled = true
    }
  }, [accessToken, setAccessToken, setSession])

  if (!checked) {
    return <div className="text-muted-foreground p-6">Loading…</div>
  }

  if (!accessToken) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <Outlet />
}
