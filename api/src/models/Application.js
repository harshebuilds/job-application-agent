import mongoose from "mongoose";
import { config } from "../config.js";

const checkSchema = new mongoose.Schema(
  { requirement: String, covered: Boolean, evidence: String },
  { _id: false },
);

export const STATUSES = ["draft", "applied", "interview", "offer", "rejected"];

const applicationSchema = new mongoose.Schema(
  {
    owner_id: { type: String, required: true, index: true },
    job_description: { type: String, required: true },
    role_title: String,
    company: String,
    status: { type: String, enum: STATUSES, default: "draft" },
    thread_id: String,
    requirements: {
      role_title: String,
      company: String,
      must_have_skills: [String],
      nice_to_have_skills: [String],
    },
    match: { score: Number, checks: [checkSchema] },
    drafts: { tailored_summary: String, cover_note: String },
    warnings: [String],
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
);

applicationSchema.index(
  { updated_at: 1 },
  { expireAfterSeconds: config.dataTtlDays * 24 * 60 * 60 },
);

export const Application = mongoose.model("Application", applicationSchema);
