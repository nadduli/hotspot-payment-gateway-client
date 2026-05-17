import { useEffect } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"

import { me, refresh } from "@/auth/api"
import { useAuthStore } from "@/auth/store"

/**
 * Landing route after the backend's Google OAuth callback redirects back to us.
 *
 * Backend has just set the refresh cookie. We exchange it for an access token,
 * fetch the user, and navigate into the app.
 */
export function AuthCallbackPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const setSession = useAuthStore((s) => s.setSession)

  useEffect(() => {
    const error = params.get("error")
    if (error) {
      navigate(`/login?error=${encodeURIComponent(error)}`, { replace: true })
      return
    }

    let cancelled = false
    refresh()
      .then(async ({ access_token }) => {
        if (cancelled) return
        const user = await me()
        if (!cancelled) {
          setSession(access_token, user)
          navigate("/dashboard", { replace: true })
        }
      })
      .catch(() => {
        if (!cancelled) navigate("/login?error=oauth_callback", { replace: true })
      })
    return () => {
      cancelled = true
    }
  }, [params, navigate, setSession])

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <p className="text-muted-foreground text-sm">Signing you in…</p>
    </div>
  )
}
