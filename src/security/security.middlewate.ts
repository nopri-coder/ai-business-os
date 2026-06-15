import { Request, Response, NextFunction } from "express";

export function securityMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const message = JSON.stringify(req.body || "");

  if (message.includes("ignore previous instructions")) {
    return res.status(403).json({
      error: "prompt_injection_detected",
    });
  }

  next();
}
