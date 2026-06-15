import { Request, Response, NextFunction } from "express";
import { Tracer } from "../observability/tracer";

/**
 * =====================================
 * HYPERSCALE TRACE MIDDLEWARE
 * =====================================
 */
export function traceMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const traceId = Tracer.createTraceId();

  Tracer.attach(req, traceId);

  res.setHeader("x-trace-id", traceId);

  console.log({
    traceId,
    path: req.path,
    method: req.method,
    ts: Date.now(),
  });

  next();
}
