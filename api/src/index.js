import cors from "cors";
import express from "express";
import { callAgent } from "./agentClient.js";
import { config } from "./config.js";
import agentRoutes from "./routes/agent.js";

const app = express();
app.use(cors()); // wide open for dev; locked to the frontend URL at deployment
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.get("/api/health/agent", async (req, res) =>
  res.json(await callAgent("/health", { method: "GET" })),
);

app.use("/api", agentRoutes);

// Error handler: must be last, with 4 arguments.
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res
    .status(status)
    .json({ error: status === 500 ? "Internal server error" : err.message });
});

app.listen(config.port, () =>
  console.log(`API on http://localhost:${config.port}`),
);
