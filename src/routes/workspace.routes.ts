import { Router } from "express";

const router = Router();

router.get("/", (req, res) => {
  res.json({
    tenantId: (req as any).tenantId,
    status: "active",
  });
});

export default router;
