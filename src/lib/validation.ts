import { z } from "zod"

/**
 * Mirrors the backend's `validate_password_strength` so users get instant
 * feedback before submitting. Keep these rules in sync with
 * `src/auth/utils.py:validate_password_strength` on the server.
 */
export const passwordSchema = z
  .string()
  .min(8, "At least 8 characters")
  .max(72, "At most 72 characters")
  .regex(/[A-Z]/, "Must contain an uppercase letter")
  .regex(/[a-z]/, "Must contain a lowercase letter")
  .regex(/\d/, "Must contain a number")
  .regex(/[!@#$%^&*(),.?":{}|<>]/, "Must contain a special character")
