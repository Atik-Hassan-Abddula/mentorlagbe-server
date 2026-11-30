import express, { Router } from "express";
import { validateBody } from "../../middlewares/validate.js";
import { signupSchema, signupWithRole, issueToken } from "./auth.controller.js";

const router = Router();

// These are the only /api/auth paths that parse a JSON body locally; every
// other /api/auth/* path is forwarded untouched to Better Auth by app.ts.
router.post("/signup/student", express.json(), validateBody(signupSchema), signupWithRole("student"));
router.post("/signup/tutor", express.json(), validateBody(signupSchema), signupWithRole("tutor"));
router.get("/token", issueToken);

export default router;
