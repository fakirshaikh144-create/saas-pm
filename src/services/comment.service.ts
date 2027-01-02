import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";
import { requireProject } from "./project.service.js";

// the task must belong to this company's project
export async function requireTask(orgId: number, projectId: number, taskId: number) {
  await requireProject(orgId, projectId);
  const task = await prisma.tasks.findFirst({ where: { id: taskId, project_id: projectId } });
  if (!task) throw new AppError(404, "task not found");
}

export function addComment(taskId: number, userId: number, body: string) {
  return prisma.comments.create({ data: { task_id: taskId, user_id: userId, body } });
}

export function listComments(taskId: number) {
  return prisma.comments.findMany({
    where: { task_id: taskId },
    include: { users: { select: { name: true } } }, // who wrote it
    orderBy: { id: "asc" },                         // oldest first
  });
}

export async function deleteComment(taskId: number, commentId: number, userId: number, role: string) {
  const comment = await prisma.comments.findFirst({ where: { id: commentId, task_id: taskId } });
  if (!comment) throw new AppError(404, "comment not found");
  if (comment.user_id !== userId && role !== "ADMIN") throw new AppError(403, "not allowed");
  await prisma.comments.delete({ where: { id: commentId } });
}