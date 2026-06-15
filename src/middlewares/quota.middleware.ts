import { Request, Response, NextFunction } from "express";
import { QuotaEngine } from "../quota/quota.engine";

const quotaEngine = new QuotaEngine();

export async function quotaMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const businessId =
    req.body.businessId ||
    req.query.businessId ||
    req.headers["x-business-id"];

  if (!businessId) {
    return res.status(400).json({
      error: "BUSINESS_ID_REQUIRED",
    });
  }

  const result = await quotaEngine.check({
    businessId: businessId as string,
  });

  if (!result.allowed) {
    return res.status(429).json({
      error: "QUOTA_EXCEEDED",
      reason: result.reason,
    });
  }

  next();
}