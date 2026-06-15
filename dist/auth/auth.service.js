"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
class AuthService {
    generateToken(userId, tenantId) {
        return jsonwebtoken_1.default.sign({ userId, tenantId }, process.env.JWT_SECRET || "dev-secret", { expiresIn: "7d" });
    }
    verify(token) {
        return jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "dev-secret");
    }
}
exports.AuthService = AuthService;
