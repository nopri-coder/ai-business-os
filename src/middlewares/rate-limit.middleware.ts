import { Request, Response, NextFunction } from "express";

type RateRecord = {
count: number;
ts: number;
};

const map = new Map<string, RateRecord>();

/**

* =====================================
* ENTERPRISE RATE LIMIT
* =====================================
* - Tenant scoped
* - 60 requests / minute
* - Easy upgrade to Redis later
* =====================================
  */
  export function enterpriseRateLimit(
  req: Request,
  res: Response,
  next: NextFunction
  ) {
  const tenant = (req as any).tenant?.businessId;

if (!tenant) {
return next();
}

const now = Date.now();

const record = map.get(tenant);

if (!record || now - record.ts > 60_000) {
map.set(tenant, {
count: 1,
ts: now,
});

return next();

}

record.count++;

if (record.count > 60) {
return res.status(429).json({
success: false,
message: "Rate limit exceeded (tenant scoped)",
});
}

next();
}
