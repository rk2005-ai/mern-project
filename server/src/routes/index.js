import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import authRoutes from "./auth.routes.js";
import booksRoutes from "./books.routes.js";
import dashboardRoutes from "./dashboard.routes.js";
import issuesRoutes from "./issues.routes.js";
import usersRoutes from "./users.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use(requireAuth);
router.use("/books", booksRoutes);
router.use("/issues", issuesRoutes);
router.use("/users", usersRoutes);
router.use("/dashboard", dashboardRoutes);

export default router;
