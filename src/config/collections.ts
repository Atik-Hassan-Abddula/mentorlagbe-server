/**
 * Exactly four application collections are allowed.
 * Better Auth owns the `auth_*` collections below; do not add application
 * collections without changing the assignment requirements.
 */
export const APP_COLLECTIONS = {
  users: "users",
  tuitions: "tuitions",
  applications: "applications",
  payments: "payments",
} as const;

/**
 * Better Auth internal collections. They are renamed away from the defaults
 * (`user`, `session`, ...) so they cannot collide with application collections.
 * The Better Auth JWT plugin is intentionally NOT used because it adds a
 * fifth collection (`jwks`); application JWTs are signed with JWT_SECRET.
 */
export const AUTH_COLLECTIONS = {
  users: "auth_users",
  sessions: "auth_sessions",
  accounts: "auth_accounts",
  verifications: "auth_verifications",
} as const;
