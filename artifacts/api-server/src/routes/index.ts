import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import appRouter from "./app";
import onboardingRouter from "./onboarding";
import adminRouter from "./admin";
import { generalRateLimiter, adminRateLimiter } from "../middlewares/security.middleware.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/app", generalRateLimiter, appRouter);
router.use("/onboarding", generalRateLimiter, onboardingRouter);
router.use("/admin", adminRateLimiter, adminRouter);

export default router;
