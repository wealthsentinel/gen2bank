import { Router, type IRouter, type Request, type Response } from "express";
import { requireAuth, requireRole } from "../middlewares/auth.middleware.js";

const router: IRouter = Router();

// ─── GET /api/app/status ───────────────────────────────────────────────────
// Protected: any authenticated user
router.get("/status", requireAuth, (req: Request, res: Response): void => {
  res.json({
    status: "authenticated",
    user: req.sessionUser,
    message: "Welcome to Sentinel.",
  });
});

// ─── GET /api/admin/status ─────────────────────────────────────────────────
// Protected: ADMIN or SUPER_ADMIN only
router.get("/admin", requireAuth, requireRole("ADMIN", "SUPER_ADMIN"), (req: Request, res: Response): void => {
  res.json({
    status: "authorised",
    user: req.sessionUser,
    message: "Admin area. Access granted.",
  });
});

export default router;
