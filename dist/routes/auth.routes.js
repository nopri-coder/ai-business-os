"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_service_1 = require("../auth/auth.service");
const router = (0, express_1.Router)();
const auth = new auth_service_1.AuthService();
router.post("/login", (req, res) => {
    const { userId, tenantId } = req.body;
    const token = auth.generateToken(userId, tenantId);
    res.json({ token });
});
exports.default = router;
