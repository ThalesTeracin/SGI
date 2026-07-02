import "express-async-errors";
import express from "express";
import path from "path";
import cors from "cors";
import helmet from "helmet";
import { apiRateLimiter } from "./utils/rate-limiter";
import routes from "./routes";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";

const app = express();

app.use(helmet());
app.use(cors({ origin: "http://localhost:5173", credentials: true }));

// Stripe webhook needs raw body
app.use("/api/billing/webhook", express.raw({ type: "application/json" }));

app.use(express.json());
app.use(apiRateLimiter);

app.use("/uploads", express.static(path.resolve(__dirname, "../../uploads")));

app.use("/api", routes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;