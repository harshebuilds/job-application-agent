import { Router } from "express";
import mongoose from "mongoose";
import { Application, STATUSES } from "../models/Application.js";
import { HttpError } from "../utils.js";

const router = Router();

function checkId(id) {
  if (!mongoose.isValidObjectId(id))
    throw new HttpError(404, "Application not found");
}

router.get("/applications", async (req, res) => {
  const items = await Application.find({ owner_id: req.ownerId })
    .select("role_title company status thread_id match.score created_at")
    .sort({ created_at: -1 })
    .limit(50)
    .lean();
  res.json(items);
});

router.get("/applications/:id", async (req, res) => {
  checkId(req.params.id);
  const item = await Application.findOne({
    _id: req.params.id,
    owner_id: req.ownerId,
  }).lean();
  if (!item) throw new HttpError(404, "Application not found");
  res.json(item);
});

router.patch("/applications/:id", async (req, res) => {
  checkId(req.params.id);
  const { status } = req.body;
  if (!STATUSES.includes(status)) {
    throw new HttpError(400, `status must be one of: ${STATUSES.join(", ")}`);
  }
  const item = await Application.findOneAndUpdate(
    { _id: req.params.id, owner_id: req.ownerId },
    { status },
    { returnDocument: "after" },
  ).lean();
  if (!item) throw new HttpError(404, "Application not found");
  res.json(item);
});

router.delete("/applications/:id", async (req, res) => {
  checkId(req.params.id);
  const result = await Application.deleteOne({
    _id: req.params.id,
    owner_id: req.ownerId,
  });
  if (result.deletedCount === 0)
    throw new HttpError(404, "Application not found");
  res.status(204).end();
});

export default router;
