"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = void 0;
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
/**
 * =========================
 * MIDDLEWARES
 * =========================
 */
const trace_middleware_1 = require("./middlewares/trace.middleware");
const tenant_middleware_1 = require("./middlewares/tenant.middleware");
/**
 * =========================
 * ROUTES
 * =========================
 */
const ai_routes_1 = __importDefault(require("./routes/ai.routes"));
const dashboard_routes_1 = __importDefault(require("./routes/dashboard.routes"));
const analytics_routes_1 = __importDefault(require("./routes/analytics.routes"));
// // import billingRoutes from "./routes/billing.routes";
const business_routes_1 = __importDefault(require("./routes/business.routes"));
const whatsapp_routes_1 = __importDefault(require("./routes/whatsapp.routes"));
// // import stripeRoutes from "./routes/stripe.routes";
/**
 * =========================
 * REALTIME
 * =========================
 */
const ws_server_1 = require("./realtime/ws.server");
/**
 * =========================
 * WORKERS
 * =========================
 */
const whatsapp_dispatcher_1 = require("./whatsapp/dispatcher/whatsapp.dispatcher");
/**
 * =========================
 * APP
 * =========================
 */
const app = (0, express_1.default)();
/**
 * =========================
 * CORS
 * =========================
 */
app.use((0, cors_1.default)({
    origin: "*",
    methods: [
        "GET",
        "POST",
        "PUT",
        "DELETE",
        "PATCH",
    ],
}));
/**
 * =========================
 * OBSERVABILITY
 * =========================
 */
app.use(trace_middleware_1.traceMiddleware);
/**
 * =========================
 * STRIPE RAW BODY
 * =========================
 */
app.use(
//   "/api/stripe/webhook",
express_1.default.raw({
    type: "application/json",
}));
/**
 * =========================
 * JSON BODY PARSER
 * =========================
 */
app.use(express_1.default.json({
    limit: "10mb",
}));
/**
 * =========================
 * HEALTH CHECK
 * =========================
 */
app.get("/health", (_, res) => {
    res.status(200).json({
        status: "ok",
        service: "AI Business OS",
        version: "1.0.0",
        provider: process.env.DEFAULT_AI_PROVIDER ||
            "gemini",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
    });
});
/**
 * =========================
 * TENANT MIDDLEWARE
 * =========================
 */
app.use(tenant_middleware_1.tenantMiddleware);
/**
 * =========================
 * ROUTES
 * =========================
 */
app.use("/api/ai", ai_routes_1.default);
app.use("/api/dashboard", dashboard_routes_1.default);
app.use("/api/analytics", analytics_routes_1.default);
// app.use("/api/billing", billingRoutes);
app.use("/api/business", business_routes_1.default);
app.use("/api/whatsapp", whatsapp_routes_1.default);
// app.use("/api/stripe", stripeRoutes);
/**
 * =========================
 * 404
 * =========================
 */
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.originalUrl}`,
    });
});
/**
 * =========================
 * ERROR HANDLER
 * =========================
 */
app.use((err, req, res, next) => {
    console.error("GLOBAL_ERROR", err);
    res.status(err?.status || 500).json({
        success: false,
        message: err?.message ||
            "Internal server error",
    });
});
/**
 * =========================
 * HTTP SERVER
 * =========================
 */
const server = http_1.default.createServer(app);
/**
 * =========================
 * SOCKET.IO
 * =========================
 */
exports.io = (0, ws_server_1.initWebsocket)(server);
/**
 * =========================
 * START WORKERS
 * =========================
 */
function startWorkers() {
    console.log("⚙️ Starting workers...");
    const whatsappDispatcher = new whatsapp_dispatcher_1.WhatsAppDispatcher();
    whatsappDispatcher.start();
    console.log("✅ WhatsAppDispatcher started");
}
/**
 * =========================
 * START SERVER
 * =========================
 */
const PORT = Number(process.env.PORT || 3000);
server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log("📡 WebSocket ready");
    console.log("📊 Dashboard API enabled");
    console.log("💬 WhatsApp webhook enabled");
    console.log(`🤖 AI Provider: ${process.env.DEFAULT_AI_PROVIDER ||
        "gemini"}`);
    startWorkers();
});
/**
 * =========================
 * SHUTDOWN
 * =========================
 */
let shuttingDown = false;
async function shutdown() {
    if (shuttingDown)
        return;
    shuttingDown = true;
    console.log("🧹 Shutting down server...");
    server.close(() => {
        console.log("✅ HTTP Server closed");
        process.exit(0);
    });
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
