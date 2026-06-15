import { Request } from "express";

export interface Tenant {
  businessId: string;
}

export class TenantResolver {
  resolve(
    req: Request
  ): Tenant | null {
    if (!req.businessId)
      return null;

    return {
      businessId:
        req.businessId,
    };
  }
}
