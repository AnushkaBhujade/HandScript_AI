// rateLimiter.js — Simple in-memory rate limiter
const requests = new Map();
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS = 100;

export function rateLimiter(req, res, next) {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();
  
  if (!requests.has(ip)) {
    requests.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return next();
  }
  
  const record = requests.get(ip);
  
  if (now > record.resetAt) {
    record.count = 1;
    record.resetAt = now + WINDOW_MS;
    return next();
  }
  
  if (record.count >= MAX_REQUESTS) {
    return res.status(429).json({
      error: "Too many requests. Please try again later.",
      retryAfter: Math.ceil((record.resetAt - now) / 1000),
    });
  }
  
  record.count++;
  next();
}
