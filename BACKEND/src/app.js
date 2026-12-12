import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/authRoutes.js";
import vehicleRoutes from "./routes/vehicleRoutes.js";
import requestRoutes from "./routes/requestRoutes.js";
import mechanicRoutes from "./routes/mechanicRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

const app = express();

// Trust Render's reverse proxy (one proxy hop)
app.set("trust proxy", 1);

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { success: false, message: "Too many requests. Please try again later." }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { success: false, message: "Too many authentication attempts. Please try again later." }
});

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

const isDevelopmentOrigin = (origin) => {
  if (process.env.NODE_ENV !== "development") return false;

  try {
    const url = new URL(origin);
    const host = url.hostname;
    const isPrivateIpv4 =
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host);

    return ["localhost", "127.0.0.1", "0.0.0.0", "::1"].includes(host) || isPrivateIpv4;
  } catch {
    return false;
  }
};

app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    // Requests without an Origin header include Postman and server-to-server calls.
    if (!origin || allowedOrigins.includes(origin) || isDevelopmentOrigin(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`Origin is not allowed by CORS: ${origin}`));
  },
  credentials: true
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use("/api", apiLimiter);

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to RideRescue API",
    version: "1.0.0"
  });
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/mechanics", mechanicRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
