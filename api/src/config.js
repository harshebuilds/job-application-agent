import "dotenv/config";

export const config = {
  port: process.env.PORT || 4000,
  agentUrl: process.env.AGENT_URL || "http://localhost:8000",
  agentApiKey: process.env.AGENT_API_KEY || "",
  mongoUri: process.env.MONGODB_URI || "",
};
