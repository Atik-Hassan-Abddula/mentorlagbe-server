# AGENTS.md

## Runtime and verification
- ESM only (`"type": "module"`); Better Auth's Express integration rejects CommonJS. Relative imports must keep the `.js` extension in TypeScript source.
- Commands: `npm run dev` (tsx watch), `npm run typecheck`, `npm run build`, `npm start`. Verify with `typecheck` then `build`; no test framework is configured yet.
- Copy `.env.example` to `.env` before running. `.env` is gitignored; Zod validates secrets at startup (`BETTER_AUTH_SECRET` and `JWT_SECRET` need >= 32 chars).

## Middleware order is load-bearing (`src/app.ts`)
- Custom `/api/auth/signup/student`, `/api/auth/signup/tutor`, and `/api/auth/token` are mounted first and parse JSON only on their own paths.
- Better Auth's `toNodeHandler(auth)` is mounted at `/api/auth/*splat` (Express 5 named wildcard) **before** global `express.json()`. Adding an earlier global body parser breaks auth routes.
- The Stripe webhook uses `express.raw()` before global JSON parsing and verifies with `stripe.webhooks.constructEvent`. Never trust an unverified body.
- Everything else is aggregated in `src/routes/index.ts` under `/api`.

## Collections and auth boundary
- Exactly four application collections: `users`, `tuitions`, `applications`, `payments` (`src/config/collections.ts`). Extend these documents instead of adding a new collection.
- Better Auth owns `auth_users`, `auth_sessions`, `auth_accounts`, `auth_verifications`. Do not point it at the application `users` collection.
- The Better Auth JWT plugin is intentionally unused because it adds a `jwks` collection. Application JWTs are signed in `src/services/token.service.ts` with `JWT_SECRET` only after `auth.api.getSession` succeeds.

## Roles and ownership
- Role is stored on the application `users` document, not on the Better Auth user. The signup route sets `student`/`tutor` from the URL; clients cannot submit `admin`. Role gates live in `src/middlewares/verify*.ts`; admins pass student/tutor gates.
- `databaseHooks.user.create.after` in `src/config/better-auth.ts` creates the `users` profile keyed by `authUserId`. Preserve that link when changing signup.
- Domain controllers intentionally throw `NotImplementedError` (501) for unwritten business logic. Replace with real service work; do not return fake success or fake payment verification.

## Operational notes
- MongoDB connects asynchronously at boot; `/health` reports `db: connecting` until ready. The HTTP server still starts without Mongo, but auth/payment operations require it.
- Stripe and ImgBB helpers use their real SDK/API. Keep credentials in environment variables only.
