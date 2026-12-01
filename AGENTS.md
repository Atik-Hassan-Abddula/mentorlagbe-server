# AGENTS.md

## Setup and verification
- Node >= 20, npm, ESM (`"type": "module"`). Relative imports need the `.js` extension in TypeScript source (NodeNext).
- Copy `.env.example` to `.env`. Startup fails unless `MONGODB_URI`, `BETTER_AUTH_URL`, `JWT_EXPIRES_IN`, `CLIENT_URL` are set and `BETTER_AUTH_SECRET`/`JWT_SECRET` are >= 32 chars (`src/config/env.ts`). Stripe/ImgBB vars are optional in development but required when `NODE_ENV=production`.
- `npm run dev` (tsx watch), `npm run typecheck`, `npm run build` (emits `dist/`), then `npm start` (`node dist/server.js`). No tests, lint, or formatter are configured; verify with `typecheck` then `build`.
- `src/server.ts` awaits `connectDB()` before listening and exits with code 1 if Mongo is unreachable, so `/health` is unavailable while the DB is down.

## Wiring (`src/app.ts`)
- Middleware order is load-bearing:
  - Custom auth routes (`POST /api/auth/signup/student`, `POST /api/auth/signup/tutor`, `GET /api/auth/token`) are mounted first and apply `express.json()` only to signup paths.
  - Better Auth's `app.all("/api/auth/*splat", toNodeHandler(auth))` must stay before global `express.json()`; Express 5 requires the named wildcard (`*splat`, not `*`).
  - The Stripe webhook (`POST /api/payments/webhook`) uses `express.raw()` before global JSON parsing and verifies `stripe-signature` with `stripe.webhooks.constructEvent`; never handle an unverified body.
  - All other routes are mounted under `/api` from `src/routes/index.ts`.
- CORS allows only `CLIENT_URL` with credentials; change the env value for a different frontend origin, not the CORS config.

## Module pattern
- Modules (`users`, `tuitions`, `applications`, `payments`) follow `*.routes.ts` -> `*.controller.ts` (Zod schemas live in controllers) -> `*.service.ts` -> `*.model.ts`. Models expose `getDb().collection<T>(APP_COLLECTIONS.x)` getters; do not create another Mongo client.
- Wrap async handlers in `asyncHandler`; throw `AppError` and let `src/middlewares/errorHandler.ts` shape responses. `NotImplementedError` is an intentional 501 for unwritten domain logic — replace it with real service work, never fake success or payment verification.
- `req.auth` is set only by `verifyToken`; compose `verifyToken` before `verifyAdmin`/`verifyStudent`/`verifyTutor` because role gates do not verify tokens themselves. Admins pass the student/tutor gates by design.
- MongoDB driver v7: `findOneAndUpdate` returns the document directly, not `{ value }`. Assume standalone MongoDB (no transactions); use idempotent upserts for multi-step writes.
- Only the `users` module is implemented. `tuitions`, `applications`, and `payments` controllers/services are stubs that currently end in 501; the Stripe checkout helper is real, but the checkout endpoint is still unimplemented, and the webhook verifies signatures without persisting events yet.

## Collections and auth boundary
- Exactly four application collections: `users`, `tuitions`, `applications`, `payments` (`src/config/collections.ts`). Extend these documents instead of adding collections. Indexes are created in `src/config/db.ts` at connect; add new ones there.
- Better Auth owns `auth_users`, `auth_sessions`, `auth_accounts`, `auth_verifications`; do not point it at the application `users` collection.
- The Better Auth JWT plugin is intentionally unused because it adds a `jwks` collection. Application JWTs are signed in `src/services/token.service.ts` with `JWT_SECRET` after Better Auth signup or a verified session; claims carry both the application `userId` and `authUserId`.
- Role lives on the application `users` document, not the Better Auth user. The signup route sets `student`/`tutor` from the URL, so clients cannot self-assign `admin`. The `user.create.after` hook creates the profile with default role `student`; signup then calls `usersService.setRole`. Preserve the `authUserId` link.
- `GET /api/users/me` resolves the profile by `authUserId`; `GET /api/users` is admin-only.

## External services
- `stripe` is `null` and price IDs are `undefined` when their env vars are absent; guard before use and return 503. ImgBB upload throws when `IMGBB_API_KEY` is missing. Keep credentials in env only.
