import { Request, Response, NextFunction } from "express";

export function securityMiddleware(req: Request, res: Response, next: NextFunction) {
  // BASIC protection layer (V11 starter)
  
  const ip = req.ip;

  // contoh simple guard (nanti kita upgrade ke full anti-abuse)
  if (!ip) {
    return res.status(403).json({
      success: false,
      message: "Blocked by security layer"
    });
  }

  next();
}
