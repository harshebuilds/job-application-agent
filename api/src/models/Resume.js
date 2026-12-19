import mongoose from "mongoose";
import { config } from "../config.js";

const experienceSchema = new mongoose.Schema(
  { title: String, company: String, duration: String, highlights: [String] },
  { _id: false },
);

const resumeSchema = new mongoose.Schema(
  {
    owner_id: { type: String, required: true, unique: true },
    profile: {
      name: String,
      skills: [String],
      experience: [experienceSchema],
      projects: [String],
      education: [String],
    },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
);

resumeSchema.index(
  { updated_at: 1 },
  { expireAfterSeconds: config.dataTtlDays * 24 * 60 * 60 },
);

export const Resume = mongoose.model("Resume", resumeSchema);
