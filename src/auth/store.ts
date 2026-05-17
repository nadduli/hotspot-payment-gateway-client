import { create } from "zustand"

import type { User } from "@/types/api"

interface AuthState {
  accessToken: string | null
  user: User | null
  setSession: (accessToken: string, user: User) => void
  setAccessToken: (accessToken: string) => void
  clear: () => void
}

/**
 * Auth state lives in memory only — refresh cookies are HttpOnly and managed
 * by the browser, the access token is never persisted to localStorage to keep
 * it out of reach of XSS.
 */
export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  setSession: (accessToken, user) => set({ accessToken, user }),
  setAccessToken: (accessToken) => set({ accessToken }),
  clear: () => set({ accessToken: null, user: null }),
}))
