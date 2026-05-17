import { useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"

import { HttpError } from "@/api/client"
import { verifyEmail } from "@/auth/api"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

type Status = "pending" | "success" | "error"

export function VerifyEmailPage() {
  const [params] = useSearchParams()
  const [status, setStatus] = useState<Status>("pending")
  const [message, setMessage] = useState<string>("")

  useEffect(() => {
    const token = params.get("token")
    if (!token) {
      setStatus("error")
      setMessage("This verification link is missing its token.")
      return
    }
    let cancelled = false
    verifyEmail(token)
      .then(() => {
        if (cancelled) return
        setStatus("success")
        setMessage("Your email is verified. You can now sign in.")
      })
      .catch((e: unknown) => {
        if (cancelled) return
        setStatus("error")
        setMessage(e instanceof HttpError ? e.detail : "Verification failed.")
      })
    return () => {
      cancelled = true
    }
  }, [params])

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Verify email</CardTitle>
        </CardHeader>
        <CardContent>
          {status === "pending" ? (
            <p className="text-muted-foreground text-sm">Verifying…</p>
          ) : (
            <p
              className={
                status === "error" ? "text-destructive text-sm" : "text-sm"
              }
            >
              {message}
            </p>
          )}
        </CardContent>
        {status !== "pending" && (
          <CardFooter>
            <Link to="/login" className={buttonVariants({ className: "w-full" })}>
              Go to sign in
            </Link>
          </CardFooter>
        )}
      </Card>
    </div>
  )
}
