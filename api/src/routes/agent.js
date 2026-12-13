import { Router } from "express";
import { callAgent } from "../agentClient.js";
import { HttpError } from "../utils.js";

const router = Router();

router.post("/resume/parse", async (req, res) => {
  const { resume_text } = req.body;
  if (typeof resume_text !== "string" || !resume_text.trim()) {
    throw new HttpError(400, "resume_text is required");
  }
  if (resume_text.length > 20_000)
    throw new HttpError(400, "resume_text too long");
  res.json(await callAgent("/resume/parse", { body: { resume_text } }));
});

router.post("/runs", async (req, res) => {
  const { job_description, resume } = req.body;
  if (typeof job_description !== "string" || !job_description.trim()) {
    throw new HttpError(400, "job_description is required");
  }
  if (job_description.length > 10_000)
    throw new HttpError(400, "job_description too long");
  if (!resume || typeof resume !== "object")
    throw new HttpError(400, "resume is required");
  res.json(await callAgent("/runs", { body: { job_description, resume } }));
});

router.post("/runs/:threadId/resume", async (req, res) => {
  const { requirements } = req.body;
  if (!requirements || typeof requirements !== "object") {
    throw new HttpError(400, "requirements is required");
  }
  res.json(
    await callAgent(`/runs/${encodeURIComponent(req.params.threadId)}/resume`, {
      body: { requirements },
    }),
  );
});

export default router;
