export type Role = "student" | "tutor" | "admin";

export interface AuthClaims {
  /** Application user id (the `users` collection document). */
  userId: string;
  /** Better Auth user id stored in the internal `auth_users` collection. */
  authUserId: string;
  role: Role;
  email: string;
}
