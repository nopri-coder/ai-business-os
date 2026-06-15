"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
router.post("/stream", async (req, res) => {
    const { businessId, message } = req.body;
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    const chunks = [
        "Halo",
        " ini",
        " AI streaming",
    ];
    for (const chunk of chunks) {
        res.write(`data: ${chunk}\n\n`);
        await new Promise((resolve) => setTimeout(resolve, 500));
    }
    res.end();
});
exports.default = router;
