import { api } from "@/api/client"
import type { LoginResponse, RefreshResponse, User } from "@/types/api"

export interface SignupBody {
  first_name: string
  last_name?: string | null
  email: string
  password: string
}

export interface LoginBody {
  email: string
  password: string
}

export const signup = (body: SignupBody): Promise<User> =>
  api("/api/v1/auth/signup", { method: "POST", body: JSON.stringify(body) })

export const login = (body: LoginBody): Promise<LoginResponse> =>
  api("/api/v1/auth/login", { method: "POST", body: JSON.stringify(body) })

export const logout = (): Promise<void> =>
  api("/api/v1/auth/logout", { method: "POST" })

export const refresh = (): Promise<RefreshResponse> =>
  api("/api/v1/auth/refresh", { method: "POST" })

export const me = (): Promise<User> => api("/api/v1/auth/me")

export const verifyEmail = (token: string): Promise<User> =>
  api("/api/v1/auth/verify-email", {
    method: "POST",
    body: JSON.stringify({ token }),
  })

export const resendVerification = (email: string): Promise<void> =>
  api("/api/v1/auth/verify-email/request", {
    method: "POST",
    body: JSON.stringify({ email }),
  })

export const forgotPassword = (email: string): Promise<void> =>
  api("/api/v1/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  })

export const resetPassword = (token: string, newPassword: string): Promise<void> =>
  api("/api/v1/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({
      token,
      new_password: newPassword,
      confirm_password: newPassword,
    }),
  })
