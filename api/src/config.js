import "dotenv/config";

export const config = {
  port: Number(process.env.PORT) || 4000,
  agentUrl: process.env.AGENT_URL || "http://localhost:8000",
  agentApiKey: process.env.AGENT_API_KEY || "",
  mongoUri: process.env.MONGODB_URI || "",
  trustProxy: Number(process.env.TRUST_PROXY || 0),
  corsOrigins: (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  llmLimitPerHour: Number(process.env.LLM_LIMIT_PER_HOUR || 20),
  dailyLlmCap: Number(process.env.DAILY_LLM_CAP || 300),
  dataTtlDays: Number(process.env.DATA_TTL_DAYS || 7),
};
