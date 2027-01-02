import type { Request, Response } from "express";
import * as activityService from "../services/activity.service.js";
import { requireTask } from "../services/comment.service.js";
import { toId } from "../utils/toId.js";

export async function list(req: Request, res: Response) {
  const taskId = toId(req.params.taskId);
  await requireTask(toId(req.params.id), toId(req.params.projectId), taskId);
  res.json(await activityService.listActivities(taskId));
}