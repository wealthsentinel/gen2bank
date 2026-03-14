import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { type Express } from "express";
import { isProduction } from "../lib/config.js";

/**
 * Apply institutional-grade security headers via Helmet.
 * Configured to allow the React frontend to function correctly.
 */
export function applySecurityHeaders(app: Express): void {
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", "data:", "blob:"],
          connectSrc: ["'self'"],
          fontSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
          // Upgrade to HTTPS in production
          ...(isProduction && { upgradeInsecureRequests: [] }),
        },
      },
      // X-Frame-Options: DENY
      frameguard: { action: "deny" },
      // X-Content-Type-Options: nosniff
      noSniff: true,
      // Referrer-Policy: strict-origin-when-cross-origin
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
      // X-DNS-Prefetch-Control
      dnsPrefetchControl: { allow: false },
      permittedCrossDomainPolicies: false,
      // HSTS — only in production over HTTPS
      hsts: isProduction
        ? { maxAge: 31536000, includeSubDomains: true, preload: true }
        : false,
    })
  );

  app.use((_req, res, next) => {
    res.setHeader(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=()"
    );
    next();
  });
}

/**
 * Rate limiter for authentication routes.
 * 
 * MVP note: Uses in-memory store. For multi-instance production deployment,
 * replace with a Redis-backed store (e.g. rate-limit-redis).
 * This is appropriate for Replit single-instance MVP deployment.
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,                  // Max 10 attempts per window per IP
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many attempts. Please try again later." },
  skipSuccessfulRequests: false,
});

/**
 * Stricter rate limiter for login specifically.
 * Layered on top of authRateLimiter for the login route.
 */
export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many login attempts. Please try again later." },
  skipSuccessfulRequests: true,
});

export const generalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again later." },
});

export const adminRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again later." },
});
