import express, { type Express } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import router from "./routes";
import { applySecurityHeaders } from "./middlewares/security.middleware.js";
import { attachSession } from "./middlewares/auth.middleware.js";

const app: Express = express();

app.set("trust proxy", 1);

// ─── Security Headers ──────────────────────────────────────────────────────
// Applied first, before all other middleware
applySecurityHeaders(app);

// ─── CORS ──────────────────────────────────────────────────────────────────
// Strict allow-list from ALLOWED_ORIGINS (comma-separated) or FRONTEND_URL fallback.
const isProduction = process.env.NODE_ENV === "production";

function resolveAllowedOrigins(): string[] {
  if (process.env.ALLOWED_ORIGINS) {
    return process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean);
  }
  if (process.env.FRONTEND_URL) {
    return [process.env.FRONTEND_URL.trim()];
  }
  if (isProduction) {
    throw new Error(
      "ALLOWED_ORIGINS or FRONTEND_URL must be set in production."
    );
  }
  return [`http://localhost:${process.env.PORT ?? 3000}`, "http://localhost:5173"];
}

const allowedOrigins: string[] = resolveAllowedOrigins();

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
