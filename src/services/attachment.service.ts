import { rm } from "node:fs/promises";
import path from "node:path";
import { prisma } from "../config/prisma.js";
import { UPLOAD_DIR } from "../middleware/upload.middleware.js";
import { AppError } from "../utils/AppError.js";

export const removeFile = (name: string) => rm(path.join(UPLOAD_DIR, name), { force: true });

export function addAttachment(taskId: number, userId: number, file: Express.Multer.File) {
  return prisma.attachments.create({
    data: { task_id: taskId, user_id: userId, original_name: file.originalname,
      stored_name: file.filename, size: file.size },
  });
}

export function listAttachments(taskId: number) {
  return prisma.attachments.findMany({ where: { task_id: taskId }, orderBy: { id: "asc" } });
}

export async function findAttachment(taskId: number, id: number) {
  const file = await prisma.attachments.findFirst({ where: { id, task_id: taskId } });
  if (!file) throw new AppError(404, "file not found");
  return file;
}

export async function deleteAttachment(taskId: number, id: number, userId: number, role: string) {
  const file = await findAttachment(taskId, id);
  if (file.user_id !== userId && role !== "ADMIN") throw new AppError(403, "not allowed");
  await prisma.attachments.delete({ where: { id } });
  await removeFile(file.stored_name);
}