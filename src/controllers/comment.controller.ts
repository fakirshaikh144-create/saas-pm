import type { Request, Response } from "express";
import * as commentService from "../services/comment.service.js";
import { commentSchema } from "../validators/comment.validator.js";
import { AppError } from "../utils/AppError.js";
import { toId } from "../utils/toId.js";

// checks the address and returns the task ID
async function getTaskId(req: Request) {
  const taskId = toId(req.params.taskId);
  await commentService.requireTask(toId(req.params.id), toId(req.params.projectId), taskId);
  return taskId;
}

export async function create(req: Request, res: Response) {
  const taskId = await getTaskId(req);
  const result = commentSchema.safeParse(req.body ?? {});
  if (!result.success) throw new AppError(400, "body must be 1-1000 characters");

  const comment = await commentService.addComment(taskId, res.locals.userId, result.data.body);
  res.status(201).json(comment);
}

export async function list(req: Request, res: Response) {
  res.json(await commentService.listComments(await getTaskId(req)));
}

export async function remove(req: Request, res: Response) {
  const taskId = await getTaskId(req);
  await commentService.deleteComment(
    taskId, toId(req.params.commentId), res.locals.userId, res.locals.role);
  res.status(204).end();
}