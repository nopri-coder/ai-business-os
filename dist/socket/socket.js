"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.socket = void 0;
exports.connectBusiness = connectBusiness;
const socket_io_client_1 = require("socket.io-client");
exports.socket = (0, socket_io_client_1.io)("http://localhost:3000", {
    transports: ["websocket"]
});
function connectBusiness(businessId) {
    exports.socket.emit("join-business", businessId);
}
