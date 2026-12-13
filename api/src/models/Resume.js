import mongoose from "mongoose";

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

export const Resume = mongoose.model("Resume", resumeSchema);
