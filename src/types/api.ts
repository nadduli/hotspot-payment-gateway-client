export interface User {
  id: string
  first_name: string | null
  last_name: string | null
  email: string
  is_email_verified: boolean
  profile_photo_url: string | null
  created_at: string
  updated_at: string
}

export interface LoginResponse {
  access_token: string
  user: User
}

export interface RefreshResponse {
  access_token: string
}
