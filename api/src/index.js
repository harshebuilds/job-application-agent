import cors from "cors";
import express from "express";
import { callAgent } from "./agentClient.js";
import { config } from "./config.js";
import agentRoutes from "./routes/agent.js";
import mongoose from "mongoose";
import { connectDb } from "./db.js";
import { HttpError } from "./utils.js";
import { owner } from "./middleware/owner.js";
import applicationRoutes from "./routes/applications.js";
import resumeRoutes from "./routes/resume.js";
import helmet from "helmet";
import { generalLimiter } from "./middleware/limits.js";

const app = express();
app.set("trust proxy", config.trustProxy);
app.use(helmet());
app.use(
  cors({ origin: config.corsOrigins.length ? config.corsOrigins : true }),
); // wide open for dev; locked to the frontend URL at deployment
app.use(express.json({ limit: "100kb" }));
app.use("/api", generalLimiter); // safety net for all API routes

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.get("/api/health/agent", async (req, res) =>
  res.json(await callAgent("/health", { method: "GET" })),
);
app.get("/api/health/db", async (req, res) => {
  try {
    await mongoose.connection.db.command({ ping: 1 });
  } catch {
    throw new HttpError(503, "Database is unreachable");
  }
  res.json({ status: "ok" });
});

app.use("/api", owner); // everything below needs x-owner-id
app.use("/api", resumeRoutes);
app.use("/api", applicationRoutes);
app.use("/api", agentRoutes);

// Error handler: must be last, with 4 arguments.
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res
    .status(status)
    .json({ error: status === 500 ? "Internal server error" : err.message });
});

await connectDb();
app.listen(config.port, () =>
  console.log(`API on http://localhost:${config.port}`),
);
