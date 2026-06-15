import crypto from "crypto";
import { Request, Response, NextFunction } from "express";

/**
 * =====================================
 * DISTRIBUTED TRACE MIDDLEWARE
 * =====================================
 */
export function traceMiddleware(req: Request, res: Response, next: NextFunction) {
  const traceId = crypto.randomUUID();

  (req as any).traceId = traceId;

  res.setHeader("X-Trace-Id", traceId);

  console.log("[TRACE]", {
    traceId,
    path: req.path,
    method: req.method,
    ip: req.ip,
  });

  next();
}
