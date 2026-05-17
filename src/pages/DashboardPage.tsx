import { useNavigate } from "react-router-dom"

import { logout } from "@/auth/api"
import { useAuthStore } from "@/auth/store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function DashboardPage() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const clear = useAuthStore((s) => s.clear)

  const onSignOut = async () => {
    try {
      await logout()
    } catch {
      // best-effort: even if the server call fails we still clear the local session
    }
    clear()
    navigate("/login", { replace: true })
  }

  return (
    <div className="min-h-screen p-6">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Dashboard</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground text-sm">
            Signed in as{" "}
            <span className="text-foreground font-medium">{user?.email ?? "…"}</span>
          </p>
          <Button variant="outline" onClick={onSignOut}>
            Sign out
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
