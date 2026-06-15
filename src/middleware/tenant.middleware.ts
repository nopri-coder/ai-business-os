import { Request, Response, NextFunction } from "express";
import { TenantResolver } from "../tenant/tenant.resolver";

const resolver = new TenantResolver();

export const tenantMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  const tenantId = resolver.resolve(req);

  if (!tenantId) {
    return next(new Error("TENANT_MISSING"));
  }

  (req as any).tenantId = tenantId;

  next();
};
