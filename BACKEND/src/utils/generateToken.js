import jwt from "jsonwebtoken";
import crypto from "node:crypto";

export function generateToken(userId) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is missing. Add a secure secret to your .env file.");
  }

  return jwt.sign({ sub: userId }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || "15m"
  });
}

export function generateRefreshToken() {
  return crypto.randomBytes(48).toString("hex");
}
