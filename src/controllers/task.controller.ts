import type { Request, Response } from "express";
import * as taskService from "../services/task.service.js";
import type { TaskInput } from "../services/task.service.js";
import { taskQuerySchema } from "../validators/task.validator.js";
import { AppError } from "../utils/AppError.js";

function toId(value: unknown) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw new AppError(400, "invalid id");
  return id;
}

function readQuery(query: Request["query"]) {
  const result = taskQuerySchema.safeParse(query);
  if (!result.success) {
    const issue = result.error.issues[0];
    throw new AppError(400, `${issue.path.join(".")}: ${issue.message}`);
  }
  return result.data;
}

function readTask(body: any = {}) {
  const data: TaskInput = {};
  const { title, status, assigneeId, dueDate } = body;

  if (title !== undefined) {
    if (typeof title !== "string" || !title.trim()) throw new AppError(400, "invalid title");
    data.title = title.trim();
  }
  if (status !== undefined) {
    if (!["TODO", "IN_PROGRESS", "DONE"].includes(status)) throw new AppError(400, "invalid status");
    data.status = status;
  }
  if (assigneeId !== undefined) {
    data.assignee_id = assigneeId === null ? null : toId(assigneeId);
  }
  if (dueDate !== undefined) {
    const date = new Date(dueDate);
    const valid = typeof dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dueDate) &&
      !Number.isNaN(date.getTime()) && date.toISOString().startsWith(dueDate);
    if (dueDate !== null && !valid) throw new AppError(400, "dueDate must be YYYY-MM-DD");
    data.due_date = dueDate === null ? null : date;
  }
  return data;
}

export async function create(req: Request, res: Response) {
  const data = readTask(req.body);
  if (!data.title) throw new AppError(400, "title is required");

  const task = await taskService.createTask(
    toId(req.params.id), toId(req.params.projectId), data.title, data);
  res.status(201).json(task);
}

export async function list(req: Request, res: Response) {
  const query = readQuery(req.query);
  res.json(await taskService.listTasks(toId(req.params.id), toId(req.params.projectId), query));
}

export async function update(req: Request, res: Response) {
  const data = readTask(req.body);
  if (Object.keys(data).length === 0) throw new AppError(400, "nothing to update");

  const task = await taskService.updateTask(
    toId(req.params.id), toId(req.params.projectId), toId(req.params.taskId),
    data, res.locals.userId, res.locals.role);
  res.json(task);
}

export async function remove(req: Request, res: Response) {
  await taskService.deleteTask(
    toId(req.params.id), toId(req.params.projectId), toId(req.params.taskId));
  res.status(204).end();
}