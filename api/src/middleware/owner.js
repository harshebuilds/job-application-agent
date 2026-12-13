import { HttpError } from "../utils.js";

const OWNER_RE = /^[A-Za-z0-9_-]{8,64}$/;

export function owner(req, res, next) {
  const id = req.get("x-owner-id");
  if (!id || !OWNER_RE.test(id)) {
    throw new HttpError(400, "Missing or invalid x-owner-id header");
  }
  req.ownerId = id;
  next();
}
