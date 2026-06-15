"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tenantMiddleware = void 0;
const tenant_resolver_1 = require("../tenant/tenant.resolver");
const resolver = new tenant_resolver_1.TenantResolver();
const tenantMiddleware = (req, _res, next) => {
    const tenantId = resolver.resolve(req);
    if (!tenantId) {
        return next(new Error("TENANT_MISSING"));
    }
    req.tenantId = tenantId;
    next();
};
exports.tenantMiddleware = tenantMiddleware;
