import express from "express";
import http from "http";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

/**
 * =========================
 * MIDDLEWARES
 * =========================
 */
import { traceMiddleware } from "./middlewares/trace.middleware";
import { tenantMiddleware } from "./middlewares/tenant.middleware";

/**
 * =========================
 * ROUTES
 * =========================
 */
import aiRoutes from "./routes/ai.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import analyticsRoutes from "./routes/analytics.routes";
// // import billingRoutes from "./routes/billing.routes";
import businessRoutes from "./routes/business.routes";
import whatsappRoutes from "./routes/whatsapp.routes";
// // import stripeRoutes from "./routes/stripe.routes";

/**
 * =========================
 * REALTIME
 * =========================
 */
import { initWebsocket } from "./realtime/ws.server";

/**
 * =========================
 * WORKERS
 * =========================
 */
import { WhatsAppDispatcher } from "./whatsapp/dispatcher/whatsapp.dispatcher";

/**
 * =========================
 * APP
 * =========================
 */
const app = express();

/**
 * =========================
 * CORS
 * =========================
 */
app.use(
  cors({
    origin: "*",
    methods: [
      "GET",
      "POST",
      "PUT",
      "DELETE",
      "PATCH",
    ],
  })
);

/**
 * =========================
 * OBSERVABILITY
 * =========================
 */
app.use(traceMiddleware);

/**
 * =========================
 * STRIPE RAW BODY
 * =========================
 */
app.use(
//   "/api/stripe/webhook",
  express.raw({
    type: "application/json",
  })
);

/**
 * =========================
 * JSON BODY PARSER
 * =========================
 */
app.use(
  express.json({
    limit: "10mb",
  })
);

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
    provider:
      process.env.DEFAULT_AI_PROVIDER ||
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
app.use(tenantMiddleware);

/**
 * =========================
 * ROUTES
 * =========================
 */
app.use("/api/ai", aiRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/analytics", analyticsRoutes);
// app.use("/api/billing", billingRoutes);
app.use("/api/business", businessRoutes);
app.use("/api/whatsapp", whatsappRoutes);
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
app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error(
      "GLOBAL_ERROR",
      err
    );

    res.status(
      err?.status || 500
    ).json({
      success: false,
      message:
        err?.message ||
        "Internal server error",
    });
  }
);

/**
 * =========================
 * HTTP SERVER
 * =========================
 */
const server =
  http.createServer(app);

/**
 * =========================
 * SOCKET.IO
 * =========================
 */
export const io =
  initWebsocket(server);

/**
 * =========================
 * START WORKERS
 * =========================
 */
function startWorkers() {
  console.log(
    "⚙️ Starting workers..."
  );

  const whatsappDispatcher =
    new WhatsAppDispatcher();

  whatsappDispatcher.start();

  console.log(
    "✅ WhatsAppDispatcher started"
  );
}

/**
 * =========================
 * START SERVER
 * =========================
 */
const PORT = Number(
  process.env.PORT || 3000
);

server.listen(PORT, () => {
  console.log(
    `🚀 Server running on port ${PORT}`
  );

  console.log(
    "📡 WebSocket ready"
  );

  console.log(
    "📊 Dashboard API enabled"
  );

  console.log(
    "💬 WhatsApp webhook enabled"
  );

  console.log(
    `🤖 AI Provider: ${
      process.env.DEFAULT_AI_PROVIDER ||
      "gemini"
    }`
  );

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

  console.log(
    "🧹 Shutting down server..."
  );

  server.close(() => {
    console.log(
      "✅ HTTP Server closed"
    );

    process.exit(0);
  });
}

process.on(
  "SIGINT",
  shutdown
);

process.on(
  "SIGTERM",
  shutdown
);
