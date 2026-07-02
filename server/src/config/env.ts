import dotenv from "dotenv";
import path from "path";
import fs from "fs";

function detectBaseDir(): string {
  // Standalone executable: assets live next to the binary
  if (process.env.SEA_BLOB) {
    return process.cwd();
  }
  // Development: use server root
  return process.cwd();
}

const BASE_DIR = detectBaseDir();

const possiblePaths = [
  path.resolve(BASE_DIR, ".env"),
  path.resolve(process.cwd(), ".env"),
  path.resolve(process.cwd(), "server/.env"),
  path.resolve(__dirname, "../../.env"),
  path.resolve(__dirname, "../.env"),
];

const envPath = possiblePaths.find((p) => fs.existsSync(p));
if (envPath) {
  dotenv.config({ path: envPath });
} else {
  dotenv.config();
}

const isStandalone = process.env.NODE_ENV === "production" || !!process.env.SEA_BLOB;

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  STANDALONE: isStandalone,
  BASE_DIR,
  SERVER_PORT: parseInt(process.env.SERVER_PORT || "3001", 10),
  DATABASE_URL: process.env.DATABASE_URL || "file:./dev.db",
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || "dev-access-secret-min-32-chars!!",
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || "dev-refresh-secret-min-32-chars!",
  JWT_ACCESS_EXPIRATION: process.env.JWT_ACCESS_EXPIRATION || "15m",
  JWT_REFRESH_EXPIRATION: process.env.JWT_REFRESH_EXPIRATION || "7d",
  FRONTEND_URL: process.env.FRONTEND_URL || (isStandalone ? "http://localhost:3001" : "http://localhost:5173"),
  UPLOAD_DIR: process.env.UPLOAD_DIR || "./uploads",
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || "",
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || "",
  RESEND_API_KEY: process.env.RESEND_API_KEY || "",
  SENDGRID_API_KEY: process.env.SENDGRID_API_KEY || "",
  FROM_EMAIL: process.env.FROM_EMAIL || "",
};