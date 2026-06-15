"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tenantMiddleware = tenantMiddleware;
const uuid_1 = require("uuid");
const PUBLIC_ROUTES = [
    "/health",
];
async function tenantMiddleware(req, res, next) {
    if (PUBLIC_ROUTES.includes(req.path)) {
        return next();
    }
    const businessId = req.headers["x-business-id"] ||
        req.body?.businessId ||
        req.query?.businessId;
    if (!businessId) {
        return res.status(400).json({
            success: false,
            message: "businessId required",
        });
    }
    if (!(0, uuid_1.validate)(String(businessId))) {
        return res.status(400).json({
            success: false,
            message: "Invalid businessId (must be UUID)",
        });
    }
    req.businessId =
        String(businessId);
    next();
}
