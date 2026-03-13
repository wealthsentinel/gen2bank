import express, { type Express } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import router from "./routes";
import { applySecurityHeaders } from "./middlewares/security.middleware.js";
import { attachSession } from "./middlewares/auth.middleware.js";

const app: Express = express();

// ─── Security Headers ──────────────────────────────────────────────────────
// Applied first, before all other middleware
applySecurityHeaders(app);

// ─── CORS ──────────────────────────────────────────────────────────────────
// Allow the frontend origin. In production this should be locked to the
// specific domain. Credentials: true is required for cookie-based sessions.
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",")
  : [/localhost/, /replit\.app/, /replit\.dev/];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true, // Required for cookie-based auth
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ─── Body Parsing ──────────────────────────────────────────────────────────
app.use(express.json({ limit: "10kb" })); // Limit body size
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// ─── Cookie Parsing ────────────────────────────────────────────────────────
app.use(cookieParser());

// ─── Session Resolution ────────────────────────────────────────────────────
// Attach session user to every request if a valid session cookie is present
app.use(attachSession);

// ─── API Routes ────────────────────────────────────────────────────────────
app.use("/api", router);

export default app;
