
import crypto from "crypto";
import jwt from "jsonwebtoken";

// Generate a secure random refresh token
export const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString("hex");
};

// Hash refresh token before database storage
export const hashRefreshToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};

// Generate JWT access token
export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      userId: user.id,
      role: user.role,
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: "15m",
    }
  );
};
