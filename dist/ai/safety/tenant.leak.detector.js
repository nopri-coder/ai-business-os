"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantLeakDetector = void 0;
class TenantLeakDetector {
    detectCrossTenantLeak(output, businessId) {
        // simple heuristic guard
        const suspiciousPatterns = [
            "business_id",
            "tenant_id",
            "internal_id"
        ];
        for (const p of suspiciousPatterns) {
            if (output.includes(p)) {
                throw new Error(`TENANT_LEAK_DETECTED:${businessId}`);
            }
        }
        return true;
    }
}
exports.TenantLeakDetector = TenantLeakDetector;
