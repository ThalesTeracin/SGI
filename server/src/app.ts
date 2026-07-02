import "express-async-errors";
import express from "express";
import path from "path";
import fs from "fs";
import cors from "cors";
import helmet from "helmet";
import { apiRateLimiter } from "./utils/rate-limiter";
import routes from "./routes";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import { env } from "./config/env";

const app = express();

app.use(helmet());
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));

// Stripe webhook needs raw body
app.use("/api/billing/webhook", express.raw({ type: "application/json" }));

app.use(express.json());
app.use(apiRateLimiter);

app.use("/uploads", express.static(path.resolve(env.BASE_DIR, env.UPLOAD_DIR)));

app.use("/api", routes);

// Serve static frontend in production / standalone mode
const publicDir = path.resolve(env.BASE_DIR, "public");
if (env.NODE_ENV === "production" || env.STANDALONE) {
  if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(publicDir, "index.html"));
    });
  }
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;