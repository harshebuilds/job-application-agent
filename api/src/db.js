import dns from "node:dns";
import mongoose from "mongoose";
import { config } from "./config.js";

if (process.env.DNS_SERVERS) {
  dns.setServers(process.env.DNS_SERVERS.split(","));
}

export async function connectDb() {
  if (!config.mongoUri) throw new Error("MONGODB_URI is not set");
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10_000 });
  console.log("MongoDB connected");
}
