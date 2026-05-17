import { useAuthStore } from "@/auth/store"

export const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000"

export class HttpError extends Error {
  readonly status: number
  readonly detail: string

  constructor(status: number, detail: string) {
    super(detail)
    this.name = "HttpError"
    this.status = status
    this.detail = detail
  }
}

async function refreshAccessToken(): Promise<string | null> {
  const response = await fetch(`${API_BASE}/api/v1/auth/refresh`, {
    method: "POST",
    credentials: "include",
  })
  if (!response.ok) return null
  const body = (await response.json()) as { access_token: string }
  return body.access_token
}

// One in-flight refresh at a time so concurrent 401s don't trigger a stampede.
let refreshInflight: Promise<string | null> | null = null

/**
 * Typed fetch wrapper:
 *   - prefixes with VITE_API_BASE_URL
 *   - sends cookies (so the refresh cookie travels)
 *   - attaches the in-memory access token as a Bearer header
 *   - on 401, transparently refreshes once and retries
 *   - throws HttpError on non-2xx, surfacing the backend's `detail` field
 */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${path}`

  const send = async (token: string | null): Promise<Response> => {
    const headers = new Headers(init.headers)
    if (init.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json")
    }
    if (token) {
      headers.set("Authorization", `Bearer ${token}`)
    }
    return fetch(url, { ...init, credentials: "include", headers })
  }

  let response = await send(useAuthStore.getState().accessToken)

  if (response.status === 401 && useAuthStore.getState().accessToken) {
    refreshInflight ??= refreshAccessToken()
    const newToken = await refreshInflight
    refreshInflight = null
    if (newToken) {
      useAuthStore.setState({ accessToken: newToken })
      response = await send(newToken)
    } else {
      useAuthStore.getState().clear()
    }
  }

  if (!response.ok) {
    let detail = response.statusText
    try {
      const body = (await response.json()) as { detail?: string }
      if (body.detail) detail = body.detail
    } catch {
      // body wasn't JSON; fall through with statusText
    }
    throw new HttpError(response.status, detail)
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}
