import { Router } from "express";
import { AuthService } from "../auth/auth.service";

const router = Router();
const auth = new AuthService();

router.post("/login", (req, res) => {
  const { userId, tenantId } = req.body;

  const token = auth.generateToken(userId, tenantId);

  res.json({ token });
});

export default router;
