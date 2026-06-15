import { Request, Response, NextFunction } from "express";

const map = new Map<string, number>();

export function rateLimitMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const ip = req.ip || "unknown";
  const now = Date.now();

  const last = map.get(ip) || 0;

  if (now - last < 300) {
    return res.status(429).json({
      error: "RATE_LIMIT",
    });
  }

  map.set(ip, now);
  next();
}
