"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantResolver = void 0;
class TenantResolver {
    resolve(req) {
        if (!req.businessId)
            return null;
        return {
            businessId: req.businessId,
        };
    }
}
exports.TenantResolver = TenantResolver;
