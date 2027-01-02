import type { Request, Response, NextFunction } from "express";
import path from "node:path";
import * as files from "../services/attachment.service.js";
import { requireTask } from "../services/comment.service.js";
import { UPLOAD_DIR } from "../middleware/upload.middleware.js";
import { AppError } from "../utils/AppError.js";
import { toId } from "../utils/toId.js";

// runs first, so nothing is saved for a wrong task
export async function checkTask(req: Request, res: Response, next: NextFunction) {
  await requireTask(toId(req.params.id), toId(req.params.projectId), toId(req.params.taskId));
  next();
}

export async function create(req: Request, res: Response) {
  if (!req.file) throw new AppError(400, "file is required");
  const saved = await files.addAttachment(toId(req.params.taskId), res.locals.userId, req.file);
  res.status(201).json(saved);
}

export async function list(req: Request, res: Response) {
  res.json(await files.listAttachments(toId(req.params.taskId)));
}

export async function download(req: Request, res: Response) {
  const file = await files.findAttachment(toId(req.params.taskId), toId(req.params.fileId));
  res.download(path.join(UPLOAD_DIR, file.stored_name), file.original_name);
}

export async function remove(req: Request, res: Response) {
  await files.deleteAttachment(toId(req.params.taskId), toId(req.params.fileId),
    res.locals.userId, res.locals.role);
  res.status(204).end();
}