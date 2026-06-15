import { Router } from "express";
import { BillingService } from "../services/billing.service";

const router = Router();
const billing = new BillingService();

// Route untuk membuat sesi checkout
router.post("/checkout", async (req, res) => {
  try {
    const { tenantId } = req.body;

    if (!tenantId) {
      return res.status(400).json({ error: "tenantId is required" });
    }

    // Memanggil service billing yang telah diperbarui
    const session = await billing.createCheckoutSession(tenantId);

    res.json(session);
  } catch (error) {
    console.error("Error creating checkout session:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Anda mungkin ingin menambahkan route untuk mendapatkan summary atau balance
router.get("/summary/:businessId", async (req, res) => {
  const summary = await billing.getSummary(req.params.businessId);
  res.json(summary);
});

export default router;

