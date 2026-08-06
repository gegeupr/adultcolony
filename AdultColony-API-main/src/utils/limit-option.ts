import rateLimit from "express-rate-limit";
import slowDown from "express-slow-down";

// A single real page load on the site fans out ~150-250 requests from one
// browser/IP (searching many sources/terms in parallel), so the limit has to
// stay well above that per-IP or it'd block normal visitors — this caps
// sustained bot/scripted abuse (which is what actually drives up hosting
// cost) while still giving generous headroom for real, heavy browsing.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: Number(process.env.RATE_LIMIT_MAX) || 1500,
  message: "Too nasty, please slow down",
  standardHeaders: true, // ✅ good for frontends
  legacyHeaders: false,  // ✅ recommended
});

const slow = slowDown({
  windowMs: 15 * 60 * 1000, // 15 minutes
  delayAfter: 400,          // above a single page load's normal fan-out
  delayMs: () => 100,       // 👈 MUST be a function now
  maxDelayMs: 1000,         // max 1 second delay
});

export { limiter, slow };
