import { rateLimit } from "express-rate-limit";
import { config } from "../config.js";
import { HttpError } from "../utils.js";

// Loose limit on everything, a safety net.
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many requests, slow down." },
});

// Strict per-IP limit on routes that call the LLM.
const llmLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: config.llmLimitPerHour,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    error:
      "Hourly demo limit reached. Try again later, or run it locally (see README).",
  },
});

// Global daily cap across all visitors. Lives in RAM, so it resets on restart.
let day = new Date().toISOString().slice(0, 10);
let count = 0;

function dailyCap(req, res, next) {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    count = 0;
  }
  if (count >= config.dailyLlmCap) {
    throw new HttpError(
      429,
      "The demo has reached its daily limit. Try again tomorrow, or run it locally.",
    );
  }
  count++;
  next();
}

export const llmLimits = [llmLimiter, dailyCap];
