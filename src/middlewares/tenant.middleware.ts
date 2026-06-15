import {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  validate as isUUID,
} from "uuid";

const PUBLIC_ROUTES = [
  "/health",
];

export async function tenantMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (
    PUBLIC_ROUTES.includes(
      req.path
    )
  ) {
    return next();
  }

  const businessId =
    req.headers[
      "x-business-id"
    ] ||
    req.body?.businessId ||
    req.query?.businessId;

  if (!businessId) {
    return res.status(400).json({
      success: false,
      message:
        "businessId required",
    });
  }

  if (
    !isUUID(
      String(businessId)
    )
  ) {
    return res.status(400).json({
      success: false,
      message:
        "Invalid businessId (must be UUID)",
    });
  }

  req.businessId =
    String(businessId);

  next();
}
