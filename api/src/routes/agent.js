import { Router } from "express";
import { callAgent } from "../agentClient.js";
import { HttpError } from "../utils.js";
import { Application } from "../models/Application.js";
import { Resume } from "../models/Resume.js";
import { placeholderResume } from "../placeholderResume.js";
import { llmLimits } from "../middleware/limits.js";
import { computeScore } from "../score.js";

const router = Router();

router.post("/resume/parse", llmLimits, async (req, res) => {
  const { resume_text } = req.body;
  if (typeof resume_text !== "string" || !resume_text.trim()) {
    throw new HttpError(400, "resume_text is required");
  }
  if (resume_text.length > 20_000)
    throw new HttpError(400, "resume_text too long");
  res.json(await callAgent("/resume/parse", { body: { resume_text } }));
});

router.post("/runs", llmLimits, async (req, res) => {
  const { job_description } = req.body;
  if (typeof job_description !== "string" || !job_description.trim()) {
    throw new HttpError(400, "job_description is required");
  }
  if (job_description.length > 10_000)
    throw new HttpError(400, "job_description too long");

  // Express, not the browser, decides which resume is used.
  const saved = await Resume.findOne({ owner_id: req.ownerId }).lean();
  const resume = saved ? saved.profile : placeholderResume;

  const result = await callAgent("/runs", {
    body: { job_description, resume },
  });

  const application = await Application.create({
    owner_id: req.ownerId,
    job_description,
    thread_id: result.thread_id,
    role_title: result.requirements?.role_title,
    company: result.requirements?.company,
    requirements: result.requirements,
  });
  res.json({ ...result, application_id: application._id });
});

router.post("/runs/:threadId/resume", llmLimits, async (req, res) => {
  const { requirements } = req.body;
  if (!requirements || typeof requirements !== "object") {
    throw new HttpError(400, "requirements is required");
  }
  const { threadId } = req.params;

  // Ownership check BEFORE spending an LLM call.
  const application = await Application.findOne({
    thread_id: threadId,
    owner_id: req.ownerId,
  });
  if (!application) throw new HttpError(404, "Run not found");

  const result = await callAgent(
    `/runs/${encodeURIComponent(threadId)}/resume`,
    {
      body: { requirements },
    },
  );

  const match = {
    ...result.match,
    score: computeScore(result.requirements, result.match),
  };

  application.set({
    requirements: result.requirements,
    role_title: result.requirements.role_title,
    company: result.requirements.company,
    match,
    drafts: result.drafts,
    warnings: result.warnings || [],
  });
  await application.save();
  res.json({ ...result, match, application_id: application._id });
});

export default router;
