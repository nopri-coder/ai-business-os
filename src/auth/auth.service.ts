import jwt from "jsonwebtoken";

export class AuthService {
  generateToken(userId: string, tenantId: string) {
    return jwt.sign(
      { userId, tenantId },
      process.env.JWT_SECRET || "dev-secret",
      { expiresIn: "7d" }
    );
  }

  verify(token: string) {
    return jwt.verify(token, process.env.JWT_SECRET || "dev-secret");
  }
}
