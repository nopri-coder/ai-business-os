export class TenantLeakDetector {

  detectCrossTenantLeak(output: string, businessId: string) {

    // simple heuristic guard
    const suspiciousPatterns = [
      "business_id",
      "tenant_id",
      "internal_id"
    ];

    for (const p of suspiciousPatterns) {
      if (output.includes(p)) {
        throw new Error(
          `TENANT_LEAK_DETECTED:${businessId}`
        );
      }
    }

    return true;
  }
}
