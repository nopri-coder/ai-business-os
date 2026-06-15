"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = void 0;
exports.initWebsocket = initWebsocket;
const socket_io_1 = require("socket.io");
function initWebsocket(server) {
    exports.io = new socket_io_1.Server(server, {
        cors: {
            origin: "*"
        }
    });
    exports.io.on("connection", (socket) => {
        console.log("🔌 connected:", socket.id);
        socket.on("join-business", (businessId) => {
            socket.join(businessId);
            console.log("📦 joined:", businessId);
        });
        socket.on("disconnect", () => {
            console.log("❌ disconnected:", socket.id);
        });
    });
    return exports.io;
}
