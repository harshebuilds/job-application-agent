import { Router } from "express";
import { Resume } from "../models/Resume.js";
import { placeholderResume } from "../placeholderResume.js";
import { HttpError } from "../utils.js";

const router = Router();

router.get("/resume", async (req, res) => {
  const saved = await Resume.findOne({ owner_id: req.ownerId }).lean();
  if (!saved) return res.json({ profile: placeholderResume, is_default: true });
  res.json({ profile: saved.profile, is_default: false });
});

router.put("/resume", async (req, res) => {
  const { profile } = req.body;
  if (
    !profile ||
    typeof profile.name !== "string" ||
    !Array.isArray(profile.skills)
  ) {
    throw new HttpError(
      400,
      "profile needs a name (string) and skills (array)",
    );
  }
  const saved = await Resume.findOneAndUpdate(
    { owner_id: req.ownerId },
    { owner_id: req.ownerId, profile },
    { upsert: true, returnDocument: "after", runValidators: true },
  ).lean();
  res.json({ profile: saved.profile, is_default: false });
});

router.delete("/resume", async (req, res) => {
  await Resume.deleteOne({ owner_id: req.ownerId });
  res.json({ ok: true });
});

export default router;
