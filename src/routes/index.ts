
import { Router } from "express";
import applicationsRoutes from "../modules/applications/applications.routes.js";
import bookmarksRoutes from "../modules/bookmarks/bookmarks.routes.js";
import paymentsRoutes from "../modules/payments/payments.routes.js";
import tuitionsRoutes from "../modules/tuitions/tuitions.routes.js";
import usersRoutes from "../modules/users/users.routes.js";

const router = Router();

router.use("/users", usersRoutes);
router.use("/tuitions", tuitionsRoutes);
router.use("/applications", applicationsRoutes);
router.use("/bookmarks", bookmarksRoutes);
router.use("/payments", paymentsRoutes);

export default router;
