import { QuotaEngine } from "../src/quota/quota.engine";

(async () => {
  const q = new QuotaEngine();

  const result = await q.check({
    businessId: "11111111-1111-1111-1111-111111111111"
  });

  console.log(result);
})();
