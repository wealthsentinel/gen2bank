import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { type Express } from "express";

const isProduction = process.env.NODE_ENV === "production";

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
      // Permissions-Policy (via featurePolicy in older helmet versions)
      // Helmet 7+ supports permissionsPolicy directly
      permittedCrossDomainPolicies: false,
      // HSTS — only in production over HTTPS
      hsts: isProduction
        ? { maxAge: 31536000, includeSubDomains: true, preload: true }
        : false,
    })
  );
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
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5,                   // Max 5 login attempts per window per IP
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many login attempts. Please try again later." },
  skipSuccessfulRequests: true, // Only count failures
});
